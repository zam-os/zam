import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  type AcademyCellRow,
  type AcademyProgressEvent,
  academyErrorText,
  academyMetaText,
  academyRow,
  academyUpdateButton,
  applyAcademySchoolFilter,
  createAcademyBrowserState,
  enrolAcademyCell,
  fetchAcademyCells,
  isAcademyCellId,
  openAcademyList,
  reconcileAcademyListFilters,
  setAcademyProgressSource,
  updateAcademyCell,
} from "../../desktop/src/academy-list.js";
import { setBridgeTransport } from "../../desktop/src/bridge-transport.js";
import { setCurrentLocale, t } from "../../desktop/src/i18n.js";
import {
  DEFAULT_ACADEMY_TAXONOMY,
  enrichAcademyCells,
} from "../../src/kernel/index.js";
import { AcademyElement, academyDom } from "../helpers/academy-dom.js";

/** ADR 2026-10-19 Decision 5: the Studio side of the ZAM Academy. */

function cell(overrides: Partial<AcademyCellRow> = {}): AcademyCellRow {
  return {
    id: "zam-academy:uml",
    title: "UML 2.5.1 (ZAM Academy)",
    description: "…",
    language: "de",
    version: "2026.10.1",
    items: 26,
    appUrl: "https://academy.zam-os.org/uml/",
    bundled: true,
    held: false,
    heldVersion: null,
    newer: false,
    preview: false,
    ...overrides,
  };
}

afterEach(() => {
  setAcademyProgressSource(null);
  setCurrentLocale("en");
  vi.unstubAllGlobals();
  setBridgeTransport(async () => {
    throw new Error("no transport in this test");
  });
});

describe("academy import dialog lifecycle", () => {
  function mount() {
    const dom = academyDom();
    vi.stubGlobal("document", dom.document);
    vi.stubGlobal("window", dom.window);
    return dom;
  }

  it("labels a preview cell's row, and no other", () => {
    mount();
    setCurrentLocale("de");
    const status = new AcademyElement("p") as unknown as HTMLElement;
    const labels = (preview: boolean) =>
      (academyRow(cell({ preview }), {}, status) as unknown as AcademyElement)
        .all("span")
        .filter((span) => span.className === "academy-preview-label")
        .map((span) => span.textContent);
    expect(labels(true)).toEqual([
      "Vorschau · noch nicht von einer Lehrkraft geprüft",
    ]);
    expect(labels(false)).toEqual([]);
  });

  it("removes a mismatched version's bar before retry, leaving just one new bar", async () => {
    mount();
    const pending: Array<(result: unknown) => void> = [];
    setBridgeTransport(() => new Promise((resolve) => pending.push(resolve)));
    const status = new AcademyElement("p");
    const row = academyRow(
      cell(),
      {},
      status as unknown as HTMLElement,
    ) as unknown as AcademyElement;
    const take = row.all("button")[0];
    take.click();
    expect(row.all("progress")).toHaveLength(1);
    await vi.waitFor(() => expect(pending).toHaveLength(1));
    pending[0]({ success: true, cardsCreated: 26, version: "2026.9.1" });
    await vi.waitFor(() => expect(take.disabled).toBe(false));
    expect(row.all("progress")).toHaveLength(0);
    expect(status.textContent).toContain("2026.9.1");
    take.click();
    expect(row.all("progress")).toHaveLength(1);
    await vi.waitFor(() => expect(pending).toHaveLength(2));
    pending[1]({ success: true, cardsCreated: 0, version: cell().version });
    await vi.waitFor(() => expect(row.all("progress")).toHaveLength(0));
    expect(take.textContent).toBe(t("academy_taken"));
  });

  it("lets close, Escape and the backdrop hide the dialog while preserving a running import", async () => {
    const { body, window } = mount();
    let finish!: (result: unknown) => void;
    const list = vi.fn(async () => ({
      success: true,
      offline: false,
      cells: [cell()],
    }));
    setBridgeTransport((command) =>
      command === "academy-list"
        ? list()
        : new Promise((resolve) => {
            finish = resolve;
          }),
    );
    await openAcademyList();
    const overlay = body.children[0];
    const buttons = overlay.all("button");
    const take = buttons.find((b) => b.dataset.action === "take")!;
    const close = buttons.find((b) => b.textContent === t("academy_close"))!;
    take.click();
    const bar = overlay.all("progress")[0];
    for (const closeDialog of [
      () => close.click(),
      () => window.emit("keydown", { key: "Escape" }),
      () => overlay.click(),
    ]) {
      expect(close.disabled).toBe(false);
      closeDialog();
      expect(overlay.classList.contains("active")).toBe(false);
      await openAcademyList();
      expect(overlay.classList.contains("active")).toBe(true);
      expect(overlay.all("progress")).toEqual([bar]);
      expect(list).toHaveBeenCalledOnce();
    }
    finish({ success: true, cardsCreated: 26, version: cell().version });
    await vi.waitFor(() => expect(overlay.all("progress")).toHaveLength(0));
    expect(take.textContent).toBe(t("academy_taken"));
    body.replaceChildren();
  });

  it("keeps progress and prevents duplicate enrol when filtering or switching view mid-import", async () => {
    const { body } = mount();
    let finish!: (value: unknown) => void;
    let enrolCalls = 0;
    setBridgeTransport((command) => {
      if (command === "academy-list") {
        return Promise.resolve({
          success: true,
          offline: false,
          cells: [
            cell(),
            cell({
              id: "zam-academy:sql",
              title: "SQL Grundlagen",
              description: "Abfragen und Joins",
              appUrl: "https://academy.zam-os.org/sql/",
            }),
          ],
        });
      }
      // The dialog also reads the confirmed providers (ADR 2026-11-25).
      if (command === "academy-provider-list") {
        return Promise.resolve({ success: true, providers: [] });
      }
      if (command === "academy-installed-list") {
        return Promise.resolve({
          success: true,
          teamLibrary: false,
          curator: false,
          tiles: [],
        });
      }
      enrolCalls++;
      return new Promise((resolve) => {
        finish = resolve;
      });
    });

    await openAcademyList();
    const overlay = body.children[0];
    const umlCard = overlay
      .all("article")
      .find((a) => a.dataset.cellId === "zam-academy:uml")!;
    const initialTake = umlCard
      .all("button")
      .find((b) => b.dataset.action === "take")!;
    initialTake.click();
    await vi.waitFor(() => expect(enrolCalls).toBe(1));
    const bar = overlay.all("progress")[0];
    expect(bar).toBeDefined();

    // Switch to List view (triggers renderBrowser() and rebuilds every row).
    const listViewBtn = overlay
      .all("button")
      .find((b) => b.dataset.view === "list")!;
    listViewBtn.click();

    // Also type in the search box to filter down to UML (another rebuild).
    const searchInput = overlay.all("input")[0] as unknown as {
      value: string;
      emit: (type: string) => void;
    };
    searchInput.value = "UML";
    searchInput.emit("input");

    // Progress bar stays live, button stays disabled, second click is ignored.
    expect(overlay.all("progress")).toEqual([bar]);
    const rebuiltTake = overlay
      .all("button")
      .find((b) => b.dataset.action === "take")!;
    expect(rebuiltTake).not.toBe(initialTake);
    expect(rebuiltTake.disabled).toBe(true);
    expect(rebuiltTake.textContent).toBe(t("academy_taking"));
    rebuiltTake.click();
    expect(enrolCalls).toBe(1);

    // Closing & reopening while active preserves browserState (still List view).
    overlay.click();
    await openAcademyList();
    expect(overlay.all("progress")).toEqual([bar]);
    expect(
      overlay
        .all("button")
        .find((b) => b.dataset.view === "list")
        ?.attributes.get("aria-pressed"),
    ).toBe("true");

    // Completing the import updates the rebuilt button and removes the bar.
    finish({ success: true, cardsCreated: 26, version: cell().version });
    await vi.waitFor(() => expect(overlay.all("progress")).toHaveLength(0));
    expect(rebuiltTake.textContent).toBe(t("academy_taken"));
    expect(rebuiltTake.disabled).toBe(true);
    body.replaceChildren();
  });

  it("offers missing cards offline from both the Academy row and Lern-Karten", async () => {
    mount();
    const held = cell({ held: true, newItems: 3 });
    const calls: string[][] = [];
    setBridgeTransport(async (cmd, args) => {
      if (cmd === "academy-list")
        return { success: true, offline: true, cells: [{ ...held }] };
      calls.push([cmd, ...(args ?? [])]);
      return {
        success: true,
        updated: false,
        version: held.version,
        cardsCreated: 3,
      };
    });
    const status = new AcademyElement("p");
    const row = academyRow(
      { ...held },
      {},
      status as unknown as HTMLElement,
    ) as unknown as AcademyElement;
    const button = row
      .all("button")
      .find((b) => b.dataset.action === "update")!;
    expect(button.textContent).toBe("Get new cards · 3 remaining");
    button.click();
    await vi.waitFor(() =>
      expect(status.textContent).toContain("3 cards added"),
    );
    expect(button.disabled).toBe(true);

    const check = academyUpdateButton(held.id) as unknown as AcademyElement;
    check.click();
    await vi.waitFor(() =>
      expect(check.textContent).toBe("Get new cards · 3 remaining"),
    );
    check.click();
    await vi.waitFor(() => expect(check.textContent).toBe(t("academy_taken")));
    expect(calls).toEqual([
      ["academy-update", held.id, "--collect"],
      ["academy-update", held.id, "--collect"],
    ]);
  });

  it.each([false, true])(
    "keeps the same button usable across budgeted passes (already held %s)",
    async (held) => {
      mount();
      const item = cell({ held, newer: held });
      const calls: string[][] = [];
      setBridgeTransport(async (cmd, args) => {
        calls.push([cmd, ...(args ?? [])]);
        return {
          success: true,
          version: item.version,
          cardsCreated: 1,
          newItems: 4 - calls.length,
        };
      });
      const status = new AcademyElement("p");
      const row = academyRow(
        item,
        {},
        status as unknown as HTMLElement,
      ) as unknown as AcademyElement;
      const action = row
        .all("button")
        .find((b) => b.dataset.action === (held ? "update" : "take"))!;
      action.click();
      for (const remaining of [3, 2, 1]) {
        await vi.waitFor(() =>
          expect(action.textContent).toBe(
            `Get new cards · ${remaining} remaining`,
          ),
        );
        expect(action.disabled).toBe(false);
        expect(action.attributes.get("aria-label")).toContain(
          action.textContent,
        );
        action.click();
      }
      await vi.waitFor(() =>
        expect(action.textContent).toBe(t("academy_taken")),
      );
      expect(action.disabled).toBe(true);
      expect(calls[0]).toEqual([
        held ? "academy-update" : "academy-enrol",
        item.id,
      ]);
      expect(calls.slice(1)).toEqual(
        Array(3).fill(["academy-update", item.id, "--collect"]),
      );
    },
  );

  it("removes a completed update bar and keeps the saved version in its button", async () => {
    const { body } = mount();
    setBridgeTransport(async (command) =>
      command === "academy-list"
        ? {
            success: true,
            offline: false,
            cells: [cell({ newer: true, version: "2026.10.2" })],
          }
        : { success: true, updated: true, version: "2026.10.2" },
    );
    const card = new AcademyElement("div");
    card.className = "zam-card";
    const button = academyUpdateButton(cell().id) as unknown as AcademyElement;
    card.append(button);
    body.append(card);
    button.click();
    await vi.waitFor(() => expect(button.disabled).toBe(false));
    button.click();
    expect(card.all("progress")).toHaveLength(1);
    await vi.waitFor(() => expect(card.all("progress")).toHaveLength(0));
    expect(button.textContent).toBe("Updated to 2026.10.2");
    body.replaceChildren();
  });
});

describe("academy rows", () => {
  it("say how many cards a click adds, and which version", () => {
    expect(academyMetaText(cell())).toBe("26 cards · version 2026.10.1");
    setCurrentLocale("de");
    expect(academyMetaText(cell())).toBe("26 Karten · Version 2026.10.1");
    expect(t("academy_take")).toBe("Aufnehmen");
    expect(t("academy_taken")).toBe("Aufgenommen");
    expect(t("academy_menu")).toBe("Aus der ZAM Academy");
  });

  it("knows an academy cell by its namespace", () => {
    expect(isAcademyCellId("zam-academy:uml")).toBe(true);
    expect(isAcademyCellId("de-by:bos-10-optik")).toBe(false);
  });

  it("names the reason once", () => {
    expect(academyErrorText(new Error("network down"))).toBe(
      `${t("academy_error")}: network down`,
    );
    expect(academyErrorText(new Error(t("academy_error")))).toBe(
      t("academy_error"),
    );
  });
});

describe("academy bridge calls", () => {
  it.each([enrolAcademyCell, updateAcademyCell])(
    "subscribes before the command, filters counts, and releases the listener",
    async (run) => {
      let listener: ((event: AcademyProgressEvent) => void) | undefined;
      const unlisten = vi.fn();
      const counts = vi.fn();
      setAcademyProgressSource(async (callback) => {
        listener = callback;
        return unlisten;
      });
      const progress: AcademyProgressEvent = {
        type: "academy-progress",
        cellId: "zam-academy:uml",
        phase: "installing",
        done: 3,
        total: 26,
      };
      setBridgeTransport(async () => {
        expect(listener).toBeDefined();
        listener?.({ ...progress, type: "import-progress" });
        listener?.({ ...progress, cellId: "zam-academy:other" });
        listener?.(progress);
        return {
          success: true,
          cardsCreated: 26,
          updated: true,
          version: "2026.10.1",
        };
      });
      await run("zam-academy:uml", counts);
      expect(counts.mock.calls).toEqual([[progress]]);
      expect(unlisten).toHaveBeenCalledOnce();
    },
  );

  it("releases its listener on failure and still imports if subscription fails", async () => {
    const unlisten = vi.fn();
    setAcademyProgressSource(async () => unlisten);
    setBridgeTransport(async () => {
      throw new Error("save failed");
    });
    await expect(enrolAcademyCell("zam-academy:uml", vi.fn())).rejects.toThrow(
      "save failed",
    );
    expect(unlisten).toHaveBeenCalledOnce();

    setAcademyProgressSource(async () => {
      throw new Error("channel unavailable");
    });
    setBridgeTransport(async () => ({
      success: true,
      cardsCreated: 26,
      version: "2026.10.1",
    }));
    await expect(
      enrolAcademyCell("zam-academy:uml", vi.fn()),
    ).resolves.toMatchObject({ cardsCreated: 26 });
  });

  it("lists, enrols and updates through the learner's bridge commands", async () => {
    const calls: Array<[string, string[]]> = [];
    setBridgeTransport(async (cmd, args) => {
      calls.push([cmd, args ?? []]);
      if (cmd === "academy-list") {
        return { success: true, offline: true, cells: [cell({ held: true })] };
      }
      if (cmd === "academy-enrol") {
        return { success: true, cardsCreated: 26, version: "2026.10.1" };
      }
      return { success: true, updated: true, version: "2026.10.2" };
    });

    const listing = await fetchAcademyCells();
    expect(listing).toMatchObject({ offline: true });
    expect(listing.cells[0].held).toBe(true);
    expect(await enrolAcademyCell("zam-academy:uml")).toMatchObject({
      cardsCreated: 26,
    });
    expect(await updateAcademyCell("zam-academy:uml")).toMatchObject({
      version: "2026.10.2",
    });
    expect(calls).toEqual([
      ["academy-list", []],
      ["academy-enrol", ["zam-academy:uml"]],
      ["academy-update", ["zam-academy:uml"]],
    ]);
  });

  it("turns an unsuccessful answer into an error", async () => {
    setBridgeTransport(async () => ({ success: false }));
    await expect(fetchAcademyCells()).rejects.toThrow(t("academy_error"));
  });
});

describe("academy wiring", () => {
  const file = (path: string) =>
    readFileSync(join(process.cwd(), path), "utf-8");

  it("has its entry in the import menu, labelled on every language switch", () => {
    expect(file("desktop/index.html")).toMatch(
      /id="btn-academy-open" class="import-menu-item"/,
    );
    expect(file("desktop/src/main.ts")).toContain('t("academy_menu")');
  });

  it("opens apps in the system browser and refreshes after enrolling", () => {
    const content = file("desktop/src/learning-content.ts");
    expect(content).toContain("openExternal: (url) => externalOpener?.(url)");
    expect(content).toContain("onEnrolled: () => loadStudioData()");
  });

  it("offers the update check only on a held academy or provider cell", () => {
    const content = file("desktop/src/learning-content.ts");
    expect(content).toMatch(
      /if \(isAcademyOrProviderCellId\(cell\.id\)\) \{\s*buttons\.append\(academyUpdateButton\(cell\.id/,
    );
  });

  it("shows an import at once, and permits retry on failure", () => {
    const list = file("desktop/src/academy-list.ts");
    const click = list.slice(list.indexOf('take.addEventListener("click"'));
    const enrolCall = click.search(/enrolAcademyCell\(\s*cell\.id,/);
    expect(enrolCall).toBeGreaterThan(-1);
    expect(
      click.indexOf('take.textContent = t("academy_taking")'),
    ).toBeLessThan(enrolCall);
    expect(click).toMatch(/\.catch\(\(err\) => \{\s*setTake\(entry\.button\)/);
  });

  it("puts „Aufnehmen“ back when another version than the row's was saved", () => {
    const list = file("desktop/src/academy-list.ts");
    expect(list).toContain("if (!other) progress.finish()");
    setCurrentLocale("de");
    expect(t("academy_taken_other_version")).toContain("{saved}");
  });

  it("lets an offline update check be tried again", () => {
    const list = file("desktop/src/academy-list.ts");
    expect(list).toMatch(
      /else if \(listing\.offline\) \{[^}]*button\.disabled = false;/,
    );
  });

  it("exposes multi-stage navigation, school chips and live search", () => {
    const list = file("desktop/src/academy-list.ts");
    expect(list).toContain('searchInput.id = "academy-search-input"');
    expect(list).toContain("buildAcademyGradeTiles");
    expect(list).toContain("buildAcademySubjectTiles");
    expect(list).toContain("buildAcademyBereichTiles");
    expect(list).toContain("buildAcademySchoolOptions");
    expect(list).toContain("filterAcademyCells");
  });
});

describe("academy browser state", () => {
  it("keeps the current grade when the chosen school teaches it, and steps back when it does not", () => {
    const enriched = enrichAcademyCells(
      [
        cell({
          id: "zam-academy:deutsch-grundschule-4",
          title: "Deutsch 4 Grundschule",
          appUrl: "https://academy.zam-os.org/deutsch-grundschule-4/",
        }),
        cell({
          id: "zam-academy:biologie-realschule-8",
          title: "Biologie 8 Realschule",
          appUrl: "https://academy.zam-os.org/biologie-realschule-8/",
        }),
        cell({
          id: "zam-academy:biologie-gymnasium-8",
          title: "Biologie 8 Gymnasium",
          appUrl: "https://academy.zam-os.org/biologie-gymnasium-8/",
        }),
      ],
      null,
    );
    const cells = enriched.cells;

    // On grade 8 / biologie, picking Gymnasium keeps grade 8 & biologie.
    const onGrade8 = {
      ...createAcademyBrowserState(),
      grade: 8 as const,
      subject: "biologie",
    };
    expect(
      applyAcademySchoolFilter(
        onGrade8,
        "gymnasium",
        cells,
        DEFAULT_ACADEMY_TAXONOMY,
      ),
    ).toMatchObject({ school: "gymnasium", grade: 8, subject: "biologie" });

    // On grade 4, picking Gymnasium steps cleanly back to grade selection.
    const onGrade4 = {
      ...createAcademyBrowserState(),
      grade: 4 as const,
      subject: "deutsch",
    };
    expect(
      applyAcademySchoolFilter(
        onGrade4,
        "gymnasium",
        cells,
        DEFAULT_ACADEMY_TAXONOMY,
      ),
    ).toMatchObject({ school: "gymnasium", grade: null, subject: null });
  });

  it("clears incompatible grade and subject filters in list view when switching school or grade", () => {
    const cells = enrichAcademyCells(
      [
        cell({
          id: "zam-academy:deutsch-grundschule-4",
          title: "Deutsch 4 Grundschule",
          appUrl: "https://academy.zam-os.org/deutsch-grundschule-4/",
        }),
        cell({
          id: "zam-academy:biologie-realschule-5",
          title: "Biologie 5 Realschule",
          appUrl: "https://academy.zam-os.org/biologie-realschule-5/",
        }),
        cell({
          id: "zam-academy:physik-realschule-10",
          title: "Physik 10 Realschule",
          appUrl: "https://academy.zam-os.org/physik-realschule-10/",
        }),
      ],
      null,
    ).cells;

    // Starting at Realschule / Klasse 10 / Physik, switching school to Grundschule
    // drops stale grade 10 and subject physik so Grundschule packages stay visible.
    const listGrade10Physik = {
      ...createAcademyBrowserState(),
      mode: "list" as const,
      school: "realschule",
      grade: 10 as const,
      subject: "physik",
    };
    expect(
      reconcileAcademyListFilters(
        { ...listGrade10Physik, school: "grundschule" },
        cells,
        DEFAULT_ACADEMY_TAXONOMY,
      ),
    ).toMatchObject({
      mode: "list",
      school: "grundschule",
      grade: null,
      subject: null,
    });

    // Switching grade from 10 to 5 in Realschule drops stale subject physik
    // (grade 5 only has Biologie), preventing an empty list under „Alle Fächer“.
    expect(
      reconcileAcademyListFilters(
        { ...listGrade10Physik, grade: 5 },
        cells,
        DEFAULT_ACADEMY_TAXONOMY,
      ),
    ).toMatchObject({
      mode: "list",
      school: "realschule",
      grade: 5,
      subject: null,
    });
  });
});
