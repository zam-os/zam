import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  type Database,
  enrolBundledCell,
  findBundledCellsForScope,
  getBundledCellsWithStatus,
  getBundledCellTile,
  getTokenById,
  listBundledCells,
  openDatabase,
} from "../../src/kernel/index.js";

// Mathematik 7 moved to zam-academy:mathematik-gymnasium-7; from 0.71.0 the
// other Grade 7 subjects with an Academy course retire their school cells too.
// The superseded cells are archived in tests/fixtures/legacy/.
const GYM7_CELL_IDS = [
  "de-by:gymnasium-7-biologie-sinnesorgane-auge-ohr-nervensystem-skelett",
];
const RETIRED_GYM7_IDS = [
  "de-by:gymnasium-7-physik-optik-lichtbrechung-totalreflexion-linsen",
  "de-by:gymnasium-7-physik-mechanik-kraefte-masse-dichte-druck",
  "de-by:gymnasium-7-informatik-objektorientierung-hypertext-datenstrukturen",
  "de-by:gymnasium-7-deutsch-konjunktiv-indirekte-rede-passiv-syntax",
  "de-by:gymnasium-7-deutsch-texte-inhaltsangabe-ballade-interpretation",
  "de-by:gymnasium-7-englisch-grammar-present-perfect-modals-conditionals",
  "de-by:gymnasium-7-latein-aci-partizipialkonstruktionen-deklinationen",
  "de-by:gymnasium-7-franzoesisch-passe-compose-relativsaetze-verneinung",
  "de-by:gymnasium-7-geographie-europa-naturraeume-klima-plattentektonik",
  "de-by:gymnasium-7-geschichte-mittelalter-frankenreich-staedte-kreuzzuege-reformation",
];
const ACADEMY_GYM7_IDS = [
  "zam-academy:deutsch-gymnasium-7",
  "zam-academy:englisch-2fs-gymnasium-7",
  "zam-academy:englisch-gymnasium-7",
  "zam-academy:franzoesisch-2fs-gymnasium-7",
  "zam-academy:franzoesisch-gymnasium-7",
  "zam-academy:geographie-gymnasium-7",
  "zam-academy:geschichte-gymnasium-7",
  "zam-academy:latein-gymnasium-7-l1",
  "zam-academy:latein-gymnasium-7-l2",
  "zam-academy:mathematik-gymnasium-7",
  "zam-academy:nt-gymnasium-7",
  "zam-academy:physik-gymnasium-7",
];

describe("Gymnasium Bayern 7 Curriculum Cells (G9 LehrplanPLUS)", () => {
  let tempDir: string;
  let dbPath: string;
  let db: Database;

  beforeEach(async () => {
    tempDir = mkdtempSync(join(tmpdir(), "zam-gym7-test-"));
    dbPath = join(tempDir, "test.db");
    db = await openDatabase({ dbPath });
  });

  afterEach(async () => {
    await db.close();
    rmSync(tempDir, { recursive: true, force: true });
  });

  it("lists all remaining Gymnasium 7 school cells and the Academy cells", () => {
    const cells = listBundledCells();
    expect(cells.length).toBeGreaterThanOrEqual(122);

    for (const cellId of GYM7_CELL_IDS) {
      const cell = cells.find((c) => c.id === cellId);
      expect(cell, `Cell ${cellId} must be present`).toBeDefined();
      expect(cell?.gradeLabel).toContain("Gymnasium");
      expect(cell?.atomCount).toBeGreaterThanOrEqual(2);
    }
    for (const cellId of ACADEMY_GYM7_IDS) {
      expect(
        cells.find((c) => c.id === cellId),
        `Academy cell ${cellId} must be present`,
      ).toBeDefined();
    }
  });

  it("finds all Grade 7 Gymnasium cells using findBundledCellsForScope", () => {
    const gym7Cells = findBundledCellsForScope({
      provider: "lehrplanplus-bayern",
      schoolType: "gymnasium",
      grade: 7,
    });
    expect(gym7Cells.length).toBeGreaterThanOrEqual(
      GYM7_CELL_IDS.length + ACADEMY_GYM7_IDS.length,
    );
    for (const cellId of [...GYM7_CELL_IDS, ...ACADEMY_GYM7_IDS]) {
      expect(
        gym7Cells.some((c) => c.id === cellId),
        `findBundledCellsForScope should include ${cellId}`,
      ).toBe(true);
    }
  });

  it("no longer bundles or offers the retired school cells", () => {
    const cells = listBundledCells();
    const offered = findBundledCellsForScope({
      provider: "lehrplanplus-bayern",
      schoolType: "gymnasium",
      grade: 7,
    });
    for (const cellId of RETIRED_GYM7_IDS) {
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

  it("installs and enrols cleanly into Academy Mathematik 7 Gymnasium", async () => {
    const user = "learner-gym7-mathe";
    const cellId = "zam-academy:mathematik-gymnasium-7";
    const tile = getBundledCellTile(cellId)!;

    const res = await enrolBundledCell(db, user, cellId);
    expect(res.success).toBe(true);
    expect(res.cardsCreated).toBe(132); // 44 atoms * 3 items

    const firstItem = tile.atoms[0]?.practice_items[0];
    expect(firstItem).toBeDefined();
    const token = await getTokenById(db, firstItem!.id);
    expect(token).toBeDefined();
  });

  it("enrols the remaining Grade 7 Gymnasium school cell", async () => {
    const user = "complete-gym7-candidate";

    let totalCards = 0;
    for (const cellId of GYM7_CELL_IDS) {
      const res = await enrolBundledCell(db, user, cellId);
      expect(res.success).toBe(true);
      totalCards += res.cardsCreated;
    }

    // One school cell: 2 atoms * 2 items = 4 cards
    expect(totalCards).toBe(4);

    const cards = (await db
      .prepare(`SELECT COUNT(*) as count FROM cards WHERE user_id = ?`)
      .get(user)) as { count: number };
    expect(cards.count).toBe(4);

    const statuses = await getBundledCellsWithStatus(db, user);
    const gym7Statuses = statuses.filter((s) => GYM7_CELL_IDS.includes(s.id));
    expect(gym7Statuses.length).toBe(GYM7_CELL_IDS.length);
    for (const status of gym7Statuses) {
      expect(status.installed).toBe(true);
      expect(status.enrolled).toBe(true);
    }
  });
});
