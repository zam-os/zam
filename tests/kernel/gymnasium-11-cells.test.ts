import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { listBundledCells } from "../../src/kernel/index.js";

describe("Gymnasium Klasse 11 Bayern LehrplanPLUS Cells", () => {
  // From 0.72.0 every Grade 11 subject has a ZAM Academy course, so all its
  // school cells moved to tests/fixtures/legacy/.
  const retiredGym11Cells = [
    "de-by:gymnasium-11-biologie-neurobiologie-aktionspotential-synapsen-signaltransduktion",
    "de-by:gymnasium-11-biologie-stoffwechselphysiologie-fotosynthese-zellatmung-atp",
    "de-by:gymnasium-11-chemie-aminosaeuren-proteine-peptidbindung-enzyme",
    "de-by:gymnasium-11-chemie-kunststoffe-polymerisation-polykondensation-duroplaste",
    "de-by:gymnasium-11-chemie-naturstoffe-kohlenhydrate-glukose-staerke",
    "de-by:gymnasium-11-deutsch-romantik-sehnsucht-schauerromantik-realismus",
    "de-by:gymnasium-11-englisch-shakespeare-dramatic-conventions-global-challenges",
    "de-by:gymnasium-11-franzoesisch-existentialisme-absurde-camus-sartre",
    "de-by:gymnasium-11-geographie-globalisierung-wirtschaftsraeume-global-cities-disparitaeten",
    "de-by:gymnasium-11-geschichte-reichsgruendung-bismarck-imperialismus-erster-weltkrieg",
    "de-by:gymnasium-11-informatik-datenbanken-normalisierung-sql-joins-acid",
    "de-by:gymnasium-11-informatik-sortieralgorithmen-komplexitaet-graphen-dijkstra",
    "de-by:gymnasium-11-latein-geschichtsschreibung-sallust-tacitus-brevitas",
    "de-by:gymnasium-11-mathematik-analytische-geometrie-ebenen-abstaende",
    "de-by:gymnasium-11-mathematik-integralrechnung-hauptsatz-flaechenberechnung",
    "de-by:gymnasium-11-mathematik-kurvendiskussion-extremwertprobleme-wendepunkte",
    "de-by:gymnasium-11-mathematik-stochastik-bernoulli-binomialverteilung",
    "de-by:gymnasium-11-physik-elektrisches-feld-kondensator-millikan",
    "de-by:gymnasium-11-physik-induktion-schwingkreis-wechselstrom",
    "de-by:gymnasium-11-physik-magnetfeld-lorentz-massenspektrometer-zyklotron",
    "de-by:gymnasium-11-wirtschaft-recht-vwl-vgr-ezb-geldpolitik-fiskalpolitik",
  ];

  it("keeps every retired Gymnasium 11 school cell out of the bundle", () => {
    const cellIds = listBundledCells().map((c) => c.tile_id);
    expect(retiredGym11Cells).toHaveLength(21);
    for (const retiredId of retiredGym11Cells) {
      expect(cellIds).not.toContain(retiredId);
      const file = `de-by-${retiredId.slice("de-by:".length)}-kvt.json`;
      expect(
        existsSync(join(__dirname, "../fixtures/legacy", file)),
        file,
      ).toBe(true);
    }
    expect(cellIds.some((id) => id.startsWith("de-by:gymnasium-11-"))).toBe(
      false,
    );
  });

  it("offers a ZAM Academy course for every retired Grade 11 subject", () => {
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
      expect(cellIds, app).toContain(`zam-academy:${app}-gymnasium-11`);
    }
  });
});
