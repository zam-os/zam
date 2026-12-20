import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { listBundledCells } from "../../src/kernel/index.js";

describe("Gymnasium Klasse 13 Bayern LehrplanPLUS Cells", () => {
  // From 0.72.0 every Grade 13 subject has a ZAM Academy course, so all its
  // school cells moved to tests/fixtures/legacy/.
  const retiredGym13Cells = [
    "de-by:gymnasium-13-biologie-evolutionsbiologie-synthetische-theorie-artbildung-hominisation",
    "de-by:gymnasium-13-biologie-verhaltensbiologie-oekologie-altruismus-biodiversitaet",
    "de-by:gymnasium-13-chemie-farbstoffe-mesomerie-chromophore-azofarbstoffe-spektroskopie",
    "de-by:gymnasium-13-chemie-komplexchemie-ligandenfeldtheorie-chelate-haemoglobin",
    "de-by:gymnasium-13-deutsch-gegenwartsliteratur-erinnerungskultur-schlink-vorleser-postmoderne",
    "de-by:gymnasium-13-englisch-postcolonialism-british-empire-nigeria-adichie",
    "de-by:gymnasium-13-franzoesisch-francophonie-maghreb-quebec-ben-jelloun",
    "de-by:gymnasium-13-geographie-klimawandel-kippelemente-ipcc-ressourcen",
    "de-by:gymnasium-13-geschichte-nachkriegszeit-kalter-krieg-mauerfall-deutsche-einheit",
    "de-by:gymnasium-13-informatik-berechenbarkeit-turingmaschine-halteproblem-p-np",
    "de-by:gymnasium-13-informatik-formale-sprachen-automaten-chomsky-hierarchie",
    "de-by:gymnasium-13-latein-dichtung-ovid-metamorphosen-daedalus-apollo",
    "de-by:gymnasium-13-mathematik-gebrochen-rationale-funktionen-asymptoten-uneigentliche-integrale",
    "de-by:gymnasium-13-mathematik-geometrie-abstaende-hesse-kugeln-schnittwinkel",
    "de-by:gymnasium-13-mathematik-stochastik-stetige-zufallsgroessen-normalverteilung-sigma-regeln",
    "de-by:gymnasium-13-physik-astrophysik-hrd-sternentwicklung-kosmologie-hubble",
    "de-by:gymnasium-13-physik-relativitaetstheorie-zeitdilatation-laengenkontraktion-e-mc2",
    "de-by:gymnasium-13-wirtschaft-recht-wirtschaftspolitik-stabilitaetsgesetz-aussenhandel",
  ];

  it("keeps every retired Gymnasium 13 school cell out of the bundle", () => {
    const cellIds = listBundledCells().map((c) => c.tile_id);
    expect(retiredGym13Cells).toHaveLength(18);
    for (const retiredId of retiredGym13Cells) {
      expect(cellIds).not.toContain(retiredId);
      const file = `de-by-${retiredId.slice("de-by:".length)}-kvt.json`;
      expect(
        existsSync(join(__dirname, "../fixtures/legacy", file)),
        file,
      ).toBe(true);
    }
    expect(cellIds.some((id) => id.startsWith("de-by:gymnasium-13-"))).toBe(
      false,
    );
  });

  it("offers a ZAM Academy course for every retired Grade 13 subject", () => {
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
      const start = app === "deutsch" || app === "englisch" ? 12 : 13;
      expect(cellIds, app).toContain(`zam-academy:${app}-gymnasium-${start}`);
    }
  });
});
