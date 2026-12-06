import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  type CardText,
  type Database,
  enrolBundledCell,
  listBundledCells,
  openDatabase,
  plainProjection,
} from "../../src/kernel/index.js";

/** A sample solution's plain text, whether stored as text or segments. */
const plainText = (value: string | CardText | undefined): string =>
  typeof value === "string" ? value : value ? plainProjection(value) : "";

describe("Gymnasium Klasse 9 Bayern LehrplanPLUS Cells", () => {
  // From 0.71.0 every Grade 9 subject with a ZAM Academy course retires its
  // school cells to tests/fixtures/legacy/. Geography has no Grade 9 course.
  const gym9Cells = [
    "de-by:gymnasium-9-geographie-disparitaeten-hdi-demographie-megastaedte",
  ];
  const retiredGym9Cells = [
    "de-by:gymnasium-9-mathematik-quadratische-funktionen-pythagoras-trigonometrie",
    "de-by:gymnasium-9-mathematik-raumgeometrie-koerper-bedingte-wahrscheinlichkeit",
    "de-by:gymnasium-9-physik-elektrizitaetslehre-schaltungen-energie-leistung",
    "de-by:gymnasium-9-physik-mechanik-kinematik-dynamik-newton-axiome",
    "de-by:gymnasium-9-chemie-stoechiometrie-saeuren-basen-protolyse",
    "de-by:gymnasium-9-chemie-redoxreaktionen-oxidationszahlen-elektrochemie",
    "de-by:gymnasium-9-informatik-oop-klassen-vererbung-algorithmen",
    "de-by:gymnasium-9-deutsch-eroerterung-literatur-weimarer-klassik",
    "de-by:gymnasium-9-englisch-participles-gerund-british-empire-commonwealth",
    "de-by:gymnasium-9-latein-gerundium-gerundivum-caesar-originallektuere",
    "de-by:gymnasium-9-franzoesisch-subjonctif-conditionnel-hypothesensaetze",
    "de-by:gymnasium-9-biologie-molekulargenetik-mendel-proteinbiosynthese",
    "de-by:gymnasium-9-geschichte-weimarer-republik-nationalsozialismus-shoah",
    "de-by:gymnasium-9-wirtschaft-recht-arbeitsrecht-soziale-marktwirtschaft-konjunktur",
  ];

  it("the remaining Gymnasium 9 school cells are bundled and retrievable", () => {
    const allCells = listBundledCells();
    const cellIds = allCells.map((c) => c.tile_id);

    for (const expectedId of gym9Cells) {
      expect(cellIds).toContain(expectedId);
      const cell = allCells.find((c) => c.tile_id === expectedId);
      expect(cell).toBeDefined();
      expect(cell?.atoms.length).toBeGreaterThanOrEqual(2);
      expect(cell?.gradeLabel).toContain("Gymnasium Klasse 9 (Bayern)");

      // Verify every atom has practice items and valid curriculum mappings
      for (const atom of cell!.atoms) {
        expect(atom.practice_items.length).toBe(2);
        expect(atom.curricula).toBeDefined();
        const curr = atom.curricula?.find(
          (c) => c.provider === "lehrplanplus-bayern",
        );
        expect(curr).toBeDefined();
        expect(curr?.school_type).toBe("gymnasium");
        expect(curr?.grade).toBe(9);
        expect(curr?.exam_relevant).toBe(true);

        const [tier1, tier2] = atom.practice_items;
        expect(tier1.tier).toBe("tier1_fast");
        expect(tier1.fast_check?.type).toBe("binary_choice");
        expect(tier1.fast_check?.options.length).toBe(2);
        expect(tier2.tier).toBe("tier2_synthesis");
        expect(plainText(tier2.sample_solution).length).toBeGreaterThan(50);
      }
    }
  });

  it("keeps the retired Gymnasium 9 school cells out of the bundle", () => {
    const cellIds = listBundledCells().map((c) => c.tile_id);
    for (const retiredId of retiredGym9Cells) {
      expect(cellIds).not.toContain(retiredId);
      const file = `de-by-${retiredId.slice("de-by:".length)}-kvt.json`;
      expect(
        existsSync(join(__dirname, "../fixtures/legacy", file)),
        file,
      ).toBe(true);
    }
    expect(cellIds.filter((id) => id.startsWith("de-by:gymnasium-9-"))).toEqual(
      gym9Cells,
    );
  });

  describe("enrolment", () => {
    let tempDir: string;
    let db: Database;

    beforeEach(async () => {
      tempDir = mkdtempSync(join(tmpdir(), "zam-gym9-test-"));
      db = await openDatabase({ dbPath: join(tempDir, "test.db") });
    });

    afterEach(async () => {
      await db.close();
      rmSync(tempDir, { recursive: true, force: true });
    });

    it("installs and enrols the remaining Klasse 9 Geographie cell", async () => {
      const cellId =
        "de-by:gymnasium-9-geographie-disparitaeten-hdi-demographie-megastaedte";
      const res = await enrolBundledCell(
        db,
        "01K4TESTUSERGYM90000000001",
        cellId,
      );
      expect(res.success).toBe(true);
      expect(res.cardsCreated).toBeGreaterThan(0);
    });
  });
});
