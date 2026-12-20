import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  findBundledCellsForScope,
  listBundledCells,
} from "../../src/kernel/index.js";

// The Informatik cell of this grade moved to the ZAM Academy cell
// zam-academy:informatik-realschule-8 (zam-os/zam-academy#62, #63), which binds
// the IT-Anfangsunterricht (modules 1.1–1.9) to Jahrgangsstufen 6, 7 and 8. See
// tests/kernel/zam-academy-informatik-realschule-8-cell.test.ts.
// The four Mathematik 7 school cells moved to zam-academy:mathematik-realschule-7.
// From 0.71.0 every other Grade 7 school cell retires to its Academy course too;
// all are archived in tests/fixtures/legacy/.
const RETIRED_RS7_IDS = [
  "de-by:realschule-7-biologie-wirbeltiere-oekologie",
  "de-by:realschule-7-biologie-pflanzen-fotosynthese",
  "de-by:realschule-7-bwr-unternehmen-inventur-bilanz",
  "de-by:realschule-7-bwr-bestandskonten-buchungssatz-eroeffnung",
  "de-by:realschule-7-geschichte-mittelalter-fruehe-neuzeit",
  "de-by:realschule-7-geographie-europa-raum-wirtschaft",
  "de-by:realschule-7-deutsch-inhaltsangabe-sachtexte-literatur",
  "de-by:realschule-7-deutsch-satzstrukturen-adverbialsaetze-kommasetzung",
  "de-by:realschule-7-englisch-grammatik-tenses",
  "de-by:realschule-7-franzoesisch-starter-grammatik-verben",
];
const ACADEMY_RS7_IDS = [
  "zam-academy:biologie-realschule-7",
  "zam-academy:bwr-realschule-7",
  "zam-academy:deutsch-realschule-7",
  "zam-academy:englisch-realschule-7",
  "zam-academy:franzoesisch-realschule-7",
  "zam-academy:geographie-realschule-7",
  "zam-academy:geschichte-realschule-7",
  "zam-academy:informatik-realschule-8",
  "zam-academy:mathematik-realschule-7",
  "zam-academy:physik-realschule-7",
];

describe("Realschule Bayern 7 Curriculum Cells (Einführungs- und Fundamentstufe)", () => {
  it("bundles the Grade 7 Academy cells and no Grade 7 school cell", () => {
    const cells = listBundledCells();
    for (const cellId of ACADEMY_RS7_IDS) {
      expect(
        cells.find((c) => c.id === cellId),
        `Academy cell ${cellId} should be present`,
      ).toBeDefined();
    }
    for (const cellId of RETIRED_RS7_IDS) {
      expect(
        cells.some((c) => c.id === cellId),
        cellId,
      ).toBe(false);
      const file = `de-by-${cellId.slice("de-by:".length)}-kvt.json`;
      expect(
        existsSync(join(__dirname, "../fixtures/legacy", file)),
        file,
      ).toBe(true);
    }
    expect(cells.some((c) => c.id.startsWith("de-by:realschule-7-"))).toBe(
      false,
    );
  });

  it("finds the Grade 7 Academy cells, and no retired school cell, by scope", () => {
    const rs7Cells = findBundledCellsForScope({
      provider: "lehrplanplus-bayern",
      schoolType: "realschule",
      grade: 7,
    });
    for (const cellId of ACADEMY_RS7_IDS) {
      expect(
        rs7Cells.some((c) => c.id === cellId),
        `findBundledCellsForScope should include ${cellId}`,
      ).toBe(true);
    }
    for (const cellId of RETIRED_RS7_IDS) {
      expect(
        rs7Cells.some((c) => c.id === cellId),
        cellId,
      ).toBe(false);
    }
  });
});
