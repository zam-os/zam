/**
 * The habits on the "Heute" tab (ADR 2026-12-22, plan phase 2): the
 * controller on the real kernel, through the same provider the phone uses.
 */

import { copyFileSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  createHabitsController,
  createHabitsPainter,
  type HabitChoice,
  type HabitsController,
  type HabitsElements,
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
  type HabitDay,
  HabitRuleError,
  type HabitToday,
  pauseHabit,
} from "../../src/kernel/habits/habit.js";
import { AcademyElement } from "../helpers/academy-dom.js";
import {
  createTauriInvokeStub,
  type TauriInvokeStub,
} from "../helpers/tauri-invoke-stub.js";

const userId = "me";
const words = { t, tf };
const read = (path: string) =>
  readFileSync(join(import.meta.dirname, "..", "..", path), "utf-8");

describe("habits on Heute", () => {
  let templateDir: string;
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

  // Setting up a library takes seconds on a slow disk (the Windows ARM runner
  // needed more than ten for some). One is set up, and every test gets a copy.
  beforeAll(async () => {
    templateDir = mkdtempSync(join(tmpdir(), "zam-habits-view-template-"));
    const template = createTauriInvokeStub(join(templateDir, "zam.db"));
    await ensureSchemaAndMigrations(createTauriDatabase(template.invoke));
    template.close();
  }, 60_000);

  afterAll(() => rmSync(templateDir, { recursive: true, force: true }));

  beforeEach(() => {
    setLocale("de");
    dir = mkdtempSync(join(tmpdir(), "zam-habits-view-"));
    copyFileSync(join(templateDir, "zam.db"), join(dir, "zam.db"));
    stub = createTauriInvokeStub(join(dir, "zam.db"));
    db = createTauriDatabase(stub.invoke);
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
        choose: (change) => source.choose(change),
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
    vi.useRealTimers();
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

    it("saves only what was changed, so another device's habit survives", async () => {
      await adopt("walk");
      habits.openChooser();
      await kernelHabitsSource(
        db,
        () => userId,
        () => "de",
      ).choose({ adopt: ["vegetables"], pause: [] });
      await habits.choose(["walk", "evening-reset"]);
      expect(rows().map((row) => row.text)).toEqual([
        "Gemüse oder Obst dazu",
        "10 Minuten gehen",
        "12 Minuten Tagesreset",
      ]);
    });

    it("leaves a habit alone whose starter only a newer ZAM knows", async () => {
      await adopt("walk", "evening-reset");
      await db
        .prepare("UPDATE habits SET starter_id = ? WHERE starter_id = ?")
        .run("from-the-future", "walk");
      await habits.refresh();
      habits.openChooser();
      const state = now();
      if (state.view !== "choose") throw new Error("no chooser");
      expect(state.choices.filter((c) => c.checked).map((c) => c.id)).toEqual([
        "evening-reset",
      ]);
      await habits.choose(["vegetables"]);
      expect(rows().map((row) => row.text)).toEqual([
        "10 Minuten gehen",
        "Gemüse oder Obst dazu",
      ]);
      expect(list().day.paused.map((habit) => habit.starter_id)).toEqual([
        "evening-reset",
      ]);
    });

    it("recommends nothing to a learner who set every habit aside", async () => {
      await adopt("walk");
      habits.openChooser();
      await habits.choose([]);
      expect(now()).toEqual({ view: "offer" });
      habits.openChooser();
      const state = now();
      if (state.view !== "choose") throw new Error("no chooser");
      expect(state.choices.filter((c) => c.checked)).toEqual([]);
      await habits.choose(["walk"]);
      expect(rows().map((row) => row.text)).toEqual(["10 Minuten gehen"]);
    });

    it("changes nothing at all when part of the save fails", async () => {
      await adopt("walk", "evening-reset");
      await db.exec(
        `CREATE TRIGGER broken BEFORE INSERT ON habits
           BEGIN SELECT RAISE(ABORT, 'disk full'); END`,
      );
      habits.openChooser();
      await habits.choose(["air-rooms"]);
      expect(now()).toMatchObject({ view: "choose", saving: false });
      habits.closeChooser();
      expect(rows().map((row) => row.text)).toEqual([
        "10 Minuten gehen",
        "12 Minuten Tagesreset",
      ]);
    });

    it("cannot be cancelled or sent twice while it is being saved", async () => {
      await habits.refresh();
      habits.openChooser();
      const real = source;
      const held = gate();
      let calls = 0;
      source = {
        ...source,
        choose: async (change) => {
          calls++;
          await held.opened;
          return real.choose(change);
        },
      };
      const from = painted.length;
      const saved = habits.choose(["walk"]);
      expect(now()).toMatchObject({ view: "choose", saving: true });
      habits.closeChooser();
      const again = habits.choose(["air-rooms"]);
      held.open();
      await Promise.all([saved, again]);
      expect(calls).toBe(1);
      expect(rows().map((row) => row.text)).toEqual(["10 Minuten gehen"]);
      const views = painted.slice(from).map((state) => state.view);
      expect(views).not.toContain("offer");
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

    it("just after midnight counts for the day on screen", async () => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date(2026, 11, 22, 23, 58));
      await adopt("walk");
      vi.setSystemTime(new Date(2026, 11, 23, 0, 2));
      await habits.tick(rows()[0].id);
      expect(list().day.day).toBe("2026-12-23");
      expect(rows()[0]).toMatchObject({ done: false, note: "1 von 1 Tag" });
      expect(await checkedDays()).toEqual(["2026-12-22"]);
    });

    it("reaches the kernel in the order of the taps", async () => {
      await adopt("walk");
      const id = rows()[0].id;
      const real = source;
      const held = gate();
      let first = true;
      source = {
        ...source,
        tick: async (habitId, day, done) => {
          if (first) {
            first = false;
            await held.opened;
          }
          return real.tick(habitId, day, done);
        },
      };
      const on = habits.tick(id);
      const off = habits.tick(id);
      held.open();
      await Promise.all([on, off]);
      expect(rows()[0].done).toBe(false);
      expect(await checkedDays()).toEqual([]);
    });

    it("says it in the learner's language when another device paused the habit", async () => {
      await adopt("walk", "evening-reset");
      const id = rows()[0].id;
      await pauseHabit(db, { userId, habitId: id });
      await habits.tick(id);
      expect(list().error).toBe(t("habits_outdated"));
      expect(rows().map((row) => row.text)).toEqual(["12 Minuten Tagesreset"]);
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

  describe("waking up on another day", () => {
    beforeEach(async () => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date(2026, 11, 22, 20, 0));
      await adopt("walk");
      await habits.tick(rows()[0].id);
      vi.setSystemTime(new Date(2026, 11, 23, 7, 0));
    });

    it("never shows yesterday's tick as today's, nor lets a tap change it", async () => {
      const id = rows()[0].id;
      const online = source;
      source = { ...source, read: async () => fail("offline") };
      await habits.refresh();
      expect(now()).toEqual({ view: "failed" });
      await habits.tick(id);
      expect(await checkedDays()).toEqual(["2026-12-22"]);

      source = online;
      await habits.refresh();
      expect(rows()[0]).toMatchObject({ done: false, note: "1 von 1 Tag" });
    });

    it("takes the old list away before the slow answer arrives", async () => {
      const id = rows()[0].id;
      const real = source;
      const held = gate();
      source = {
        ...source,
        read: async () => {
          await held.opened;
          return real.read();
        },
      };
      const read = habits.refresh();
      expect(now().view).toBe("hidden");
      await habits.tick(id);
      held.open();
      await read;
      expect(rows()[0].done).toBe(false);
      expect(await checkedDays()).toEqual(["2026-12-22"]);
    });
  });

  describe("another library", () => {
    it("is never painted over by an answer of the old one", async () => {
      await adopt("walk");
      const real = source;
      const held = gate();
      const old = await real.read();
      let started = false;
      source = {
        ...source,
        read: async () => {
          started = true;
          await held.opened;
          return old;
        },
      };
      const late = habits.refresh();
      // On its way to the library, not only waiting in the line.
      await vi.waitFor(() => expect(started).toBe(true));
      habits.forget();
      const from = painted.length;
      held.open();
      await late;
      expect(painted.slice(from)).toEqual([]);
      source = { ...source, read: async () => fail("no such table: habits") };
      await habits.refresh();
      expect(now().view).toBe("hidden");
    });

    it("does not receive a tap that was still waiting", async () => {
      await adopt("walk", "evening-reset");
      const real = source;
      const held = gate();
      const ticked: string[] = [];
      source = {
        ...source,
        tick: async (id, day, done) => {
          ticked.push(id);
          await held.opened;
          return real.tick(id, day, done);
        },
      };
      const [first, second] = rows();
      const taps = [habits.tick(first.id), habits.tick(second.id)];
      await vi.waitFor(() => expect(ticked).toEqual([first.id]));
      habits.forget();
      held.open();
      await Promise.all(taps);
      expect(ticked).toEqual([first.id]);
    });

    it("closes the form and the note of the old one", async () => {
      await habits.refresh();
      habits.openChooser();
      habits.forget();
      expect(now()).toEqual({ view: "hidden", justDismissed: false });
    });
  });

  describe("a library that does not answer", () => {
    it("says so on the first read, and clears it with the next answer", async () => {
      const online = source;
      source = { ...source, read: async () => fail("HTTP 503") };
      await habits.refresh();
      expect(now()).toEqual({ view: "failed" });
      source = online;
      await habits.refresh();
      expect(now()).toEqual({ view: "offer" });
    });

    it("drops the message of a failed tick once the list was read again", async () => {
      await adopt("walk");
      const online = source;
      source = { ...source, tick: async () => fail("HTTP 503") };
      await habits.tick(rows()[0].id);
      expect(list().error).not.toBeNull();
      source = online;
      await habits.refresh();
      expect(list().error).toBeNull();
    });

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

  async function checkedDays(): Promise<string[]> {
    const checks = (await db
      .prepare("SELECT day FROM habit_checks ORDER BY day")
      .all()) as Array<{ day: string }>;
    return checks.map((check) => check.day);
  }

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
    for (const moment of [
      'window.addEventListener("online"',
      "applyLocale(stored);",
      "await synchronize((message) => setStatus(message, true));",
    ]) {
      expect(main.slice(main.indexOf(moment)).slice(0, 160), moment).toContain(
        "habits.refresh()",
      );
    }
    for (const open of [
      "async function openLocalLibrary",
      'setStatus(t("opening_server_db"))',
      "async openRemote(remoteUrl, authToken)",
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

/** What the painter needs of a browser, and no more. */
class PageElement extends AcademyElement {
  static focused: PageElement | null = null;
  hidden = false;
  checked = false;
  override focus(): void {
    PageElement.focused = this;
  }
  scrollIntoView(): void {}
  querySelectorAll(): PageElement[] {
    return (this.all("input") as PageElement[]).filter((box) => box.checked);
  }
  attribute(name: string): string | undefined {
    return this.attributes.get(name);
  }
  words(): string {
    return [
      this.textContent,
      ...this.children.map((c) => (c as PageElement).words()),
    ]
      .filter(Boolean)
      .join(" | ");
  }
}

describe("the habits painter", () => {
  const names = [
    "section",
    "adjust",
    "list",
    "hardDay",
    "body",
    "status",
    "offer",
    "offerOpen",
    "offerDismiss",
    "dismissed",
    "failed",
    "retry",
    "chooser",
    "chooserTitle",
    "chooserList",
    "chooserStatus",
    "chooserSave",
    "chooserCancel",
  ] as const;
  let page: Record<(typeof names)[number], PageElement>;
  let calls: unknown[][];
  let paint: (state: HabitsState) => void;

  const habit = (id: string, more: Partial<HabitToday> = {}): HabitToday => ({
    id,
    user_id: userId,
    starter_id: null,
    title: `Habit ${id}`,
    cue: "Abends",
    short_form: "Kurz",
    rhythm: "daily",
    position: 1,
    started_on: "2026-12-01",
    paused_on: null,
    created_at: "",
    updated_at: "",
    done: false,
    done_by: null,
    week: [
      { day: "2026-12-20", state: "before" },
      { day: "2026-12-21", state: "done" },
      { day: "2026-12-22", state: "open" },
    ],
    done_days: 1,
    counted_days: 1,
    ...more,
  });
  const listOf = (
    habits: HabitToday[],
    more: Partial<HabitDay> = {},
    error: string | null = null,
  ): HabitsState => ({
    view: "list",
    day: {
      day: "2026-12-22",
      time_zone: "Europe/Berlin",
      short_day: false,
      habits,
      paused: [],
      ...more,
    },
    error,
  });
  const choices: HabitChoice[] = ["a", "b"].map((id) => ({
    id,
    cue: "Abends",
    title: id,
    shortForm: "Kurz",
    active: false,
    checked: id === "a",
  }));
  const choose = (more = {}): HabitsState => ({
    view: "choose",
    from: "offer",
    choices,
    saving: false,
    error: null,
    ...more,
  });
  const buttons = () => page.list.all("button") as PageElement[];

  beforeEach(() => {
    setLocale("de");
    PageElement.focused = null;
    vi.stubGlobal("document", {
      createElement: (tag: string) => new PageElement(tag),
      createElementNS: (_: string, tag: string) => new PageElement(tag),
    });
    page = Object.fromEntries(
      names.map((name) => [name, new PageElement(name)]),
    ) as typeof page;
    page.section.append(page.body, page.chooser);
    calls = [];
    const controller = new Proxy({} as HabitsController, {
      get:
        (_, name) =>
        (...args: unknown[]) => {
          calls.push([name, ...args]);
        },
    });
    paint = createHabitsPainter(
      page as unknown as HabitsElements,
      { t, tf },
      () => controller,
    );
  });

  afterEach(() => vi.unstubAllGlobals());

  it("tells assistive technology what each row is and whether it is ticked", () => {
    paint(
      listOf([
        habit("a"),
        habit("b", { done: true, done_by: "reviews", cue: "" }),
      ]),
    );
    const [open, done] = buttons();
    expect(open.attribute("role")).toBe("checkbox");
    expect(open.attribute("aria-checked")).toBe("false");
    expect(open.attribute("aria-disabled")).toBeUndefined();
    expect(open.words()).toBe("Abends | Habit a | 1 von 1 Tag");
    expect(done.attribute("aria-checked")).toBe("true");
    expect(done.attribute("aria-disabled")).toBe("true");
    const dots = open
      .all("span")
      .filter((dot) => dot.className.startsWith("habit-dot "));
    expect(dots.map((dot) => dot.className)).toEqual([
      "habit-dot before",
      "habit-dot done",
      "habit-dot open",
    ]);
    open.click();
    expect(calls).toEqual([["tick", "a"]]);
  });

  it("keeps the row under the finger, and builds new ones only for a new list", () => {
    paint(listOf([habit("a"), habit("b")]));
    const before = buttons();
    paint(listOf([habit("a", { done: true }), habit("b")]));
    expect(buttons()[0]).toBe(before[0]);
    expect(buttons()[0].attribute("aria-checked")).toBe("true");
    paint(listOf([habit("b"), habit("a")]));
    expect(buttons()[0]).not.toBe(before[0]);
  });

  it("shows the short forms and the switch on a hard day", () => {
    paint(listOf([habit("a")], { short_day: true }));
    expect(page.hardDay.checked).toBe(true);
    expect(buttons()[0].words()).toContain("Kurz");
    paint(listOf([habit("a")]));
    expect(page.hardDay.checked).toBe(false);
  });

  it("says when all is done, and an error instead of it", () => {
    paint(listOf([habit("a", { done: true }), habit("b")]));
    expect(page.status.textContent).toBe("");
    paint(listOf([habit("a", { done: true })]));
    expect(page.status.textContent).toBe(t("habits_all_done"));
    paint(listOf([habit("a", { done: true })], {}, "kaputt"));
    expect(page.status.textContent).toBe("kaputt");
    expect(page.status.classList.contains("error")).toBe(true);
  });

  it("does not undo the learner's marks when it paints the form again", () => {
    paint(choose());
    const boxes = page.chooserList.all("input") as PageElement[];
    expect(boxes.map((box) => box.checked)).toEqual([true, false]);
    boxes[1].checked = true;
    paint(choose({ error: "kaputt" }));
    expect(page.chooserList.all("input")).toEqual(boxes);
    page.chooser.emit("submit", { preventDefault() {} });
    expect(calls[0][0]).toBe("choose");
    expect(calls[0][1]).toHaveLength(2);
  });

  it("leaves out a line of the form that the learner has emptied", () => {
    const lines = () =>
      (page.chooserList.all("span") as PageElement[])
        .filter((line) => ["t-footnote", "habit-text"].includes(line.className))
        .map((line) => line.textContent);
    paint(choose({ choices: [choices[0]] }));
    expect(lines()).toEqual(["Abends", "a", "An schweren Tagen: Kurz"]);
    paint(listOf([]));
    paint(choose({ choices: [{ ...choices[0], cue: "", shortForm: "" }] }));
    expect(lines()).toEqual(["a"]);
  });

  it("marks both buttons of the form as unavailable while it is being saved", () => {
    paint(choose({ saving: true }));
    for (const button of [page.chooserSave, page.chooserCancel]) {
      expect(button.attribute("aria-disabled")).toBe("true");
      expect(button.disabled).toBe(false);
    }
    paint(choose());
    expect(page.chooserSave.attribute("aria-disabled")).toBe("false");
  });

  it("moves the focus with the content: into the form, back, and to the note", () => {
    paint({ view: "offer" });
    expect(PageElement.focused).toBeNull();
    paint(choose());
    expect(PageElement.focused).toBe(page.chooserTitle);
    paint({ view: "offer" });
    expect(PageElement.focused).toBe(page.offerOpen);
    paint({ view: "hidden", justDismissed: true });
    expect(PageElement.focused).toBe(page.dismissed);
    expect(page.dismissed.hidden).toBe(false);
  });

  it("shows one thing at a time", () => {
    const visible = () =>
      (["section", "offer", "dismissed", "failed", "chooser"] as const).filter(
        (name) => !page[name].hidden,
      );
    paint({ view: "hidden", justDismissed: false });
    expect(visible()).toEqual([]);
    paint({ view: "failed" });
    expect(visible()).toEqual(["failed"]);
    page.retry.click();
    expect(calls).toEqual([["refresh"]]);
    paint({ view: "offer" });
    expect(visible()).toEqual(["offer"]);
    paint(choose());
    expect(visible()).toEqual(["offer", "chooser"]);
    expect(page.chooser.parentElement).toBe(page.offer);
    paint(listOf([habit("a")]));
    expect(visible()).toEqual(["section"]);
    paint(choose({ from: "list" }));
    expect(visible()).toEqual(["section", "chooser"]);
    expect(page.chooser.parentElement).toBe(page.section);
    expect(page.body.hidden).toBe(true);
  });
});

/** A promise that stays closed until the test opens it. */
function gate(): { opened: Promise<void>; open(): void } {
  let open = () => {};
  const opened = new Promise<void>((resolve) => {
    open = resolve;
  });
  return { opened, open };
}

function fail(message: string): never {
  throw new Error(message);
}
