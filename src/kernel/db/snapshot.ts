/**
 * Portable database snapshots — Increment 12, Phase 4.
 *
 * A snapshot is portable SQL text: a one-line JSON manifest comment followed by
 * `INSERT` statements for every data row. It deliberately does NOT copy the
 * live WAL database file, so a user can move their learning history between
 * machines through a file-sync folder (Google Drive, OneDrive, iCloud, …)
 * without risking the corruption that comes from syncing an open SQLite/WAL
 * file directly.
 *
 * The schema is NOT embedded. Importing into a freshly initialized database —
 * which always runs the current SCHEMA + migrations on open — keeps snapshots
 * forward compatible across schema changes. Columns are written explicitly so a
 * later-added column never breaks an older snapshot.
 */

import { sha256Hex } from "../util/sha256.js";
import { PERSONAL_ONLY_TABLES } from "./schema.js";
import { dialectOf } from "./sql.js";
import type { Database } from "./types.js";

export const SNAPSHOT_FORMAT = "zam-snapshot";
export const SNAPSHOT_VERSION = 1;
const MANIFEST_PREFIX = "-- zam-snapshot: ";

/**
 * Data tables in foreign-key-safe insertion order (parents before children).
 * Deletes for a `force` restore walk this list in reverse.
 *
 * Every schema table must appear here unless its content is derived and
 * recomputable (`token_embeddings`) or installation metadata
 * (`zam_schema_version`). The snapshot test suite guards this classification
 * against the actual schema.
 */
export const SNAPSHOT_TABLES = [
  "learning_atoms",
  // Former published addresses. Not derivable: once an atom is re-filed or
  // merged, only this table still knows what the old identity pointed at.
  "atom_uri_aliases",
  "atom_alignments",
  "atom_curriculum_bindings",
  "atom_prerequisites",
  "tokens",
  // Declared item succession. Not derivable by construction: the whole point
  // of Decision 9 is that no similarity heuristic may reconstruct it.
  "practice_item_replacements",
  // Which bundled tile versions the library holds (ADR 2026-10-14b
  // Decision 7). Rebuildable, but without it a restore would reinstall every
  // installed tile once.
  "installed_tiles",
  // Which tile brought which atom (ADR 2026-11-25, M050). Not derivable from
  // the other tables: without it a member cannot enrol from an installed
  // provider tile, and the provider namespace guard cannot tell owners apart.
  "tile_atoms",
  // Choice options (ADR 2026-09-27): the shared cache keeps an offline device
  // usable after a restore; exclusions are the learner's own disputes.
  "choice_distractors",
  "imported_card_bindings",
  "media_assets",
  "token_media",
  "assignments",
  "sessions",
  "cards",
  "card_presentations",
  "prerequisites",
  "session_steps",
  "session_subtasks",
  "review_logs",
  "review_attempts",
  "choice_exclusions",
  "session_syntheses",
  "user_config",
  // A person's and their installs' settings travel with the library; a row
  // for another machine's id is simply never resolved on this one.
  "user_settings",
  "agent_skills",
  "sources",
  "token_sources",
  "contexts",
  "token_contexts",
  // Knowledge atlas (ADR 2026-10-13). Seed regions could be rebuilt, but
  // explicit placements and curated regions cannot, and the shared map must
  // look the same after a restore.
  "atlas_lenses",
  "atlas_regions",
  "atlas_domain_aliases",
  "atlas_members",
  "atlas_islands",
  "atlas_land",
  // Variants (Decision 12): the library's choice, and each learner's own
  // with the cards it detached, which undo needs.
  "unit_variants",
  "learner_variants",
  // Sinnbilder (Decision 6): the library's and each learner's own.
  "emblems",
  "learner_emblems",
  // Red threads (Decision 7): the library's and each learner's own.
  "connections",
  "learner_connections",
  // Habits (ADR 2026-12-22): the learner's own, with their ticked days. Only
  // a personal library has any; see `importSnapshot`.
  ...PERSONAL_ONLY_TABLES,
] as const;

/**
 * Row order inside a table where rows reference each other: a region's parent
 * sits one level higher, so ordering by level inserts every parent first.
 */
const SNAPSHOT_ORDER: Readonly<Record<string, string>> = {
  atlas_regions: " ORDER BY level, id",
};

export interface SnapshotManifest {
  format: string;
  version: number;
  createdAt: string;
  /** Row count per table at export time. */
  tables: Record<string, number>;
  /** SHA-256 of the snapshot body (everything after the manifest line). */
  checksum: string;
}

export interface ImportResult {
  /** Row count per table after the restore. */
  tables: Record<string, number>;
  total: number;
}

/** Render one SQL literal for a value read back from the database. */
function quoteValue(value: unknown): string {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "number") {
    return Number.isFinite(value) ? String(value) : "NULL";
  }
  if (typeof value === "bigint") return value.toString();
  if (typeof value === "string") return `'${value.replace(/'/g, "''")}'`;
  if (value instanceof Uint8Array) {
    let hex = "";
    for (const byte of value) hex += byte.toString(16).padStart(2, "0");
    return `X'${hex}'`;
  }
  throw new Error(`Cannot serialize value of type ${typeof value} to SQL`);
}

/** Column names for a table, in definition order, adapting to migrations. */
async function getColumns(db: Database, table: string): Promise<string[]> {
  const cols = (await db.pragma(`table_info(${table})`)) as Array<{
    name: string;
  }>;
  return cols.map((c) => c.name);
}

async function countRows(db: Database, table: string): Promise<number> {
  const row = (await db
    .prepare(`SELECT COUNT(*) AS n FROM ${table}`)
    .get()) as { n: number };
  return Number(row.n);
}

/**
 * Serialize the active database to a portable SQL-text snapshot.
 */
export async function exportSnapshot(
  db: Database,
  options: { createdAt?: string } = {},
): Promise<string> {
  const createdAt = options.createdAt ?? new Date().toISOString();
  const tables: Record<string, number> = {};
  const sections: string[] = [];

  for (const table of SNAPSHOT_TABLES) {
    const columns = await getColumns(db, table);
    if (columns.length === 0) {
      // Table absent (older/partial database): record zero and skip.
      tables[table] = 0;
      continue;
    }

    const colList = columns.join(", ");
    const rows = (await db
      .prepare(`SELECT ${colList} FROM ${table}${SNAPSHOT_ORDER[table] ?? ""}`)
      .all()) as Array<Record<string, unknown>>;

    tables[table] = rows.length;
    if (rows.length === 0) continue;

    const lines = [`-- ${table} (${rows.length})`];
    for (const row of rows) {
      const values = columns.map((c) => quoteValue(row[c])).join(", ");
      lines.push(`INSERT INTO ${table} (${colList}) VALUES (${values});`);
    }
    sections.push(lines.join("\n"));
  }

  const body = sections.length > 0 ? `${sections.join("\n\n")}\n` : "";
  const checksum = sha256Hex(body);
  const manifest: SnapshotManifest = {
    format: SNAPSHOT_FORMAT,
    version: SNAPSHOT_VERSION,
    createdAt,
    tables,
    checksum,
  };

  return `${MANIFEST_PREFIX}${JSON.stringify(manifest)}\n${body}`;
}

/** Split a snapshot into its manifest and body; validates the header only. */
export function parseSnapshot(snapshot: string): {
  manifest: SnapshotManifest;
  body: string;
} {
  const newline = snapshot.indexOf("\n");
  const header = (
    newline === -1 ? snapshot : snapshot.slice(0, newline)
  ).trim();
  const body = newline === -1 ? "" : snapshot.slice(newline + 1);

  if (!header.startsWith(MANIFEST_PREFIX)) {
    throw new Error("Not a ZAM snapshot: missing manifest header.");
  }

  let manifest: SnapshotManifest;
  try {
    manifest = JSON.parse(header.slice(MANIFEST_PREFIX.length));
  } catch {
    throw new Error("Snapshot manifest is not valid JSON.");
  }

  if (manifest.format !== SNAPSHOT_FORMAT) {
    throw new Error(`Unsupported snapshot format: ${manifest.format}`);
  }
  if (manifest.version > SNAPSHOT_VERSION) {
    throw new Error(
      `Snapshot version ${manifest.version} is newer than supported ` +
        `(${SNAPSHOT_VERSION}). Upgrade ZAM to import it.`,
    );
  }

  return { manifest, body };
}

/** Parse a snapshot and verify its body checksum. Returns the manifest. */
export function verifySnapshot(snapshot: string): SnapshotManifest {
  const { manifest, body } = parseSnapshot(snapshot);
  const actual = sha256Hex(body);
  if (actual !== manifest.checksum) {
    throw new Error("Snapshot is corrupted: checksum mismatch.");
  }
  return manifest;
}

/**
 * Restore a snapshot into `db`. The database must already carry the current
 * schema (open it with `initialize: true`). Refuses to overwrite a non-empty
 * database unless `force` is set, and verifies row counts inside the
 * transaction so any mismatch rolls the whole restore back.
 *
 * A team library takes no snapshot with personal habits in it (ADR 2026-12-22
 * Decision 6), and refuses before it deletes a row or runs the body. The
 * manifest answers that: a body with more rows than its manifest names fails
 * the count below and is rolled back.
 */
export async function importSnapshot(
  db: Database,
  snapshot: string,
  options: { force?: boolean } = {},
): Promise<ImportResult> {
  const { manifest, body } = parseSnapshot(snapshot);
  const actual = sha256Hex(body);
  if (actual !== manifest.checksum) {
    throw new Error("Snapshot is corrupted: checksum mismatch.");
  }

  return db.transaction(async (tx) => {
    let existing = 0;
    for (const table of SNAPSHOT_TABLES) {
      existing += await countRows(tx, table);
    }
    if (existing > 0 && !options.force) {
      throw new Error(
        `Target database already holds ${existing} row(s). ` +
          "Pass force to overwrite it.",
      );
    }

    // Asked after the first query: a lazily opened handle does not know its
    // dialect before that.
    const personalOnly: readonly string[] =
      dialectOf(db) === "postgres" ? PERSONAL_ONLY_TABLES : [];
    const personalRows = personalOnly.reduce(
      (sum, table) => sum + (manifest.tables[table] ?? 0),
      0,
    );
    if (personalRows > 0) {
      throw new Error(
        "This snapshot holds personal habits. They belong in a personal " +
          "library, not in the team library. Nothing was changed.",
      );
    }

    if (options.force) {
      for (const table of [...SNAPSHOT_TABLES].reverse()) {
        // Always empty here, and no team role may write them.
        if (personalOnly.includes(table)) continue;
        await tx.exec(`DELETE FROM ${table};`);
      }
    }

    if (body.trim().length > 0) {
      await tx.exec(body);
    }

    const tables: Record<string, number> = {};
    let total = 0;
    for (const table of SNAPSHOT_TABLES) {
      const count = await countRows(tx, table);
      tables[table] = count;
      total += count;

      const expected = manifest.tables[table] ?? 0;
      if (count !== expected) {
        throw new Error(
          `Restore verification failed for ${table}: ` +
            `expected ${expected} row(s), found ${count}.`,
        );
      }
    }

    return { tables, total };
  });
}
