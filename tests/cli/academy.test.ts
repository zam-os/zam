import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  academyCacheDir,
  readCachedCatalog,
  writeCachedCell,
} from "../../src/cli/academy/cache.js";
import {
  type AcademyFetchOptions,
  fetchAcademyCatalog,
  fetchAcademyCell,
  fetchAcademyIndex,
} from "../../src/cli/academy/catalog-client.js";
import {
  academyEnrolHandler,
  academyListHandler,
  academyUpdateHandler,
} from "../../src/cli/academy/handlers.js";
import {
  enrolBundledCellHandler,
  listBundledCellsHandler,
} from "../../src/cli/bridge-handlers.js";
import type { SafeTransport } from "../../src/cli/net/safe-fetch.js";
import {
  BUNDLED_CELLS,
  BUNDLED_TILES,
  type BundledTile,
  bundledCellInfoForTile,
  type Database,
  type EnrolBundledCellProgress,
  enrolBundledCell,
  evaluateRating,
  getBundledCellEnrolment,
  getBundledCellTile,
  installKvtTile,
  installedTileVersion,
  materialiseKvtCards,
  openDatabase,
  reconcileInstalledBundledTiles,
} from "../../src/kernel/index.js";

const UML = getBundledCellTile("zam-academy:uml") as BundledTile;

/** A catalog revision that adds an atom as well as changing the version. */
function extendedUml(): BundledTile {
  const tile = structuredClone(UML);
  tile.version = "2099.1.1";
  const atom = structuredClone(tile.atoms[0]);
  atom.id = "01K8M251SYST00000000000A99";
  atom.atom_uri = `urn:zam:atom:${atom.id}`;
  atom.slug = "uml-new";
  atom.practice_items = atom.practice_items.slice(0, 3).map((item, i) => ({
    ...item,
    id: `01K8M251SYST00000000000K9${i}`,
    slug: `uml-new-${i}`,
  }));
  tile.atoms.push(atom);
  return tile;
}

/** The UML cell under an id no bundle has, and a version: a cell only the catalog has. */
function catalogOnly(version = "2026.10.1"): BundledTile {
  return {
    ...structuredClone(UML),
    tile_id: "zam-academy:nur-katalog",
    version,
  };
}

function sha(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex");
}

interface Route {
  status?: number;
  body?: Buffer;
  headers?: Record<string, string>;
}

/** A fake academy.zam-os.org; counts every request. */
function fakeAcademy(
  tiles: BundledTile[],
  extra: Record<string, Route> = {},
  previews: string[] = [],
) {
  const routes: Record<string, Route> = { ...extra };
  const cells = tiles.map((tile) => {
    const app = tile.tile_id.split(":")[1];
    const body = Buffer.from(JSON.stringify(tile));
    routes[`/${app}/cell.json`] ??= { body };
    return {
      id: tile.tile_id,
      title: tile.title,
      description: "",
      language: "de",
      version: String(tile.version),
      items: tile.atoms.reduce((n, a) => n + a.practice_items.length, 0),
      app: `/${app}/`,
      cell: `/${app}/cell.json`,
      sha256: sha(body),
      ...(previews.includes(tile.tile_id) ? { preview: true } : {}),
    };
  });
  routes["/catalog.json"] ??= {
    body: Buffer.from(JSON.stringify({ schema: 1, cells })),
  };
  const requests: string[] = [];
  const transport: SafeTransport = async (url) => {
    requests.push(url.href);
    const route = routes[url.pathname];
    if (!route) {
      return {
        status: 404,
        statusText: "Not Found",
        headers: {},
        body: Buffer.from(""),
      };
    }
    return {
      status: route.status ?? 200,
      statusText: "OK",
      headers: route.headers ?? {},
      body: route.body ?? Buffer.from(""),
    };
  };
  const fetch: AcademyFetchOptions = {
    transport,
    resolve: async () => [{ address: "185.199.108.153", family: 4 }],
  };
  return { fetch, requests };
}

const offline: AcademyFetchOptions = {
  transport: async () => {
    throw new Error("network down");
  },
  resolve: async () => [{ address: "185.199.108.153", family: 4 }],
};

describe("ZAM Academy catalog client (ADR 2026-10-19 D4)", () => {
  beforeEach(() => rmSync(academyCacheDir(), { recursive: true, force: true }));

  it("reads the catalog and a cell whose hash matches", async () => {
    const academy = fakeAcademy([catalogOnly()]);
    const { catalog } = await fetchAcademyCatalog(academy.fetch);
    const { tile } = await fetchAcademyCell(catalog.cells[0], academy.fetch);
    expect(tile.tile_id).toBe("zam-academy:nur-katalog");
    expect(academy.requests).toEqual([
      "https://academy.zam-os.org/catalog.json",
      "https://academy.zam-os.org/nur-katalog/cell.json",
    ]);
  });

  it("fails on any redirect, even to the same host", async () => {
    const academy = fakeAcademy([], {
      "/catalog.json": {
        status: 301,
        headers: { location: "https://academy.zam-os.org/v2/catalog.json" },
      },
    });
    await expect(fetchAcademyCatalog(academy.fetch)).rejects.toThrow(
      /redirect/i,
    );
  });

  it("fails when a cell's bytes, id or version do not match the catalog", async () => {
    const tampered = fakeAcademy([catalogOnly()], {
      "/nur-katalog/cell.json": {
        body: Buffer.from(JSON.stringify(catalogOnly("2026.10.1")) + " "),
      },
    });
    const { catalog } = await fetchAcademyCatalog(tampered.fetch);
    await expect(
      fetchAcademyCell(catalog.cells[0], tampered.fetch),
    ).rejects.toThrow(/hash/);

    // Same bytes as listed, but the file names another version.
    const mislabelled = catalogOnly("2026.10.1");
    const body = Buffer.from(
      JSON.stringify({ ...mislabelled, version: "2026.10.9" }),
    );
    const wrong = fakeAcademy([], {
      "/catalog.json": {
        body: Buffer.from(
          JSON.stringify({
            schema: 1,
            cells: [
              {
                id: "zam-academy:nur-katalog",
                title: "x",
                description: "",
                language: "de",
                version: "2026.10.1",
                items: 1,
                app: "/nur-katalog/",
                cell: "/nur-katalog/cell.json",
                sha256: sha(body),
              },
            ],
          }),
        ),
      },
      "/nur-katalog/cell.json": { body },
    });
    const listed = await fetchAcademyCatalog(wrong.fetch);
    await expect(
      fetchAcademyCell(listed.catalog.cells[0], wrong.fetch),
    ).rejects.toThrow(/catalog says/);
  });
});

describe("the learner's academy actions (ADR 2026-10-19 D4, D5)", () => {
  let db: Database;
  let tempDir: string;

  beforeEach(async () => {
    rmSync(academyCacheDir(), { recursive: true, force: true });
    tempDir = mkdtempSync(join(tmpdir(), "zam-academy-"));
    db = await openDatabase({
      dbPath: join(tempDir, "zam-test.db"),
      initialize: true,
      useConfiguredCloud: false,
    });
  });

  afterEach(async () => {
    await db.close();
    rmSync(tempDir, { recursive: true, force: true, maxRetries: 10 });
  });

  async function tilesInstalled(): Promise<number> {
    const row = (await db
      .prepare("SELECT COUNT(*) AS n FROM installed_tiles")
      .get()) as { n: number };
    return row.n;
  }

  it("lists bundled and catalog cells without writing the library", async () => {
    const academy = fakeAcademy([
      catalogOnly(),
      { ...UML, version: "2099.1.1" },
      getBundledCellTile("zam-academy:politik-realschule-10") as BundledTile,
      getBundledCellTile("zam-academy:biologie-realschule-8") as BundledTile,
      getBundledCellTile("zam-academy:deutsch-realschule-8") as BundledTile,
      getBundledCellTile("zam-academy:geschichte-realschule-8") as BundledTile,
      getBundledCellTile("zam-academy:englisch-realschule-8") as BundledTile,
      getBundledCellTile(
        "zam-academy:franzoesisch-realschule-8",
      ) as BundledTile,
    ]);
    const list = await academyListHandler(db, {
      user: "learner",
      fetch: academy.fetch,
    });
    expect(list.offline).toBe(false);
    // Every bundled academy cell plus the catalog-only one, sorted by id.
    expect(list.cells.map((cell) => cell.id)).toEqual([
      "zam-academy:algorithmen",
      "zam-academy:biologie-bos-12",
      "zam-academy:biologie-bos-13",
      "zam-academy:biologie-fos-11",
      "zam-academy:biologie-fos-12",
      "zam-academy:biologie-fos-13",
      "zam-academy:biologie-gymnasium-10",
      "zam-academy:biologie-gymnasium-11",
      "zam-academy:biologie-gymnasium-12",
      "zam-academy:biologie-gymnasium-13",
      "zam-academy:biologie-gymnasium-5",
      "zam-academy:biologie-gymnasium-6",
      "zam-academy:biologie-gymnasium-8",
      "zam-academy:biologie-gymnasium-9",
      "zam-academy:biologie-realschule-10",
      "zam-academy:biologie-realschule-5",
      "zam-academy:biologie-realschule-6",
      "zam-academy:biologie-realschule-7",
      "zam-academy:biologie-realschule-8",
      "zam-academy:bwr-realschule-10",
      "zam-academy:bwr-realschule-7",
      "zam-academy:bwr-realschule-9",
      "zam-academy:chemie-bos-12",
      "zam-academy:chemie-bos-13",
      "zam-academy:chemie-fos-11",
      "zam-academy:chemie-fos-12",
      "zam-academy:chemie-fos-13",
      "zam-academy:chemie-gymnasium-10",
      "zam-academy:chemie-gymnasium-11",
      "zam-academy:chemie-gymnasium-12",
      "zam-academy:chemie-gymnasium-13",
      "zam-academy:chemie-gymnasium-8",
      "zam-academy:chemie-gymnasium-9",
      "zam-academy:chemie-realschule-10",
      "zam-academy:chemie-realschule-8",
      "zam-academy:chemie-realschule-9",
      "zam-academy:datennetze",
      "zam-academy:deutsch-bos-12",
      "zam-academy:deutsch-bos-13",
      "zam-academy:deutsch-fos-11",
      "zam-academy:deutsch-fos-12",
      "zam-academy:deutsch-fos-13",
      "zam-academy:deutsch-grundschule-4",
      "zam-academy:deutsch-gymnasium-10",
      "zam-academy:deutsch-gymnasium-11",
      "zam-academy:deutsch-gymnasium-12",
      "zam-academy:deutsch-gymnasium-5",
      "zam-academy:deutsch-gymnasium-6",
      "zam-academy:deutsch-gymnasium-7",
      "zam-academy:deutsch-gymnasium-8",
      "zam-academy:deutsch-gymnasium-9",
      "zam-academy:deutsch-mittelschule-10",
      "zam-academy:deutsch-mittelschule-5",
      "zam-academy:deutsch-mittelschule-6",
      "zam-academy:deutsch-mittelschule-7",
      "zam-academy:deutsch-mittelschule-8",
      "zam-academy:deutsch-mittelschule-9",
      "zam-academy:deutsch-realschule-10",
      "zam-academy:deutsch-realschule-5",
      "zam-academy:deutsch-realschule-6",
      "zam-academy:deutsch-realschule-7",
      "zam-academy:deutsch-realschule-8",
      "zam-academy:deutsch-realschule-9",
      "zam-academy:englisch-2fs-gymnasium-6",
      "zam-academy:englisch-2fs-gymnasium-7",
      "zam-academy:englisch-2fs-gymnasium-8",
      "zam-academy:englisch-2fs-gymnasium-9",
      "zam-academy:englisch-bos-12",
      "zam-academy:englisch-bos-13",
      "zam-academy:englisch-fos-11",
      "zam-academy:englisch-fos-12",
      "zam-academy:englisch-fos-13",
      "zam-academy:englisch-gymnasium-10",
      "zam-academy:englisch-gymnasium-11",
      "zam-academy:englisch-gymnasium-12",
      "zam-academy:englisch-gymnasium-5",
      "zam-academy:englisch-gymnasium-6",
      "zam-academy:englisch-gymnasium-7",
      "zam-academy:englisch-gymnasium-8",
      "zam-academy:englisch-gymnasium-9",
      "zam-academy:englisch-mittelschule-10",
      "zam-academy:englisch-mittelschule-5",
      "zam-academy:englisch-mittelschule-6",
      "zam-academy:englisch-mittelschule-7",
      "zam-academy:englisch-mittelschule-8",
      "zam-academy:englisch-mittelschule-9",
      "zam-academy:englisch-realschule-10",
      "zam-academy:englisch-realschule-5",
      "zam-academy:englisch-realschule-6",
      "zam-academy:englisch-realschule-7",
      "zam-academy:englisch-realschule-8",
      "zam-academy:englisch-realschule-9",
      "zam-academy:franzoesisch-2fs-gymnasium-6",
      "zam-academy:franzoesisch-2fs-gymnasium-7",
      "zam-academy:franzoesisch-2fs-gymnasium-8",
      "zam-academy:franzoesisch-2fs-gymnasium-9",
      "zam-academy:franzoesisch-bos-12",
      "zam-academy:franzoesisch-bos-13",
      "zam-academy:franzoesisch-fos-11",
      "zam-academy:franzoesisch-fos-12",
      "zam-academy:franzoesisch-fos-13",
      "zam-academy:franzoesisch-gymnasium-10",
      "zam-academy:franzoesisch-gymnasium-11",
      "zam-academy:franzoesisch-gymnasium-12",
      "zam-academy:franzoesisch-gymnasium-13",
      "zam-academy:franzoesisch-gymnasium-5",
      "zam-academy:franzoesisch-gymnasium-6",
      "zam-academy:franzoesisch-gymnasium-7",
      "zam-academy:franzoesisch-gymnasium-8",
      "zam-academy:franzoesisch-gymnasium-9",
      "zam-academy:franzoesisch-realschule-10",
      "zam-academy:franzoesisch-realschule-7",
      "zam-academy:franzoesisch-realschule-8",
      "zam-academy:franzoesisch-realschule-9",
      "zam-academy:geographie-gymnasium-10",
      "zam-academy:geographie-gymnasium-11",
      "zam-academy:geographie-gymnasium-12",
      "zam-academy:geographie-gymnasium-13",
      "zam-academy:geographie-gymnasium-5",
      "zam-academy:geographie-gymnasium-7",
      "zam-academy:geographie-mittelschule-10",
      "zam-academy:geographie-realschule-5",
      "zam-academy:geographie-realschule-6",
      "zam-academy:geographie-realschule-7",
      "zam-academy:geographie-realschule-8",
      "zam-academy:geographie-realschule-9",
      "zam-academy:geschichte-fos-11",
      "zam-academy:geschichte-gymnasium-10",
      "zam-academy:geschichte-gymnasium-11",
      "zam-academy:geschichte-gymnasium-12",
      "zam-academy:geschichte-gymnasium-13",
      "zam-academy:geschichte-gymnasium-6",
      "zam-academy:geschichte-gymnasium-7",
      "zam-academy:geschichte-gymnasium-8",
      "zam-academy:geschichte-gymnasium-9",
      "zam-academy:geschichte-realschule-10",
      "zam-academy:geschichte-realschule-6",
      "zam-academy:geschichte-realschule-7",
      "zam-academy:geschichte-realschule-8",
      "zam-academy:geschichte-realschule-9",
      "zam-academy:gpg-mittelschule-5",
      "zam-academy:gpg-mittelschule-8",
      "zam-academy:gpg-mittelschule-9",
      "zam-academy:gpug-bos-12",
      "zam-academy:gpug-bos-13",
      "zam-academy:gpug-fos-13",
      "zam-academy:hsu-grundschule-4",
      "zam-academy:informatik-bos-12",
      "zam-academy:informatik-bos-13",
      "zam-academy:informatik-fos-12",
      "zam-academy:informatik-fos-13",
      "zam-academy:informatik-gymnasium-10",
      "zam-academy:informatik-gymnasium-11",
      "zam-academy:informatik-gymnasium-12",
      "zam-academy:informatik-gymnasium-13",
      "zam-academy:informatik-gymnasium-6",
      "zam-academy:informatik-gymnasium-9",
      "zam-academy:informatik-mittelschule-10",
      "zam-academy:informatik-mittelschule-6",
      "zam-academy:informatik-mittelschule-7",
      "zam-academy:informatik-mittelschule-8",
      "zam-academy:informatik-mittelschule-9",
      "zam-academy:informatik-realschule-10",
      "zam-academy:informatik-realschule-8",
      "zam-academy:kit-fos-11",
      "zam-academy:latein-gymnasium-10",
      "zam-academy:latein-gymnasium-11",
      "zam-academy:latein-gymnasium-12",
      "zam-academy:latein-gymnasium-13",
      "zam-academy:latein-gymnasium-5",
      "zam-academy:latein-gymnasium-6",
      "zam-academy:latein-gymnasium-6-l2",
      "zam-academy:latein-gymnasium-7-l1",
      "zam-academy:latein-gymnasium-7-l2",
      "zam-academy:latein-gymnasium-8-l1",
      "zam-academy:latein-gymnasium-8-l2",
      "zam-academy:latein-gymnasium-9-l1",
      "zam-academy:mathematik-bos-12",
      "zam-academy:mathematik-bos-13",
      "zam-academy:mathematik-fos-11",
      "zam-academy:mathematik-fos-12",
      "zam-academy:mathematik-fos-13",
      "zam-academy:mathematik-grundschule-4",
      "zam-academy:mathematik-gymnasium-10",
      "zam-academy:mathematik-gymnasium-11",
      "zam-academy:mathematik-gymnasium-12",
      "zam-academy:mathematik-gymnasium-13",
      "zam-academy:mathematik-gymnasium-5",
      "zam-academy:mathematik-gymnasium-6",
      "zam-academy:mathematik-gymnasium-7",
      "zam-academy:mathematik-gymnasium-8",
      "zam-academy:mathematik-gymnasium-9",
      "zam-academy:mathematik-mittelschule-10",
      "zam-academy:mathematik-mittelschule-5",
      "zam-academy:mathematik-mittelschule-6",
      "zam-academy:mathematik-mittelschule-7",
      "zam-academy:mathematik-mittelschule-8",
      "zam-academy:mathematik-mittelschule-9",
      "zam-academy:mathematik-realschule-10",
      "zam-academy:mathematik-realschule-5",
      "zam-academy:mathematik-realschule-6",
      "zam-academy:mathematik-realschule-7",
      "zam-academy:mathematik-realschule-8",
      "zam-academy:mathematik-realschule-9",
      "zam-academy:nt-gymnasium-7",
      "zam-academy:nt-mittelschule-10",
      "zam-academy:nt-mittelschule-5",
      "zam-academy:nt-mittelschule-6",
      "zam-academy:nt-mittelschule-7",
      "zam-academy:nt-mittelschule-8",
      "zam-academy:nt-mittelschule-9",
      "zam-academy:nur-katalog",
      "zam-academy:physik-bos-12",
      "zam-academy:physik-bos-13",
      "zam-academy:physik-fos-11",
      "zam-academy:physik-fos-12",
      "zam-academy:physik-fos-13",
      "zam-academy:physik-gymnasium-10",
      "zam-academy:physik-gymnasium-11",
      "zam-academy:physik-gymnasium-12",
      "zam-academy:physik-gymnasium-13",
      "zam-academy:physik-gymnasium-7",
      "zam-academy:physik-gymnasium-8",
      "zam-academy:physik-gymnasium-9",
      "zam-academy:physik-realschule-10",
      "zam-academy:physik-realschule-7",
      "zam-academy:physik-realschule-8",
      "zam-academy:physik-realschule-9",
      "zam-academy:politik-fos-12",
      "zam-academy:politik-gymnasium-10",
      "zam-academy:politik-gymnasium-11",
      "zam-academy:politik-gymnasium-12",
      "zam-academy:politik-gymnasium-13",
      "zam-academy:politik-gymnasium-8",
      "zam-academy:politik-gymnasium-9",
      "zam-academy:politik-mittelschule-6",
      "zam-academy:politik-mittelschule-7",
      "zam-academy:politik-realschule-10",
      "zam-academy:sql",
      "zam-academy:uml",
      "zam-academy:wirtschaft-bos-12",
      "zam-academy:wirtschaft-bos-13",
      "zam-academy:wirtschaft-fos-11",
      "zam-academy:wirtschaft-fos-12",
      "zam-academy:wirtschaft-fos-13",
      "zam-academy:wirtschaft-mittelschule-10",
      "zam-academy:wirtschaft-mittelschule-7",
      "zam-academy:wirtschaft-mittelschule-8",
      "zam-academy:wirtschaft-mittelschule-9",
      "zam-academy:wirtschaft-recht-gymnasium-10",
      "zam-academy:wirtschaft-recht-gymnasium-11",
      "zam-academy:wirtschaft-recht-gymnasium-12",
      "zam-academy:wirtschaft-recht-gymnasium-13",
      "zam-academy:wirtschaft-recht-gymnasium-8",
      "zam-academy:wirtschaft-recht-gymnasium-9",
      "zam-academy:wirtschaft-recht-realschule-8",
      "zam-academy:wirtschaft-recht-realschule-9",
    ]);
    expect(
      list.cells.find(
        (cell) => cell.id === "zam-academy:franzoesisch-realschule-8",
      ),
    ).toMatchObject({
      bundled: true,
      held: false,
      version: "2026.10.2",
      items: 84,
      appUrl: "https://academy.zam-os.org/franzoesisch-realschule-8/",
    });
    expect(
      list.cells.find(
        (cell) => cell.id === "zam-academy:englisch-realschule-8",
      ),
    ).toMatchObject({
      bundled: true,
      held: false,
      version: "2026.10.2",
      items: 102,
      appUrl: "https://academy.zam-os.org/englisch-realschule-8/",
    });
    expect(
      list.cells.find(
        (cell) => cell.id === "zam-academy:geschichte-realschule-8",
      ),
    ).toMatchObject({
      bundled: true,
      held: false,
      version: "2026.10.1",
      items: 76,
      appUrl: "https://academy.zam-os.org/geschichte-realschule-8/",
    });
    expect(
      list.cells.find((cell) => cell.id === "zam-academy:deutsch-realschule-8"),
    ).toMatchObject({
      bundled: true,
      held: false,
      version: "2026.10.1",
      items: 80,
      appUrl: "https://academy.zam-os.org/deutsch-realschule-8/",
    });
    expect(
      list.cells.find((cell) => cell.id === "zam-academy:uml"),
    ).toMatchObject({
      bundled: true,
      held: false,
      version: "2099.1.1",
      items: 26,
      appUrl: "https://academy.zam-os.org/uml/",
    });
    expect(
      list.cells.find(
        (cell) => cell.id === "zam-academy:mathematik-realschule-7",
      ),
    ).toMatchObject({
      bundled: true,
      held: false,
      version: "2026.11.1",
      items: 126,
    });
    expect(
      list.cells.find(
        (cell) => cell.id === "zam-academy:englisch-realschule-10",
      ),
    ).toMatchObject({
      bundled: true,
      held: false,
      version: "2026.10.1",
      items: 92,
    });
    expect(
      list.cells.find(
        (cell) => cell.id === "zam-academy:englisch-realschule-9",
      ),
    ).toMatchObject({
      bundled: true,
      held: false,
      version: "2026.10.2",
      items: 80,
    });
    expect(
      list.cells.find(
        (cell) => cell.id === "zam-academy:franzoesisch-realschule-9",
      ),
    ).toMatchObject({
      bundled: true,
      held: false,
      version: "2026.10.2",
      items: 168,
    });
    expect(
      list.cells.find(
        (cell) => cell.id === "zam-academy:franzoesisch-realschule-10",
      ),
    ).toMatchObject({
      bundled: true,
      held: false,
      version: "2026.10.2",
      items: 171,
    });
    expect(
      list.cells.find(
        (cell) => cell.id === "zam-academy:politik-realschule-10",
      ),
    ).toMatchObject({
      bundled: true,
      held: false,
      version: "2026.10.2",
      items: 64,
      appUrl: "https://academy.zam-os.org/politik-realschule-10/",
    });
    expect(
      list.cells.find(
        (cell) => cell.id === "zam-academy:biologie-realschule-8",
      ),
    ).toMatchObject({
      bundled: true,
      held: false,
      version: "2026.10.2",
      items: 60,
      appUrl: "https://academy.zam-os.org/biologie-realschule-8/",
    });
    expect(await tilesInstalled()).toBe(0);
    // Listing only reads the lightweight index endpoints — never downloads individual cell.json files.
    expect(academy.requests.sort()).toEqual([
      "https://academy.zam-os.org/academy.json",
      "https://academy.zam-os.org/catalog.json",
    ]);
    expect(
      readFileSync(join(academyCacheDir(), "catalog.json"), "utf8"),
    ).toContain("zam-academy:nur-katalog");
  });

  it("marks catalog previews online and offline without marking regular bundled cells", async () => {
    const grade4 = "zam-academy:hsu-grundschule-4";
    const academy = fakeAcademy([catalogOnly(), UML], {}, [
      "zam-academy:nur-katalog",
    ]);
    const list = await academyListHandler(db, {
      user: "learner",
      fetch: academy.fetch,
    });
    const preview = (cells: typeof list.cells, id: string) =>
      cells.find((cell) => cell.id === id)?.preview;
    expect(preview(list.cells, "zam-academy:nur-katalog")).toBe(true);
    expect(preview(list.cells, "zam-academy:uml")).toBe(false);
    expect(preview(list.cells, grade4)).toBe(false);

    // The cached catalog still knows the cell only the catalog has.
    const cached = await academyListHandler(db, {
      user: "learner",
      fetch: offline,
    });
    expect(cached.offline).toBe(true);
    expect(preview(cached.cells, "zam-academy:nur-katalog")).toBe(true);
    expect(preview(cached.cells, grade4)).toBe(false);
  });

  it("reads and caches academy.json in parallel to enrich school, grade and subject facets", async () => {
    const indexPayload = {
      schema: 1,
      goal: "Alle Themen",
      schulen: [
        {
          id: "gymnasium",
          name: "Gymnasium",
          wo: "am Gymnasium",
          short: "Gym",
          from: 5,
          to: 13,
        },
      ],
      bereiche: [{ id: "informatik", name: "Informatik", glyph: "</>" }],
      faecher: [
        {
          id: "informatik",
          name: "Informatik",
          bereich: "informatik",
          glyph: "</>",
          hue: 190,
          from: 6,
        },
      ],
      fachverbunde: [],
      pakete: [
        {
          id: "nur-katalog",
          app: "nur-katalog",
          title: "Nur im Katalog",
          fach: "informatik",
          grade: 11,
          school: "gymnasium",
          lessons: 18,
          gebiete: ["Graphen", "Rekursion"],
          desc: "Testpaket",
        },
      ],
    };
    const academy = fakeAcademy([catalogOnly()], {
      "/academy.json": { body: Buffer.from(JSON.stringify(indexPayload)) },
    });

    const { index } = await fetchAcademyIndex(academy.fetch);
    expect(index.pakete[0].grades).toEqual([11]);

    academy.requests.length = 0;
    const list = await academyListHandler(db, {
      user: "learner",
      fetch: academy.fetch,
    });
    expect(list.offline).toBe(false);
    expect(academy.requests.sort()).toEqual([
      "https://academy.zam-os.org/academy.json",
      "https://academy.zam-os.org/catalog.json",
    ]);
    expect(
      readFileSync(join(academyCacheDir(), "academy.json"), "utf8"),
    ).toContain("nur-katalog");
    const row = list.cells.find((c) => c.id === "zam-academy:nur-katalog");
    expect(row?.facet).toMatchObject({
      school: "gymnasium",
      schoolName: "Gymnasium",
      grades: [11],
      fach: "informatik",
      subjectName: "Informatik",
      lessons: 18,
      gebiete: ["Graphen", "Rekursion"],
    });
  });

  it("answers from the cache, or the bundled cells, when offline", async () => {
    const empty = await academyListHandler(db, {
      user: "learner",
      fetch: offline,
    });
    expect(empty).toMatchObject({ offline: true });
    expect(
      empty.cells.find(
        (cell) => cell.id === "zam-academy:franzoesisch-realschule-8",
      ),
    ).toMatchObject({
      bundled: true,
      held: false,
      version: "2026.10.2",
      items: 84,
      appUrl: null,
    });
    expect(
      empty.cells.find(
        (cell) => cell.id === "zam-academy:englisch-realschule-8",
      ),
    ).toMatchObject({
      bundled: true,
      held: false,
      version: "2026.10.2",
      items: 102,
      appUrl: null,
    });
    expect(
      empty.cells.find(
        (cell) => cell.id === "zam-academy:geschichte-realschule-8",
      ),
    ).toMatchObject({
      bundled: true,
      held: false,
      version: "2026.10.1",
      items: 76,
      appUrl: null,
    });
    expect(
      empty.cells.find(
        (cell) => cell.id === "zam-academy:deutsch-realschule-8",
      ),
    ).toMatchObject({
      bundled: true,
      held: false,
      version: "2026.10.1",
      items: 80,
      appUrl: null,
    });
    expect(empty.cells.map((cell) => cell.id)).toEqual([
      "zam-academy:algorithmen",
      "zam-academy:biologie-bos-12",
      "zam-academy:biologie-bos-13",
      "zam-academy:biologie-fos-11",
      "zam-academy:biologie-fos-12",
      "zam-academy:biologie-fos-13",
      "zam-academy:biologie-gymnasium-10",
      "zam-academy:biologie-gymnasium-11",
      "zam-academy:biologie-gymnasium-12",
      "zam-academy:biologie-gymnasium-13",
      "zam-academy:biologie-gymnasium-5",
      "zam-academy:biologie-gymnasium-6",
      "zam-academy:biologie-gymnasium-8",
      "zam-academy:biologie-gymnasium-9",
      "zam-academy:biologie-realschule-10",
      "zam-academy:biologie-realschule-5",
      "zam-academy:biologie-realschule-6",
      "zam-academy:biologie-realschule-7",
      "zam-academy:biologie-realschule-8",
      "zam-academy:bwr-realschule-10",
      "zam-academy:bwr-realschule-7",
      "zam-academy:bwr-realschule-9",
      "zam-academy:chemie-bos-12",
      "zam-academy:chemie-bos-13",
      "zam-academy:chemie-fos-11",
      "zam-academy:chemie-fos-12",
      "zam-academy:chemie-fos-13",
      "zam-academy:chemie-gymnasium-10",
      "zam-academy:chemie-gymnasium-11",
      "zam-academy:chemie-gymnasium-12",
      "zam-academy:chemie-gymnasium-13",
      "zam-academy:chemie-gymnasium-8",
      "zam-academy:chemie-gymnasium-9",
      "zam-academy:chemie-realschule-10",
      "zam-academy:chemie-realschule-8",
      "zam-academy:chemie-realschule-9",
      "zam-academy:datennetze",
      "zam-academy:deutsch-bos-12",
      "zam-academy:deutsch-bos-13",
      "zam-academy:deutsch-fos-11",
      "zam-academy:deutsch-fos-12",
      "zam-academy:deutsch-fos-13",
      "zam-academy:deutsch-grundschule-4",
      "zam-academy:deutsch-gymnasium-10",
      "zam-academy:deutsch-gymnasium-11",
      "zam-academy:deutsch-gymnasium-12",
      "zam-academy:deutsch-gymnasium-5",
      "zam-academy:deutsch-gymnasium-6",
      "zam-academy:deutsch-gymnasium-7",
      "zam-academy:deutsch-gymnasium-8",
      "zam-academy:deutsch-gymnasium-9",
      "zam-academy:deutsch-mittelschule-10",
      "zam-academy:deutsch-mittelschule-5",
      "zam-academy:deutsch-mittelschule-6",
      "zam-academy:deutsch-mittelschule-7",
      "zam-academy:deutsch-mittelschule-8",
      "zam-academy:deutsch-mittelschule-9",
      "zam-academy:deutsch-realschule-10",
      "zam-academy:deutsch-realschule-5",
      "zam-academy:deutsch-realschule-6",
      "zam-academy:deutsch-realschule-7",
      "zam-academy:deutsch-realschule-8",
      "zam-academy:deutsch-realschule-9",
      "zam-academy:englisch-2fs-gymnasium-6",
      "zam-academy:englisch-2fs-gymnasium-7",
      "zam-academy:englisch-2fs-gymnasium-8",
      "zam-academy:englisch-2fs-gymnasium-9",
      "zam-academy:englisch-bos-12",
      "zam-academy:englisch-bos-13",
      "zam-academy:englisch-fos-11",
      "zam-academy:englisch-fos-12",
      "zam-academy:englisch-fos-13",
      "zam-academy:englisch-gymnasium-10",
      "zam-academy:englisch-gymnasium-11",
      "zam-academy:englisch-gymnasium-12",
      "zam-academy:englisch-gymnasium-5",
      "zam-academy:englisch-gymnasium-6",
      "zam-academy:englisch-gymnasium-7",
      "zam-academy:englisch-gymnasium-8",
      "zam-academy:englisch-gymnasium-9",
      "zam-academy:englisch-mittelschule-10",
      "zam-academy:englisch-mittelschule-5",
      "zam-academy:englisch-mittelschule-6",
      "zam-academy:englisch-mittelschule-7",
      "zam-academy:englisch-mittelschule-8",
      "zam-academy:englisch-mittelschule-9",
      "zam-academy:englisch-realschule-10",
      "zam-academy:englisch-realschule-5",
      "zam-academy:englisch-realschule-6",
      "zam-academy:englisch-realschule-7",
      "zam-academy:englisch-realschule-8",
      "zam-academy:englisch-realschule-9",
      "zam-academy:franzoesisch-2fs-gymnasium-6",
      "zam-academy:franzoesisch-2fs-gymnasium-7",
      "zam-academy:franzoesisch-2fs-gymnasium-8",
      "zam-academy:franzoesisch-2fs-gymnasium-9",
      "zam-academy:franzoesisch-bos-12",
      "zam-academy:franzoesisch-bos-13",
      "zam-academy:franzoesisch-fos-11",
      "zam-academy:franzoesisch-fos-12",
      "zam-academy:franzoesisch-fos-13",
      "zam-academy:franzoesisch-gymnasium-10",
      "zam-academy:franzoesisch-gymnasium-11",
      "zam-academy:franzoesisch-gymnasium-12",
      "zam-academy:franzoesisch-gymnasium-13",
      "zam-academy:franzoesisch-gymnasium-5",
      "zam-academy:franzoesisch-gymnasium-6",
      "zam-academy:franzoesisch-gymnasium-7",
      "zam-academy:franzoesisch-gymnasium-8",
      "zam-academy:franzoesisch-gymnasium-9",
      "zam-academy:franzoesisch-realschule-10",
      "zam-academy:franzoesisch-realschule-7",
      "zam-academy:franzoesisch-realschule-8",
      "zam-academy:franzoesisch-realschule-9",
      "zam-academy:geographie-gymnasium-10",
      "zam-academy:geographie-gymnasium-11",
      "zam-academy:geographie-gymnasium-12",
      "zam-academy:geographie-gymnasium-13",
      "zam-academy:geographie-gymnasium-5",
      "zam-academy:geographie-gymnasium-7",
      "zam-academy:geographie-mittelschule-10",
      "zam-academy:geographie-realschule-5",
      "zam-academy:geographie-realschule-6",
      "zam-academy:geographie-realschule-7",
      "zam-academy:geographie-realschule-8",
      "zam-academy:geographie-realschule-9",
      "zam-academy:geschichte-fos-11",
      "zam-academy:geschichte-gymnasium-10",
      "zam-academy:geschichte-gymnasium-11",
      "zam-academy:geschichte-gymnasium-12",
      "zam-academy:geschichte-gymnasium-13",
      "zam-academy:geschichte-gymnasium-6",
      "zam-academy:geschichte-gymnasium-7",
      "zam-academy:geschichte-gymnasium-8",
      "zam-academy:geschichte-gymnasium-9",
      "zam-academy:geschichte-realschule-10",
      "zam-academy:geschichte-realschule-6",
      "zam-academy:geschichte-realschule-7",
      "zam-academy:geschichte-realschule-8",
      "zam-academy:geschichte-realschule-9",
      "zam-academy:gpg-mittelschule-5",
      "zam-academy:gpg-mittelschule-8",
      "zam-academy:gpg-mittelschule-9",
      "zam-academy:gpug-bos-12",
      "zam-academy:gpug-bos-13",
      "zam-academy:gpug-fos-13",
      "zam-academy:hsu-grundschule-4",
      "zam-academy:informatik-bos-12",
      "zam-academy:informatik-bos-13",
      "zam-academy:informatik-fos-12",
      "zam-academy:informatik-fos-13",
      "zam-academy:informatik-gymnasium-10",
      "zam-academy:informatik-gymnasium-11",
      "zam-academy:informatik-gymnasium-12",
      "zam-academy:informatik-gymnasium-13",
      "zam-academy:informatik-gymnasium-6",
      "zam-academy:informatik-gymnasium-9",
      "zam-academy:informatik-mittelschule-10",
      "zam-academy:informatik-mittelschule-6",
      "zam-academy:informatik-mittelschule-7",
      "zam-academy:informatik-mittelschule-8",
      "zam-academy:informatik-mittelschule-9",
      "zam-academy:informatik-realschule-10",
      "zam-academy:informatik-realschule-8",
      "zam-academy:kit-fos-11",
      "zam-academy:latein-gymnasium-10",
      "zam-academy:latein-gymnasium-11",
      "zam-academy:latein-gymnasium-12",
      "zam-academy:latein-gymnasium-13",
      "zam-academy:latein-gymnasium-5",
      "zam-academy:latein-gymnasium-6",
      "zam-academy:latein-gymnasium-6-l2",
      "zam-academy:latein-gymnasium-7-l1",
      "zam-academy:latein-gymnasium-7-l2",
      "zam-academy:latein-gymnasium-8-l1",
      "zam-academy:latein-gymnasium-8-l2",
      "zam-academy:latein-gymnasium-9-l1",
      "zam-academy:mathematik-bos-12",
      "zam-academy:mathematik-bos-13",
      "zam-academy:mathematik-fos-11",
      "zam-academy:mathematik-fos-12",
      "zam-academy:mathematik-fos-13",
      "zam-academy:mathematik-grundschule-4",
      "zam-academy:mathematik-gymnasium-10",
      "zam-academy:mathematik-gymnasium-11",
      "zam-academy:mathematik-gymnasium-12",
      "zam-academy:mathematik-gymnasium-13",
      "zam-academy:mathematik-gymnasium-5",
      "zam-academy:mathematik-gymnasium-6",
      "zam-academy:mathematik-gymnasium-7",
      "zam-academy:mathematik-gymnasium-8",
      "zam-academy:mathematik-gymnasium-9",
      "zam-academy:mathematik-mittelschule-10",
      "zam-academy:mathematik-mittelschule-5",
      "zam-academy:mathematik-mittelschule-6",
      "zam-academy:mathematik-mittelschule-7",
      "zam-academy:mathematik-mittelschule-8",
      "zam-academy:mathematik-mittelschule-9",
      "zam-academy:mathematik-realschule-10",
      "zam-academy:mathematik-realschule-5",
      "zam-academy:mathematik-realschule-6",
      "zam-academy:mathematik-realschule-7",
      "zam-academy:mathematik-realschule-8",
      "zam-academy:mathematik-realschule-9",
      "zam-academy:nt-gymnasium-7",
      "zam-academy:nt-mittelschule-10",
      "zam-academy:nt-mittelschule-5",
      "zam-academy:nt-mittelschule-6",
      "zam-academy:nt-mittelschule-7",
      "zam-academy:nt-mittelschule-8",
      "zam-academy:nt-mittelschule-9",
      "zam-academy:physik-bos-12",
      "zam-academy:physik-bos-13",
      "zam-academy:physik-fos-11",
      "zam-academy:physik-fos-12",
      "zam-academy:physik-fos-13",
      "zam-academy:physik-gymnasium-10",
      "zam-academy:physik-gymnasium-11",
      "zam-academy:physik-gymnasium-12",
      "zam-academy:physik-gymnasium-13",
      "zam-academy:physik-gymnasium-7",
      "zam-academy:physik-gymnasium-8",
      "zam-academy:physik-gymnasium-9",
      "zam-academy:physik-realschule-10",
      "zam-academy:physik-realschule-7",
      "zam-academy:physik-realschule-8",
      "zam-academy:physik-realschule-9",
      "zam-academy:politik-fos-12",
      "zam-academy:politik-gymnasium-10",
      "zam-academy:politik-gymnasium-11",
      "zam-academy:politik-gymnasium-12",
      "zam-academy:politik-gymnasium-13",
      "zam-academy:politik-gymnasium-8",
      "zam-academy:politik-gymnasium-9",
      "zam-academy:politik-mittelschule-6",
      "zam-academy:politik-mittelschule-7",
      "zam-academy:politik-realschule-10",
      "zam-academy:sql",
      "zam-academy:uml",
      "zam-academy:wirtschaft-bos-12",
      "zam-academy:wirtschaft-bos-13",
      "zam-academy:wirtschaft-fos-11",
      "zam-academy:wirtschaft-fos-12",
      "zam-academy:wirtschaft-fos-13",
      "zam-academy:wirtschaft-mittelschule-10",
      "zam-academy:wirtschaft-mittelschule-7",
      "zam-academy:wirtschaft-mittelschule-8",
      "zam-academy:wirtschaft-mittelschule-9",
      "zam-academy:wirtschaft-recht-gymnasium-10",
      "zam-academy:wirtschaft-recht-gymnasium-11",
      "zam-academy:wirtschaft-recht-gymnasium-12",
      "zam-academy:wirtschaft-recht-gymnasium-13",
      "zam-academy:wirtschaft-recht-gymnasium-8",
      "zam-academy:wirtschaft-recht-gymnasium-9",
      "zam-academy:wirtschaft-recht-realschule-8",
      "zam-academy:wirtschaft-recht-realschule-9",
    ]);

    await academyListHandler(db, {
      user: "learner",
      fetch: fakeAcademy([catalogOnly()]).fetch,
    });
    const cached = await academyListHandler(db, {
      user: "learner",
      fetch: offline,
    });
    expect(cached.cells.map((cell) => cell.id)).toContain(
      "zam-academy:nur-katalog",
    );
  });

  it("enrols in a cell only the catalog has", async () => {
    const academy = fakeAcademy([catalogOnly()]);
    const progress: EnrolBundledCellProgress[] = [];
    const result = await academyEnrolHandler(db, {
      cellId: "zam-academy:nur-katalog",
      user: "learner",
      fetch: academy.fetch,
      onProgress: (event) => progress.push(event),
    });
    expect(progress[0]).toEqual({ phase: "installing", done: 0, total: 26 });
    expect(progress.at(-1)).toEqual({
      phase: "enrolling",
      done: 26,
      total: 26,
    });
    expect(
      progress.filter((event) => event.phase === "installing"),
    ).toHaveLength(27);
    expect(result).toMatchObject({
      success: true,
      cardsCreated: 26,
      version: "2026.10.1",
    });
  });

  it("keeps stdout one JSON result while streaming cell counts on stderr", async () => {
    const tile = catalogOnly();
    const academy = fakeAcademy([tile]);
    await academyListHandler(db, {
      user: "learner",
      fetch: academy.fetch,
    });
    // Listing no longer downloads individual cell.json files; seed the cache
    // so the spawned bridge subprocess tests offline/cached enrolment progress.
    const entry = readCachedCatalog()!.cells.find(
      (c) => c.id === tile.tile_id,
    )!;
    writeCachedCell(entry, Buffer.from(JSON.stringify(tile)));
    // The CLI uses this test file's sandboxed HOME/.zam/zam.db, not the
    // handler's temp db. npm test builds dist first through its pretest hook.
    const result = spawnSync(
      process.execPath,
      [
        join(process.cwd(), "dist/cli/index.js"),
        "bridge",
        "academy-enrol",
        "zam-academy:nur-katalog",
        "--user",
        "learner",
      ],
      {
        encoding: "utf8",
        env: { ...process.env, ZAM_DB_PROVIDER: "local" },
        timeout: 20_000,
      },
    );
    expect(result.status, result.stderr).toBe(0);
    expect(JSON.parse(result.stdout)).toMatchObject({
      success: true,
      cardsCreated: 26,
    });
    const events = result.stderr
      .trim()
      .split("\n")
      .filter((line) => line.startsWith("{"))
      .map((line) => JSON.parse(line));
    expect(events[0]).toEqual({
      type: "academy-progress",
      cellId: "zam-academy:nur-katalog",
      phase: "installing",
      done: 0,
      total: 26,
    });
    expect(events.at(-1)).toEqual({
      type: "academy-progress",
      cellId: "zam-academy:nur-katalog",
      phase: "enrolling",
      done: 26,
      total: 26,
    });
  });

  it("takes the new atom on first enrolment and keeps it available offline", async () => {
    const tile = extendedUml();
    const { fetch } = fakeAcademy([tile]);
    const first = await academyEnrolHandler(db, {
      cellId: tile.tile_id,
      user: "learner",
      fetch,
    });
    expect(first).toMatchObject({ version: tile.version, cardsCreated: 29 });
    // A second device has the library but only the older bundle.
    const second = await enrolBundledCell(db, "other", tile.tile_id);
    expect(second.cardsCreated).toBe(29);
    expect(await installedTileVersion(db, tile.tile_id)).toBe(tile.version);
  });

  it("updates the selected scope, preserving old cards, reviews and other learners", async () => {
    const tile = extendedUml();
    const cellId = tile.tile_id;
    await enrolBundledCell(db, "learner", cellId);
    await enrolBundledCell(db, "other", cellId);
    const target = (await db
      .prepare(
        "SELECT id, token_id FROM cards WHERE user_id = 'learner' ORDER BY id LIMIT 1",
      )
      .get()) as { id: string; token_id: string };
    await evaluateRating(db, {
      tokenId: target.token_id,
      cardId: target.id,
      userId: "learner",
      rating: 3,
      answerFormat: "recall",
    });
    const cards = () => db.prepare("SELECT * FROM cards ORDER BY id").all();
    const logs = () =>
      db.prepare("SELECT * FROM review_logs ORDER BY id").all();
    const before = await cards();
    const reviews = await logs();
    expect(reviews).toHaveLength(1);
    const params = {
      cellId,
      user: "learner",
      fetch: fakeAcademy([tile]).fetch,
    };
    const events: EnrolBundledCellProgress[] = [];
    expect(
      await academyUpdateHandler(db, {
        ...params,
        onProgress: (event) => events.push(event),
      }),
    ).toMatchObject({
      updated: true,
      version: tile.version,
      cardsCreated: 3,
    });
    expect(events.at(-1)).toEqual({ phase: "enrolling", done: 29, total: 29 });
    expect(await academyUpdateHandler(db, params)).toMatchObject({
      updated: false,
      cardsCreated: 0,
    });
    const after = await cards();
    expect(after).toHaveLength(before.length + 3);
    expect(after).toEqual(expect.arrayContaining(before));
    expect(await logs()).toEqual(reviews);
    expect(
      await db
        .prepare("SELECT COUNT(*) AS n FROM cards WHERE user_id = 'other'")
        .get(),
    ).toEqual({ n: 26 });
  });

  it("offers a local repair after an older client installed the new version without its cards", async () => {
    const tile = extendedUml();
    const cellId = tile.tile_id;
    const user = "learner";
    await enrolBundledCell(db, user, cellId);
    const tokenId = UML.atoms[0].practice_items[0].id;
    await db
      .prepare("UPDATE cards SET detached_at = ? WHERE token_id = ?")
      .run("2026-12-01", tokenId);
    await installKvtTile(db, tile);
    const listed = async () =>
      (await academyListHandler(db, { user, fetch: offline })).cells.find(
        (row) => row.id === cellId,
      );
    expect(await listed()).toMatchObject({
      held: true,
      newer: false,
      version: tile.version,
      items: 29,
      newItems: 3,
    });
    const params = { cellId, user, fetch: offline, collect: true };
    const events: EnrolBundledCellProgress[] = [];
    const repair = await academyUpdateHandler(db, {
      ...params,
      onProgress: (event) => events.push(event),
    });
    expect(repair).toMatchObject({
      updated: false,
      version: tile.version,
      cardsCreated: 3,
    });
    expect(events.every((event) => event.phase === "enrolling")).toBe(true);
    expect(await academyUpdateHandler(db, params)).toMatchObject({
      cardsCreated: 0,
    });
    expect((await listed())?.newItems).toBe(0);
    expect(
      await db
        .prepare("SELECT detached_at FROM cards WHERE token_id = ?")
        .get(tokenId),
    ).toEqual({ detached_at: "2026-12-01" });
    expect(
      await academyUpdateHandler(db, { ...params, user: "other" }),
    ).toMatchObject({ cardsCreated: 0 });
    expect(await db.prepare("SELECT COUNT(*) AS n FROM cards").get()).toEqual({
      n: 29,
    });
  });

  it("keeps a full course held when a release bundles extra atoms", async () => {
    const tile = extendedUml();
    const cellId = tile.tile_id;
    const index = BUNDLED_CELLS.findIndex((cell) => cell.id === cellId);
    const original = BUNDLED_CELLS[index];
    await enrolBundledCell(db, "learner", cellId);
    await materialiseKvtCards(db, "topic-only", [UML.atoms[0].id]);
    // Keep distinct install times even on a clock with coarse resolution.
    await db
      .prepare("UPDATE learning_atoms SET created_at = ?")
      .run("2026-01-01T00:00:00.000Z");
    try {
      BUNDLED_TILES[cellId] = tile;
      BUNDLED_CELLS[index] = bundledCellInfoForTile(tile);
      for (const version of ["2099.1.1", "2099.2.1"]) {
        tile.version = version;
        tile.description = `Release ${version}`;
        expect(
          (await reconcileInstalledBundledTiles(db)).reinstalled,
        ).toContain(cellId);
        const row = async (user: string) =>
          (await academyListHandler(db, { user, fetch: offline })).cells.find(
            (c) => c.id === cellId,
          );
        expect(await row("learner")).toMatchObject({
          held: true,
          newer: false,
          newItems: 3,
          version,
        });
        const status = await getBundledCellEnrolment(db, "learner", cellId);
        expect(status).toEqual({
          installed: true,
          enrolled: true,
          cardCount: 26,
        });
        const list = await listBundledCellsHandler(db, { user: "learner" });
        expect(list.cells.find((c) => c.id === cellId)).toMatchObject(status);
        for (const user of ["topic-only", "other"]) {
          expect(await row(user)).toMatchObject({ held: false, newItems: 0 });
        }
      }
      expect(
        await academyUpdateHandler(db, {
          user: "learner",
          cellId,
          collect: true,
          fetch: offline,
        }),
      ).toMatchObject({ cardsCreated: 3, newItems: 0 });
    } finally {
      BUNDLED_CELLS[index] = original;
      BUNDLED_TILES[cellId] = UML;
    }
  });

  it("reports the remaining items after each budgeted pass on one active atom", async () => {
    const tile = structuredClone(UML);
    tile.version = "2099.1.1";
    tile.atoms[0].practice_items.push(
      ...extendedUml().atoms.at(-1)!.practice_items,
    );
    const user = "learner";
    const cellId = tile.tile_id;
    await enrolBundledCell(db, user, cellId);
    await installKvtTile(db, tile);
    const params = { user, cellId, fetch: offline, collect: true };
    for (const remaining of [3, 2, 1, 0]) {
      const listing = await academyListHandler(db, params);
      expect(listing.cells.find((c) => c.id === cellId)?.newItems).toBe(
        remaining,
      );
      expect(await academyUpdateHandler(db, params)).toMatchObject({
        cardsCreated: remaining ? 1 : 0,
        newItems: Math.max(0, remaining - 1),
      });
    }
  });

  it("repairs a matching catalog version without downloading or reviving retired items", async () => {
    const tile = extendedUml();
    const cellId = tile.tile_id;
    await enrolBundledCell(db, "learner", cellId);
    await installKvtTile(db, tile);
    const retired = tile.atoms.at(-1)!.practice_items[0].id;
    await db
      .prepare("UPDATE tokens SET deprecated_at = ? WHERE id = ?")
      .run("2026-12-01", retired);
    const academy = fakeAcademy([tile]);
    const params = { cellId, user: "learner", fetch: academy.fetch };
    const listing = await academyListHandler(db, params);
    expect(listing.cells.find((row) => row.id === cellId)).toMatchObject({
      held: true,
      newer: false,
      newItems: 2,
    });
    expect(await academyUpdateHandler(db, params)).toMatchObject({
      updated: false,
      version: tile.version,
      cardsCreated: 2,
    });
    expect(academy.requests.some((url) => url.endsWith("/cell.json"))).toBe(
      false,
    );
    expect(
      await db.prepare("SELECT id FROM cards WHERE token_id = ?").get(retired),
    ).toBeUndefined();
  });

  it("updates one held cell to the catalog's newer version", async () => {
    await academyEnrolHandler(db, {
      cellId: "zam-academy:uml",
      user: "learner",
      fetch: offline,
    });
    expect(await installedTileVersion(db, "zam-academy:uml")).toBe(
      String(UML.version),
    );

    const listed = await academyListHandler(db, {
      user: "learner",
      fetch: fakeAcademy([{ ...UML, version: "2099.1.1" }]).fetch,
    });
    expect(
      listed.cells.find((cell) => cell.id === "zam-academy:uml"),
    ).toMatchObject({ held: true, newer: true });

    const progress: EnrolBundledCellProgress[] = [];
    const update = await academyUpdateHandler(db, {
      cellId: "zam-academy:uml",
      user: "learner",
      fetch: fakeAcademy([{ ...UML, version: "2099.1.1" }]).fetch,
      onProgress: (event) => progress.push(event),
    });
    expect(progress[0]).toEqual({ phase: "installing", done: 0, total: 26 });
    expect(progress.at(-1)).toEqual({
      phase: "enrolling",
      done: 26,
      total: 26,
    });
    expect(update).toMatchObject({
      updated: true,
      from: String(UML.version),
      version: "2099.1.1",
    });
  });

  it("never takes an older bundle in place of a catalog version it could not download", async () => {
    const broken = { "/uml/cell.json": { status: 500 } };
    await expect(
      academyEnrolHandler(db, {
        cellId: "zam-academy:uml",
        user: "learner",
        fetch: fakeAcademy([{ ...UML, version: "2099.1.1" }], broken).fetch,
      }),
    ).rejects.toThrow();
    expect(await tilesInstalled()).toBe(0);

    // At the catalog's own version, the bundle stands in.
    rmSync(academyCacheDir(), { recursive: true, force: true });
    const result = await academyEnrolHandler(db, {
      cellId: "zam-academy:uml",
      user: "learner",
      fetch: fakeAcademy([UML], broken).fetch,
    });
    expect(result.version).toBe(String(UML.version));
  });

  it("lists the version „Aufnehmen“ installs when the bundle is ahead", async () => {
    const academy = fakeAcademy([{ ...UML, version: "2000.1.1" }]);
    const list = await academyListHandler(db, {
      user: "learner",
      fetch: academy.fetch,
    });
    // By id: more than one academy cell is bundled.
    const uml = list.cells.find((cell) => cell.id === "zam-academy:uml");
    expect(uml?.version).toBe(String(UML.version));
    const result = await academyEnrolHandler(db, {
      cellId: "zam-academy:uml",
      user: "learner",
      fetch: academy.fetch,
    });
    expect(result.version).toBe(uml?.version);
  });

  it("installs the version the catalog lists, not a build it dropped", async () => {
    // An earlier check cached 2099; the catalog has since gone back to 2098.
    const old2099 = fakeAcademy([catalogOnly("2099.1.1")]);
    await academyListHandler(db, { user: "learner", fetch: old2099.fetch });
    const oldEntry = readCachedCatalog()!.cells[0];
    writeCachedCell(
      oldEntry,
      (await fetchAcademyCell(oldEntry, old2099.fetch)).bytes,
    );

    const rev2098 = fakeAcademy([catalogOnly("2098.1.1")]);
    await academyListHandler(db, { user: "learner", fetch: rev2098.fetch });
    // Offline refuses to fall back to the dropped 2099 build.
    await expect(
      academyEnrolHandler(db, {
        cellId: "zam-academy:nur-katalog",
        user: "learner",
        fetch: offline,
      }),
    ).rejects.toThrow();

    // Online downloads only the listed 2098 build on demand.
    rev2098.requests.length = 0;
    const result = await academyEnrolHandler(db, {
      cellId: "zam-academy:nur-katalog",
      user: "learner",
      fetch: rev2098.fetch,
    });
    expect(result.version).toBe("2098.1.1");
    expect(rev2098.requests).toEqual([
      "https://academy.zam-os.org/nur-katalog/cell.json",
    ]);
  });

  it("never lets the agent tools update a held cell or reach the network", async () => {
    await enrolBundledCell(db, "learner", "zam-academy:uml");
    // The learner opened the Academy list once, caching catalog.json and
    // academy.json (without downloading individual cell.json files).
    const academy = fakeAcademy([
      { ...UML, version: "2099.1.1" },
      catalogOnly(),
    ]);
    await academyListHandler(db, { user: "learner", fetch: academy.fetch });
    expect(academy.requests).toEqual([
      "https://academy.zam-os.org/catalog.json",
      "https://academy.zam-os.org/academy.json",
    ]);

    await enrolBundledCellHandler(db, {
      cellId: "zam-academy:uml",
      user: "learner",
    });
    expect(await installedTileVersion(db, "zam-academy:uml")).toBe(
      String(UML.version),
    );

    // Agent listing surfaces catalog-only entries from the cached catalog
    // without touching the network or manual cache priming.
    const listed = await listBundledCellsHandler(db, { user: "learner" });
    const catalogRow = listed.cells.find(
      (cell) => cell.id === "zam-academy:nur-katalog",
    );
    expect(catalogRow).toMatchObject({
      id: "zam-academy:nur-katalog",
      installed: false,
      enrolled: false,
      requiresLearnerEnrol: true,
    });

    // Enrolling an uncached catalog-only cell via an agent never reaches the
    // network and directs the learner to click „Aufnehmen“ in ZAM Academy.
    await expect(
      enrolBundledCellHandler(db, {
        cellId: "zam-academy:nur-katalog",
        user: "learner",
      }),
    ).rejects.toThrow(/Aufnehmen/);
    expect(academy.requests).toHaveLength(2);

    // Once the learner takes the cell in ZAM Academy (which caches its tile
    // and installs it), the agent sees it as enrolled without requiresLearnerEnrol.
    const taken = await academyEnrolHandler(db, {
      cellId: "zam-academy:nur-katalog",
      user: "learner",
      fetch: academy.fetch,
    });
    expect(taken.success).toBe(true);
    expect(await installedTileVersion(db, "zam-academy:nur-katalog")).toBe(
      "2026.10.1",
    );
    const afterTake = await listBundledCellsHandler(db, { user: "learner" });
    const enrolledRow = afterTake.cells.find(
      (cell) => cell.id === "zam-academy:nur-katalog",
    );
    expect(enrolledRow).toMatchObject({
      id: "zam-academy:nur-katalog",
      installed: true,
      enrolled: true,
    });
    expect(enrolledRow?.requiresLearnerEnrol).toBeUndefined();
  });

  it("keeps requiresLearnerEnrol false for a second learner when installed v1 is cached and v2 is in catalog", async () => {
    // Learner 1 takes catalog-only cell at v1 (caches v1 cell.json and installs v1).
    const v1 = fakeAcademy([catalogOnly("2026.10.1")]);
    await academyEnrolHandler(db, {
      cellId: "zam-academy:nur-katalog",
      user: "learner-one",
      fetch: v1.fetch,
    });
    expect(await installedTileVersion(db, "zam-academy:nur-katalog")).toBe(
      "2026.10.1",
    );

    // Upstream publishes v2; learner refreshes catalog (v2 cell.json NOT downloaded).
    const v2 = fakeAcademy([catalogOnly("2026.11.1")]);
    await academyListHandler(db, { user: "learner-one", fetch: v2.fetch });

    // Second learner lists cells: installed v1 IS cached locally, so agent
    // enrolment can succeed offline without requiring another learner click.
    const listed = await listBundledCellsHandler(db, { user: "learner-two" });
    const row = listed.cells.find(
      (cell) => cell.id === "zam-academy:nur-katalog",
    );
    expect(row).toMatchObject({
      id: "zam-academy:nur-katalog",
      installed: true,
      enrolled: false,
    });
    expect(row?.requiresLearnerEnrol).toBeUndefined();

    // Agent enrols learner-two offline using installed cached v1.
    const enrolled = await enrolBundledCellHandler(db, {
      cellId: "zam-academy:nur-katalog",
      user: "learner-two",
    });
    expect(enrolled.success).toBe(true);
    expect(enrolled.cardsCreated).toBe(26);
    expect(await installedTileVersion(db, "zam-academy:nur-katalog")).toBe(
      "2026.10.1",
    );
  });

  it("refuses a catalog-only cell in a team library", async () => {
    const team = Object.create(db, {
      dialect: { value: "postgres" },
    }) as Database;
    await expect(
      enrolBundledCell(team, "learner", "zam-academy:nur-katalog", {
        resolveTile: () => catalogOnly(),
      }),
    ).rejects.toThrow(/team library/);
  });
});

describe("only the learner's actions can fetch", () => {
  const source = (path: string) =>
    readFileSync(join(process.cwd(), path), "utf8");

  it("keeps the catalog client out of MCP and the shared handlers", () => {
    for (const path of [
      "src/cli/commands/mcp.ts",
      "src/cli/bridge-handlers.ts",
      "src/cli/academy/cache.ts",
    ]) {
      expect(source(path), path).not.toMatch(
        /academy\/(catalog-client|handlers)/,
      );
      expect(source(path), path).not.toMatch(/from "\.\/catalog-client/);
    }
  });

  it("keeps the academy commands off the Studio panel bridge", async () => {
    const { STUDIO_BRIDGE_COMMANDS } = await import(
      "../../src/cli/commands/mcp.js"
    );
    expect(
      Object.keys(STUDIO_BRIDGE_COMMANDS).filter((name) =>
        name.startsWith("academy"),
      ),
    ).toEqual([]);
  });
});
