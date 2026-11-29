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
    "chemie-gymnasium-8",
    "gymnasium",
    8,
    "chemie",
    "chemie",
    "2026.11.1",
    39,
    117,
  ],
  [
    "deutsch-gymnasium-8",
    "gymnasium",
    8,
    "deutsch",
    "deutsch",
    "2026.11.3",
    42,
    84,
  ],
  [
    "englisch-2fs-gymnasium-6",
    "gymnasium",
    6,
    "englisch-2fs",
    "englisch-2fs",
    "2026.11.1",
    43,
    129,
  ],
  [
    "englisch-2fs-gymnasium-7",
    "gymnasium",
    7,
    "englisch-2fs",
    "englisch-2fs",
    "2026.11.2",
    37,
    74,
  ],
  [
    "englisch-2fs-gymnasium-8",
    "gymnasium",
    8,
    "englisch-2fs",
    "englisch-2fs",
    "2026.11.1",
    40,
    120,
  ],
  [
    "englisch-gymnasium-7",
    "gymnasium",
    7,
    "englisch",
    "englisch",
    "2026.11.1",
    44,
    132,
  ],
  [
    "englisch-mittelschule-7",
    "mittelschule",
    7,
    "englisch",
    "englisch",
    "2026.11.1",
    35,
    105,
  ],
  [
    "franzoesisch-2fs-gymnasium-6",
    "gymnasium",
    6,
    "franzoesisch-2fs",
    "franzoesisch-2fs",
    "2026.11.1",
    46,
    138,
  ],
  [
    "franzoesisch-2fs-gymnasium-7",
    "gymnasium",
    7,
    "franzoesisch-2fs",
    "franzoesisch-2fs",
    "2026.11.1",
    39,
    117,
  ],
  [
    "franzoesisch-2fs-gymnasium-8",
    "gymnasium",
    8,
    "franzoesisch-2fs",
    "franzoesisch-2fs",
    "2026.11.1",
    43,
    129,
  ],
  [
    "franzoesisch-gymnasium-6",
    "gymnasium",
    6,
    "franzoesisch",
    "franzoesisch",
    "2026.11.3",
    28,
    84,
  ],
  [
    "franzoesisch-gymnasium-7",
    "gymnasium",
    7,
    "franzoesisch",
    "franzoesisch",
    "2026.11.3",
    29,
    87,
  ],
  [
    "geographie-realschule-7",
    "realschule",
    7,
    "geographie",
    "geographie",
    "2026.11.1",
    32,
    64,
  ],
  [
    "geschichte-gymnasium-8",
    "gymnasium",
    8,
    "geschichte",
    "geschichte",
    "2026.11.2",
    25,
    75,
  ],
  ["gpg-mittelschule-8", "mittelschule", 8, "gpg", "gpg", "2026.11.1", 32, 64],
  [
    "informatik-mittelschule-7",
    "mittelschule",
    7,
    "informatik",
    "informatik",
    "2026.11.1",
    12,
    36,
  ],
  [
    "latein-gymnasium-5",
    "gymnasium",
    5,
    "latein",
    "latein",
    "2026.11.1",
    44,
    132,
  ],
  [
    "latein-gymnasium-6",
    "gymnasium",
    6,
    "latein",
    "latein",
    "2026.11.1",
    44,
    132,
  ],
  [
    "latein-gymnasium-6-l2",
    "gymnasium",
    6,
    "latein",
    "latein-2fs",
    "2026.11.1",
    40,
    120,
  ],
  [
    "latein-gymnasium-7-l1",
    "gymnasium",
    7,
    "latein",
    "latein",
    "2026.11.2",
    36,
    108,
  ],
  [
    "latein-gymnasium-8-l2",
    "gymnasium",
    8,
    "latein",
    "latein-2fs",
    "2026.11.1",
    49,
    147,
  ],
  [
    "physik-gymnasium-8",
    "gymnasium",
    8,
    "physik",
    "physik",
    "2026.11.2",
    20,
    60,
  ],
  ["politik-gymnasium-8", "gymnasium", 8, "pug", "pug", "2026.11.0", 44, 88],
  [
    "wirtschaft-mittelschule-7",
    "mittelschule",
    7,
    "wib",
    "wirtschaft",
    "2026.11.1",
    30,
    60,
  ],
  [
    "wirtschaft-mittelschule-8",
    "mittelschule",
    8,
    "wib",
    "wirtschaft",
    "2026.11.1",
    31,
    62,
  ],
  [
    "wirtschaft-recht-gymnasium-8",
    "gymnasium",
    8,
    "wirtschaft-und-recht",
    "wirtschaft",
    "2026.11.0",
    45,
    109,
  ],
  [
    "wirtschaft-recht-realschule-8",
    "realschule",
    8,
    "wirtschaft-und-recht",
    "wirtschaft",
    "2026.11.2",
    44,
    117,
  ],
  [
    "geographie-gymnasium-10",
    "gymnasium",
    10,
    "geographie",
    "geographie",
    "2026.11.2",
    30,
    60,
  ],
  [
    "geschichte-gymnasium-7",
    "gymnasium",
    7,
    "geschichte",
    "geschichte",
    "2026.11.2",
    41,
    82,
  ],
  [
    "latein-gymnasium-7-l2",
    "gymnasium",
    7,
    "latein",
    "latein-2fs",
    "2026.11.2",
    40,
    120,
  ],
  [
    "latein-gymnasium-8-l1",
    "gymnasium",
    8,
    "latein",
    "latein",
    "2026.11.2",
    40,
    120,
  ],
  [
    "mathematik-gymnasium-8",
    "gymnasium",
    8,
    "mathematik",
    "mathematik",
    "2026.11.2",
    42,
    126,
  ],
  [
    "franzoesisch-gymnasium-8",
    "gymnasium",
    8,
    "franzoesisch",
    "franzoesisch",
    "2026.11.1",
    41,
    123,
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
  "ZAM Academy %s in 0.70.0",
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
      // The Chemistry package also covers the introductory course in Grade 9.
      const grades = app === "chemie-gymnasium-8" ? [8, 9] : [grade];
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

      const dir = mkdtempSync(join(tmpdir(), "zam-070-academy-"));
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

it("retains the Grade 6 French second-language item IDs from ZAM 0.69.0", () => {
  const tile = getBundledCellTile("zam-academy:franzoesisch-2fs-gymnasium-6")!;
  const itemIds = tile.atoms
    .flatMap((atom) => atom.practice_items.map((item) => item.id))
    .sort();
  expect(createHash("sha256").update(itemIds.join("\n")).digest("hex")).toBe(
    "3d5b3226a5c61c5da833115012c2afea030458444be5b901728a09cf59111af2",
  );
});

it.each([
  ["englisch-gymnasium-7", "englisch-mittelschule-7"],
  ["englisch-mittelschule-7", "englisch-gymnasium-7"],
])(
  "installs and updates %s and %s despite a shared published slug",
  async (first, second) => {
    const tiles = [first, second].map((app) =>
      structuredClone(getBundledCellTile(`zam-academy:${app}`)!),
    );
    const slug = "e7-advice-check";
    const [firstItem, secondItem] = tiles.map(
      (tile) =>
        tile.atoms
          .flatMap((atom) => atom.practice_items)
          .find((item) => item.slug === slug)!,
    );
    expect(firstItem.id).not.toBe(secondItem.id);
    const db = await openDatabase({
      dbPath: ":memory:",
      initialize: true,
      useConfiguredCloud: false,
    });
    const userId = "release-test";
    try {
      for (const [index, item] of [firstItem, secondItem].entries()) {
        await installKvtTile(db, tiles[index]);
        const card = await ensureCard(db, item.id, userId);
        await evaluateRating(db, {
          cardId: card.id,
          tokenId: item.id,
          userId,
          rating: 3,
          answerFormat: "recall",
        });
      }
      const secondSlug = `${slug}-${secondItem.id.toLowerCase()}`;
      expect((await getTokenById(db, firstItem.id))?.slug).toBe(slug);
      expect((await getTokenById(db, secondItem.id))?.slug).toBe(secondSlug);
      const reviews = db.prepare("SELECT * FROM review_logs ORDER BY id");
      const before = await reviews.all();
      tiles[1].version = `${tiles[1].version}.1`;
      await installKvtTile(db, tiles[1]);
      expect((await getTokenById(db, secondItem.id))?.slug).toBe(secondSlug);
      expect(await reviews.all()).toEqual(before);
      secondItem.slug = "different-item-address";
      await expect(installKvtTile(db, tiles[1])).rejects.toThrow(
        /Slugs are immutable/,
      );
    } finally {
      await db.close();
    }
  },
);
