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

describe("Gymnasium Klasse 11 Bayern LehrplanPLUS Cells", () => {
  // Mathematik 11 moved to zam-academy:mathematik-gymnasium-11, and from
  // 0.71.0 Physik, Informatik and Biologie 11 retire to their Academy courses;
  // the superseded school cells are archived in tests/fixtures/legacy/.
  const gym11Cells = [
    "de-by:gymnasium-11-chemie-naturstoffe-kohlenhydrate-glukose-staerke",
    "de-by:gymnasium-11-chemie-aminosaeuren-proteine-peptidbindung-enzyme",
    "de-by:gymnasium-11-chemie-kunststoffe-polymerisation-polykondensation-duroplaste",
    "de-by:gymnasium-11-deutsch-romantik-sehnsucht-schauerromantik-realismus",
    "de-by:gymnasium-11-englisch-shakespeare-dramatic-conventions-global-challenges",
    "de-by:gymnasium-11-latein-geschichtsschreibung-sallust-tacitus-brevitas",
    "de-by:gymnasium-11-franzoesisch-existentialisme-absurde-camus-sartre",
    "de-by:gymnasium-11-geographie-globalisierung-wirtschaftsraeume-global-cities-disparitaeten",
    "de-by:gymnasium-11-geschichte-reichsgruendung-bismarck-imperialismus-erster-weltkrieg",
    "de-by:gymnasium-11-wirtschaft-recht-vwl-vgr-ezb-geldpolitik-fiskalpolitik",
  ];

  const retiredGym11Cells = [
    "de-by:gymnasium-11-physik-elektrisches-feld-kondensator-millikan",
    "de-by:gymnasium-11-physik-magnetfeld-lorentz-massenspektrometer-zyklotron",
    "de-by:gymnasium-11-physik-induktion-schwingkreis-wechselstrom",
    "de-by:gymnasium-11-informatik-sortieralgorithmen-komplexitaet-graphen-dijkstra",
    "de-by:gymnasium-11-informatik-datenbanken-normalisierung-sql-joins-acid",
    "de-by:gymnasium-11-biologie-neurobiologie-aktionspotential-synapsen-signaltransduktion",
    "de-by:gymnasium-11-biologie-stoffwechselphysiologie-fotosynthese-zellatmung-atp",
  ];

  it("all remaining 10 Gymnasium 11 school cells are bundled and retrievable", () => {
    const allCells = listBundledCells();
    const cellIds = allCells.map((c) => c.tile_id);

    expect(gym11Cells).toHaveLength(10);

    for (const expectedId of gym11Cells) {
      expect(cellIds).toContain(expectedId);
      const cell = allCells.find((c) => c.tile_id === expectedId);
      expect(cell).toBeDefined();
      expect(cell?.atoms.length).toBeGreaterThanOrEqual(2);
      expect(cell?.gradeLabel).toContain("Gymnasium Klasse 11 (Bayern)");

      // Verify every atom has practice items and valid curriculum mappings
      for (const atom of cell!.atoms) {
        expect(atom.practice_items.length).toBe(2);
        expect(atom.curricula).toBeDefined();
        const curr = atom.curricula?.find(
          (c) => c.provider === "lehrplanplus-bayern",
        );
        expect(curr).toBeDefined();
        expect(curr?.school_type).toBe("gymnasium");
        expect(curr?.grade).toBe(11);
        expect(curr?.exam_relevant).toBe(true);

        const [tier1, tier2] = atom.practice_items;
        expect(tier1.tier).toBe("tier1_fast");
        expect(tier1.fast_check?.type).toBe("binary_choice");
        expect(tier1.fast_check?.options.length).toBe(2);
        expect(tier1.fast_check?.correct_index).toBe(0);
        expect(tier2.tier).toBe("tier2_synthesis");
        expect(plainText(tier2.sample_solution).length).toBeGreaterThan(50);
      }
    }
  });

  it("keeps the retired Gymnasium 11 school cells out of the bundle", () => {
    const cellIds = listBundledCells().map((c) => c.tile_id);
    for (const retiredId of retiredGym11Cells) {
      expect(cellIds).not.toContain(retiredId);
      const file = `de-by-${retiredId.slice("de-by:".length)}-kvt.json`;
      expect(
        existsSync(join(__dirname, "../fixtures/legacy", file)),
        file,
      ).toBe(true);
    }
  });

  describe("enrolment", () => {
    let tempDir: string;
    let db: Database;

    beforeEach(async () => {
      tempDir = mkdtempSync(join(tmpdir(), "zam-gym11-test-"));
      db = await openDatabase({ dbPath: join(tempDir, "test.db") });
    });

    afterEach(async () => {
      await db.close();
      rmSync(tempDir, { recursive: true, force: true });
    });

    it("installs and enrols a remaining Klasse 11 STEM cell", async () => {
      const cellId =
        "de-by:gymnasium-11-chemie-naturstoffe-kohlenhydrate-glukose-staerke";
      const res = await enrolBundledCell(
        db,
        "01K4TESTUSERGYM1100000001",
        cellId,
      );
      expect(res.success).toBe(true);
      expect(res.cardsCreated).toBeGreaterThan(0);
    });
  });
});
