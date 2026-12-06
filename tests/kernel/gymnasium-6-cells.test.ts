import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  type Database,
  enrolBundledCell,
  findBundledCellsForScope,
  getBundledCell,
  getBundledCellEnrolment,
  getBundledCellsWithStatus,
  getBundledCellTile,
  isBundledCellInstalled,
  listBundledCells,
  openDatabase,
} from "../../src/kernel/index.js";

// Mathematik 6 moved to zam-academy:mathematik-gymnasium-6, and (from 0.71.0)
// Natur und Technik 6 Informatik to zam-academy:informatik-gymnasium-6; the
// superseded school cells are archived in tests/fixtures/legacy/.
const GYM6_CELL_IDS = [
  "de-by:gymnasium-6-geographie-europa-raeume-wirtschaft-eu",
];
const RETIRED_GYM6_IDS = [
  "de-by:gymnasium-6-natur-technik-informatik-vektorgrafik-texte",
];
const ACADEMY_GYM6_IDS = [
  "zam-academy:biologie-gymnasium-6",
  "zam-academy:deutsch-gymnasium-6",
  "zam-academy:englisch-gymnasium-6",
  "zam-academy:geschichte-gymnasium-6",
  "zam-academy:informatik-gymnasium-6",
  "zam-academy:mathematik-gymnasium-6",
];

describe("Gymnasium Bayern 6 Curriculum Cells (Unterstufe / Orientierungsstufe)", () => {
  let tempDir: string;
  let dbPath: string;
  let db: Database;

  beforeEach(async () => {
    tempDir = mkdtempSync(join(tmpdir(), "zam-gym6-test-"));
    dbPath = join(tempDir, "test.db");
    db = await openDatabase({ dbPath });
  });

  afterEach(async () => {
    await db.close();
    rmSync(tempDir, { recursive: true, force: true });
  });

  it("lists all remaining Gymnasium 6 school cells and their Academy courses", () => {
    const cells = listBundledCells();
    expect(cells.length).toBeGreaterThanOrEqual(86);

    for (const cellId of GYM6_CELL_IDS) {
      const cell = cells.find((c) => c.id === cellId);
      expect(
        cell,
        `Cell ${cellId} should be present in bundled cells`,
      ).toBeDefined();
      expect(cell?.gradeLabel).toContain("Gymnasium");
      expect(cell?.atomCount).toBe(4);
      expect(cell?.inScopeAtomIds.length).toBe(4);
    }
    for (const cellId of ACADEMY_GYM6_IDS) {
      expect(
        cells.find((c) => c.id === cellId),
        `Academy cell ${cellId} should be present`,
      ).toBeDefined();
    }
  });

  it("finds all Grade 6 Gymnasium cells using findBundledCellsForScope", () => {
    const gym6Cells = findBundledCellsForScope({
      provider: "lehrplanplus-bayern",
      schoolType: "gymnasium",
      grade: 6,
    });
    expect(gym6Cells.length).toBeGreaterThanOrEqual(
      GYM6_CELL_IDS.length + ACADEMY_GYM6_IDS.length,
    );
    for (const cellId of [...GYM6_CELL_IDS, ...ACADEMY_GYM6_IDS]) {
      expect(
        gym6Cells.some((c) => c.id === cellId),
        `findBundledCellsForScope should include ${cellId}`,
      ).toBe(true);
    }
  });

  it("no longer bundles or offers the retired school cells", () => {
    const cells = listBundledCells();
    const offered = findBundledCellsForScope({
      provider: "lehrplanplus-bayern",
      schoolType: "gymnasium",
      grade: 6,
    });
    for (const cellId of RETIRED_GYM6_IDS) {
      expect(
        cells.some((c) => c.id === cellId),
        cellId,
      ).toBe(false);
      expect(
        offered.some((c) => c.id === cellId),
        cellId,
      ).toBe(false);
      const file = `de-by-${cellId.slice("de-by:".length)}-kvt.json`;
      expect(
        existsSync(join(__dirname, "../fixtures/legacy", file)),
        file,
      ).toBe(true);
    }
  });

  it("installs and enrols cleanly into Englisch 6 Past Tenses and Present Perfect", async () => {
    const userId = "01K4TESTUSERGYM60000000001";
    const cellId = "zam-academy:englisch-gymnasium-6";

    expect(await isBundledCellInstalled(db, cellId)).toBe(false);

    const res = await enrolBundledCell(db, userId, cellId);
    expect(res.success).toBe(true);
    expect(res.installed).toBe(true);
    expect(res.cardsCreated).toBe(120);
    expect(res.alreadyEnrolled).toBe(false);

    expect(await isBundledCellInstalled(db, cellId)).toBe(true);
    const enrolment = await getBundledCellEnrolment(db, userId, cellId);
    expect(enrolment.installed).toBe(true);
    expect(enrolment.enrolled).toBe(true);
    expect(enrolment.cardCount).toBe(120);
  });

  it("installs and enrols cleanly into Geschichte 6 Rom und Römer in Bayern", async () => {
    const userId = "01K4TESTUSERGYM60000000002";
    const cellId = "zam-academy:geschichte-gymnasium-6";

    const res = await enrolBundledCell(db, userId, cellId);
    expect(res.success).toBe(true);
    expect(res.cardsCreated).toBe(72);

    const histAtoms = (await db
      .prepare(
        "SELECT a.id, a.title, a.slug FROM learning_atoms a WHERE a.slug = 'gg6-provinzen-bayern-limes'",
      )
      .all()) as Array<{ id: string; title: string; slug: string }>;
    expect(histAtoms).toHaveLength(1);
  });

  it("supports simultaneous enrolment in all remaining Grade 6 Gymnasium school cells without conflict", async () => {
    const userId = "01K4TESTUSERALLGYM60000001";

    let totalCardsCreated = 0;
    for (const cellId of GYM6_CELL_IDS) {
      const res = await enrolBundledCell(db, userId, cellId);
      expect(res.success).toBe(true);
      expect(res.installed).toBe(true);
      totalCardsCreated += res.cardsCreated;
    }

    expect(totalCardsCreated).toBe(GYM6_CELL_IDS.length * 8);

    const statuses = await getBundledCellsWithStatus(db, userId);
    const gym6Statuses = statuses.filter((s) => GYM6_CELL_IDS.includes(s.id));
    expect(gym6Statuses.length).toBe(GYM6_CELL_IDS.length);
    for (const status of gym6Statuses) {
      expect(status.installed).toBe(true);
      expect(status.enrolled).toBe(true);
      expect(status.cardCount).toBe(8);
    }
  });
});
