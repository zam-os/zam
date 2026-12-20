import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { listBundledCells } from "../../src/kernel/index.js";

describe("Gymnasium Klasse 12 Bayern LehrplanPLUS Cells", () => {
  // From 0.72.0 every Grade 12 subject has a ZAM Academy course, so all its
  // school cells moved to tests/fixtures/legacy/.
  const retiredGym12Cells = [
    "de-by:gymnasium-12-biologie-gentechnik-crispr-cas-pcr-stammzellen-bioethik",
    "de-by:gymnasium-12-biologie-molekulargenetik-dna-proteinbiosynthese-epigenetik",
    "de-by:gymnasium-12-chemie-chemisches-gleichgewicht-massenwirkungsgesetz-le-chatelier",
    "de-by:gymnasium-12-chemie-elektrochemie-galvanische-zelle-nernst-gleichung-elektrolyse",
    "de-by:gymnasium-12-chemie-saeure-base-gleichgewichte-ph-wert-titration-puffer",
    "de-by:gymnasium-12-deutsch-literatur-der-moderne-kafka-verwandlung-thomas-mann",
    "de-by:gymnasium-12-englisch-american-dream-social-realities-ethnic-diversity",
    "de-by:gymnasium-12-franzoesisch-societe-banlieue-immigration-integration",
    "de-by:gymnasium-12-geographie-stadtentwicklung-charta-von-athen-suburbanisierung-nachhaltige-stadt",
    "de-by:gymnasium-12-geschichte-weimarer-republik-nationalsozialismus-shoah-totalitarismus",
    "de-by:gymnasium-12-informatik-kryptographie-rsa-diffie-hellman-digitale-signatur",
    "de-by:gymnasium-12-informatik-rechnernetze-osi-modell-tcp-ip-routing-dns",
    "de-by:gymnasium-12-latein-philosophie-cicero-de-officiis-seneca-stoische-ethik",
    "de-by:gymnasium-12-mathematik-e-funktion-kettenregel-produktregel",
    "de-by:gymnasium-12-mathematik-hypothesentests-signifikanzniveau-fehler-1-und-2-art",
    "de-by:gymnasium-12-mathematik-lineare-gleichungssysteme-gauss-matrizen",
    "de-by:gymnasium-12-physik-atomphysik-bohrsches-atommodell-linien-spektren-kernspaltung",
    "de-by:gymnasium-12-physik-quantenphysik-lichtelektrischer-effekt-de-broglie-heisenberg",
    "de-by:gymnasium-12-wirtschaft-recht-mikrooekonomie-marktformen-monopol-marktversagen",
  ];

  it("keeps every retired Gymnasium 12 school cell out of the bundle", () => {
    const cellIds = listBundledCells().map((c) => c.tile_id);
    expect(retiredGym12Cells).toHaveLength(19);
    for (const retiredId of retiredGym12Cells) {
      expect(cellIds).not.toContain(retiredId);
      const file = `de-by-${retiredId.slice("de-by:".length)}-kvt.json`;
      expect(
        existsSync(join(__dirname, "../fixtures/legacy", file)),
        file,
      ).toBe(true);
    }
    expect(cellIds.some((id) => id.startsWith("de-by:gymnasium-12-"))).toBe(
      false,
    );
  });

  it("offers a ZAM Academy course for every retired Grade 12 subject", () => {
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
      expect(cellIds, app).toContain(`zam-academy:${app}-gymnasium-12`);
    }
  });
});
