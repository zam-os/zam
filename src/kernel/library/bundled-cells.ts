// Auto-generated bundled cells library
// Generated on: 2026-08-16T05:39:43.013Z

import academyCellsLock from "../../../tests/fixtures/curriculum/zam-academy-cells.lock.json" with {
  type: "json",
};
import type { Database } from "../db/types.js";
import {
  hasPendingCurriculumRetirements,
  type InstallKvtOptions,
  installKvtTile,
  type KvtTile,
  materialiseKvtCards,
} from "./kvt-attach.js";
import { compareTileVersions } from "./tile-version.js";

export interface BundledTile extends KvtTile {
  description?: string;
  published_at?: string;
  sources?: Array<{ uri: string; label?: string; checked?: string }>;
}

// --- begin bundled-tile-imports ---
// --- Fixture Imports (267 tiles) ---
import tile1Raw from "../../../tests/fixtures/curriculum/de-by-bos-10-optik-kvt.json" with {
  type: "json",
};
import tile43Raw from "../../../tests/fixtures/curriculum/de-by-gymnasium-6-geographie-europa-raeume-wirtschaft-eu-kvt.json" with {
  type: "json",
};
import tile44Raw from "../../../tests/fixtures/curriculum/de-by-gymnasium-7-biologie-sinnesorgane-auge-ohr-nervensystem-skelett-kvt.json" with {
  type: "json",
};
import tile45Raw from "../../../tests/fixtures/curriculum/de-by-gymnasium-8-geographie-tropen-passatzirkulation-wuesten-kvt.json" with {
  type: "json",
};
import tile46Raw from "../../../tests/fixtures/curriculum/de-by-gymnasium-8-informatik-relationale-datenbanken-sql-modellierung-kvt.json" with {
  type: "json",
};
import tile47Raw from "../../../tests/fixtures/curriculum/de-by-gymnasium-8-optik-kvt.json" with {
  type: "json",
};
import tile48Raw from "../../../tests/fixtures/curriculum/de-by-gymnasium-9-geographie-disparitaeten-hdi-demographie-megastaedte-kvt.json" with {
  type: "json",
};
import tile50Raw from "../../../tests/fixtures/curriculum/de-by-realschule-8-bwr-erfolgskonten-guv-werkstoffe-rabatte-kvt.json" with {
  type: "json",
};
import tile49Raw from "../../../tests/fixtures/curriculum/de-by-realschule-10-wirtschaft-recht-strafrecht-arbeitsrecht-sozialstaat-kvt.json" with {
  type: "json",
};
import tile51Raw from "../../../tests/fixtures/curriculum/de-by-realschule-optik-erweiterung-kvt.json" with {
  type: "json",
};
import tile52Raw from "../../../tests/fixtures/curriculum/de-by-realschule-optik-kvt.json" with {
  type: "json",
};
import tile53Raw from "../../../tests/fixtures/curriculum/zam-academy-algorithmen-kvt.json" with {
  type: "json",
};
import tile229Raw from "../../../tests/fixtures/curriculum/zam-academy-biologie-bos-12-kvt.json" with {
  type: "json",
};
import tile230Raw from "../../../tests/fixtures/curriculum/zam-academy-biologie-bos-13-kvt.json" with {
  type: "json",
};
import tile231Raw from "../../../tests/fixtures/curriculum/zam-academy-biologie-fos-11-kvt.json" with {
  type: "json",
};
import tile232Raw from "../../../tests/fixtures/curriculum/zam-academy-biologie-fos-12-kvt.json" with {
  type: "json",
};
import tile233Raw from "../../../tests/fixtures/curriculum/zam-academy-biologie-fos-13-kvt.json" with {
  type: "json",
};
import tile56Raw from "../../../tests/fixtures/curriculum/zam-academy-biologie-gymnasium-5-kvt.json" with {
  type: "json",
};
import tile57Raw from "../../../tests/fixtures/curriculum/zam-academy-biologie-gymnasium-6-kvt.json" with {
  type: "json",
};
import tile58Raw from "../../../tests/fixtures/curriculum/zam-academy-biologie-gymnasium-8-kvt.json" with {
  type: "json",
};
import tile59Raw from "../../../tests/fixtures/curriculum/zam-academy-biologie-gymnasium-9-kvt.json" with {
  type: "json",
};
import tile54Raw from "../../../tests/fixtures/curriculum/zam-academy-biologie-gymnasium-10-kvt.json" with {
  type: "json",
};
import tile55Raw from "../../../tests/fixtures/curriculum/zam-academy-biologie-gymnasium-11-kvt.json" with {
  type: "json",
};
import tile234Raw from "../../../tests/fixtures/curriculum/zam-academy-biologie-gymnasium-12-kvt.json" with {
  type: "json",
};
import tile235Raw from "../../../tests/fixtures/curriculum/zam-academy-biologie-gymnasium-13-kvt.json" with {
  type: "json",
};
import tile61Raw from "../../../tests/fixtures/curriculum/zam-academy-biologie-realschule-5-kvt.json" with {
  type: "json",
};
import tile62Raw from "../../../tests/fixtures/curriculum/zam-academy-biologie-realschule-6-kvt.json" with {
  type: "json",
};
import tile63Raw from "../../../tests/fixtures/curriculum/zam-academy-biologie-realschule-7-kvt.json" with {
  type: "json",
};
import tile64Raw from "../../../tests/fixtures/curriculum/zam-academy-biologie-realschule-8-kvt.json" with {
  type: "json",
};
import tile60Raw from "../../../tests/fixtures/curriculum/zam-academy-biologie-realschule-10-kvt.json" with {
  type: "json",
};
import tile66Raw from "../../../tests/fixtures/curriculum/zam-academy-bwr-realschule-7-kvt.json" with {
  type: "json",
};
import tile67Raw from "../../../tests/fixtures/curriculum/zam-academy-bwr-realschule-9-kvt.json" with {
  type: "json",
};
import tile65Raw from "../../../tests/fixtures/curriculum/zam-academy-bwr-realschule-10-kvt.json" with {
  type: "json",
};
import tile236Raw from "../../../tests/fixtures/curriculum/zam-academy-chemie-bos-12-kvt.json" with {
  type: "json",
};
import tile237Raw from "../../../tests/fixtures/curriculum/zam-academy-chemie-bos-13-kvt.json" with {
  type: "json",
};
import tile238Raw from "../../../tests/fixtures/curriculum/zam-academy-chemie-fos-11-kvt.json" with {
  type: "json",
};
import tile239Raw from "../../../tests/fixtures/curriculum/zam-academy-chemie-fos-12-kvt.json" with {
  type: "json",
};
import tile240Raw from "../../../tests/fixtures/curriculum/zam-academy-chemie-fos-13-kvt.json" with {
  type: "json",
};
import tile69Raw from "../../../tests/fixtures/curriculum/zam-academy-chemie-gymnasium-8-kvt.json" with {
  type: "json",
};
import tile70Raw from "../../../tests/fixtures/curriculum/zam-academy-chemie-gymnasium-9-kvt.json" with {
  type: "json",
};
import tile68Raw from "../../../tests/fixtures/curriculum/zam-academy-chemie-gymnasium-10-kvt.json" with {
  type: "json",
};
import tile241Raw from "../../../tests/fixtures/curriculum/zam-academy-chemie-gymnasium-11-kvt.json" with {
  type: "json",
};
import tile242Raw from "../../../tests/fixtures/curriculum/zam-academy-chemie-gymnasium-12-kvt.json" with {
  type: "json",
};
import tile243Raw from "../../../tests/fixtures/curriculum/zam-academy-chemie-gymnasium-13-kvt.json" with {
  type: "json",
};
import tile72Raw from "../../../tests/fixtures/curriculum/zam-academy-chemie-realschule-8-kvt.json" with {
  type: "json",
};
import tile73Raw from "../../../tests/fixtures/curriculum/zam-academy-chemie-realschule-9-kvt.json" with {
  type: "json",
};
import tile71Raw from "../../../tests/fixtures/curriculum/zam-academy-chemie-realschule-10-kvt.json" with {
  type: "json",
};
import tile74Raw from "../../../tests/fixtures/curriculum/zam-academy-datennetze-kvt.json" with {
  type: "json",
};
import tile244Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-bos-12-kvt.json" with {
  type: "json",
};
import tile245Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-bos-13-kvt.json" with {
  type: "json",
};
import tile246Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-fos-11-kvt.json" with {
  type: "json",
};
import tile247Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-fos-12-kvt.json" with {
  type: "json",
};
import tile248Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-fos-13-kvt.json" with {
  type: "json",
};
import tile75Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-grundschule-4-kvt.json" with {
  type: "json",
};
import tile77Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-gymnasium-5-kvt.json" with {
  type: "json",
};
import tile78Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-gymnasium-6-kvt.json" with {
  type: "json",
};
import tile79Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-gymnasium-7-kvt.json" with {
  type: "json",
};
import tile80Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-gymnasium-8-kvt.json" with {
  type: "json",
};
import tile81Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-gymnasium-9-kvt.json" with {
  type: "json",
};
import tile76Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-gymnasium-10-kvt.json" with {
  type: "json",
};
import tile249Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-gymnasium-11-kvt.json" with {
  type: "json",
};
import tile250Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-gymnasium-12-kvt.json" with {
  type: "json",
};
import tile83Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-mittelschule-5-kvt.json" with {
  type: "json",
};
import tile84Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-mittelschule-6-kvt.json" with {
  type: "json",
};
import tile85Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-mittelschule-7-kvt.json" with {
  type: "json",
};
import tile86Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-mittelschule-8-kvt.json" with {
  type: "json",
};
import tile87Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-mittelschule-9-kvt.json" with {
  type: "json",
};
import tile82Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-mittelschule-10-kvt.json" with {
  type: "json",
};
import tile89Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-realschule-5-kvt.json" with {
  type: "json",
};
import tile90Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-realschule-6-kvt.json" with {
  type: "json",
};
import tile91Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-realschule-7-kvt.json" with {
  type: "json",
};
import tile92Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-realschule-8-kvt.json" with {
  type: "json",
};
import tile93Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-realschule-9-kvt.json" with {
  type: "json",
};
import tile88Raw from "../../../tests/fixtures/curriculum/zam-academy-deutsch-realschule-10-kvt.json" with {
  type: "json",
};
import tile94Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-2fs-gymnasium-6-kvt.json" with {
  type: "json",
};
import tile95Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-2fs-gymnasium-7-kvt.json" with {
  type: "json",
};
import tile96Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-2fs-gymnasium-8-kvt.json" with {
  type: "json",
};
import tile97Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-2fs-gymnasium-9-kvt.json" with {
  type: "json",
};
import tile251Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-bos-12-kvt.json" with {
  type: "json",
};
import tile308Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-bos-13-kvt.json" with {
  type: "json",
};
import tile252Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-fos-11-kvt.json" with {
  type: "json",
};
import tile253Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-fos-12-kvt.json" with {
  type: "json",
};
import tile254Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-fos-13-kvt.json" with {
  type: "json",
};
import tile99Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-gymnasium-5-kvt.json" with {
  type: "json",
};
import tile100Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-gymnasium-6-kvt.json" with {
  type: "json",
};
import tile101Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-gymnasium-7-kvt.json" with {
  type: "json",
};
import tile102Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-gymnasium-8-kvt.json" with {
  type: "json",
};
import tile103Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-gymnasium-9-kvt.json" with {
  type: "json",
};
import tile98Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-gymnasium-10-kvt.json" with {
  type: "json",
};
import tile255Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-gymnasium-11-kvt.json" with {
  type: "json",
};
import tile256Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-gymnasium-12-kvt.json" with {
  type: "json",
};
import tile105Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-mittelschule-5-kvt.json" with {
  type: "json",
};
import tile106Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-mittelschule-6-kvt.json" with {
  type: "json",
};
import tile107Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-mittelschule-7-kvt.json" with {
  type: "json",
};
import tile108Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-mittelschule-8-kvt.json" with {
  type: "json",
};
import tile109Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-mittelschule-9-kvt.json" with {
  type: "json",
};
import tile104Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-mittelschule-10-kvt.json" with {
  type: "json",
};
import tile111Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-realschule-5-kvt.json" with {
  type: "json",
};
import tile112Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-realschule-6-kvt.json" with {
  type: "json",
};
import tile113Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-realschule-7-kvt.json" with {
  type: "json",
};
import tile114Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-realschule-8-kvt.json" with {
  type: "json",
};
import tile115Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-realschule-9-kvt.json" with {
  type: "json",
};
import tile110Raw from "../../../tests/fixtures/curriculum/zam-academy-englisch-realschule-10-kvt.json" with {
  type: "json",
};
import tile116Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-2fs-gymnasium-6-kvt.json" with {
  type: "json",
};
import tile117Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-2fs-gymnasium-7-kvt.json" with {
  type: "json",
};
import tile118Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-2fs-gymnasium-8-kvt.json" with {
  type: "json",
};
import tile119Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-2fs-gymnasium-9-kvt.json" with {
  type: "json",
};
import tile257Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-bos-12-kvt.json" with {
  type: "json",
};
import tile258Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-bos-13-kvt.json" with {
  type: "json",
};
import tile259Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-fos-11-kvt.json" with {
  type: "json",
};
import tile260Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-fos-12-kvt.json" with {
  type: "json",
};
import tile261Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-fos-13-kvt.json" with {
  type: "json",
};
import tile121Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-gymnasium-5-kvt.json" with {
  type: "json",
};
import tile122Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-gymnasium-6-kvt.json" with {
  type: "json",
};
import tile123Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-gymnasium-7-kvt.json" with {
  type: "json",
};
import tile124Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-gymnasium-8-kvt.json" with {
  type: "json",
};
import tile125Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-gymnasium-9-kvt.json" with {
  type: "json",
};
import tile120Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-gymnasium-10-kvt.json" with {
  type: "json",
};
import tile262Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-gymnasium-11-kvt.json" with {
  type: "json",
};
import tile263Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-gymnasium-12-kvt.json" with {
  type: "json",
};
import tile264Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-gymnasium-13-kvt.json" with {
  type: "json",
};
import tile127Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-realschule-7-kvt.json" with {
  type: "json",
};
import tile128Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-realschule-8-kvt.json" with {
  type: "json",
};
import tile129Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-realschule-9-kvt.json" with {
  type: "json",
};
import tile126Raw from "../../../tests/fixtures/curriculum/zam-academy-franzoesisch-realschule-10-kvt.json" with {
  type: "json",
};
import tile131Raw from "../../../tests/fixtures/curriculum/zam-academy-geographie-gymnasium-5-kvt.json" with {
  type: "json",
};
import tile132Raw from "../../../tests/fixtures/curriculum/zam-academy-geographie-gymnasium-7-kvt.json" with {
  type: "json",
};
import tile130Raw from "../../../tests/fixtures/curriculum/zam-academy-geographie-gymnasium-10-kvt.json" with {
  type: "json",
};
import tile265Raw from "../../../tests/fixtures/curriculum/zam-academy-geographie-gymnasium-11-kvt.json" with {
  type: "json",
};
import tile266Raw from "../../../tests/fixtures/curriculum/zam-academy-geographie-gymnasium-12-kvt.json" with {
  type: "json",
};
import tile267Raw from "../../../tests/fixtures/curriculum/zam-academy-geographie-gymnasium-13-kvt.json" with {
  type: "json",
};
import tile133Raw from "../../../tests/fixtures/curriculum/zam-academy-geographie-mittelschule-10-kvt.json" with {
  type: "json",
};
import tile134Raw from "../../../tests/fixtures/curriculum/zam-academy-geographie-realschule-5-kvt.json" with {
  type: "json",
};
import tile135Raw from "../../../tests/fixtures/curriculum/zam-academy-geographie-realschule-6-kvt.json" with {
  type: "json",
};
import tile136Raw from "../../../tests/fixtures/curriculum/zam-academy-geographie-realschule-7-kvt.json" with {
  type: "json",
};
import tile137Raw from "../../../tests/fixtures/curriculum/zam-academy-geographie-realschule-8-kvt.json" with {
  type: "json",
};
import tile138Raw from "../../../tests/fixtures/curriculum/zam-academy-geographie-realschule-9-kvt.json" with {
  type: "json",
};
import tile268Raw from "../../../tests/fixtures/curriculum/zam-academy-geschichte-fos-11-kvt.json" with {
  type: "json",
};
import tile140Raw from "../../../tests/fixtures/curriculum/zam-academy-geschichte-gymnasium-6-kvt.json" with {
  type: "json",
};
import tile141Raw from "../../../tests/fixtures/curriculum/zam-academy-geschichte-gymnasium-7-kvt.json" with {
  type: "json",
};
import tile142Raw from "../../../tests/fixtures/curriculum/zam-academy-geschichte-gymnasium-8-kvt.json" with {
  type: "json",
};
import tile143Raw from "../../../tests/fixtures/curriculum/zam-academy-geschichte-gymnasium-9-kvt.json" with {
  type: "json",
};
import tile139Raw from "../../../tests/fixtures/curriculum/zam-academy-geschichte-gymnasium-10-kvt.json" with {
  type: "json",
};
import tile269Raw from "../../../tests/fixtures/curriculum/zam-academy-geschichte-gymnasium-11-kvt.json" with {
  type: "json",
};
import tile270Raw from "../../../tests/fixtures/curriculum/zam-academy-geschichte-gymnasium-12-kvt.json" with {
  type: "json",
};
import tile271Raw from "../../../tests/fixtures/curriculum/zam-academy-geschichte-gymnasium-13-kvt.json" with {
  type: "json",
};
import tile145Raw from "../../../tests/fixtures/curriculum/zam-academy-geschichte-realschule-6-kvt.json" with {
  type: "json",
};
import tile146Raw from "../../../tests/fixtures/curriculum/zam-academy-geschichte-realschule-7-kvt.json" with {
  type: "json",
};
import tile147Raw from "../../../tests/fixtures/curriculum/zam-academy-geschichte-realschule-8-kvt.json" with {
  type: "json",
};
import tile148Raw from "../../../tests/fixtures/curriculum/zam-academy-geschichte-realschule-9-kvt.json" with {
  type: "json",
};
import tile144Raw from "../../../tests/fixtures/curriculum/zam-academy-geschichte-realschule-10-kvt.json" with {
  type: "json",
};
import tile149Raw from "../../../tests/fixtures/curriculum/zam-academy-gpg-mittelschule-5-kvt.json" with {
  type: "json",
};
import tile150Raw from "../../../tests/fixtures/curriculum/zam-academy-gpg-mittelschule-8-kvt.json" with {
  type: "json",
};
import tile151Raw from "../../../tests/fixtures/curriculum/zam-academy-gpg-mittelschule-9-kvt.json" with {
  type: "json",
};
import tile272Raw from "../../../tests/fixtures/curriculum/zam-academy-gpug-bos-12-kvt.json" with {
  type: "json",
};
import tile273Raw from "../../../tests/fixtures/curriculum/zam-academy-gpug-bos-13-kvt.json" with {
  type: "json",
};
import tile274Raw from "../../../tests/fixtures/curriculum/zam-academy-gpug-fos-13-kvt.json" with {
  type: "json",
};
import tile152Raw from "../../../tests/fixtures/curriculum/zam-academy-hsu-grundschule-4-kvt.json" with {
  type: "json",
};
import tile275Raw from "../../../tests/fixtures/curriculum/zam-academy-informatik-bos-12-kvt.json" with {
  type: "json",
};
import tile276Raw from "../../../tests/fixtures/curriculum/zam-academy-informatik-bos-13-kvt.json" with {
  type: "json",
};
import tile277Raw from "../../../tests/fixtures/curriculum/zam-academy-informatik-fos-12-kvt.json" with {
  type: "json",
};
import tile278Raw from "../../../tests/fixtures/curriculum/zam-academy-informatik-fos-13-kvt.json" with {
  type: "json",
};
import tile155Raw from "../../../tests/fixtures/curriculum/zam-academy-informatik-gymnasium-6-kvt.json" with {
  type: "json",
};
import tile156Raw from "../../../tests/fixtures/curriculum/zam-academy-informatik-gymnasium-9-kvt.json" with {
  type: "json",
};
import tile153Raw from "../../../tests/fixtures/curriculum/zam-academy-informatik-gymnasium-10-kvt.json" with {
  type: "json",
};
import tile154Raw from "../../../tests/fixtures/curriculum/zam-academy-informatik-gymnasium-11-kvt.json" with {
  type: "json",
};
import tile279Raw from "../../../tests/fixtures/curriculum/zam-academy-informatik-gymnasium-12-kvt.json" with {
  type: "json",
};
import tile280Raw from "../../../tests/fixtures/curriculum/zam-academy-informatik-gymnasium-13-kvt.json" with {
  type: "json",
};
import tile158Raw from "../../../tests/fixtures/curriculum/zam-academy-informatik-mittelschule-6-kvt.json" with {
  type: "json",
};
import tile159Raw from "../../../tests/fixtures/curriculum/zam-academy-informatik-mittelschule-7-kvt.json" with {
  type: "json",
};
import tile160Raw from "../../../tests/fixtures/curriculum/zam-academy-informatik-mittelschule-8-kvt.json" with {
  type: "json",
};
import tile161Raw from "../../../tests/fixtures/curriculum/zam-academy-informatik-mittelschule-9-kvt.json" with {
  type: "json",
};
import tile157Raw from "../../../tests/fixtures/curriculum/zam-academy-informatik-mittelschule-10-kvt.json" with {
  type: "json",
};
import tile163Raw from "../../../tests/fixtures/curriculum/zam-academy-informatik-realschule-8-kvt.json" with {
  type: "json",
};
import tile162Raw from "../../../tests/fixtures/curriculum/zam-academy-informatik-realschule-10-kvt.json" with {
  type: "json",
};
import tile281Raw from "../../../tests/fixtures/curriculum/zam-academy-kit-fos-11-kvt.json" with {
  type: "json",
};
import tile165Raw from "../../../tests/fixtures/curriculum/zam-academy-latein-gymnasium-5-kvt.json" with {
  type: "json",
};
import tile166Raw from "../../../tests/fixtures/curriculum/zam-academy-latein-gymnasium-6-kvt.json" with {
  type: "json",
};
import tile167Raw from "../../../tests/fixtures/curriculum/zam-academy-latein-gymnasium-6-l2-kvt.json" with {
  type: "json",
};
import tile168Raw from "../../../tests/fixtures/curriculum/zam-academy-latein-gymnasium-7-l1-kvt.json" with {
  type: "json",
};
import tile169Raw from "../../../tests/fixtures/curriculum/zam-academy-latein-gymnasium-7-l2-kvt.json" with {
  type: "json",
};
import tile170Raw from "../../../tests/fixtures/curriculum/zam-academy-latein-gymnasium-8-l1-kvt.json" with {
  type: "json",
};
import tile171Raw from "../../../tests/fixtures/curriculum/zam-academy-latein-gymnasium-8-l2-kvt.json" with {
  type: "json",
};
import tile172Raw from "../../../tests/fixtures/curriculum/zam-academy-latein-gymnasium-9-l1-kvt.json" with {
  type: "json",
};
import tile164Raw from "../../../tests/fixtures/curriculum/zam-academy-latein-gymnasium-10-kvt.json" with {
  type: "json",
};
import tile282Raw from "../../../tests/fixtures/curriculum/zam-academy-latein-gymnasium-11-kvt.json" with {
  type: "json",
};
import tile283Raw from "../../../tests/fixtures/curriculum/zam-academy-latein-gymnasium-12-kvt.json" with {
  type: "json",
};
import tile284Raw from "../../../tests/fixtures/curriculum/zam-academy-latein-gymnasium-13-kvt.json" with {
  type: "json",
};
import tile285Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-bos-12-kvt.json" with {
  type: "json",
};
import tile286Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-bos-13-kvt.json" with {
  type: "json",
};
import tile287Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-fos-11-kvt.json" with {
  type: "json",
};
import tile288Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-fos-12-kvt.json" with {
  type: "json",
};
import tile289Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-fos-13-kvt.json" with {
  type: "json",
};
import tile173Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-grundschule-4-kvt.json" with {
  type: "json",
};
import tile178Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-gymnasium-5-kvt.json" with {
  type: "json",
};
import tile179Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-gymnasium-6-kvt.json" with {
  type: "json",
};
import tile180Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-gymnasium-7-kvt.json" with {
  type: "json",
};
import tile181Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-gymnasium-8-kvt.json" with {
  type: "json",
};
import tile182Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-gymnasium-9-kvt.json" with {
  type: "json",
};
import tile174Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-gymnasium-10-kvt.json" with {
  type: "json",
};
import tile175Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-gymnasium-11-kvt.json" with {
  type: "json",
};
import tile176Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-gymnasium-12-kvt.json" with {
  type: "json",
};
import tile177Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-gymnasium-13-kvt.json" with {
  type: "json",
};
import tile184Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-mittelschule-5-kvt.json" with {
  type: "json",
};
import tile185Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-mittelschule-6-kvt.json" with {
  type: "json",
};
import tile186Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-mittelschule-7-kvt.json" with {
  type: "json",
};
import tile187Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-mittelschule-8-kvt.json" with {
  type: "json",
};
import tile188Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-mittelschule-9-kvt.json" with {
  type: "json",
};
import tile183Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-mittelschule-10-kvt.json" with {
  type: "json",
};
import tile190Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-realschule-5-kvt.json" with {
  type: "json",
};
import tile191Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-realschule-6-kvt.json" with {
  type: "json",
};
import tile192Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-realschule-7-kvt.json" with {
  type: "json",
};
import tile193Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-realschule-8-kvt.json" with {
  type: "json",
};
import tile194Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-realschule-9-kvt.json" with {
  type: "json",
};
import tile189Raw from "../../../tests/fixtures/curriculum/zam-academy-mathematik-realschule-10-kvt.json" with {
  type: "json",
};
import tile195Raw from "../../../tests/fixtures/curriculum/zam-academy-nt-gymnasium-7-kvt.json" with {
  type: "json",
};
import tile197Raw from "../../../tests/fixtures/curriculum/zam-academy-nt-mittelschule-5-kvt.json" with {
  type: "json",
};
import tile198Raw from "../../../tests/fixtures/curriculum/zam-academy-nt-mittelschule-6-kvt.json" with {
  type: "json",
};
import tile199Raw from "../../../tests/fixtures/curriculum/zam-academy-nt-mittelschule-7-kvt.json" with {
  type: "json",
};
import tile200Raw from "../../../tests/fixtures/curriculum/zam-academy-nt-mittelschule-8-kvt.json" with {
  type: "json",
};
import tile201Raw from "../../../tests/fixtures/curriculum/zam-academy-nt-mittelschule-9-kvt.json" with {
  type: "json",
};
import tile196Raw from "../../../tests/fixtures/curriculum/zam-academy-nt-mittelschule-10-kvt.json" with {
  type: "json",
};
import tile290Raw from "../../../tests/fixtures/curriculum/zam-academy-physik-bos-12-kvt.json" with {
  type: "json",
};
import tile291Raw from "../../../tests/fixtures/curriculum/zam-academy-physik-bos-13-kvt.json" with {
  type: "json",
};
import tile202Raw from "../../../tests/fixtures/curriculum/zam-academy-physik-fos-11-kvt.json" with {
  type: "json",
};
import tile292Raw from "../../../tests/fixtures/curriculum/zam-academy-physik-fos-12-kvt.json" with {
  type: "json",
};
import tile293Raw from "../../../tests/fixtures/curriculum/zam-academy-physik-fos-13-kvt.json" with {
  type: "json",
};
import tile205Raw from "../../../tests/fixtures/curriculum/zam-academy-physik-gymnasium-7-kvt.json" with {
  type: "json",
};
import tile206Raw from "../../../tests/fixtures/curriculum/zam-academy-physik-gymnasium-8-kvt.json" with {
  type: "json",
};
import tile207Raw from "../../../tests/fixtures/curriculum/zam-academy-physik-gymnasium-9-kvt.json" with {
  type: "json",
};
import tile203Raw from "../../../tests/fixtures/curriculum/zam-academy-physik-gymnasium-10-kvt.json" with {
  type: "json",
};
import tile204Raw from "../../../tests/fixtures/curriculum/zam-academy-physik-gymnasium-11-kvt.json" with {
  type: "json",
};
import tile294Raw from "../../../tests/fixtures/curriculum/zam-academy-physik-gymnasium-12-kvt.json" with {
  type: "json",
};
import tile295Raw from "../../../tests/fixtures/curriculum/zam-academy-physik-gymnasium-13-kvt.json" with {
  type: "json",
};
import tile209Raw from "../../../tests/fixtures/curriculum/zam-academy-physik-realschule-7-kvt.json" with {
  type: "json",
};
import tile210Raw from "../../../tests/fixtures/curriculum/zam-academy-physik-realschule-8-kvt.json" with {
  type: "json",
};
import tile211Raw from "../../../tests/fixtures/curriculum/zam-academy-physik-realschule-9-kvt.json" with {
  type: "json",
};
import tile208Raw from "../../../tests/fixtures/curriculum/zam-academy-physik-realschule-10-kvt.json" with {
  type: "json",
};
import tile296Raw from "../../../tests/fixtures/curriculum/zam-academy-politik-fos-12-kvt.json" with {
  type: "json",
};
import tile213Raw from "../../../tests/fixtures/curriculum/zam-academy-politik-gymnasium-8-kvt.json" with {
  type: "json",
};
import tile214Raw from "../../../tests/fixtures/curriculum/zam-academy-politik-gymnasium-9-kvt.json" with {
  type: "json",
};
import tile212Raw from "../../../tests/fixtures/curriculum/zam-academy-politik-gymnasium-10-kvt.json" with {
  type: "json",
};
import tile297Raw from "../../../tests/fixtures/curriculum/zam-academy-politik-gymnasium-11-kvt.json" with {
  type: "json",
};
import tile298Raw from "../../../tests/fixtures/curriculum/zam-academy-politik-gymnasium-12-kvt.json" with {
  type: "json",
};
import tile299Raw from "../../../tests/fixtures/curriculum/zam-academy-politik-gymnasium-13-kvt.json" with {
  type: "json",
};
import tile215Raw from "../../../tests/fixtures/curriculum/zam-academy-politik-mittelschule-6-kvt.json" with {
  type: "json",
};
import tile216Raw from "../../../tests/fixtures/curriculum/zam-academy-politik-mittelschule-7-kvt.json" with {
  type: "json",
};
import tile217Raw from "../../../tests/fixtures/curriculum/zam-academy-politik-realschule-10-kvt.json" with {
  type: "json",
};
import tile218Raw from "../../../tests/fixtures/curriculum/zam-academy-sql-kvt.json" with {
  type: "json",
};
import tile219Raw from "../../../tests/fixtures/curriculum/zam-academy-uml-kvt.json" with {
  type: "json",
};
import tile300Raw from "../../../tests/fixtures/curriculum/zam-academy-wirtschaft-bos-12-kvt.json" with {
  type: "json",
};
import tile301Raw from "../../../tests/fixtures/curriculum/zam-academy-wirtschaft-bos-13-kvt.json" with {
  type: "json",
};
import tile302Raw from "../../../tests/fixtures/curriculum/zam-academy-wirtschaft-fos-11-kvt.json" with {
  type: "json",
};
import tile303Raw from "../../../tests/fixtures/curriculum/zam-academy-wirtschaft-fos-12-kvt.json" with {
  type: "json",
};
import tile304Raw from "../../../tests/fixtures/curriculum/zam-academy-wirtschaft-fos-13-kvt.json" with {
  type: "json",
};
import tile221Raw from "../../../tests/fixtures/curriculum/zam-academy-wirtschaft-mittelschule-7-kvt.json" with {
  type: "json",
};
import tile222Raw from "../../../tests/fixtures/curriculum/zam-academy-wirtschaft-mittelschule-8-kvt.json" with {
  type: "json",
};
import tile223Raw from "../../../tests/fixtures/curriculum/zam-academy-wirtschaft-mittelschule-9-kvt.json" with {
  type: "json",
};
import tile220Raw from "../../../tests/fixtures/curriculum/zam-academy-wirtschaft-mittelschule-10-kvt.json" with {
  type: "json",
};
import tile225Raw from "../../../tests/fixtures/curriculum/zam-academy-wirtschaft-recht-gymnasium-8-kvt.json" with {
  type: "json",
};
import tile226Raw from "../../../tests/fixtures/curriculum/zam-academy-wirtschaft-recht-gymnasium-9-kvt.json" with {
  type: "json",
};
import tile224Raw from "../../../tests/fixtures/curriculum/zam-academy-wirtschaft-recht-gymnasium-10-kvt.json" with {
  type: "json",
};
import tile305Raw from "../../../tests/fixtures/curriculum/zam-academy-wirtschaft-recht-gymnasium-11-kvt.json" with {
  type: "json",
};
import tile306Raw from "../../../tests/fixtures/curriculum/zam-academy-wirtschaft-recht-gymnasium-12-kvt.json" with {
  type: "json",
};
import tile307Raw from "../../../tests/fixtures/curriculum/zam-academy-wirtschaft-recht-gymnasium-13-kvt.json" with {
  type: "json",
};
import tile227Raw from "../../../tests/fixtures/curriculum/zam-academy-wirtschaft-recht-realschule-8-kvt.json" with {
  type: "json",
};
import tile228Raw from "../../../tests/fixtures/curriculum/zam-academy-wirtschaft-recht-realschule-9-kvt.json" with {
  type: "json",
};
// --- end bundled-tile-imports ---

export interface CurriculumScope {
  provider: string;
  schoolType?: string;
  grade?: number;
  track?: string;
  subject?: string;
}

/** Lower case, with `_`, `/` and blanks folded to `-`: `II_III` → `ii-iii`. */
function compactCurriculumCode(code: string): string {
  return code
    .trim()
    .toLowerCase()
    .replace(/[_\s/]+/g, "-");
}

/**
 * Track membership for scope lookup. A combined II/III binding reaches its
 * individual branches; a binding for II alone never reaches IIIa or IIIb.
 * A combined scope is a broad filter, while a learner's exact branch limits
 * the offer to that branch. Other providers keep literal normalized ids.
 */
function curriculumTrackMembers(
  provider: string,
  schoolType: string | undefined,
  track: string,
): string[] {
  const compact = compactCurriculumCode(track);
  if (provider === "lehrplanplus-bayern" && schoolType === "realschule") {
    if (compact === "i" || compact === "wpfg1") return ["I"];
    if (compact === "ii" || compact === "wpfg2") return ["II"];
    if (/^(iii-?a|wpfg3-?a)$/.test(compact)) return ["IIIa"];
    if (/^(iii-?b|wpfg3-?b)$/.test(compact)) return ["IIIb"];
    if (compact === "iii" || compact === "wpfg3") return ["IIIa", "IIIb"];
    if (/^(ii-iii|ii-3|wpfg2-3)$/.test(compact)) return ["II", "IIIa", "IIIb"];
    // Wirtschaft und Recht 9 is one Fachlehrplan for groups I and III.
    if (/^(i-iii|i-3|wpfg1-3)$/.test(compact)) return ["I", "IIIa", "IIIb"];
  }
  if (provider === "lehrplanplus-bayern" && schoolType === "mittelschule") {
    if (compact === "r" || compact === "regelklasse") return ["R"];
    if (compact === "m" || compact === "mittlere-reife-klasse") return ["M"];
  }
  return [compact];
}

/**
 * A subject as the scope lookup compares it. A learner's position carries
 * the manifest's subject id; for the Realschule that is `it`,
 * `bwl-rechnungswesen` and `wirtschaft-und-recht`, which older cells spell
 * `informatik` or `informationstechnologie`, `bwr` and `wirtschaft_und_recht`.
 */
function canonicalCurriculumSubject(
  provider: string,
  schoolType: string | undefined,
  subject: string,
): string {
  const compact = compactCurriculumCode(subject);
  if (provider === "lehrplanplus-bayern" && schoolType === "realschule") {
    if (compact === "informatik" || compact === "informationstechnologie") {
      return "it";
    }
    if (compact === "bwr") return "bwl-rechnungswesen";
  }
  return compact;
}

export interface BundledCellInfo {
  id: string;
  title: string;
  gradeLabel: string;
  description: string;
  publisher: string;
  publishedAt: string;
  atomCount: number;
  inScopeAtomIds: string[];
  /** Curriculum positions this cell covers, used by every discovery surface. */
  curriculumScopes: CurriculumScope[];
  /** A public preview: no teacher has reviewed its content yet. */
  preview: boolean;
}

export interface BundledCellStatus extends BundledCellInfo {
  installed: boolean;
  enrolled: boolean;
  cardCount: number;
  /**
   * True when this cell comes from the cached ZAM Academy catalog without a
   * local `cell.json` copy yet: agents can see it, but the learner must click
   * „Aufnehmen“ in ZAM Academy to download and enrol it (ADR 2026-11-22).
   */
  requiresLearnerEnrol?: boolean;
  /** A private provider's package (ADR 2026-11-25): which provider. */
  provider?: { id: string; title: string };
  /**
   * The library holds it (a curator installed it, or the learner did): an
   * agent can enrol from the library without any download.
   */
  installedInLibrary?: boolean;
  /** Additional cards a learner can take from an installed team tile. */
  newItems?: number;
}

export interface BundledCellEnrolResult {
  success: boolean;
  cellId: string;
  installed: boolean;
  cardsCreated: number;
  cardsReused: number;
  alreadyEnrolled: boolean;
}

/**
 * The academy cells this release bundles as previews. A cell file does not say
 * so, and it is copied byte for byte, so `npm run academy:sync` records the
 * catalog's flag in the lock next to it.
 */
const BUNDLED_PREVIEW_IDS: ReadonlySet<string> = new Set(
  academyCellsLock
    .filter((entry) => "preview" in entry && entry.preview === true)
    .map((entry) => entry.id),
);

// --- begin bundled-tile-map ---
export const BUNDLED_TILES: Record<string, BundledTile> = {
  [(tile1Raw as unknown as BundledTile).tile_id]:
    tile1Raw as unknown as BundledTile,
  [(tile43Raw as unknown as BundledTile).tile_id]:
    tile43Raw as unknown as BundledTile,
  [(tile44Raw as unknown as BundledTile).tile_id]:
    tile44Raw as unknown as BundledTile,
  [(tile45Raw as unknown as BundledTile).tile_id]:
    tile45Raw as unknown as BundledTile,
  [(tile46Raw as unknown as BundledTile).tile_id]:
    tile46Raw as unknown as BundledTile,
  [(tile47Raw as unknown as BundledTile).tile_id]:
    tile47Raw as unknown as BundledTile,
  [(tile48Raw as unknown as BundledTile).tile_id]:
    tile48Raw as unknown as BundledTile,
  [(tile49Raw as unknown as BundledTile).tile_id]:
    tile49Raw as unknown as BundledTile,
  [(tile50Raw as unknown as BundledTile).tile_id]:
    tile50Raw as unknown as BundledTile,
  [(tile51Raw as unknown as BundledTile).tile_id]:
    tile51Raw as unknown as BundledTile,
  [(tile52Raw as unknown as BundledTile).tile_id]:
    tile52Raw as unknown as BundledTile,
  [(tile53Raw as unknown as BundledTile).tile_id]:
    tile53Raw as unknown as BundledTile,
  [(tile54Raw as unknown as BundledTile).tile_id]:
    tile54Raw as unknown as BundledTile,
  [(tile55Raw as unknown as BundledTile).tile_id]:
    tile55Raw as unknown as BundledTile,
  [(tile56Raw as unknown as BundledTile).tile_id]:
    tile56Raw as unknown as BundledTile,
  [(tile57Raw as unknown as BundledTile).tile_id]:
    tile57Raw as unknown as BundledTile,
  [(tile58Raw as unknown as BundledTile).tile_id]:
    tile58Raw as unknown as BundledTile,
  [(tile59Raw as unknown as BundledTile).tile_id]:
    tile59Raw as unknown as BundledTile,
  [(tile60Raw as unknown as BundledTile).tile_id]:
    tile60Raw as unknown as BundledTile,
  [(tile61Raw as unknown as BundledTile).tile_id]:
    tile61Raw as unknown as BundledTile,
  [(tile62Raw as unknown as BundledTile).tile_id]:
    tile62Raw as unknown as BundledTile,
  [(tile63Raw as unknown as BundledTile).tile_id]:
    tile63Raw as unknown as BundledTile,
  [(tile64Raw as unknown as BundledTile).tile_id]:
    tile64Raw as unknown as BundledTile,
  [(tile65Raw as unknown as BundledTile).tile_id]:
    tile65Raw as unknown as BundledTile,
  [(tile66Raw as unknown as BundledTile).tile_id]:
    tile66Raw as unknown as BundledTile,
  [(tile67Raw as unknown as BundledTile).tile_id]:
    tile67Raw as unknown as BundledTile,
  [(tile68Raw as unknown as BundledTile).tile_id]:
    tile68Raw as unknown as BundledTile,
  [(tile69Raw as unknown as BundledTile).tile_id]:
    tile69Raw as unknown as BundledTile,
  [(tile70Raw as unknown as BundledTile).tile_id]:
    tile70Raw as unknown as BundledTile,
  [(tile71Raw as unknown as BundledTile).tile_id]:
    tile71Raw as unknown as BundledTile,
  [(tile72Raw as unknown as BundledTile).tile_id]:
    tile72Raw as unknown as BundledTile,
  [(tile73Raw as unknown as BundledTile).tile_id]:
    tile73Raw as unknown as BundledTile,
  [(tile74Raw as unknown as BundledTile).tile_id]:
    tile74Raw as unknown as BundledTile,
  [(tile75Raw as unknown as BundledTile).tile_id]:
    tile75Raw as unknown as BundledTile,
  [(tile76Raw as unknown as BundledTile).tile_id]:
    tile76Raw as unknown as BundledTile,
  [(tile77Raw as unknown as BundledTile).tile_id]:
    tile77Raw as unknown as BundledTile,
  [(tile78Raw as unknown as BundledTile).tile_id]:
    tile78Raw as unknown as BundledTile,
  [(tile79Raw as unknown as BundledTile).tile_id]:
    tile79Raw as unknown as BundledTile,
  [(tile80Raw as unknown as BundledTile).tile_id]:
    tile80Raw as unknown as BundledTile,
  [(tile81Raw as unknown as BundledTile).tile_id]:
    tile81Raw as unknown as BundledTile,
  [(tile82Raw as unknown as BundledTile).tile_id]:
    tile82Raw as unknown as BundledTile,
  [(tile83Raw as unknown as BundledTile).tile_id]:
    tile83Raw as unknown as BundledTile,
  [(tile84Raw as unknown as BundledTile).tile_id]:
    tile84Raw as unknown as BundledTile,
  [(tile85Raw as unknown as BundledTile).tile_id]:
    tile85Raw as unknown as BundledTile,
  [(tile86Raw as unknown as BundledTile).tile_id]:
    tile86Raw as unknown as BundledTile,
  [(tile87Raw as unknown as BundledTile).tile_id]:
    tile87Raw as unknown as BundledTile,
  [(tile88Raw as unknown as BundledTile).tile_id]:
    tile88Raw as unknown as BundledTile,
  [(tile89Raw as unknown as BundledTile).tile_id]:
    tile89Raw as unknown as BundledTile,
  [(tile90Raw as unknown as BundledTile).tile_id]:
    tile90Raw as unknown as BundledTile,
  [(tile91Raw as unknown as BundledTile).tile_id]:
    tile91Raw as unknown as BundledTile,
  [(tile92Raw as unknown as BundledTile).tile_id]:
    tile92Raw as unknown as BundledTile,
  [(tile93Raw as unknown as BundledTile).tile_id]:
    tile93Raw as unknown as BundledTile,
  [(tile94Raw as unknown as BundledTile).tile_id]:
    tile94Raw as unknown as BundledTile,
  [(tile95Raw as unknown as BundledTile).tile_id]:
    tile95Raw as unknown as BundledTile,
  [(tile96Raw as unknown as BundledTile).tile_id]:
    tile96Raw as unknown as BundledTile,
  [(tile97Raw as unknown as BundledTile).tile_id]:
    tile97Raw as unknown as BundledTile,
  [(tile98Raw as unknown as BundledTile).tile_id]:
    tile98Raw as unknown as BundledTile,
  [(tile99Raw as unknown as BundledTile).tile_id]:
    tile99Raw as unknown as BundledTile,
  [(tile100Raw as unknown as BundledTile).tile_id]:
    tile100Raw as unknown as BundledTile,
  [(tile101Raw as unknown as BundledTile).tile_id]:
    tile101Raw as unknown as BundledTile,
  [(tile102Raw as unknown as BundledTile).tile_id]:
    tile102Raw as unknown as BundledTile,
  [(tile103Raw as unknown as BundledTile).tile_id]:
    tile103Raw as unknown as BundledTile,
  [(tile104Raw as unknown as BundledTile).tile_id]:
    tile104Raw as unknown as BundledTile,
  [(tile105Raw as unknown as BundledTile).tile_id]:
    tile105Raw as unknown as BundledTile,
  [(tile106Raw as unknown as BundledTile).tile_id]:
    tile106Raw as unknown as BundledTile,
  [(tile107Raw as unknown as BundledTile).tile_id]:
    tile107Raw as unknown as BundledTile,
  [(tile108Raw as unknown as BundledTile).tile_id]:
    tile108Raw as unknown as BundledTile,
  [(tile109Raw as unknown as BundledTile).tile_id]:
    tile109Raw as unknown as BundledTile,
  [(tile110Raw as unknown as BundledTile).tile_id]:
    tile110Raw as unknown as BundledTile,
  [(tile111Raw as unknown as BundledTile).tile_id]:
    tile111Raw as unknown as BundledTile,
  [(tile112Raw as unknown as BundledTile).tile_id]:
    tile112Raw as unknown as BundledTile,
  [(tile113Raw as unknown as BundledTile).tile_id]:
    tile113Raw as unknown as BundledTile,
  [(tile114Raw as unknown as BundledTile).tile_id]:
    tile114Raw as unknown as BundledTile,
  [(tile115Raw as unknown as BundledTile).tile_id]:
    tile115Raw as unknown as BundledTile,
  [(tile116Raw as unknown as BundledTile).tile_id]:
    tile116Raw as unknown as BundledTile,
  [(tile117Raw as unknown as BundledTile).tile_id]:
    tile117Raw as unknown as BundledTile,
  [(tile118Raw as unknown as BundledTile).tile_id]:
    tile118Raw as unknown as BundledTile,
  [(tile119Raw as unknown as BundledTile).tile_id]:
    tile119Raw as unknown as BundledTile,
  [(tile120Raw as unknown as BundledTile).tile_id]:
    tile120Raw as unknown as BundledTile,
  [(tile121Raw as unknown as BundledTile).tile_id]:
    tile121Raw as unknown as BundledTile,
  [(tile122Raw as unknown as BundledTile).tile_id]:
    tile122Raw as unknown as BundledTile,
  [(tile123Raw as unknown as BundledTile).tile_id]:
    tile123Raw as unknown as BundledTile,
  [(tile124Raw as unknown as BundledTile).tile_id]:
    tile124Raw as unknown as BundledTile,
  [(tile125Raw as unknown as BundledTile).tile_id]:
    tile125Raw as unknown as BundledTile,
  [(tile126Raw as unknown as BundledTile).tile_id]:
    tile126Raw as unknown as BundledTile,
  [(tile127Raw as unknown as BundledTile).tile_id]:
    tile127Raw as unknown as BundledTile,
  [(tile128Raw as unknown as BundledTile).tile_id]:
    tile128Raw as unknown as BundledTile,
  [(tile129Raw as unknown as BundledTile).tile_id]:
    tile129Raw as unknown as BundledTile,
  [(tile130Raw as unknown as BundledTile).tile_id]:
    tile130Raw as unknown as BundledTile,
  [(tile131Raw as unknown as BundledTile).tile_id]:
    tile131Raw as unknown as BundledTile,
  [(tile132Raw as unknown as BundledTile).tile_id]:
    tile132Raw as unknown as BundledTile,
  [(tile133Raw as unknown as BundledTile).tile_id]:
    tile133Raw as unknown as BundledTile,
  [(tile134Raw as unknown as BundledTile).tile_id]:
    tile134Raw as unknown as BundledTile,
  [(tile135Raw as unknown as BundledTile).tile_id]:
    tile135Raw as unknown as BundledTile,
  [(tile136Raw as unknown as BundledTile).tile_id]:
    tile136Raw as unknown as BundledTile,
  [(tile137Raw as unknown as BundledTile).tile_id]:
    tile137Raw as unknown as BundledTile,
  [(tile138Raw as unknown as BundledTile).tile_id]:
    tile138Raw as unknown as BundledTile,
  [(tile139Raw as unknown as BundledTile).tile_id]:
    tile139Raw as unknown as BundledTile,
  [(tile140Raw as unknown as BundledTile).tile_id]:
    tile140Raw as unknown as BundledTile,
  [(tile141Raw as unknown as BundledTile).tile_id]:
    tile141Raw as unknown as BundledTile,
  [(tile142Raw as unknown as BundledTile).tile_id]:
    tile142Raw as unknown as BundledTile,
  [(tile143Raw as unknown as BundledTile).tile_id]:
    tile143Raw as unknown as BundledTile,
  [(tile144Raw as unknown as BundledTile).tile_id]:
    tile144Raw as unknown as BundledTile,
  [(tile145Raw as unknown as BundledTile).tile_id]:
    tile145Raw as unknown as BundledTile,
  [(tile146Raw as unknown as BundledTile).tile_id]:
    tile146Raw as unknown as BundledTile,
  [(tile147Raw as unknown as BundledTile).tile_id]:
    tile147Raw as unknown as BundledTile,
  [(tile148Raw as unknown as BundledTile).tile_id]:
    tile148Raw as unknown as BundledTile,
  [(tile149Raw as unknown as BundledTile).tile_id]:
    tile149Raw as unknown as BundledTile,
  [(tile150Raw as unknown as BundledTile).tile_id]:
    tile150Raw as unknown as BundledTile,
  [(tile151Raw as unknown as BundledTile).tile_id]:
    tile151Raw as unknown as BundledTile,
  [(tile152Raw as unknown as BundledTile).tile_id]:
    tile152Raw as unknown as BundledTile,
  [(tile153Raw as unknown as BundledTile).tile_id]:
    tile153Raw as unknown as BundledTile,
  [(tile154Raw as unknown as BundledTile).tile_id]:
    tile154Raw as unknown as BundledTile,
  [(tile155Raw as unknown as BundledTile).tile_id]:
    tile155Raw as unknown as BundledTile,
  [(tile156Raw as unknown as BundledTile).tile_id]:
    tile156Raw as unknown as BundledTile,
  [(tile157Raw as unknown as BundledTile).tile_id]:
    tile157Raw as unknown as BundledTile,
  [(tile158Raw as unknown as BundledTile).tile_id]:
    tile158Raw as unknown as BundledTile,
  [(tile159Raw as unknown as BundledTile).tile_id]:
    tile159Raw as unknown as BundledTile,
  [(tile160Raw as unknown as BundledTile).tile_id]:
    tile160Raw as unknown as BundledTile,
  [(tile161Raw as unknown as BundledTile).tile_id]:
    tile161Raw as unknown as BundledTile,
  [(tile162Raw as unknown as BundledTile).tile_id]:
    tile162Raw as unknown as BundledTile,
  [(tile163Raw as unknown as BundledTile).tile_id]:
    tile163Raw as unknown as BundledTile,
  [(tile164Raw as unknown as BundledTile).tile_id]:
    tile164Raw as unknown as BundledTile,
  [(tile165Raw as unknown as BundledTile).tile_id]:
    tile165Raw as unknown as BundledTile,
  [(tile166Raw as unknown as BundledTile).tile_id]:
    tile166Raw as unknown as BundledTile,
  [(tile167Raw as unknown as BundledTile).tile_id]:
    tile167Raw as unknown as BundledTile,
  [(tile168Raw as unknown as BundledTile).tile_id]:
    tile168Raw as unknown as BundledTile,
  [(tile169Raw as unknown as BundledTile).tile_id]:
    tile169Raw as unknown as BundledTile,
  [(tile170Raw as unknown as BundledTile).tile_id]:
    tile170Raw as unknown as BundledTile,
  [(tile171Raw as unknown as BundledTile).tile_id]:
    tile171Raw as unknown as BundledTile,
  [(tile172Raw as unknown as BundledTile).tile_id]:
    tile172Raw as unknown as BundledTile,
  [(tile173Raw as unknown as BundledTile).tile_id]:
    tile173Raw as unknown as BundledTile,
  [(tile174Raw as unknown as BundledTile).tile_id]:
    tile174Raw as unknown as BundledTile,
  [(tile175Raw as unknown as BundledTile).tile_id]:
    tile175Raw as unknown as BundledTile,
  [(tile176Raw as unknown as BundledTile).tile_id]:
    tile176Raw as unknown as BundledTile,
  [(tile177Raw as unknown as BundledTile).tile_id]:
    tile177Raw as unknown as BundledTile,
  [(tile178Raw as unknown as BundledTile).tile_id]:
    tile178Raw as unknown as BundledTile,
  [(tile179Raw as unknown as BundledTile).tile_id]:
    tile179Raw as unknown as BundledTile,
  [(tile180Raw as unknown as BundledTile).tile_id]:
    tile180Raw as unknown as BundledTile,
  [(tile181Raw as unknown as BundledTile).tile_id]:
    tile181Raw as unknown as BundledTile,
  [(tile182Raw as unknown as BundledTile).tile_id]:
    tile182Raw as unknown as BundledTile,
  [(tile183Raw as unknown as BundledTile).tile_id]:
    tile183Raw as unknown as BundledTile,
  [(tile184Raw as unknown as BundledTile).tile_id]:
    tile184Raw as unknown as BundledTile,
  [(tile185Raw as unknown as BundledTile).tile_id]:
    tile185Raw as unknown as BundledTile,
  [(tile186Raw as unknown as BundledTile).tile_id]:
    tile186Raw as unknown as BundledTile,
  [(tile187Raw as unknown as BundledTile).tile_id]:
    tile187Raw as unknown as BundledTile,
  [(tile188Raw as unknown as BundledTile).tile_id]:
    tile188Raw as unknown as BundledTile,
  [(tile189Raw as unknown as BundledTile).tile_id]:
    tile189Raw as unknown as BundledTile,
  [(tile190Raw as unknown as BundledTile).tile_id]:
    tile190Raw as unknown as BundledTile,
  [(tile191Raw as unknown as BundledTile).tile_id]:
    tile191Raw as unknown as BundledTile,
  [(tile192Raw as unknown as BundledTile).tile_id]:
    tile192Raw as unknown as BundledTile,
  [(tile193Raw as unknown as BundledTile).tile_id]:
    tile193Raw as unknown as BundledTile,
  [(tile194Raw as unknown as BundledTile).tile_id]:
    tile194Raw as unknown as BundledTile,
  [(tile195Raw as unknown as BundledTile).tile_id]:
    tile195Raw as unknown as BundledTile,
  [(tile196Raw as unknown as BundledTile).tile_id]:
    tile196Raw as unknown as BundledTile,
  [(tile197Raw as unknown as BundledTile).tile_id]:
    tile197Raw as unknown as BundledTile,
  [(tile198Raw as unknown as BundledTile).tile_id]:
    tile198Raw as unknown as BundledTile,
  [(tile199Raw as unknown as BundledTile).tile_id]:
    tile199Raw as unknown as BundledTile,
  [(tile200Raw as unknown as BundledTile).tile_id]:
    tile200Raw as unknown as BundledTile,
  [(tile201Raw as unknown as BundledTile).tile_id]:
    tile201Raw as unknown as BundledTile,
  [(tile202Raw as unknown as BundledTile).tile_id]:
    tile202Raw as unknown as BundledTile,
  [(tile203Raw as unknown as BundledTile).tile_id]:
    tile203Raw as unknown as BundledTile,
  [(tile204Raw as unknown as BundledTile).tile_id]:
    tile204Raw as unknown as BundledTile,
  [(tile205Raw as unknown as BundledTile).tile_id]:
    tile205Raw as unknown as BundledTile,
  [(tile206Raw as unknown as BundledTile).tile_id]:
    tile206Raw as unknown as BundledTile,
  [(tile207Raw as unknown as BundledTile).tile_id]:
    tile207Raw as unknown as BundledTile,
  [(tile208Raw as unknown as BundledTile).tile_id]:
    tile208Raw as unknown as BundledTile,
  [(tile209Raw as unknown as BundledTile).tile_id]:
    tile209Raw as unknown as BundledTile,
  [(tile210Raw as unknown as BundledTile).tile_id]:
    tile210Raw as unknown as BundledTile,
  [(tile211Raw as unknown as BundledTile).tile_id]:
    tile211Raw as unknown as BundledTile,
  [(tile212Raw as unknown as BundledTile).tile_id]:
    tile212Raw as unknown as BundledTile,
  [(tile213Raw as unknown as BundledTile).tile_id]:
    tile213Raw as unknown as BundledTile,
  [(tile214Raw as unknown as BundledTile).tile_id]:
    tile214Raw as unknown as BundledTile,
  [(tile215Raw as unknown as BundledTile).tile_id]:
    tile215Raw as unknown as BundledTile,
  [(tile216Raw as unknown as BundledTile).tile_id]:
    tile216Raw as unknown as BundledTile,
  [(tile217Raw as unknown as BundledTile).tile_id]:
    tile217Raw as unknown as BundledTile,
  [(tile218Raw as unknown as BundledTile).tile_id]:
    tile218Raw as unknown as BundledTile,
  [(tile219Raw as unknown as BundledTile).tile_id]:
    tile219Raw as unknown as BundledTile,
  [(tile220Raw as unknown as BundledTile).tile_id]:
    tile220Raw as unknown as BundledTile,
  [(tile221Raw as unknown as BundledTile).tile_id]:
    tile221Raw as unknown as BundledTile,
  [(tile222Raw as unknown as BundledTile).tile_id]:
    tile222Raw as unknown as BundledTile,
  [(tile223Raw as unknown as BundledTile).tile_id]:
    tile223Raw as unknown as BundledTile,
  [(tile224Raw as unknown as BundledTile).tile_id]:
    tile224Raw as unknown as BundledTile,
  [(tile225Raw as unknown as BundledTile).tile_id]:
    tile225Raw as unknown as BundledTile,
  [(tile226Raw as unknown as BundledTile).tile_id]:
    tile226Raw as unknown as BundledTile,
  [(tile227Raw as unknown as BundledTile).tile_id]:
    tile227Raw as unknown as BundledTile,
  [(tile228Raw as unknown as BundledTile).tile_id]:
    tile228Raw as unknown as BundledTile,
  [(tile229Raw as unknown as BundledTile).tile_id]:
    tile229Raw as unknown as BundledTile,
  [(tile230Raw as unknown as BundledTile).tile_id]:
    tile230Raw as unknown as BundledTile,
  [(tile231Raw as unknown as BundledTile).tile_id]:
    tile231Raw as unknown as BundledTile,
  [(tile232Raw as unknown as BundledTile).tile_id]:
    tile232Raw as unknown as BundledTile,
  [(tile233Raw as unknown as BundledTile).tile_id]:
    tile233Raw as unknown as BundledTile,
  [(tile234Raw as unknown as BundledTile).tile_id]:
    tile234Raw as unknown as BundledTile,
  [(tile235Raw as unknown as BundledTile).tile_id]:
    tile235Raw as unknown as BundledTile,
  [(tile236Raw as unknown as BundledTile).tile_id]:
    tile236Raw as unknown as BundledTile,
  [(tile237Raw as unknown as BundledTile).tile_id]:
    tile237Raw as unknown as BundledTile,
  [(tile238Raw as unknown as BundledTile).tile_id]:
    tile238Raw as unknown as BundledTile,
  [(tile239Raw as unknown as BundledTile).tile_id]:
    tile239Raw as unknown as BundledTile,
  [(tile240Raw as unknown as BundledTile).tile_id]:
    tile240Raw as unknown as BundledTile,
  [(tile241Raw as unknown as BundledTile).tile_id]:
    tile241Raw as unknown as BundledTile,
  [(tile242Raw as unknown as BundledTile).tile_id]:
    tile242Raw as unknown as BundledTile,
  [(tile243Raw as unknown as BundledTile).tile_id]:
    tile243Raw as unknown as BundledTile,
  [(tile244Raw as unknown as BundledTile).tile_id]:
    tile244Raw as unknown as BundledTile,
  [(tile245Raw as unknown as BundledTile).tile_id]:
    tile245Raw as unknown as BundledTile,
  [(tile246Raw as unknown as BundledTile).tile_id]:
    tile246Raw as unknown as BundledTile,
  [(tile247Raw as unknown as BundledTile).tile_id]:
    tile247Raw as unknown as BundledTile,
  [(tile248Raw as unknown as BundledTile).tile_id]:
    tile248Raw as unknown as BundledTile,
  [(tile249Raw as unknown as BundledTile).tile_id]:
    tile249Raw as unknown as BundledTile,
  [(tile250Raw as unknown as BundledTile).tile_id]:
    tile250Raw as unknown as BundledTile,
  [(tile251Raw as unknown as BundledTile).tile_id]:
    tile251Raw as unknown as BundledTile,
  [(tile252Raw as unknown as BundledTile).tile_id]:
    tile252Raw as unknown as BundledTile,
  [(tile253Raw as unknown as BundledTile).tile_id]:
    tile253Raw as unknown as BundledTile,
  [(tile254Raw as unknown as BundledTile).tile_id]:
    tile254Raw as unknown as BundledTile,
  [(tile255Raw as unknown as BundledTile).tile_id]:
    tile255Raw as unknown as BundledTile,
  [(tile256Raw as unknown as BundledTile).tile_id]:
    tile256Raw as unknown as BundledTile,
  [(tile257Raw as unknown as BundledTile).tile_id]:
    tile257Raw as unknown as BundledTile,
  [(tile258Raw as unknown as BundledTile).tile_id]:
    tile258Raw as unknown as BundledTile,
  [(tile259Raw as unknown as BundledTile).tile_id]:
    tile259Raw as unknown as BundledTile,
  [(tile260Raw as unknown as BundledTile).tile_id]:
    tile260Raw as unknown as BundledTile,
  [(tile261Raw as unknown as BundledTile).tile_id]:
    tile261Raw as unknown as BundledTile,
  [(tile262Raw as unknown as BundledTile).tile_id]:
    tile262Raw as unknown as BundledTile,
  [(tile263Raw as unknown as BundledTile).tile_id]:
    tile263Raw as unknown as BundledTile,
  [(tile264Raw as unknown as BundledTile).tile_id]:
    tile264Raw as unknown as BundledTile,
  [(tile265Raw as unknown as BundledTile).tile_id]:
    tile265Raw as unknown as BundledTile,
  [(tile266Raw as unknown as BundledTile).tile_id]:
    tile266Raw as unknown as BundledTile,
  [(tile267Raw as unknown as BundledTile).tile_id]:
    tile267Raw as unknown as BundledTile,
  [(tile268Raw as unknown as BundledTile).tile_id]:
    tile268Raw as unknown as BundledTile,
  [(tile269Raw as unknown as BundledTile).tile_id]:
    tile269Raw as unknown as BundledTile,
  [(tile270Raw as unknown as BundledTile).tile_id]:
    tile270Raw as unknown as BundledTile,
  [(tile271Raw as unknown as BundledTile).tile_id]:
    tile271Raw as unknown as BundledTile,
  [(tile272Raw as unknown as BundledTile).tile_id]:
    tile272Raw as unknown as BundledTile,
  [(tile273Raw as unknown as BundledTile).tile_id]:
    tile273Raw as unknown as BundledTile,
  [(tile274Raw as unknown as BundledTile).tile_id]:
    tile274Raw as unknown as BundledTile,
  [(tile275Raw as unknown as BundledTile).tile_id]:
    tile275Raw as unknown as BundledTile,
  [(tile276Raw as unknown as BundledTile).tile_id]:
    tile276Raw as unknown as BundledTile,
  [(tile277Raw as unknown as BundledTile).tile_id]:
    tile277Raw as unknown as BundledTile,
  [(tile278Raw as unknown as BundledTile).tile_id]:
    tile278Raw as unknown as BundledTile,
  [(tile279Raw as unknown as BundledTile).tile_id]:
    tile279Raw as unknown as BundledTile,
  [(tile280Raw as unknown as BundledTile).tile_id]:
    tile280Raw as unknown as BundledTile,
  [(tile281Raw as unknown as BundledTile).tile_id]:
    tile281Raw as unknown as BundledTile,
  [(tile282Raw as unknown as BundledTile).tile_id]:
    tile282Raw as unknown as BundledTile,
  [(tile283Raw as unknown as BundledTile).tile_id]:
    tile283Raw as unknown as BundledTile,
  [(tile284Raw as unknown as BundledTile).tile_id]:
    tile284Raw as unknown as BundledTile,
  [(tile285Raw as unknown as BundledTile).tile_id]:
    tile285Raw as unknown as BundledTile,
  [(tile286Raw as unknown as BundledTile).tile_id]:
    tile286Raw as unknown as BundledTile,
  [(tile287Raw as unknown as BundledTile).tile_id]:
    tile287Raw as unknown as BundledTile,
  [(tile288Raw as unknown as BundledTile).tile_id]:
    tile288Raw as unknown as BundledTile,
  [(tile289Raw as unknown as BundledTile).tile_id]:
    tile289Raw as unknown as BundledTile,
  [(tile290Raw as unknown as BundledTile).tile_id]:
    tile290Raw as unknown as BundledTile,
  [(tile291Raw as unknown as BundledTile).tile_id]:
    tile291Raw as unknown as BundledTile,
  [(tile292Raw as unknown as BundledTile).tile_id]:
    tile292Raw as unknown as BundledTile,
  [(tile293Raw as unknown as BundledTile).tile_id]:
    tile293Raw as unknown as BundledTile,
  [(tile294Raw as unknown as BundledTile).tile_id]:
    tile294Raw as unknown as BundledTile,
  [(tile295Raw as unknown as BundledTile).tile_id]:
    tile295Raw as unknown as BundledTile,
  [(tile296Raw as unknown as BundledTile).tile_id]:
    tile296Raw as unknown as BundledTile,
  [(tile297Raw as unknown as BundledTile).tile_id]:
    tile297Raw as unknown as BundledTile,
  [(tile298Raw as unknown as BundledTile).tile_id]:
    tile298Raw as unknown as BundledTile,
  [(tile299Raw as unknown as BundledTile).tile_id]:
    tile299Raw as unknown as BundledTile,
  [(tile300Raw as unknown as BundledTile).tile_id]:
    tile300Raw as unknown as BundledTile,
  [(tile301Raw as unknown as BundledTile).tile_id]:
    tile301Raw as unknown as BundledTile,
  [(tile302Raw as unknown as BundledTile).tile_id]:
    tile302Raw as unknown as BundledTile,
  [(tile303Raw as unknown as BundledTile).tile_id]:
    tile303Raw as unknown as BundledTile,
  [(tile304Raw as unknown as BundledTile).tile_id]:
    tile304Raw as unknown as BundledTile,
  [(tile305Raw as unknown as BundledTile).tile_id]:
    tile305Raw as unknown as BundledTile,
  [(tile306Raw as unknown as BundledTile).tile_id]:
    tile306Raw as unknown as BundledTile,
  [(tile307Raw as unknown as BundledTile).tile_id]:
    tile307Raw as unknown as BundledTile,
  [(tile308Raw as unknown as BundledTile).tile_id]:
    tile308Raw as unknown as BundledTile,
};
// --- end bundled-tile-map ---

function formatGradeLabel(tile: BundledTile): string {
  const firstCurriculum = tile.atoms[0]?.curricula?.[0];
  // A binding with neither school type nor grade is no school place — a
  // ZAM Academy stage, for one (ADR 2026-10-19). It is labelled by who
  // publishes it, so a new academy cell needs no override.
  if (
    firstCurriculum &&
    !firstCurriculum.school_type &&
    firstCurriculum.grade === undefined
  ) {
    return tile.publisher || firstCurriculum.provider;
  }
  if (firstCurriculum) {
    const school =
      firstCurriculum.school_type === "gymnasium" ? "Gymnasium" : "Realschule";
    const grade = firstCurriculum.grade
      ? ` Klasse ${firstCurriculum.grade}`
      : "";
    return `${school}${grade} (Bayern)`;
  }
  return "Bayern";
}

function curriculumScopesForTile(tile: BundledTile): CurriculumScope[] {
  const scopes = new Map<string, CurriculumScope>();
  for (const atom of tile.atoms) {
    for (const binding of atom.curricula ?? []) {
      const scope: CurriculumScope = {
        provider: binding.provider,
        ...(binding.school_type ? { schoolType: binding.school_type } : {}),
        ...(binding.grade !== undefined ? { grade: binding.grade } : {}),
        ...(binding.track ? { track: binding.track } : {}),
        ...(binding.subject ? { subject: binding.subject } : {}),
      };
      const key = [
        scope.provider,
        scope.schoolType ?? "",
        scope.grade ?? "",
        scope.track ?? "",
        scope.subject ?? "",
      ].join("\u0000");
      scopes.set(key, scope);
    }
  }
  return [...scopes.values()].sort(
    (a, b) =>
      a.provider.localeCompare(b.provider) ||
      (a.schoolType ?? "").localeCompare(b.schoolType ?? "") ||
      (a.grade ?? 0) - (b.grade ?? 0) ||
      (a.subject ?? "").localeCompare(b.subject ?? "") ||
      (a.track ?? "").localeCompare(b.track ?? ""),
  );
}

const PILOT_OVERRIDES: Record<string, Partial<BundledCellInfo>> = {
  "de-by:realschule-optik": {
    title: "Optik und Lichtbrechung (Realschule 8)",
    gradeLabel: "Realschule Klasse 7/8 (Bayern)",
    description:
      "Lichtstrahl, Einfallslot, qualitative Brechung an Grenzflächen und Totalreflexion.",
    publishedAt: "2026-08-15T10:45:00Z",
    atomCount: 4,
    inScopeAtomIds: [
      "01K3X9A7R4B8C1D2E3F4G5A001",
      "01K3X9A7R4B8C1D2E3F4G5A002",
      "01K3X9A7R4B8C1D2E3F4G5A003",
    ],
  },
  "de-by:gymnasium-8-optik": {
    title: "Optik (Gymnasium 8)",
    gradeLabel: "Gymnasium Klasse 8 (Bayern)",
    description:
      "Strahlengang, Brechung, Totalreflexion, Reflexionsgesetz, Sammellinse und technische TIR-Anwendungen.",
    publishedAt: "2026-08-14T20:00:00Z",
    atomCount: 6,
    inScopeAtomIds: [
      "01K3X9A7R4B8C1D2E3F4G5A001",
      "01K3X9A7R4B8C1D2E3F4G5A002",
      "01K3X9A7R4B8C1D2E3F4G5A003",
      "01K3X9A7R4B8C1D2E3F4G5A005",
      "01K3X9A7R4B8C1D2E3F4G5A006",
      "01K3X9A7R4B8C1D2E3F4G5A007",
    ],
  },
  "de-by:realschule-optik-erweiterung": {
    title: "Optik-Erweiterung (Realschule 7 I / 8 II-III)",
    gradeLabel: "Realschule 7 I / 8 II-III (Bayern)",
    description:
      "Erweiterungszelle: Reflexionsgesetz, Sammellinsen-Abbildung und Dispersion mit kontinuierlichem Spektrum.",
    publishedAt: "2026-08-14T20:10:00Z",
    atomCount: 5,
    inScopeAtomIds: [
      "01K3X9A7R4B8C1D2E3F4G5A001",
      "01K3X9A7R4B8C1D2E3F4G5A005",
      "01K3X9A7R4B8C1D2E3F4G5A006",
      "01K3X9A7R4B8C1D2E3F4G5A002",
      "01K3X9A7R4B8C1D2E3F4G5A008",
    ],
  },
  "de-by:bos-10-optik": {
    title: "Grundlagen der Optik (BOS Vorklasse 10)",
    gradeLabel: "Berufsoberschule Klasse 10 (Bayern)",
    description:
      "Quantitative Optik: Brechung, Totalreflexion, Snellius-Formel und experimentelles Messen von Brechungsindex/Grenzwinkel.",
    publishedAt: "2026-08-14T20:20:00Z",
    atomCount: 4,
    inScopeAtomIds: [
      "01K3X9A7R4B8C1D2E3F4G5A002",
      "01K3X9A7R4B8C1D2E3F4G5A003",
      "01K3X9A7R4B8C1D2E3F4G5A004",
      "01K3X9A7R4B8C1D2E3F4G5A009",
    ],
  },
};

/**
 * The catalogue entry of a tile: a bundled one, or one installed from the
 * ZAM Academy catalog (ADR 2026-10-19 D4), which has no override.
 */
export function bundledCellInfoForTile(tile: BundledTile): BundledCellInfo {
  const override = PILOT_OVERRIDES[tile.tile_id];
  return {
    id: tile.tile_id,
    title: override?.title || tile.title || tile.tile_id,
    gradeLabel: override?.gradeLabel || formatGradeLabel(tile),
    description: override?.description || tile.description || "",
    publisher:
      override?.publisher || tile.publisher || "ZAM Curriculum Working Group",
    publishedAt:
      override?.publishedAt || tile.published_at || new Date().toISOString(),
    atomCount: override?.atomCount ?? tile.atoms.length,
    inScopeAtomIds: override?.inScopeAtomIds || tile.atoms.map((a) => a.id),
    curriculumScopes: curriculumScopesForTile(tile),
    preview: BUNDLED_PREVIEW_IDS.has(tile.tile_id),
  };
}

export const BUNDLED_CELLS: BundledCellInfo[] = Object.values(
  BUNDLED_TILES,
).map(bundledCellInfoForTile);

export function listBundledTiles(): BundledTile[] {
  return Object.values(BUNDLED_TILES);
}

export function listBundledCells(): (BundledCellInfo & {
  tile_id: string;
  version: string;
  atoms: BundledTile["atoms"];
})[] {
  return Object.values(BUNDLED_TILES).map((t) => {
    const override = PILOT_OVERRIDES[t.tile_id];
    return {
      id: t.tile_id,
      tile_id: t.tile_id,
      version: t.version,
      title: override?.title || t.title || t.tile_id,
      gradeLabel: override?.gradeLabel || formatGradeLabel(t),
      description: override?.description || t.description || "",
      publisher:
        override?.publisher || t.publisher || "ZAM Curriculum Working Group",
      publishedAt:
        override?.publishedAt || t.published_at || new Date().toISOString(),
      atomCount: override?.atomCount ?? t.atoms.length,
      inScopeAtomIds: override?.inScopeAtomIds || t.atoms.map((a) => a.id),
      curriculumScopes: curriculumScopesForTile(t),
      preview: BUNDLED_PREVIEW_IDS.has(t.tile_id),
      atoms: t.atoms,
    };
  });
}

export function getBundledCell(cellId: string): BundledCellInfo | undefined {
  return BUNDLED_CELLS.find((cell) => cell.id === cellId);
}

/**
 * Whether any bundled cell is outside the ZAM Academy catalog (e.g. a legacy
 * Bavarian curriculum cell not yet served through academy.zam-os.org).
 */
export function hasNonAcademyCurriculumCells(
  cells: readonly Pick<BundledCellInfo, "id">[] = BUNDLED_CELLS,
): boolean {
  return cells.some((cell) => !cell.id.startsWith("zam-academy:"));
}

export function findBundledCellByPrefix(prefix: string) {
  const tile = Object.values(BUNDLED_TILES).find(
    (t) => t.tile_id === prefix || t.tile_id.startsWith(prefix),
  );
  if (!tile) return undefined;
  return {
    id: tile.tile_id,
    tile_id: tile.tile_id,
    version: tile.version,
    title: tile.title || tile.tile_id,
    description: tile.description || "",
    publisher: tile.publisher,
    published_at: tile.published_at,
    sources: tile.sources,
    atoms: tile.atoms,
  };
}

type CurriculumBinding = NonNullable<
  BundledTile["atoms"][number]["curricula"]
>[number];

/** Whether one curriculum binding of a cell fits the learner's position. */
function bindingMatchesScope(
  binding: CurriculumBinding,
  scope: CurriculumScope,
): boolean {
  if (binding.provider !== scope.provider) return false;
  // A binding with neither school type nor grade is no school place — a ZAM
  // Academy stage, for one (ADR 2026-10-19) — so no school place offers it.
  if (
    (scope.schoolType !== undefined || scope.grade !== undefined) &&
    !binding.school_type &&
    binding.grade === undefined
  ) {
    return false;
  }
  if (
    scope.schoolType !== undefined &&
    binding.school_type !== undefined &&
    binding.school_type !== scope.schoolType
  ) {
    return false;
  }
  if (
    scope.grade !== undefined &&
    binding.grade !== undefined &&
    binding.grade !== scope.grade
  ) {
    return false;
  }
  if (
    scope.subject !== undefined &&
    binding.subject !== undefined &&
    binding.subject !== "" &&
    canonicalCurriculumSubject(
      binding.provider,
      binding.school_type ?? scope.schoolType,
      binding.subject,
    ) !==
      canonicalCurriculumSubject(
        scope.provider,
        scope.schoolType ?? binding.school_type,
        scope.subject,
      )
  ) {
    return false;
  }
  if (
    scope.track !== undefined &&
    binding.track !== undefined &&
    binding.track !== ""
  ) {
    const bindingTracks = curriculumTrackMembers(
      binding.provider,
      binding.school_type ?? scope.schoolType,
      binding.track,
    );
    const scopeTracks = curriculumTrackMembers(
      scope.provider,
      scope.schoolType ?? binding.school_type,
      scope.track,
    );
    if (!bindingTracks.some((track) => scopeTracks.includes(track)))
      return false;
  }
  return true;
}

/** A cell that fits a position, and whether it covers the position fully. */
interface ScopeMatch {
  cell: BundledCellInfo;
  specificity: number;
  /**
   * A binding names the position's grade (or the position names none). A cell
   * that fits a grade only through grade-less bindings — a module the school
   * may teach in any year, such as IT 2.5.1 — covers that grade in part.
   */
  coversFully: boolean;
}

/** One pass over the bundle: every fitting cell, best match first. */
function matchScope(scope: CurriculumScope): ScopeMatch[] {
  const matches: ScopeMatch[] = [];

  for (const cell of BUNDLED_CELLS) {
    const tile = BUNDLED_TILES[cell.id];
    if (!tile) continue;

    // The Academy index lists the joint German course for both grades,
    // while the tile binds its lessons to the start of the two-year course.
    const lookup =
      cell.id === "zam-academy:deutsch-gymnasium-12" &&
      scope.provider === "lehrplanplus-bayern" &&
      scope.grade === 13
        ? { ...scope, grade: 12 }
        : scope;
    let best = -1;
    let coversFully = false;
    for (const atom of tile.atoms) {
      for (const binding of atom.curricula ?? []) {
        if (!bindingMatchesScope(binding, lookup)) continue;

        const specificity =
          (binding.school_type ? 1 : 0) +
          (binding.grade !== undefined ? 1 : 0) +
          (binding.subject ? 1 : 0) +
          (binding.track ? 1 : 0);
        if (specificity > best) best = specificity;
        if (scope.grade === undefined || binding.grade !== undefined)
          coversFully = true;
      }
    }

    if (best >= 0) matches.push({ cell, specificity: best, coversFully });
  }

  return matches.sort(
    (a, b) =>
      b.specificity - a.specificity || a.cell.id.localeCompare(b.cell.id),
  );
}

/**
 * Cells that fit a curriculum position, best match first.
 *
 * **The cell has precedence** (owner decision 2026-08-15). Every fitting cell
 * is offered first. Whether the generic curriculum importer stays available
 * beside them is decided per binding by `needsGenericCurriculumImport`.
 */
export function findBundledCellsForScope(
  scope: CurriculumScope,
): BundledCellInfo[] {
  return matchScope(scope).map((entry) => entry.cell);
}

/**
 * Whether the generic curriculum importer is still the right tool here.
 *
 * `false` means a cell covers this position fully and should be offered
 * instead. `true` means no cell fits, or the fitting cells cover the position
 * only in part (grade-less module bindings): offer them, and the importer
 * beside them.
 */
export function needsGenericCurriculumImport(scope: CurriculumScope): boolean {
  return !matchScope(scope).some((entry) => entry.coversFully);
}

/** Get the raw KVT tile definition for a bundled cell. */
export function getBundledCellTile(cellId: string): BundledTile | undefined {
  return BUNDLED_TILES[cellId];
}

/** Check if every atom and practice item of a bundled cell is installed. */
export async function isBundledCellInstalled(
  db: Database,
  cellId: string,
): Promise<boolean> {
  const tile = getBundledCellTile(cellId);
  if (!tile) return false;
  const ids = tile.atoms.map((atom) => atom.id);
  const placeholders = ids.map(() => "?").join(",");
  const row = (await db
    .prepare(
      `SELECT COUNT(*) AS n FROM learning_atoms WHERE id IN (${placeholders})`,
    )
    .get(...ids)) as { n: number };
  if (row.n !== ids.length) return false;

  const itemIds = tile.atoms.flatMap((atom) =>
    atom.practice_items.map((item) => item.id),
  );
  const itemPlaceholders = itemIds.map(() => "?").join(",");
  const itemRow = (await db
    .prepare(
      `SELECT COUNT(*) AS n FROM tokens WHERE id IN (${itemPlaceholders})`,
    )
    .get(...itemIds)) as { n: number };
  return itemRow.n === itemIds.length;
}

/** Check if a learner has enrolled (holds cards) in a bundled cell. */
export async function getBundledCellEnrolment(
  db: Database,
  userId: string,
  cellId: string,
): Promise<{ installed: boolean; enrolled: boolean; cardCount: number }> {
  const cell = getBundledCell(cellId);
  if (!cell) {
    return { installed: false, enrolled: false, cardCount: 0 };
  }
  const [status] = await getBundledCellsWithStatus(db, userId, [cell]);
  return {
    installed: status.installed,
    enrolled: status.enrolled,
    cardCount: status.cardCount,
  };
}

/** Retrieve all bundled cells with their live installation and enrolment status. */
const STATUS_QUERY_CHUNK_SIZE = 400;

function chunks<T>(values: T[]): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < values.length; i += STATUS_QUERY_CHUNK_SIZE) {
    result.push(values.slice(i, i + STATUS_QUERY_CHUNK_SIZE));
  }
  return result;
}

async function existingIds(
  db: Database,
  table: "learning_atoms" | "tokens",
  ids: string[],
): Promise<Set<string>> {
  const existing = new Set<string>();
  for (const batch of chunks(ids)) {
    const placeholders = batch.map(() => "?").join(",");
    const rows = (await db
      .prepare(`SELECT id FROM ${table} WHERE id IN (${placeholders})`)
      .all(...batch)) as Array<{ id: string }>;
    for (const row of rows) existing.add(row.id);
  }
  return existing;
}

/**
 * Retrieve bundled cells with live status in a handful of bulk queries.
 *
 * Mobile used to make two or three Tauri IPC round trips for every cell. That
 * was tolerable for the four pilot cells and unusable for the 228-cell library.
 * Keeping the aggregation in the kernel gives Desktop, MCP and both mobile
 * platforms the same scalable answer.
 */
export async function getBundledCellsWithStatus(
  db: Database,
  userId: string,
  requestedCells: readonly BundledCellInfo[] = BUNDLED_CELLS,
  tileOf: (cellId: string) => BundledTile | undefined = (cellId) =>
    BUNDLED_TILES[cellId],
): Promise<BundledCellStatus[]> {
  if (requestedCells.length === 0) return [];

  const tileAtoms = new Map<string, string[]>();
  const tileItems = new Map<string, string[]>();
  const allAtomIds = new Set<string>();
  const allItemIds = new Set<string>();

  for (const cell of requestedCells) {
    const tile = tileOf(cell.id);
    // No tile means nothing to install, which is never "installed" — the
    // per-cell path returns false here, and an empty `.every()` would not.
    if (!tile) continue;
    const atomIds = tile.atoms.map((atom) => atom.id);
    const itemIds = tile.atoms.flatMap((atom) =>
      atom.practice_items.map((item) => item.id),
    );
    tileAtoms.set(cell.id, atomIds);
    tileItems.set(cell.id, itemIds);
    for (const id of atomIds) allAtomIds.add(id);
    for (const id of itemIds) allItemIds.add(id);
    // An override may scope a cell to a subset of its tile, but the two must
    // never drift apart: an id we do not query for reads back as "no cards".
    for (const id of cell.inScopeAtomIds) allAtomIds.add(id);
  }

  const atomIds = [...allAtomIds];
  const [installedAtoms, installedItems] = await Promise.all([
    existingIds(db, "learning_atoms", atomIds),
    existingIds(db, "tokens", [...allItemIds]),
  ]);

  const cardIdsByAtom = new Map<string, Set<string>>();
  for (const batch of chunks(atomIds)) {
    const placeholders = batch.map(() => "?").join(",");
    const rows = (await db
      .prepare(
        `SELECT c.id, t.atom_id
           FROM cards c
           JOIN tokens t ON t.id = c.token_id
          WHERE c.user_id = ?
            AND c.detached_at IS NULL
            AND t.atom_id IN (${placeholders})`,
      )
      .all(userId, ...batch)) as Array<{ id: string; atom_id: string }>;
    for (const row of rows) {
      const ids = cardIdsByAtom.get(row.atom_id) ?? new Set<string>();
      ids.add(row.id);
      cardIdsByAtom.set(row.atom_id, ids);
    }
  }

  const covered = (id: string) => cardIdsByAtom.has(id);
  // A public Academy release may add atoms. One install timestamps all
  // its new atoms together and later updates preserve created_at. Only
  // check partially covered public cells, in batches, and require active
  // coverage of the entire original group. This is a display hint, never
  // evidence for recording a learner's explicit package choice.
  const partial = requestedCells.filter(
    (cell) =>
      cell.id.startsWith("zam-academy:") &&
      cell.inScopeAtomIds.some(covered) &&
      !cell.inScopeAtomIds.every(covered),
  );
  const createdAt = new Map<string, string>();
  for (const batch of chunks(partial.flatMap((cell) => cell.inScopeAtomIds))) {
    const rows = (await db
      .prepare(
        `SELECT id, created_at FROM learning_atoms WHERE id IN (${batch.map(() => "?").join(",")})`,
      )
      .all(...batch)) as Array<{ id: string; created_at: string }>;
    for (const row of rows) createdAt.set(row.id, row.created_at);
  }
  const heldBeforeGrowth = new Set<string>();
  for (const cell of partial) {
    const dates = cell.inScopeAtomIds.map((id) => createdAt.get(id));
    if (dates.some((date) => !date)) continue;
    const first = dates.sort()[0];
    if (
      cell.inScopeAtomIds.every(
        (id) => covered(id) || createdAt.get(id) !== first,
      )
    ) {
      heldBeforeGrowth.add(cell.id);
    }
  }

  return requestedCells.map((cell) => {
    const installed =
      (tileAtoms.get(cell.id)?.every((id) => installedAtoms.has(id)) ??
        false) &&
      (tileItems.get(cell.id) ?? []).every((id) => installedItems.has(id));
    const enrolled =
      (cell.inScopeAtomIds.length > 0 && cell.inScopeAtomIds.every(covered)) ||
      (installed && heldBeforeGrowth.has(cell.id));
    const cardCount = cell.inScopeAtomIds.reduce(
      (count, atomId) => count + (cardIdsByAtom.get(atomId)?.size ?? 0),
      0,
    );
    return { ...cell, installed, enrolled, cardCount };
  });
}

/**
 * Enrol a learner in a bundled cell.
 */
export interface EnrolBundledCellOptions {
  /**
   * A tile from the ZAM Academy catalog for this id: a cell this build does
   * not bundle, or a newer version of one it does (ADR 2026-10-19 D4). The
   * caller supplies it from what the learner fetched; the kernel never does.
   */
  resolveTile?: (cellId: string) => BundledTile | undefined;
  onProgress?: (progress: EnrolBundledCellProgress) => void;
  /**
   * A private provider's cell (ADR 2026-11-25): its identity, app URL and
   * preview mark go to `installKvtTile`, whose guard keeps the tile inside
   * the namespace.
   */
  install?: Pick<InstallKvtOptions, "provider" | "appUrl" | "preview">;
}

/** Counts work in each pass, including items already held by the learner. */
export interface EnrolBundledCellProgress {
  phase: "installing" | "enrolling";
  done: number;
  total: number;
}

/** The newer of two tiles for one id; the compiled one when unordered. */
function newerTile(
  compiled: BundledTile | undefined,
  resolved: BundledTile | undefined,
): BundledTile | undefined {
  if (!resolved) return compiled;
  if (!compiled) return resolved;
  const order = compareTileVersions(
    String(resolved.version),
    String(compiled.version),
  );
  return order === 1 ? resolved : compiled;
}

/** The version a library last installed of a tile, if any. */
export async function installedTileVersion(
  db: Database,
  tileId: string,
): Promise<string | null> {
  const row = (await db
    .prepare(
      "SELECT version FROM installed_tiles WHERE tile_id = ? AND version <> ''",
    )
    .get(tileId)) as { version: string | null } | undefined;
  return row?.version ?? null;
}

/** Public Academy packages have no pilot restriction. The installed library
 * can be ahead of both the bundle and the device's cache. Count missing
 * published items in one query, including detached cards among those owned. */
export async function installedAcademyCells(
  db: Database,
  userId: string,
  cellId?: string,
) {
  const rows = (await db
    .prepare(
      `SELECT it.tile_id, it.version,
            COUNT(t.id) AS items,
            COUNT(CASE WHEN c.detached_at IS NULL THEN c.id END) AS active,
            COUNT(t.id) - COUNT(c.id) AS missing
       FROM installed_tiles it
       LEFT JOIN tile_atoms ta ON ta.tile_id = it.tile_id
       LEFT JOIN tokens t ON t.atom_id = ta.atom_id
            AND t.deprecated_at IS NULL AND t.editorial_state = 'published'
       LEFT JOIN cards c ON c.token_id = t.id AND c.user_id = ?
      WHERE it.tile_id LIKE 'zam-academy:%' AND it.version <> ''
        ${cellId ? "AND it.tile_id = ?" : ""}
      GROUP BY it.tile_id, it.version`,
    )
    .all(userId, ...(cellId ? [cellId] : []))) as Array<{
    tile_id: string;
    version: string;
    items: number;
    active: number;
    missing: number;
  }>;
  return new Map(
    rows.map((row) => [
      row.tile_id,
      {
        version: row.version,
        items: Number(row.items),
        active: Number(row.active),
        newItems: Number(row.missing),
      },
    ]),
  );
}

async function installedAcademyAtomIds(db: Database, cellId: string) {
  const atoms = (await db
    .prepare(
      "SELECT atom_id FROM tile_atoms WHERE tile_id = ? ORDER BY atom_id",
    )
    .all(cellId)) as Array<{ atom_id: string }>;
  return atoms.map((row) => row.atom_id);
}

/** Explicitly collect missing cards from an already held public Academy
 * cell, including after an earlier client installed only the new content. */
export async function collectAcademyCards(
  db: Database,
  userId: string,
  cellId: string,
  onProgress?: EnrolBundledCellOptions["onProgress"],
) {
  const cell = (await installedAcademyCells(db, userId, cellId)).get(cellId);
  if (!cell) throw new Error(`Not an installed Academy cell: ${cellId}`);
  if (!cell.active || !cell.newItems) return { cardsCreated: 0 };
  const atomIds = await installedAcademyAtomIds(db, cellId);
  return materialiseKvtCards(db, userId, atomIds, {
    onProgress: onProgress
      ? (progress) => onProgress({ phase: "enrolling", ...progress })
      : undefined,
  });
}

export async function enrolBundledCell(
  db: Database,
  userId: string,
  cellId: string,
  options: EnrolBundledCellOptions = {},
): Promise<BundledCellEnrolResult> {
  if (!userId.trim()) {
    throw new Error("userId is required to enrol in a learning cell");
  }
  const compiled = getBundledCellTile(cellId);
  const tile = newerTile(compiled, options.resolveTile?.(cellId));
  if (!tile || tile.tile_id !== cellId) {
    throw new Error(`Bundled cell not found: ${cellId}`);
  }
  if (tile !== compiled && db.dialect === "postgres") {
    throw new Error(
      "A team library gets academy cells with ZAM releases: zam team reinstall-tiles",
    );
  }
  // The chosen tile can add entire atoms beyond the compiled snapshot.
  // Keep the explicit pilot scopes for non-Academy cells.
  let inScopeAtomIds = bundledCellInfoForTile(tile).inScopeAtomIds;

  // Step 1: Install content (creates zero cards) — unless the library
  // already holds a newer version, which enrolling must not downgrade.
  const installed = await installedTileVersion(db, cellId);
  if (compareTileVersions(installed, String(tile.version)) === 1) {
    if (cellId.startsWith("zam-academy:")) {
      const local = await installedAcademyAtomIds(db, cellId);
      if (local.length) inScopeAtomIds = local;
    }
  } else {
    await installKvtTile(db, tile, {
      ...options.install,
      onProgress: options.onProgress
        ? (progress) =>
            options.onProgress?.({ phase: "installing", ...progress })
        : undefined,
    });
  }

  // Step 2: Enrol learner for in-scope curriculum atoms.
  const materialiseRes = await materialiseKvtCards(db, userId, inScopeAtomIds, {
    onProgress: options.onProgress
      ? (progress) => options.onProgress?.({ phase: "enrolling", ...progress })
      : undefined,
  });

  const alreadyEnrolled =
    materialiseRes.cardsCreated === 0 && materialiseRes.cardsReused > 0;

  return {
    success: true,
    cellId,
    installed: true,
    cardsCreated: materialiseRes.cardsCreated,
    cardsReused: materialiseRes.cardsReused,
    alreadyEnrolled,
  };
}

// ── Delivering changed tiles to an existing library (ADR 2026-10-14b D7) ────

/** When this process started: a tile that failed since is not retried now. */
const PROCESS_STARTED_AT = new Date().toISOString();

export interface ReconcileBundledTilesOptions {
  /** Most tiles to reinstall in one call; the next start continues. */
  maxTiles?: number;
  /** Stops between tiles when aborted. */
  signal?: AbortSignal;
}

export interface ReconcileBundledTilesResult {
  /** Bundled tiles with at least one installed item. */
  installed: number;
  /** Tiles reinstalled by this call. */
  reinstalled: string[];
  /** Tiles that failed, with the reason; retried at the next start. */
  failed: Array<{ tileId: string; error: string }>;
  /** Changed tiles left for a later call (limit reached or aborted). */
  remaining: number;
}

/**
 * Reinstall held bundled tiles whose version changed or whose explicit
 * curriculum withdrawals have not yet been applied, so
 * learners who enrolled before a fix receive it (ADR 2026-10-14b Decision 7).
 *
 * Only installed tiles are touched, one transaction each, at most
 * `maxTiles` per call; a tile with installed items but no recorded version
 * counts as changed once. A tile that failed since this process started is
 * skipped, so a broken tile never loops. Never on a team library: there an
 * app update must not publish curriculum — the administrator runs
 * `zam team reinstall-tiles`.
 */
export async function reconcileInstalledBundledTiles(
  db: Database,
  options: ReconcileBundledTilesOptions & { allowTeamLibrary?: boolean } = {},
): Promise<ReconcileBundledTilesResult> {
  if (db.dialect === "postgres" && !options.allowTeamLibrary) {
    throw new Error(
      "A team library's tiles are reinstalled by its administrator: zam team reinstall-tiles",
    );
  }
  const tiles = Object.values(BUNDLED_TILES);
  const rows = (await db
    .prepare("SELECT tile_id, version, failed_at FROM installed_tiles")
    .all()) as Array<{
    tile_id: string;
    version: string;
    failed_at: string | null;
  }>;
  const recorded = new Map(rows.map((row) => [row.tile_id, row]));

  // Installed means recorded with a version, or — for a library from before
  // M048 — every atom and item present, as `isBundledCellInstalled` reads
  // it. A first install that failed records no version: the learner never
  // got that tile, so it is not reinstalled behind their back. One shared
  // item does not install a whole tile: the Optik tiles share six items.
  const atomIds = new Set(tiles.flatMap((t) => t.atoms.map((a) => a.id)));
  const itemIds = new Set(
    tiles.flatMap((t) =>
      t.atoms.flatMap((a) => a.practice_items.map((item) => item.id)),
    ),
  );
  const [presentAtoms, presentItems] = await Promise.all([
    existingIds(db, "learning_atoms", [...atomIds]),
    existingIds(db, "tokens", [...itemIds]),
  ]);
  const installed = tiles.filter(
    (tile) =>
      Boolean(recorded.get(tile.tile_id)?.version) ||
      tile.atoms.every(
        (atom) =>
          presentAtoms.has(atom.id) &&
          atom.practice_items.every((item) => presentItems.has(item.id)),
      ),
  );
  const changed: BundledTile[] = [];
  for (const tile of installed) {
    const row = recorded.get(tile.tile_id);
    if (row?.failed_at && row.failed_at >= PROCESS_STARTED_AT) continue;
    if (!row) {
      changed.push(tile);
      continue;
    }
    // A newer catalog version is never downgraded. An older kernel may
    // have recorded this same tile version without applying its explicit
    // withdrawals; repair it once, only while those bindings remain.
    const order = compareTileVersions(row.version, String(tile.version));
    if (order === 1) continue;
    const versionChanged =
      row.failed_at !== null ||
      (order === null ? row.version !== String(tile.version) : order === -1);
    let pending = false;
    if (!versionChanged) {
      try {
        pending = await hasPendingCurriculumRetirements(db, tile);
      } catch {
        // The installer validates and records the error below, so a bad
        // withdrawal follows the same failure backoff as a bad item.
        pending = true;
      }
    }
    if (versionChanged || pending) changed.push(tile);
  }

  const limit = Math.max(0, options.maxTiles ?? Number.POSITIVE_INFINITY);
  const result: ReconcileBundledTilesResult = {
    installed: installed.length,
    reinstalled: [],
    failed: [],
    remaining: 0,
  };
  for (const [index, tile] of changed.entries()) {
    if (options.signal?.aborted || result.reinstalled.length >= limit) {
      result.remaining = changed.length - index;
      break;
    }
    try {
      await installKvtTile(db, tile);
      result.reinstalled.push(tile.tile_id);
    } catch (error) {
      result.failed.push({
        tileId: tile.tile_id,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }
  return result;
}
