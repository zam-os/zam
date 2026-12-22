/**
 * The habits on the "Heute" tab (ADR 2026-12-22, plan phase 2): the
 * controller on the real kernel, through the same provider the phone uses.
 */

import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  createHabitsController,
  type HabitsController,
  type HabitsSource,
  type HabitsState,
  habitError,
  habitRow,
  kernelHabitsSource,
  readHabitsShown,
  writeHabitsShown,
} from "../../mobile/src/habits-view.js";
import { messageKeys, setLocale, t, tf } from "../../mobile/src/i18n.js";
import { createTauriDatabase } from "../../mobile/src/provider.js";
import { ensureSchemaAndMigrations } from "../../src/kernel/db/provision.js";
import type { Database } from "../../src/kernel/db/types.js";
import {
  createHabit,
  getHabitDay,
  HabitRuleError,
  type HabitToday,
} from "../../src/kernel/habits/habit.js";
import {
  createTauriInvokeStub,
  type TauriInvokeStub,
} from "../helpers/tauri-invoke-stub.js";

const userId = "me";
const words = { t, tf };
const read = (path: string) =>
  readFileSync(join(import.meta.dirname, "..", "..", path), "utf-8");

describe("habits on Heute", () => {
  let dir: string;
  let stub: TauriInvokeStub;
  let db: Database;
  let store: Map<string, string>;
  let painted: HabitsState[];
  let source: HabitsSource;
  let habits: HabitsController;

  const now = () => painted[painted.length - 1] as HabitsState;
  const list = () => {
    const state = now();
    if (state.view !== "list") throw new Error(`shows ${state.view}`);
    return state;
  };
  const rows = () =>
    list().day.habits.map((habit) => habitRow(habit, false, words));

  beforeEach(async () => {
    setLocale("de");
    dir = mkdtempSync(join(tmpdir(), "zam-habits-view-"));
    stub = createTauriInvokeStub(join(dir, "zam.db"));
    db = createTauriDatabase(stub.invoke);
    await ensureSchemaAndMigrations(db);
    store = new Map();
    painted = [];
    const storage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
    };
    source = kernelHabitsSource(
      db,
      () => userId,
      () => "de",
    );
    habits = createHabitsController({
      source: {
        read: () => source.read(),
        choose: (ids) => source.choose(ids),
        tick: (id, day, done) => source.tick(id, day, done),
        hardDay: (short) => source.hardDay(short),
      },
      locale: () => "de",
      paint: (state) => void painted.push(state),
      errorMessage: (error) => habitError(error, words),
      shown: {
        get: () => readHabitsShown(storage),
        set: (on) => writeHabitsShown(storage, on),
      },
    });
  });

  afterEach(() => {
    stub.close();
    rmSync(dir, { recursive: true, force: true });
    setLocale("de");
  });

  async function adopt(...ids: string[]): Promise<void> {
    await habits.refresh();
    habits.openChooser();
    await habits.choose(ids);
  }

  describe("the offer", () => {
    it("comes first, with three starters marked and nothing written yet", async () => {
      await habits.refresh();
      expect(now()).toEqual({ view: "offer" });
      habits.openChooser();
      const state = now();
      if (state.view !== "choose") throw new Error("no chooser");
      expect(state.from).toBe("offer");
      expect(state.choices).toHaveLength(5);
      expect(state.choices.filter((c) => c.checked).map((c) => c.id)).toEqual([
        "zam-cards",
        "walk",
        "evening-reset",
      ]);
      habits.closeChooser();
      expect(now()).toEqual({ view: "offer" });
      expect((await getHabitDay(db, { userId })).habits).toEqual([]);
    });

    it("goes away on 'Nicht jetzt', says so once, and comes back from the settings", async () => {
      await habits.refresh();
      habits.dismiss();
      expect(now()).toEqual({ view: "hidden", justDismissed: true });
      await habits.refresh();
      expect(now()).toEqual({ view: "hidden", justDismissed: false });
      await habits.setShown(true);
      expect(now()).toEqual({ view: "offer" });
    });

    it("hides habits without touching them", async () => {
      await adopt("walk");
      await habits.setShown(false);
      expect(now().view).toBe("hidden");
      await habits.setShown(true);
      expect(rows().map((row) => row.text)).toEqual(["10 Minuten gehen"]);
    });
  });

  describe("the choice", () => {
    it("adds what is marked, sets aside what is not, and leaves own habits alone", async () => {
      await adopt("walk", "evening-reset");
      await createHabit(db, { userId, title: "Tagebuch" });
      await habits.refresh();
      habits.openChooser();
      const state = now();
      if (state.view !== "choose") throw new Error("no chooser");
      expect(state.from).toBe("list");
      expect(state.choices.filter((c) => c.checked).map((c) => c.id)).toEqual([
        "walk",
        "evening-reset",
      ]);

      await habits.choose(["evening-reset", "vegetables"]);
      expect(rows().map((row) => row.text)).toEqual([
        "12 Minuten Tagesreset",
        "Tagebuch",
        "Gemüse oder Obst dazu",
      ]);
      const { paused } = list().day;
      expect(paused.map((habit) => habit.starter_id)).toEqual(["walk"]);
    });

    it("keeps the form open with its marks when saving fails", async () => {
      await habits.refresh();
      habits.openChooser();
      source = { ...source, choose: async () => fail("network is down") };
      await habits.choose(["air-rooms"]);
      const state = now();
      if (state.view !== "choose") throw new Error("no chooser");
      expect(state.error).toBe("Das hat nicht geklappt: network is down");
      expect(state.choices.filter((c) => c.checked).map((c) => c.id)).toEqual([
        "air-rooms",
      ]);
    });
  });

  describe("a tick", () => {
    it("shows at once and is confirmed by the kernel, both ways", async () => {
      await adopt("walk");
      const id = rows()[0].id;
      const saved = habits.tick(id);
      expect(rows()[0]).toMatchObject({ done: true, note: "" });
      await saved;
      expect(rows()[0]).toMatchObject({ done: true, note: "1 von 1 Tag" });
      await habits.tick(id);
      expect(rows()[0].done).toBe(false);
      expect((await source.read()).habits[0].done).toBe(false);
    });

    it("keeps every one of several quick taps", async () => {
      await adopt("zam-cards", "walk", "evening-reset");
      const from = painted.length;
      const saved = rows().map((row) => habits.tick(row.id));
      await Promise.all(saved);
      expect(rows().map((row) => row.done)).toEqual([true, true, true]);
      expect((await source.read()).habits.every((h) => h.done)).toBe(true);
      // No answer in between took a later tick off the screen again.
      const counts = painted
        .slice(from)
        .map((state) =>
          state.view === "list"
            ? state.day.habits.filter((habit) => habit.done).length
            : -1,
        );
      expect(counts).toEqual([...counts].sort((a, b) => a - b));
    });

    it("goes back with a reason when it could not be saved, even offline", async () => {
      await adopt("walk");
      const online = source;
      source = { ...source, tick: async () => fail("HTTP 503") };
      await habits.tick(rows()[0].id);
      expect(rows()[0].done).toBe(false);
      expect(list().error).toBe("Das hat nicht geklappt: HTTP 503");

      source = { ...source, read: async () => fail("offline") };
      await habits.tick(rows()[0].id);
      expect(rows()[0].done).toBe(false);
      expect(list().error).toBe("Das hat nicht geklappt: HTTP 503");

      source = online;
      await habits.tick(rows()[0].id);
      expect(rows()[0].done).toBe(true);
      expect(list().error).toBeNull();
    });

    it("counts for the day on screen", async () => {
      await adopt("walk");
      const days: string[] = [];
      const real = source;
      source = {
        ...source,
        tick: (id, day, done) => {
          days.push(day);
          return real.tick(id, day, done);
        },
      };
      await habits.tick(rows()[0].id);
      expect(days).toEqual([list().day.day]);
    });

    it("leaves a day the review log ticked alone", async () => {
      await adopt("zam-cards");
      const day = await source.read();
      const ticked: HabitToday = {
        ...day.habits[0],
        done: true,
        done_by: "reviews",
        done_days: 1,
        counted_days: 1,
      };
      let calls = 0;
      source = {
        ...source,
        read: async () => ({ ...day, habits: [ticked] }),
        tick: async () => {
          calls++;
          return day;
        },
      };
      await habits.refresh();
      expect(rows()[0]).toMatchObject({
        locked: true,
        note: "1 von 1 Tag · von ZAM abgehakt",
      });
      await habits.tick(ticked.id);
      expect(calls).toBe(0);
    });
  });

  it("shows the short forms on a hard day, and the title where there is none", async () => {
    await adopt("walk");
    await createHabit(db, { userId, title: "Tagebuch" });
    await habits.refresh();
    await habits.hardDay(true);
    const { day } = list();
    expect(day.short_day).toBe(true);
    expect(
      day.habits.map((habit) => habitRow(habit, day.short_day, words).text),
    ).toEqual(["Einmal vor die Tür", "Tagebuch"]);
  });

  describe("a library that does not answer", () => {
    it("shows nothing when it has no habit tables, as one an older ZAM keeps", async () => {
      await db.exec("DROP TABLE habit_checks; DROP TABLE habits;");
      await habits.refresh();
      expect(now()).toEqual({ view: "hidden", justDismissed: false });
    });

    it("keeps the list while a waking phone has no network", async () => {
      await adopt("walk");
      source = { ...source, read: async () => fail("offline") };
      await habits.refresh();
      expect(rows()).toHaveLength(1);
      expect(list().error).toBeNull();
    });

    it("forgets the old library before another one opens", async () => {
      await adopt("walk");
      habits.forget();
      expect(now().view).toBe("hidden");
      source = { ...source, read: async () => fail("no such table: habits") };
      await habits.refresh();
      expect(now().view).toBe("hidden");
    });
  });

  it("says how the days went in both languages, without a word for a missed one", async () => {
    await adopt("walk");
    const habit = { ...list().day.habits[0], done_days: 5, counted_days: 7 };
    expect(habitRow(habit, false, words).note).toBe("5 von 7 Tagen");
    setLocale("en");
    expect(habitRow(habit, false, words).note).toBe("5 of 7 days");
    expect(habitError(new HabitRuleError("too_many", "x"), words)).toBe(
      "You cannot have more than 9 habits at once.",
    );

    const keys = messageKeys("de").filter((key) => key.startsWith("habits_"));
    expect(keys.length).toBeGreaterThan(20);
    expect(messageKeys("en").filter((k) => k.startsWith("habits_"))).toEqual(
      keys,
    );
  });
});

describe("mobile habits wiring", () => {
  const main = read("mobile/src/main.ts");

  it("puts habits above the cards and their offer below them", () => {
    const html = read("mobile/index.html");
    const at = (id: string) => html.indexOf(`id="${id}"`);
    expect(at("dashboard-view")).toBeLessThan(at("habits"));
    expect(at("habits")).toBeLessThan(at("start-review"));
    expect(at("start-review")).toBeLessThan(at("habits-offer"));
    expect(at("habits-offer")).toBeLessThan(at("import-view"));
  });

  it("calls the first tab Heute, in the bar, the title and both languages", () => {
    const html = read("mobile/index.html");
    expect(html.match(/data-i18n="tab_learn">Heute</g)).toHaveLength(2);
    expect(t("tab_learn")).toBe("Heute");
    setLocale("en");
    expect(t("tab_learn")).toBe("Today");
    setLocale("de");
  });

  it("reads again when the tab or the app comes back, and forgets a closed library", () => {
    const visible = main.slice(
      main.indexOf('document.visibilityState === "visible"'),
    );
    expect(visible.slice(0, 400)).toContain("habits.refresh()");
    const tab = main.slice(main.indexOf("nav.onTabChange("));
    expect(tab.slice(0, 120)).toContain("habits.refresh()");
    for (const open of [
      "async function openLocalLibrary",
      'setStatus(t("opening_server_db"))',
    ]) {
      expect(main.slice(main.indexOf(open)).slice(0, 160)).toContain(
        "habits.forget()",
      );
    }
  });

  it("does not offer a grown-up's day to a learner who sets ZAM up for school", () => {
    const setup = main.slice(main.indexOf("await completeFirstRun("));
    expect(setup.slice(0, 900)).toMatch(
      /persona === "school"[\s\S]*writeHabitsShown\(localStorage, false\)/,
    );
  });
});

function fail(message: string): never {
  throw new Error(message);
}
