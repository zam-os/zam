import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildAcademyFacet,
  enrolBundledCell,
  ensureCard,
  ensureSchemaAndMigrations,
  evaluateRating,
  findBundledCellsForScope,
  getBundledCellTile,
  installKvtTile,
  type KvtTile,
  openDatabase,
} from "../../src/kernel/index.js";

const courses = [
  [
    "biologie-bos-12",
    "bos",
    [12],
    ["biologie"],
    "biologie",
    "2026.12.0",
    41,
    123,
  ],
  [
    "biologie-bos-13",
    "bos",
    [13],
    ["biologie"],
    "biologie",
    "2026.12.0",
    41,
    123,
  ],
  [
    "biologie-fos-11",
    "fos",
    [11],
    ["biologie"],
    "biologie",
    "2026.12.0",
    34,
    102,
  ],
  [
    "biologie-fos-12",
    "fos",
    [12],
    ["biologie"],
    "biologie",
    "2026.12.0",
    29,
    87,
  ],
  [
    "biologie-fos-13",
    "fos",
    [13],
    ["biologie"],
    "biologie",
    "2026.12.0",
    41,
    123,
  ],
  [
    "biologie-gymnasium-12",
    "gymnasium",
    [12],
    ["biologie"],
    "biologie",
    "2026.12.1",
    58,
    174,
  ],
  [
    "biologie-gymnasium-13",
    "gymnasium",
    [13],
    ["biologie"],
    "biologie",
    "2026.12.1",
    55,
    165,
  ],
  ["chemie-bos-12", "bos", [12], ["chemie"], "chemie", "2026.12.0", 49, 147],
  ["chemie-bos-13", "bos", [13], ["chemie"], "chemie", "2026.12.0", 36, 72],
  ["chemie-fos-11", "fos", [11], ["chemie"], "chemie", "2026.12.0", 49, 147],
  ["chemie-fos-12", "fos", [12], ["chemie"], "chemie", "2026.12.0", 38, 114],
  ["chemie-fos-13", "fos", [13], ["chemie"], "chemie", "2026.12.0", 36, 72],
  [
    "chemie-gymnasium-11",
    "gymnasium",
    [11],
    ["chemie"],
    "chemie",
    "2026.12.1",
    31,
    94,
  ],
  [
    "chemie-gymnasium-12",
    "gymnasium",
    [12],
    ["chemie"],
    "chemie",
    "0.0.1",
    44,
    132,
  ],
  [
    "chemie-gymnasium-13",
    "gymnasium",
    [13],
    ["chemie"],
    "chemie",
    "0.0.1",
    39,
    82,
  ],
  ["deutsch-bos-12", "bos", [12], ["deutsch"], "deutsch", "2026.12.0", 63, 126],
  ["deutsch-bos-13", "bos", [13], ["deutsch"], "deutsch", "2026.12.0", 26, 52],
  ["deutsch-fos-11", "fos", [11], ["deutsch"], "deutsch", "2026.12.2", 59, 118],
  ["deutsch-fos-12", "fos", [12], ["deutsch"], "deutsch", "2026.12.0", 63, 126],
  ["deutsch-fos-13", "fos", [13], ["deutsch"], "deutsch", "2026.12.0", 25, 50],
  [
    "deutsch-gymnasium-11",
    "gymnasium",
    [11],
    ["deutsch"],
    "deutsch",
    "2026.12.1",
    50,
    100,
  ],
  [
    "deutsch-gymnasium-12",
    "gymnasium",
    [12, 13],
    ["deutsch"],
    "deutsch",
    "2026.12.1",
    63,
    126,
  ],
  [
    "englisch-bos-12",
    "bos",
    [12],
    ["englisch"],
    "englisch",
    "2026.12.1",
    44,
    88,
  ],
  [
    "englisch-bos-13",
    "bos",
    [13],
    ["englisch"],
    "englisch",
    "2026.12.1",
    42,
    84,
  ],
  [
    "englisch-fos-11",
    "fos",
    [11],
    ["englisch"],
    "englisch",
    "2026.12.1",
    39,
    78,
  ],
  [
    "englisch-fos-12",
    "fos",
    [12],
    ["englisch"],
    "englisch",
    "2026.12.1",
    39,
    78,
  ],
  [
    "englisch-fos-13",
    "fos",
    [13],
    ["englisch"],
    "englisch",
    "2026.12.1",
    42,
    84,
  ],
  [
    "englisch-gymnasium-11",
    "gymnasium",
    [11],
    ["englisch"],
    "englisch",
    "2026.12.1",
    46,
    93,
  ],
  [
    "englisch-gymnasium-12",
    "gymnasium",
    [12, 13],
    ["englisch"],
    "englisch",
    "2026.12.0",
    58,
    116,
  ],
  [
    "franzoesisch-bos-12",
    "bos",
    [12],
    ["franzoesisch"],
    "franzoesisch",
    "2026.12.0",
    75,
    150,
  ],
  [
    "franzoesisch-bos-13",
    "bos",
    [13],
    ["franzoesisch"],
    "franzoesisch",
    "2026.12.0",
    52,
    104,
  ],
  [
    "franzoesisch-fos-11",
    "fos",
    [11],
    ["franzoesisch"],
    "franzoesisch",
    "2026.12.0",
    73,
    146,
  ],
  [
    "franzoesisch-fos-12",
    "fos",
    [12],
    ["franzoesisch"],
    "franzoesisch",
    "2026.12.0",
    87,
    174,
  ],
  [
    "franzoesisch-fos-13",
    "fos",
    [13],
    ["franzoesisch"],
    "franzoesisch",
    "2026.12.0",
    68,
    136,
  ],
  [
    "franzoesisch-gymnasium-11",
    "gymnasium",
    [11],
    ["franzoesisch"],
    "franzoesisch",
    "2026.12.1",
    56,
    112,
  ],
  [
    "franzoesisch-gymnasium-12",
    "gymnasium",
    [12],
    ["franzoesisch"],
    "franzoesisch",
    "2026.12.1",
    59,
    118,
  ],
  [
    "franzoesisch-gymnasium-13",
    "gymnasium",
    [13],
    ["franzoesisch"],
    "franzoesisch",
    "2026.12.1",
    51,
    102,
  ],
  [
    "geographie-gymnasium-11",
    "gymnasium",
    [11],
    ["geographie"],
    "geographie",
    "2026.12.1",
    28,
    56,
  ],
  [
    "geographie-gymnasium-12",
    "gymnasium",
    [12],
    ["geographie"],
    "geographie",
    "2026.12.0",
    28,
    56,
  ],
  [
    "geographie-gymnasium-13",
    "gymnasium",
    [13],
    ["geographie"],
    "geographie",
    "2026.12.0",
    33,
    66,
  ],
  [
    "geschichte-fos-11",
    "fos",
    [11],
    ["geschichte"],
    "geschichte",
    "2026.12.0",
    29,
    87,
  ],
  [
    "geschichte-gymnasium-11",
    "gymnasium",
    [11],
    ["geschichte"],
    "geschichte",
    "2026.12.0",
    15,
    45,
  ],
  [
    "geschichte-gymnasium-12",
    "gymnasium",
    [12],
    ["geschichte"],
    "geschichte",
    "2026.12.0",
    30,
    60,
  ],
  [
    "geschichte-gymnasium-13",
    "gymnasium",
    [13],
    ["geschichte"],
    "geschichte",
    "2026.12.0",
    26,
    52,
  ],
  ["gpug-bos-12", "bos", [12], ["gpug-bos"], "gpug-bos", "2026.12.0", 43, 129],
  ["gpug-bos-13", "bos", [13], ["gpug-bos"], "gpug-bos", "2026.12.0", 33, 99],
  ["gpug-fos-13", "fos", [13], ["gpug-fos"], "gpug-fos", "2026.12.0", 33, 99],
  [
    "informatik-bos-12",
    "bos",
    [12],
    ["informatik"],
    "informatik",
    "2026.12.0",
    32,
    96,
  ],
  [
    "informatik-bos-13",
    "bos",
    [13],
    ["informatik"],
    "informatik",
    "2026.12.0",
    43,
    131,
  ],
  [
    "informatik-fos-12",
    "fos",
    [12],
    ["informatik"],
    "informatik",
    "2026.12.0",
    43,
    129,
  ],
  [
    "informatik-fos-13",
    "fos",
    [13],
    ["informatik"],
    "informatik",
    "2026.12.0",
    43,
    131,
  ],
  [
    "informatik-gymnasium-12",
    "gymnasium",
    [12],
    ["informatik"],
    "informatik",
    "2026.12.2",
    28,
    58,
  ],
  [
    "informatik-gymnasium-13",
    "gymnasium",
    [13],
    ["informatik"],
    "informatik",
    "2026.12.2",
    25,
    50,
  ],
  ["kit-fos-11", "fos", [11], ["kit"], "kit", "2026.12.0", 28, 84],
  [
    "latein-gymnasium-11",
    "gymnasium",
    [11],
    ["latein"],
    "latein",
    "2026.12.1",
    41,
    123,
  ],
  [
    "latein-gymnasium-12",
    "gymnasium",
    [12],
    ["latein"],
    "latein",
    "2026.12.1",
    24,
    48,
  ],
  [
    "latein-gymnasium-13",
    "gymnasium",
    [13],
    ["latein"],
    "latein",
    "2026.12.1",
    24,
    48,
  ],
  [
    "mathematik-bos-12",
    "bos",
    [12],
    ["mathematik"],
    "mathematik",
    "2026.12.0",
    78,
    234,
  ],
  [
    "mathematik-bos-13",
    "bos",
    [13],
    ["mathematik"],
    "mathematik",
    "2026.12.0",
    51,
    153,
  ],
  [
    "mathematik-fos-11",
    "fos",
    [11],
    ["mathematik"],
    "mathematik",
    "2026.12.0",
    52,
    156,
  ],
  [
    "mathematik-fos-12",
    "fos",
    [12],
    ["mathematik"],
    "mathematik",
    "2026.12.0",
    48,
    144,
  ],
  [
    "mathematik-fos-13",
    "fos",
    [13],
    ["mathematik"],
    "mathematik",
    "2026.12.0",
    44,
    132,
  ],
  ["physik-bos-12", "bos", [12], ["physik"], "physik", "2026.12.0", 52, 156],
  ["physik-bos-13", "bos", [13], ["physik"], "physik", "2026.12.0", 56, 168],
  ["physik-fos-12", "fos", [12], ["physik"], "physik", "2026.12.0", 32, 96],
  ["physik-fos-13", "fos", [13], ["physik"], "physik", "2026.12.0", 41, 123],
  [
    "physik-gymnasium-12",
    "gymnasium",
    [12],
    ["physik"],
    "physik",
    "0.0.1",
    42,
    126,
  ],
  [
    "physik-gymnasium-13",
    "gymnasium",
    [13],
    ["physik"],
    "physik",
    "0.0.1",
    50,
    150,
  ],
  ["politik-fos-12", "fos", [12], ["pug"], "pug", "2026.12.0", 42, 84],
  [
    "politik-gymnasium-11",
    "gymnasium",
    [11],
    ["pug"],
    "pug",
    "2026.12.0",
    42,
    84,
  ],
  [
    "politik-gymnasium-12",
    "gymnasium",
    [12],
    ["pug"],
    "pug",
    "2026.12.0",
    48,
    96,
  ],
  [
    "politik-gymnasium-13",
    "gymnasium",
    [13],
    ["pug"],
    "pug",
    "2026.12.0",
    39,
    78,
  ],
  [
    "wirtschaft-bos-12",
    "bos",
    [12],
    ["bwl", "vwl"],
    "wirtschaft",
    "2026.12.0",
    62,
    186,
  ],
  [
    "wirtschaft-bos-13",
    "bos",
    [13],
    ["bwl", "bwr", "vwl"],
    "wirtschaft",
    "2026.12.0",
    58,
    174,
  ],
  [
    "wirtschaft-fos-11",
    "fos",
    [11],
    ["bwl", "vwl"],
    "wirtschaft",
    "2026.12.0",
    35,
    70,
  ],
  [
    "wirtschaft-fos-12",
    "fos",
    [12],
    ["bwl", "vwl"],
    "wirtschaft",
    "2026.12.0",
    32,
    96,
  ],
  [
    "wirtschaft-fos-13",
    "fos",
    [13],
    ["bwl", "bwr", "vwl"],
    "wirtschaft",
    "2026.12.0",
    58,
    174,
  ],
  [
    "wirtschaft-recht-gymnasium-11",
    "gymnasium",
    [11],
    ["wirtschaft-und-recht"],
    "wirtschaft",
    "2026.12.0",
    43,
    129,
  ],
  [
    "wirtschaft-recht-gymnasium-12",
    "gymnasium",
    [12],
    ["wirtschaft-und-recht"],
    "wirtschaft",
    "2026.12.0",
    32,
    65,
  ],
  [
    "wirtschaft-recht-gymnasium-13",
    "gymnasium",
    [13],
    ["wirtschaft-und-recht"],
    "wirtschaft",
    "2026.12.0",
    34,
    68,
  ],
] as const;

interface LegacyMapping {
  status: string;
  sources: Array<{
    file?: string;
    fixture?: string;
    path?: string;
    sha256: string;
  }>;
  rows: Array<{
    de_by_id: string;
    action: "replace" | "retire-with-cell" | "keep-active";
    academy_slug: string | null;
  }>;
}

const fixtures = join(__dirname, "../fixtures");

function readMapping(app: string): LegacyMapping {
  const file = join(
    fixtures,
    "legacy",
    `zam-academy-${app}-replaces-de-by.json`,
  );
  if (!existsSync(file)) return { status: "", sources: [], rows: [] };
  return JSON.parse(readFileSync(file, "utf8"));
}

// The same source can occur in adjacent grades. A later explicit
// retirement also applies to the earlier course's keep-active rows.
const retiredWithCell = new Set(
  courses.flatMap(([app]) =>
    readMapping(app)
      .rows.filter((row) => row.action === "retire-with-cell")
      .map((row) => row.de_by_id),
  ),
);

it("has one approved successor per transfer and four separate retirements", () => {
  const transfers = [
    ...courses.map(([app]) => app),
    "physik-gymnasium-11",
  ].flatMap((app) =>
    readMapping(app)
      .rows.filter((row) => row.action === "replace")
      .map((row) => row.de_by_id),
  );
  expect(transfers).toHaveLength(65);
  expect(retiredWithCell.size).toBe(4);
  expect(new Set([...transfers, ...retiredWithCell]).size).toBe(69);
});

describe.each(courses)(
  "ZAM Academy %s in 0.72.0",
  (app, schoolType, grades, subjects, academySubject, version, lessonCount, itemCount) => {
    const id = `zam-academy:${app}`;

    it("discovers the published course at its curriculum grades with valid lesson links", () => {
      const tile = getBundledCellTile(id)!;
      const items = tile.atoms.flatMap((atom) => atom.practice_items);
      expect(tile.version).toBe(version);
      expect(tile.atoms).toHaveLength(lessonCount);
      expect(items).toHaveLength(itemCount);
      for (const subject of subjects) {
        for (const grade of [11, 12, 13]) {
          const offered = findBundledCellsForScope({
            provider: "lehrplanplus-bayern",
            schoolType,
            grade,
            subject,
          }).map((cell) => cell.id);
          expect(offered.includes(id)).toBe(grades.some((g) => g === grade));
        }
      }
      expect(buildAcademyFacet({ id, appUrl: null }, null, tile)).toMatchObject(
        {
          fach: academySubject,
          grades,
          school: schoolType,
        },
      );
      for (const item of items) {
        const link = new URL(item.source_link!);
        expect(link.origin).toBe("https://academy.zam-os.org");
        expect(link.pathname).toBe(`/${app}/`);
        expect(link.hash).toMatch(/^#lesson=[a-z0-9-]+$/);
      }
    });

    it("enrols the course and preserves every mapped review history", async () => {
      const tile = getBundledCellTile(id)!;
      const items = tile.atoms.flatMap((atom) => atom.practice_items);
      const mapping = readMapping(app);
      const approvedReplacements = new Map<string, string>();
      const approvedRetirements: string[] = [];
      for (const row of mapping.rows) {
        if (row.action === "keep-active") continue;
        expect(mapping.status).toBe("approved");
        if (row.action === "retire-with-cell")
          approvedRetirements.push(row.de_by_id);
        if (row.action === "replace") {
          const successor = items.find(
            (item) => item.slug === row.academy_slug,
          );
          expect(successor, row.academy_slug ?? undefined).toBeDefined();
          approvedReplacements.set(row.de_by_id, successor!.id);
        }
      }
      expect(
        items
          .flatMap((item) =>
            (item.replaces ?? []).map((oldId) => [oldId, item.id]),
          )
          .sort(),
      ).toEqual([...approvedReplacements].sort());
      expect(tile.retired_items ?? []).toEqual([]);

      const dir = mkdtempSync(join(tmpdir(), "zam-072-academy-"));
      const db = await openDatabase({
        dbPath: join(dir, "library.db"),
        useConfiguredCloud: false,
      });
      const userId = "release-test";
      try {
        for (const source of mapping.sources) {
          const file = basename(
            (source.file ?? source.fixture ?? source.path)!,
          );
          const bundled = join(fixtures, "curriculum", file);
          const bytes = readFileSync(
            existsSync(bundled) ? bundled : join(fixtures, "legacy", file),
          );
          expect(createHash("sha256").update(bytes).digest("hex")).toBe(
            source.sha256,
          );
          await installKvtTile(
            db,
            JSON.parse(bytes.toString("utf8")) as KvtTile,
          );
        }
        for (const row of mapping.rows) {
          const card = await ensureCard(db, row.de_by_id, userId);
          await evaluateRating(db, {
            cardId: card.id,
            tokenId: row.de_by_id,
            userId,
            rating: 3,
            answerFormat: "recall",
          });
        }
        const reviews = db.prepare("SELECT * FROM review_logs ORDER BY id");
        const cards = db.prepare(
          "SELECT * FROM cards WHERE reps > 0 ORDER BY id",
        );
        const rebind = (rows: unknown[]) =>
          (rows as Array<{ token_id: string }>).map((row) => ({
            ...row,
            token_id: approvedReplacements.get(row.token_id) ?? row.token_id,
          }));
        const expectedReviews = rebind(await reviews.all());
        const expectedCards = rebind(await cards.all());
        if (mapping.sources.length) {
          // Simulate reopening a 0.71 library before taking any new course.
          await db.exec(
            "UPDATE zam_schema_version SET version = 51 WHERE singleton = 1",
          );
          await ensureSchemaAndMigrations(db);
          for (const id of approvedRetirements) {
            expect(
              await db
                .prepare("SELECT editorial_state FROM tokens WHERE id = ?")
                .get(id),
            ).toEqual({ editorial_state: "deprecated" });
          }
        }
        const first = await enrolBundledCell(db, userId, id);
        expect(first.cardsReused).toBe(approvedReplacements.size);
        let created = first.cardsCreated;
        const newItems = itemCount - approvedReplacements.size;
        while (created < newItems) {
          const next = await enrolBundledCell(db, userId, id);
          expect(next.cardsCreated).toBeGreaterThan(0);
          created += next.cardsCreated;
        }
        expect(created).toBe(newItems);
        expect(await reviews.all()).toEqual(expectedReviews);
        expect(await cards.all()).toEqual(expectedCards);
        const editorialState = db.prepare(
          "SELECT editorial_state FROM tokens WHERE id = ?",
        );
        for (const row of mapping.rows) {
          if (row.action === "replace") continue;
          expect(await editorialState.get(row.de_by_id)).toEqual({
            editorial_state: retiredWithCell.has(row.de_by_id)
              ? "deprecated"
              : "published",
          });
        }
      } finally {
        await db.close();
        rmSync(dir, { recursive: true, force: true });
      }
    });
  },
);
