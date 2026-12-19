import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  type Database,
  enrolBundledCell,
  findBundledCellsForScope,
  listBundledCells,
  openDatabase,
} from "../../src/kernel/index.js";

// Mathematik 5, Geographie 5, (from 0.65.0) Biologie / Natur und Technik 5 and
// (from 0.71.0) Englisch 5 moved to their ZAM Academy cells; the superseded
// school cells are archived in tests/fixtures/legacy/. No Grade 5 school cell
// is bundled any more.
const RETIRED_GYM5_IDS = ["de-by:gymnasium-5-englisch-starter-grammar-tenses"];
const ACADEMY_GYM5_IDS = [
  "zam-academy:biologie-gymnasium-5",
  "zam-academy:deutsch-gymnasium-5",
  "zam-academy:englisch-gymnasium-5",
  "zam-academy:franzoesisch-gymnasium-5",
  "zam-academy:geographie-gymnasium-5",
  "zam-academy:mathematik-gymnasium-5",
];

describe("Gymnasium Bayern 5 Curriculum Cells (Unterstufe / G9)", () => {
  let tempDir: string;
  let dbPath: string;
  let db: Database;

  beforeEach(async () => {
    tempDir = mkdtempSync(join(tmpdir(), "zam-gym5-test-"));
    dbPath = join(tempDir, "test.db");
    db = await openDatabase({ dbPath });
  });

  afterEach(async () => {
    await db.close();
    rmSync(tempDir, { recursive: true, force: true });
  });

  it("bundles the Grade 5 Academy cells and no Grade 5 school cell", () => {
    const cells = listBundledCells();
    for (const cellId of ACADEMY_GYM5_IDS) {
      expect(
        cells.find((c) => c.id === cellId),
        `Academy cell ${cellId} should be present`,
      ).toBeDefined();
    }
    for (const cellId of RETIRED_GYM5_IDS) {
      expect(cells.some((c) => c.id === cellId)).toBe(false);
      const file = `de-by-${cellId.slice("de-by:".length)}-kvt.json`;
      expect(
        existsSync(join(__dirname, "../fixtures/legacy", file)),
        file,
      ).toBe(true);
    }
    expect(cells.some((c) => c.id.startsWith("de-by:gymnasium-5-"))).toBe(
      false,
    );
  });

  it("finds the Grade 5 Academy cells, and no retired school cell, by scope", () => {
    const gym5Cells = findBundledCellsForScope({
      provider: "lehrplanplus-bayern",
      schoolType: "gymnasium",
      grade: 5,
    });
    for (const cellId of ACADEMY_GYM5_IDS) {
      expect(
        gym5Cells.some((c) => c.id === cellId),
        `findBundledCellsForScope should include ${cellId}`,
      ).toBe(true);
    }
    for (const cellId of RETIRED_GYM5_IDS) {
      expect(gym5Cells.some((c) => c.id === cellId)).toBe(false);
    }
  });

  it("installs and enrols cleanly into Deutsch 5 Märchen, Fabeln und Erlebniserzählung", async () => {
    const userId = "01K4TESTUSERGYM50000000003";
    const cellId = "zam-academy:deutsch-gymnasium-5";

    const res = await enrolBundledCell(db, userId, cellId);
    expect(res.success).toBe(true);
    expect(res.cardsCreated).toBe(100);

    const dAtoms = (await db
      .prepare(
        "SELECT a.id, a.title, a.slug FROM learning_atoms a WHERE a.slug = 'd5-maerchen'",
      )
      .all()) as Array<{ id: string; title: string; slug: string }>;
    expect(dAtoms).toHaveLength(1);
  });
});
