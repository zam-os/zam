import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  buildAcademyFacet,
  enrolBundledCell,
  ensureCard,
  evaluateRating,
  findBundledCellsForScope,
  getBundledCellTile,
  getTokenById,
  installKvtTile,
  type KvtTile,
  openDatabase,
} from "../../src/kernel/index.js";

const courses = [
  [
    "biologie-gymnasium-10",
    "gymnasium",
    10,
    "biologie",
    "biologie",
    "2026.12.1",
    24,
    73,
  ],
  [
    "biologie-gymnasium-8",
    "gymnasium",
    8,
    "biologie",
    "biologie",
    "2026.11.2",
    27,
    81,
  ],
  [
    "biologie-gymnasium-9",
    "gymnasium",
    9,
    "biologie",
    "biologie",
    "2026.12.2",
    32,
    96,
  ],
  [
    "chemie-gymnasium-10",
    "gymnasium",
    10,
    "chemie",
    "chemie",
    "2026.12.2",
    38,
    115,
  ],
  [
    "chemie-gymnasium-9",
    "gymnasium",
    9,
    "chemie",
    "chemie",
    "2026.12.1",
    35,
    105,
  ],
  [
    "deutsch-gymnasium-10",
    "gymnasium",
    10,
    "deutsch",
    "deutsch",
    "2026.12.1",
    55,
    110,
  ],
  [
    "deutsch-gymnasium-9",
    "gymnasium",
    9,
    "deutsch",
    "deutsch",
    "2026.11.2",
    49,
    99,
  ],
  [
    "deutsch-mittelschule-10",
    "mittelschule",
    10,
    "deutsch",
    "deutsch",
    "2026.12.1",
    41,
    82,
  ],
  [
    "deutsch-mittelschule-9",
    "mittelschule",
    9,
    "deutsch",
    "deutsch",
    "2026.12.1",
    35,
    70,
  ],
  [
    "englisch-2fs-gymnasium-9",
    "gymnasium",
    9,
    "englisch-2fs",
    "englisch-2fs",
    "2026.12.1",
    40,
    120,
  ],
  [
    "englisch-gymnasium-10",
    "gymnasium",
    10,
    "englisch",
    "englisch",
    "2026.12.1",
    45,
    92,
  ],
  [
    "englisch-gymnasium-8",
    "gymnasium",
    8,
    "englisch",
    "englisch",
    "2026.11.1",
    35,
    70,
  ],
  [
    "englisch-gymnasium-9",
    "gymnasium",
    9,
    "englisch",
    "englisch",
    "2026.11.1",
    44,
    88,
  ],
  [
    "englisch-mittelschule-10",
    "mittelschule",
    10,
    "englisch",
    "englisch",
    "2026.12.1",
    36,
    72,
  ],
  [
    "englisch-mittelschule-8",
    "mittelschule",
    8,
    "englisch",
    "englisch",
    "2026.11.1",
    36,
    72,
  ],
  [
    "englisch-mittelschule-9",
    "mittelschule",
    9,
    "englisch",
    "englisch",
    "2026.12.1",
    36,
    72,
  ],
  [
    "franzoesisch-2fs-gymnasium-9",
    "gymnasium",
    9,
    "franzoesisch",
    "franzoesisch-2fs",
    "2026.12.1",
    24,
    72,
  ],
  [
    "franzoesisch-gymnasium-10",
    "gymnasium",
    10,
    "franzoesisch",
    "franzoesisch",
    "2026.12.1",
    68,
    205,
  ],
  [
    "franzoesisch-gymnasium-9",
    "gymnasium",
    9,
    "franzoesisch",
    "franzoesisch",
    "2026.12.2",
    36,
    108,
  ],
  [
    "geographie-mittelschule-10",
    "mittelschule",
    10,
    "gpg",
    "gpg",
    "2026.12.0",
    7,
    14,
  ],
  [
    "geschichte-gymnasium-10",
    "gymnasium",
    10,
    "geschichte",
    "geschichte",
    "2026.12.2",
    16,
    48,
  ],
  [
    "geschichte-gymnasium-9",
    "gymnasium",
    9,
    "geschichte",
    "geschichte",
    "2026.12.2",
    22,
    66,
  ],
  ["gpg-mittelschule-9", "mittelschule", 9, "gpg", "gpg", "2026.12.1", 30, 60],
  [
    "informatik-gymnasium-10",
    "gymnasium",
    10,
    "informatik",
    "informatik",
    "2026.12.1",
    16,
    48,
  ],
  [
    "informatik-gymnasium-11",
    "gymnasium",
    11,
    "informatik",
    "informatik",
    "2026.12.3",
    22,
    44,
  ],
  [
    "informatik-gymnasium-9",
    "gymnasium",
    9,
    "informatik",
    "informatik",
    "2026.12.1",
    19,
    57,
  ],
  [
    "informatik-mittelschule-10",
    "mittelschule",
    10,
    "informatik",
    "informatik",
    "2026.12.1",
    7,
    21,
  ],
  [
    "informatik-mittelschule-8",
    "mittelschule",
    8,
    "informatik",
    "informatik",
    "2026.12.1",
    13,
    39,
  ],
  [
    "informatik-mittelschule-9",
    "mittelschule",
    9,
    "informatik",
    "informatik",
    "2026.12.1",
    12,
    36,
  ],
  [
    "latein-gymnasium-10",
    "gymnasium",
    10,
    "latein",
    "latein",
    "2026.12.2",
    41,
    123,
  ],
  [
    "latein-gymnasium-9-l1",
    "gymnasium",
    9,
    "latein",
    "latein",
    "2026.12.2",
    22,
    66,
  ],
  [
    "mathematik-gymnasium-10",
    "gymnasium",
    10,
    "mathematik",
    "mathematik",
    "2026.12.2",
    22,
    66,
  ],
  [
    "mathematik-gymnasium-9",
    "gymnasium",
    9,
    "mathematik",
    "mathematik",
    "2026.11.1",
    43,
    129,
  ],
  ["nt-mittelschule-10", "mittelschule", 10, "nt", "nt", "2026.12.0", 38, 114],
  ["nt-mittelschule-8", "mittelschule", 8, "nt", "nt", "2026.11.0", 73, 219],
  ["nt-mittelschule-9", "mittelschule", 9, "nt", "nt", "2026.12.0", 48, 144],
  ["physik-fos-11", "fos", 11, "physik", "physik", "2026.12.0", 37, 111],
  [
    "physik-gymnasium-10",
    "gymnasium",
    10,
    "physik",
    "physik",
    "2026.12.2",
    22,
    66,
  ],
  [
    "physik-gymnasium-9",
    "gymnasium",
    9,
    "physik",
    "physik",
    "2026.11.1",
    31,
    93,
  ],
  ["politik-gymnasium-10", "gymnasium", 10, "pug", "pug", "2026.12.0", 30, 60],
  ["politik-gymnasium-9", "gymnasium", 9, "pug", "pug", "2026.12.0", 28, 56],
  [
    "wirtschaft-mittelschule-10",
    "mittelschule",
    10,
    "wib",
    "wirtschaft",
    "2026.12.1",
    22,
    44,
  ],
  [
    "wirtschaft-mittelschule-9",
    "mittelschule",
    9,
    "wib",
    "wirtschaft",
    "2026.12.1",
    39,
    78,
  ],
  [
    "wirtschaft-recht-gymnasium-10",
    "gymnasium",
    10,
    "wirtschaft-und-recht",
    "wirtschaft",
    "2026.12.0",
    56,
    168,
  ],
  [
    "wirtschaft-recht-gymnasium-9",
    "gymnasium",
    9,
    "wirtschaft-und-recht",
    "wirtschaft",
    "2026.12.0",
    21,
    63,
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
    action: "replace" | "retire" | "keep-active";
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

describe.each(courses)(
  "ZAM Academy %s in 0.71.0",
  (app, schoolType, grade, subject, academySubject, version, lessonCount, itemCount) => {
    const id = `zam-academy:${app}`;

    it("discovers the published course at its curriculum grades with valid lesson links", () => {
      const tile = getBundledCellTile(id)!;
      const items = tile.atoms.flatMap((atom) => atom.practice_items);
      const scope = {
        provider: "lehrplanplus-bayern",
        schoolType,
        grade,
        subject,
      };
      expect(tile.version).toBe(version);
      expect(tile.atoms).toHaveLength(lessonCount);
      expect(items).toHaveLength(itemCount);
      expect(findBundledCellsForScope(scope).map((cell) => cell.id)).toContain(
        id,
      );
      const grades = [grade];
      for (const nearbyGrade of [grade - 1, grade + 1]) {
        expect(
          findBundledCellsForScope({ ...scope, grade: nearbyGrade }).some(
            (cell) => cell.id === id,
          ),
        ).toBe(grades.includes(nearbyGrade));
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
        if (row.action === "retire") approvedRetirements.push(row.de_by_id);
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
      expect((tile.retired_items ?? []).map((item) => item.id).sort()).toEqual(
        approvedRetirements.sort(),
      );

      const dir = mkdtempSync(join(tmpdir(), "zam-071-academy-"));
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
            editorial_state:
              row.action === "retire" ? "deprecated" : "published",
          });
        }
      } finally {
        await db.close();
        rmSync(dir, { recursive: true, force: true });
      }
    });
  },
);

it("retires every school cell whose place a bundled Academy course covers", () => {
  const legacy = join(fixtures, "legacy");
  for (const [app, schoolType, grade] of courses) {
    const offered = findBundledCellsForScope({
      provider: "lehrplanplus-bayern",
      schoolType,
      grade,
    }).map((cell) => cell.id);
    const subject = app.split("-")[0];
    expect(
      offered.filter(
        (cellId) =>
          cellId.startsWith(`de-by:${schoolType}-${grade}-${subject}-`) ||
          (subject === "informatik" &&
            cellId.startsWith(`de-by:${schoolType}-${grade}-natur-technik-`)),
      ),
      app,
    ).toEqual([]);
  }
  for (const retired of [
    "de-by-gymnasium-9-mathematik-quadratische-funktionen-pythagoras-trigonometrie-kvt.json",
    "de-by-gymnasium-10-physik-kreisbewegung-gravitation-kepler-gesetze-kvt.json",
    "de-by-gymnasium-11-informatik-datenbanken-normalisierung-sql-joins-acid-kvt.json",
  ]) {
    expect(existsSync(join(legacy, retired)), retired).toBe(true);
  }
});
