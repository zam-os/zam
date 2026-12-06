import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { listBundledCells } from "../../src/kernel/index.js";

describe("Gymnasium Klasse 10 Bayern LehrplanPLUS Cells", () => {
  // From 0.71.0 every Grade 10 subject has a ZAM Academy course, so all its
  // school cells moved to tests/fixtures/legacy/.
  const retiredGym10Cells = [
    "de-by:gymnasium-10-mathematik-trigonometrie-sinus-kosinussatz-bogenmass",
    "de-by:gymnasium-10-mathematik-exponential-logarithmus-wachstum",
    "de-by:gymnasium-10-mathematik-ganzrationale-funktionen-ableitung-differentialrechnung",
    "de-by:gymnasium-10-mathematik-analytische-geometrie-vektoren-skalarprodukt",
    "de-by:gymnasium-10-physik-wellenlehre-akustik-doppler-effekt",
    "de-by:gymnasium-10-physik-kernphysik-radioaktivitaet-zerfallsgesetz",
    "de-by:gymnasium-10-physik-kreisbewegung-gravitation-kepler-gesetze",
    "de-by:gymnasium-10-chemie-organik-alkane-alkene-aromaten",
    "de-by:gymnasium-10-chemie-sauerstoffgruppen-alkohole-aldehyde-carbonsaeuren-ester",
    "de-by:gymnasium-10-informatik-rekursion-dynamische-datenstrukturen-baeume",
    "de-by:gymnasium-10-deutsch-expressionismus-episches-theater-brecht",
    "de-by:gymnasium-10-englisch-rhetorik-stil-usa-21st-century",
    "de-by:gymnasium-10-latein-philosophie-seneca-ovid-metamorphosen",
    "de-by:gymnasium-10-franzoesisch-francophonie-passif-gerondif",
    "de-by:gymnasium-10-biologie-evolutionstheorie-belege-humanevolution",
    "de-by:gymnasium-10-geographie-geooekozonen-klimawandel-kippelemente",
    "de-by:gymnasium-10-geschichte-nachkriegsdeutschland-kalter-krieg-deutsche-einheit",
    "de-by:gymnasium-10-wirtschaft-recht-bgb-vertragsrecht-unternehmen",
  ];

  it("keeps every retired Gymnasium 10 school cell out of the bundle", () => {
    const cellIds = listBundledCells().map((c) => c.tile_id);
    expect(retiredGym10Cells).toHaveLength(18);
    for (const retiredId of retiredGym10Cells) {
      expect(cellIds).not.toContain(retiredId);
      const file = `de-by-${retiredId.slice("de-by:".length)}-kvt.json`;
      expect(
        existsSync(join(__dirname, "../fixtures/legacy", file)),
        file,
      ).toBe(true);
    }
    expect(cellIds.some((id) => id.startsWith("de-by:gymnasium-10-"))).toBe(
      false,
    );
  });

  it("offers a ZAM Academy course for every retired Grade 10 subject", () => {
    const cellIds = new Set(listBundledCells().map((c) => c.tile_id));
    for (const app of [
      "biologie",
      "chemie",
      "deutsch",
      "englisch",
      "franzoesisch",
      "geographie",
      "geschichte",
      "informatik",
      "latein",
      "mathematik",
      "physik",
      "wirtschaft-recht",
    ]) {
      expect(cellIds, app).toContain(`zam-academy:${app}-gymnasium-10`);
    }
  });
});
