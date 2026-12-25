/**
 * The habits on the "Heute" tab (ADR 2026-12-22, plan phases 2 and 3): the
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
  dayWords,
  type HabitsController,
  type HabitsSource,
  type HabitsState,
  habitError,
  habitRow,
  whyWords,
} from "../../desktop/src/habits/habits-view.js";
import {
  kernelHabitsSource,
  readCleaningOfferShown,
  readHabitsShown,
  writeCleaningOfferShown,
  writeHabitsShown,
} from "../../mobile/src/habits-source.js";
import {
  getLocale,
  messageKeys,
  setLocale,
  t,
  tf,
} from "../../mobile/src/i18n.js";
import { createTauriDatabase } from "../../mobile/src/provider.js";
import { ensureSchemaAndMigrations } from "../../src/kernel/db/provision.js";
import type { Database } from "../../src/kernel/db/types.js";
import {
  createHabit,
  deleteHabit,
  getHabitDay,
  HABIT_TEXT_MAX,
  HabitRuleError,
  type HabitToday,
  pauseHabit,
  updateHabit,
} from "../../src/kernel/habits/habit.js";
import {
  createTauriInvokeStub,
  type TauriInvokeStub,
} from "../helpers/tauri-invoke-stub.js";

const userId = "me";
const words = { t, tf, locale: getLocale };
const read = (path: string) =>
  readFileSync(join(import.meta.dirname, "..", "..", path), "utf-8");

describe("habits on Heute", () => {
  let templateDir: string;
  let dir: string;
  let stub: TauriInvokeStub;
  let db: Database;
  let store: Map<string, string>;
  let painted: HabitsState[];
  /** What the daily reminder was told, in order. */
  let told: boolean[];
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
  /** The state, if this view is shown. */
  const at = <V extends HabitsState["view"]>(view: V) => {
    const state = now();
    if (state.view !== view) throw new Error(`shows ${state.view}`);
    return state as HabitsState & { view: V };
  };
  const titles = () => at("manage").day.habits.map((habit) => habit.title);
  const idOf = async (title: string): Promise<string> => {
    const { habits: active, paused } = await source.read();
    const habit = [...active, ...paused].find((h) => h.title === title);
    if (!habit) throw new Error(`no habit "${title}"`);
    return habit.id;
  };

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
    told = [];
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
      // Looked up at each call, so a test can put another one in its place.
      source: new Proxy({} as HabitsSource, {
        get:
          (_, name: keyof HabitsSource) =>
          (...args: never[]) =>
            (source[name] as (...given: never[]) => unknown)(...args),
      }),
      locale: () => "de",
      paint: (state) => void painted.push(state),
      errorMessage: (error, rhythm) => habitError(error, words, rhythm),
      shown: {
        get: () => readHabitsShown(storage),
        set: (on) => writeHabitsShown(storage, on),
      },
      cleaningOffer: {
        get: () => readCleaningOfferShown(storage),
        set: (on) => writeCleaningOfferShown(storage, on),
      },
      habitOpen: (open) => void told.push(open),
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
    habits.open();
    await habits.choose(ids);
  }

  describe("the offer", () => {
    it("comes first, with three starters marked and nothing written yet", async () => {
      await habits.refresh();
      expect(now()).toEqual({ view: "offer" });
      habits.open();
      const { suggestions } = at("choose");
      expect(suggestions).toHaveLength(5);
      expect(suggestions.filter((s) => s.preselected).map((s) => s.id)).toEqual(
        ["zam-cards", "walk", "evening-reset"],
      );
      habits.back();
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

    it("leads someone who marks nothing to the list, where there is room for their own", async () => {
      await adopt();
      expect(at("manage").day.habits).toEqual([]);
      expect(at("manage").suggestions).toHaveLength(12);
    });

    it("leads someone who set everything aside to their habits, not to the recommendation", async () => {
      await adopt("walk");
      await pauseHabit(db, { userId, habitId: rows()[0].id });
      await habits.refresh();
      expect(now()).toEqual({ view: "offer" });
      habits.open();
      expect(at("manage").day.paused.map((h) => h.starter_id)).toEqual([
        "walk",
      ]);
    });

    it("cannot be cancelled or sent twice while it is being saved", async () => {
      await habits.refresh();
      habits.open();
      const real = source;
      const held = gate();
      let calls = 0;
      source = {
        ...source,
        adopt: async (ids) => {
          calls++;
          await held.opened;
          return real.adopt(ids);
        },
      };
      const from = painted.length;
      const saved = habits.choose(["walk"]);
      expect(now()).toMatchObject({ view: "choose", busy: true });
      habits.back();
      const again = habits.choose(["air-rooms"]);
      held.open();
      await Promise.all([saved, again]);
      expect(calls).toBe(1);
      expect(rows().map((row) => row.text)).toEqual(["10 Minuten gehen"]);
      const views = painted.slice(from).map((state) => state.view);
      expect(views).not.toContain("offer");
    });

    it("keeps the form open when saving fails", async () => {
      await habits.refresh();
      habits.open();
      source = { ...source, adopt: async () => fail("network is down") };
      await habits.choose(["air-rooms"]);
      expect(at("choose")).toMatchObject({
        busy: false,
        error: "Das hat nicht geklappt: network is down",
      });
    });
  });

  describe("the whole list", () => {
    it("offers only starters the learner does not have, not even set aside", async () => {
      await adopt("walk", "evening-reset");
      await pauseHabit(db, { userId, habitId: await idOf("10 Minuten gehen") });
      await habits.refresh();
      habits.open();
      expect(titles()).toEqual(["12 Minuten Tagesreset"]);
      expect(at("manage").day.paused.map((h) => h.title)).toEqual([
        "10 Minuten gehen",
      ]);
      expect(
        at("manage")
          .suggestions.filter((s) => s.rhythm === "daily")
          .map((s) => s.id),
      ).toEqual(["air-rooms", "zam-cards", "vegetables"]);
      expect(at("manage").suggestions).toHaveLength(10);
      habits.back();
      expect(rows()).toHaveLength(1);
    });

    it("takes a suggestion over and stays open for the next one", async () => {
      await adopt("evening-reset");
      habits.open();
      await habits.adopt("air-rooms");
      await habits.adopt("walk");
      expect(titles()).toEqual([
        "5 bis 10 Minuten stoßlüften",
        "10 Minuten gehen",
        "12 Minuten Tagesreset",
      ]);
      expect(
        at("manage").suggestions.filter((s) => s.rhythm === "daily"),
      ).toHaveLength(2);
      expect(at("manage").suggestions).toHaveLength(9);
    });

    it("shows a habit whose starter only a newer ZAM knows, and leaves it alone", async () => {
      await adopt("walk", "evening-reset");
      await db
        .prepare("UPDATE habits SET starter_id = ? WHERE starter_id = ?")
        .run("from-the-future", "walk");
      await habits.refresh();
      habits.open();
      await habits.adopt("vegetables");
      expect(titles()).toEqual([
        "10 Minuten gehen",
        "12 Minuten Tagesreset",
        "Gemüse oder Obst dazu",
      ]);
      habits.openHabit(await idOf("10 Minuten gehen"));
      expect(at("habit").lesson).toBeNull();
    });

    it("adds a habit in the learner's own words", async () => {
      await adopt("walk");
      habits.open();
      habits.openNew();
      expect(at("form")).toMatchObject({
        habitId: null,
        draft: { title: "", cue: "", shortForm: "" },
      });
      await habits.save({
        title: "  Klavier\tüben ",
        cue: "Wenn die Kinder\n im Bett sind",
        shortForm: "",
      });
      expect(titles()).toEqual(["10 Minuten gehen", "Klavier üben"]);
      expect(at("manage").day.habits[1]).toMatchObject({
        starter_id: null,
        cue: "Wenn die Kinder im Bett sind",
        short_form: "",
      });
    });

    it("asks for a name in the learner's language and keeps the rest", async () => {
      await adopt("walk");
      habits.open();
      habits.openNew();
      await habits.save({ title: "  ", cue: "Abends", shortForm: "" });
      expect(at("form")).toMatchObject({
        busy: false,
        error: tf("habits_text", { max: HABIT_TEXT_MAX }),
      });
      await habits.save({ title: "Lesen", cue: "Abends", shortForm: "" });
      expect(titles()).toEqual(["10 Minuten gehen", "Lesen"]);
      expect(at("manage").error).toBeNull();
    });

    it("moves a habit at once and keeps the order of quick taps", async () => {
      await adopt("zam-cards", "walk", "evening-reset");
      habits.open();
      const [first, , last] = at("manage").day.habits;
      const moves = [habits.move(first.id, 1), habits.move(first.id, 1)];
      expect(titles().at(-1)).toBe("ZAM-Karten wiederholen");
      expect(at("manage").moved).toEqual({
        title: first.title,
        place: 3,
        of: 3,
      });
      await Promise.all(moves);
      const order = [
        "10 Minuten gehen",
        "12 Minuten Tagesreset",
        "ZAM-Karten wiederholen",
      ];
      expect(titles()).toEqual(order);
      expect((await source.read()).habits.map((h) => h.title)).toEqual(order);

      // Already the last one: nothing moves, and nothing is announced.
      await habits.move(first.id, 1);
      expect(titles()).toEqual(order);
      expect(at("manage").moved?.place).toBe(3);
      await habits.move(last.id, -1);
      await habits.move(last.id, -1);
      expect(titles()[0]).toBe("12 Minuten Tagesreset");
    });

    it("does nothing else while a suggestion is being saved", async () => {
      await adopt("walk", "evening-reset");
      habits.open();
      const { id } = at("manage").day.habits[0];
      const real = source;
      const held = gate();
      source = {
        ...source,
        adopt: async (ids) => {
          await held.opened;
          return real.adopt(ids);
        },
      };
      const saved = habits.adopt("vegetables");
      habits.openHabit(id);
      habits.openNew();
      const move = habits.move(id, 1);
      expect(at("manage")).toMatchObject({ busy: true, moved: null });
      held.open();
      await Promise.all([saved, move]);
      expect(titles()).toEqual([
        "Gemüse oder Obst dazu",
        "10 Minuten gehen",
        "12 Minuten Tagesreset",
      ]);
    });

    it("does not call an order lost that a later one brought along", async () => {
      await adopt("zam-cards", "walk", "evening-reset");
      habits.open();
      const real = source;
      let first = true;
      source = {
        ...source,
        order: async (ids) => {
          if (!first) return real.order(ids);
          first = false;
          return fail("HTTP 503");
        },
      };
      const { id } = at("manage").day.habits[0];
      await Promise.all([habits.move(id, 1), habits.move(id, 1)]);
      expect(titles().at(-1)).toBe("ZAM-Karten wiederholen");
      expect(at("manage").error).toBeNull();
    });

    it("says when a rhythm is full before opening the form, while letting other rhythms open", async () => {
      await adopt("walk");
      for (let n = 2; n <= 9; n++) {
        await createHabit(db, { userId, title: `Nummer ${n}` });
      }
      await habits.refresh();
      habits.open();
      habits.openNew("daily");
      expect(at("manage").error).toBe(tf("habits_too_many", { max: 9 }));

      // Without a rhythm argument, opening falls through to weekly which still has room.
      habits.openNew();
      expect(at("form").draft.rhythm).toBe("weekly");
      habits.back();

      habits.openHabit(await idOf("Nummer 9"));
      await habits.setPaused(true);
      habits.back();
      habits.openNew("daily");
      expect(at("form").error).toBeNull();
      expect(at("form").draft.rhythm).toBe("daily");
    });

    it("goes back to the stored order with a reason when it could not be saved", async () => {
      await adopt("walk", "evening-reset");
      habits.open();
      source = { ...source, order: async () => fail("HTTP 503") };
      await habits.move(at("manage").day.habits[0].id, 1);
      expect(titles()).toEqual(["10 Minuten gehen", "12 Minuten Tagesreset"]);
      expect(at("manage")).toMatchObject({
        error: "Das hat nicht geklappt: HTTP 503",
        moved: null,
      });
    });

    it("says that another device changed the list instead of sorting an old one", async () => {
      await adopt("walk", "evening-reset");
      habits.open();
      await createHabit(db, { userId, title: "Tagebuch" });
      await habits.move(at("manage").day.habits[0].id, 1);
      expect(at("manage").error).toBe(t("habits_outdated"));
      expect(titles()).toEqual([
        "10 Minuten gehen",
        "12 Minuten Tagesreset",
        "Tagebuch",
      ]);
    });
  });

  describe("one habit", () => {
    it("opens from both lists and goes back to the one it came from", async () => {
      await adopt("walk");
      const { id } = rows()[0];
      habits.openHabit(id);
      expect(at("habit").habit.title).toBe("10 Minuten gehen");
      expect(at("habit").week).toHaveLength(7);
      habits.back();
      expect(now().view).toBe("list");
      habits.open();
      habits.openHabit(id);
      habits.back();
      expect(now().view).toBe("manage");
    });

    it("adds a forgotten tick and takes it back, without touching today", async () => {
      await adopt("walk");
      await startedOn("2026-01-01");
      await habits.refresh();
      const { id } = rows()[0];
      habits.openHabit(id);
      const yesterday = () => at("habit").week?.at(-2);
      const day = yesterday()?.day ?? "";
      const saved = habits.tick(id, day);
      expect(yesterday()?.state).toBe("done");
      habits.back();
      expect(rows()[0].done).toBe(false);
      habits.openHabit(id);
      await saved;
      expect(yesterday()).toEqual({ day, state: "done", done_by: "check" });
      expect(await checkedDays()).toEqual([day]);
      habits.back();
      expect(rows()[0]).toMatchObject({ done: false, note: "1 von 6 Tagen" });

      await habits.tick(id, day);
      expect(await checkedDays()).toEqual([]);
    });

    it("shows the same for today as the list does", async () => {
      await adopt("walk");
      const { id } = rows()[0];
      habits.openHabit(id);
      const saved = habits.tick(id, at("habit").week?.at(-1)?.day);
      habits.back();
      expect(rows()[0].done).toBe(true);
      await saved;
      expect(rows()[0]).toMatchObject({ done: true, note: "1 von 1 Tag" });
    });

    it("does not tick a day before the habit began, nor one ZAM ticked", async () => {
      await adopt("zam-cards");
      const { id } = rows()[0];
      const day = await source.read();
      const week = day.habits[0].week.map((entry, index) =>
        index === 5
          ? ({ ...entry, state: "done", done_by: "reviews" } as const)
          : entry,
      );
      let calls = 0;
      source = {
        ...source,
        read: async () => ({ ...day, habits: [{ ...day.habits[0], week }] }),
        tick: async () => {
          calls++;
          return day;
        },
      };
      await habits.refresh();
      habits.openHabit(id);
      expect(week[0].state).toBe("before");
      await habits.tick(id, week[0].day);
      await habits.tick(id, week[5].day);
      await habits.tick(id, "2020-01-01");
      expect(calls).toBe(0);
    });

    it("changes the texts and keeps the lesson, for they belong to the learner", async () => {
      await adopt("evening-reset");
      habits.openHabit(rows()[0].id);
      const lesson = at("habit").lesson;
      expect(lesson?.url).toMatch(/^https:\/\/academy\.zam-os\.org\//);
      habits.openTexts();
      expect(at("form").draft).toEqual({
        title: "12 Minuten Tagesreset",
        cue: "Nach dem Abendessen",
        shortForm: "3 Minuten: Müll, Geschirr, Kleidung für morgen",
      });
      habits.back();
      expect(at("habit").habit.title).toBe("12 Minuten Tagesreset");
      habits.openTexts();
      await habits.save({ title: "Küche fertig", cue: "", shortForm: "Müll" });
      expect(at("habit")).toMatchObject({
        habit: { title: "Küche fertig", cue: "", short_form: "Müll" },
        lesson,
      });
    });

    it("sends only the texts that were changed, so another device's change survives", async () => {
      await adopt("walk");
      const { id } = rows()[0];
      habits.openHabit(id);
      habits.openTexts();
      const { draft } = at("form");
      await updateHabit(db, { userId, habitId: id, cue: "Nach dem Essen" });
      await habits.refresh();
      await habits.save({ ...draft, title: "Spazieren" });
      expect(at("habit").habit).toMatchObject({
        title: "Spazieren",
        cue: "Nach dem Essen",
        short_form: "Einmal vor die Tür",
      });
    });

    it("sends nothing when nothing was changed", async () => {
      await adopt("walk");
      habits.openHabit(rows()[0].id);
      habits.openTexts();
      source = { ...source, edit: async () => fail("must not be called") };
      await habits.save(at("form").draft);
      expect(at("habit").error).toBeNull();
    });

    it("keeps what was typed after a failure, and sends it with the next try", async () => {
      await adopt("walk");
      habits.openHabit(rows()[0].id);
      habits.openTexts();
      const typed = { ...at("form").draft, title: "Spazieren" };
      const online = source;
      source = { ...source, edit: async () => fail("HTTP 503") };
      await habits.save(typed);
      expect(at("form").error).toBe("Das hat nicht geklappt: HTTP 503");
      source = online;
      await habits.save(typed);
      expect(at("habit").habit.title).toBe("Spazieren");
    });

    it("has no lesson where the Academy has none, nor for the learner's own", async () => {
      await adopt("walk");
      await createHabit(db, { userId, title: "Tagebuch" });
      await habits.refresh();
      for (const { id } of rows()) {
        habits.openHabit(id);
        expect(at("habit").lesson).toBeNull();
        habits.back();
      }
    });

    it("pauses and goes on in place, so a slip costs nothing", async () => {
      await adopt("walk");
      await habits.tick(rows()[0].id);
      habits.openHabit(rows()[0].id);
      await habits.setPaused(true);
      expect(at("habit").week).toBeNull();
      expect(at("habit").habit.paused_on).not.toBeNull();
      await habits.setPaused(false);
      expect(at("habit").week?.at(-1)?.state).toBe("done");

      await habits.setPaused(true);
      habits.back();
      expect(now()).toEqual({ view: "offer" });
    });

    it("says why a tenth habit cannot go on", async () => {
      await adopt("walk");
      const { id } = rows()[0];
      await pauseHabit(db, { userId, habitId: id });
      for (let n = 1; n <= 9; n++) {
        await createHabit(db, { userId, title: `Nummer ${n}` });
      }
      await habits.refresh();
      habits.open();
      habits.openHabit(id);
      await habits.setPaused(false);
      expect(at("habit")).toMatchObject({
        week: null,
        error: tf("habits_too_many", { max: 9 }),
      });
    });

    it("deletes only on the second tap, with every tick", async () => {
      await adopt("walk", "evening-reset");
      const { id } = rows()[0];
      await habits.tick(id);
      habits.openHabit(id);
      await habits.remove();
      expect(at("habit").armed).toBe(true);
      expect((await source.read()).habits).toHaveLength(2);
      await habits.remove();
      expect(rows().map((row) => row.text)).toEqual(["12 Minuten Tagesreset"]);
      expect(await checkedDays()).toEqual([]);
    });

    it.each([
      ["a tick", (id: string) => habits.tick(id)],
      ["pausing", () => habits.setPaused(true)],
      ["leaving the tab", () => habits.refresh()],
      [
        "going away and coming back",
        async (id: string) => {
          habits.back();
          habits.openHabit(id);
        },
      ],
    ])("asks again before deleting after %s", async (_, meanwhile) => {
      await adopt("walk");
      const { id } = rows()[0];
      habits.openHabit(id);
      await habits.remove();
      await meanwhile(id);
      expect(at("habit").armed).toBe(false);
      await habits.remove();
      const { habits: active, paused } = await source.read();
      expect([...active, ...paused]).toHaveLength(1);
    });

    it("waits for a change that is being saved, also when the settings hide habits", async () => {
      await adopt("walk");
      habits.openHabit(rows()[0].id);
      const real = source;
      const held = gate();
      source = {
        ...source,
        pause: async (id) => {
          await held.opened;
          return real.pause(id);
        },
      };
      const all = [
        habits.setPaused(true),
        habits.setShown(false),
        habits.setShown(true),
      ];
      expect(at("habit").busy).toBe(true);
      held.open();
      await Promise.all(all);
      expect(at("habit")).toMatchObject({ busy: false, week: null });
    });

    it("keeps the habit open when it could not be deleted", async () => {
      await adopt("walk");
      habits.openHabit(rows()[0].id);
      source = { ...source, remove: async () => fail("HTTP 503") };
      await habits.remove();
      await habits.remove();
      expect(at("habit")).toMatchObject({
        armed: false,
        busy: false,
        error: "Das hat nicht geklappt: HTTP 503",
      });
    });

    it("cannot be left or changed again while a change is being saved", async () => {
      await adopt("walk");
      habits.openHabit(rows()[0].id);
      const real = source;
      const held = gate();
      let calls = 0;
      source = {
        ...source,
        pause: async (id) => {
          calls++;
          await held.opened;
          return real.pause(id);
        },
      };
      const saved = habits.setPaused(true);
      expect(at("habit").busy).toBe(true);
      habits.back();
      habits.openTexts();
      expect(now().view).toBe("habit");
      const { week } = at("habit");
      const others = [
        habits.setPaused(true),
        habits.remove(),
        habits.tick(at("habit").habit.id, week?.at(-1)?.day),
      ];
      held.open();
      await Promise.all([saved, ...others]);
      expect(calls).toBe(1);
      expect(at("habit")).toMatchObject({
        busy: false,
        armed: false,
        error: null,
      });
    });

    it("closes when another device deleted it", async () => {
      await adopt("walk", "evening-reset");
      const { id } = rows()[0];
      habits.open();
      habits.openHabit(id);
      await deleteHabit(db, { userId, habitId: id });
      await habits.refresh();
      expect(titles()).toEqual(["12 Minuten Tagesreset"]);
    });

    it("says so when the habit is gone whose texts were just sent", async () => {
      await adopt("walk", "evening-reset");
      const { id } = rows()[0];
      habits.openHabit(id);
      habits.openTexts();
      await deleteHabit(db, { userId, habitId: id });
      await habits.save({ title: "Spazieren", cue: "", shortForm: "" });
      expect(rows().map((row) => row.text)).toEqual(["12 Minuten Tagesreset"]);
      expect(list().error).toBe(t("habits_outdated"));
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

    it("tells of a failure where it happened, not on the next page", async () => {
      await adopt("walk");
      const held = gate();
      source = {
        ...source,
        tick: async () => {
          await held.opened;
          return fail("HTTP 503");
        },
      };
      const tick = habits.tick(rows()[0].id);
      habits.open();
      habits.openNew();
      held.open();
      await tick;
      expect(at("form").error).toBeNull();
      habits.back();
      expect(at("manage").error).toBeNull();
      habits.back();
      expect(list().error).toBe("Das hat nicht geklappt: HTTP 503");
      // Read once: it does not follow the learner around.
      habits.open();
      habits.back();
      expect(list().error).toBeNull();
    });

    it("says at once who ticked", async () => {
      await adopt("walk");
      const saved = habits.tick(rows()[0].id);
      expect(list().day.habits[0].week.at(-1)?.done_by).toBe("check");
      await saved;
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
        week: day.habits[0].week.map((entry, index) =>
          index === 6 ? { ...entry, state: "done", done_by: "reviews" } : entry,
        ),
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
    const saved = habits.hardDay(true);
    expect(list().day.short_day).toBe(true);
    await saved;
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

    it("does not repeat a failure of yesterday while it reads the new day", async () => {
      const real = source;
      vi.setSystemTime(new Date(2026, 11, 22, 21, 0));
      source = { ...source, read: async () => fail("offline") };
      await habits.refresh();
      expect(list().error).toBeNull();
      source = real;
      vi.setSystemTime(new Date(2026, 11, 23, 7, 0));
      const read = habits.refresh();
      expect(now().view).toBe("hidden");
      await read;
      expect(now().view).toBe("list");
    });

    it("does not bring yesterday back with an answer that was still on its way", async () => {
      const real = source;
      const held = gate();
      vi.setSystemTime(new Date(2026, 11, 22, 23, 50));
      const { id } = rows()[0];
      const before = await real.read();
      source = {
        ...source,
        tick: async () => {
          await held.opened;
          return before;
        },
        read: async () => fail("offline"),
      };
      const tick = habits.tick(id);
      vi.setSystemTime(new Date(2026, 11, 23, 7, 0));
      const woken = habits.refresh();
      const from = painted.length;
      held.open();
      await Promise.all([tick, woken]);
      expect(painted.slice(from).map((state) => state.view)).not.toContain(
        "list",
      );
      expect(now()).toEqual({ view: "failed" });
      source = real;
      await habits.refresh();
      expect(list().day.day).toBe("2026-12-23");
    });

    it("tells the reminder nothing about a day that is over", async () => {
      const yesterday = await source.read();
      vi.setSystemTime(new Date(2026, 11, 24, 7, 0));
      const before = told.length;
      source = { ...source, tick: async () => yesterday };
      await habits.tick(rows()[0].id);
      expect(told).toHaveLength(before);
    });

    it("says that nothing can be read when a tap after midnight fails with the network", async () => {
      source = {
        ...source,
        tick: async () => fail("offline"),
        read: async () => fail("offline"),
      };
      await habits.tick(rows()[0].id);
      expect(now()).toEqual({ view: "failed" });
    });

    it("keeps what the learner was writing", async () => {
      habits.open();
      habits.openNew();
      const online = source;
      source = { ...source, read: async () => fail("offline") };
      await habits.refresh();
      expect(at("form").habitId).toBeNull();
      source = online;
      await habits.save({ title: "Tagebuch", cue: "", shortForm: "" });
      expect(at("manage").day.day).toBe("2026-12-23");
      expect(titles()).toEqual(["10 Minuten gehen", "Tagebuch"]);
    });

    it("shows the open habit again, with the new week", async () => {
      habits.openHabit(rows()[0].id);
      expect(at("habit").week?.at(-1)?.state).toBe("done");
      const read = habits.refresh();
      expect(now().view).toBe("hidden");
      await read;
      expect(at("habit").week?.slice(-2)).toEqual([
        { day: "2026-12-22", state: "done", done_by: "check" },
        { day: "2026-12-23", state: "open", done_by: null },
      ]);
    });
  });

  describe("the daily reminder", () => {
    it("knows after each tick whether something is left", async () => {
      await habits.refresh();
      expect(told.at(-1)).toBe(false);
      await adopt("walk", "evening-reset");
      expect(told.at(-1)).toBe(true);
      const [walk, reset] = rows();
      await habits.tick(walk.id);
      expect(told.at(-1)).toBe(true);
      await habits.tick(reset.id);
      expect(told.at(-1)).toBe(false);
      await habits.tick(walk.id);
      expect(told.at(-1)).toBe(true);
      habits.openHabit(walk.id);
      await habits.setPaused(true);
      expect(told.at(-1)).toBe(false);
    });

    it("hears nothing of habits that are hidden on this phone", async () => {
      await adopt("walk");
      await habits.setShown(false);
      expect(told.at(-1)).toBe(false);
      const { id } = (await source.read()).habits[0];
      await habits.refresh();
      expect(told.at(-1)).toBe(false);
      await habits.setShown(true);
      expect(told.at(-1)).toBe(true);
      await habits.tick(id);
      expect(told.at(-1)).toBe(false);
    });

    it("is not told of a hidden habit by an answer that comes late", async () => {
      await adopt("walk", "evening-reset");
      const real = source;
      const held = gate();
      source = {
        ...source,
        tick: async (id, day, done) => {
          await held.opened;
          return real.tick(id, day, done);
        },
      };
      const tick = habits.tick(rows()[0].id);
      const hidden = habits.setShown(false);
      held.open();
      await Promise.all([tick, hidden]);
      expect(told.at(-1)).toBe(false);
    });

    it("keeps what it knew while nothing can be read, or before the answer is there", async () => {
      await adopt("walk");
      const real = source;
      const before = told.length;
      source = { ...source, read: async () => fail("offline") };
      await habits.refresh();
      habits.forget();
      await habits.refresh();
      expect(told).toHaveLength(before);
      source = real;
      await habits.refresh();
      expect(told.at(-1)).toBe(true);
    });

    it("forgets the habits of a library that was left for one without any", async () => {
      await adopt("walk");
      habits.forget();
      source = { ...source, read: async () => fail("no such table: habits") };
      await habits.refresh();
      expect(told.at(-1)).toBe(false);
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

    it.each([
      ["the first choice", () => habits.open()],
      [
        "a form",
        async () => {
          await habits.choose(["walk"]);
          habits.open();
          habits.openNew();
        },
      ],
      ["one habit", () => habits.openHabit(rows()[0].id)],
    ])("closes %s of the old one", async (name, open) => {
      await (name === "one habit" ? adopt("walk") : habits.refresh());
      if (name === "a form") habits.open();
      await open();
      expect(now().view).not.toBe("hidden");
      habits.forget();
      expect(now()).toEqual({ view: "hidden", justDismissed: false });
      await habits.refresh();
      expect(["offer", "list"]).toContain(now().view);
    });

    it("lets go of a change that was still being saved", async () => {
      await adopt("walk");
      habits.openHabit(rows()[0].id);
      const real = source;
      const held = gate();
      let started = false;
      source = {
        ...source,
        pause: async (id) => {
          started = true;
          await held.opened;
          return real.pause(id);
        },
      };
      const saved = habits.setPaused(true);
      await vi.waitFor(() => expect(started).toBe(true));
      habits.forget();
      source = real;
      held.open();
      await saved;
      await habits.refresh();
      habits.open();
      expect(at("manage").busy).toBe(false);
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

    it("shows what was saved, though a read is still waiting behind it", async () => {
      await adopt("walk");
      habits.openHabit(rows()[0].id);
      habits.openTexts();
      const real = source;
      const held = gate();
      source = {
        ...source,
        read: async () => {
          await held.opened;
          return real.read();
        },
      };
      const saved = habits.save({ title: "Spazieren", cue: "", shortForm: "" });
      const read = habits.refresh();
      await saved;
      expect(at("habit").habit.title).toBe("Spazieren");
      held.open();
      await read;
      expect(at("habit").habit.title).toBe("Spazieren");
    });

    it("shows what was saved, also when the read after it fails", async () => {
      await adopt("walk");
      habits.open();
      source = { ...source, read: async () => fail("offline") };
      const saved = habits.adopt("vegetables");
      await Promise.all([saved, habits.refresh()]);
      expect(titles()).toEqual(["Gemüse oder Obst dazu", "10 Minuten gehen"]);
      expect(at("manage")).toMatchObject({ busy: false, error: null });
    });

    it("keeps the list while a waking phone has no network", async () => {
      await adopt("walk");
      source = { ...source, read: async () => fail("offline") };
      await habits.refresh();
      expect(rows()).toHaveLength(1);
      expect(list().error).toBeNull();
    });

    it("forgets the old library before another one opens", async () => {
      const online = source;
      source = { ...source, read: async () => fail("offline") };
      await habits.refresh();
      expect(now()).toEqual({ view: "failed" });
      habits.forget();
      expect(now().view).toBe("hidden");
      source = online;
      await adopt("walk");
      habits.forget();
      expect(now().view).toBe("hidden");
      source = { ...source, read: async () => fail("no such table: habits") };
      await habits.refresh();
      expect(now().view).toBe("hidden");
    });
  });

  /** As if every habit had begun on that day. */
  async function startedOn(day: string): Promise<void> {
    await db.prepare("UPDATE habits SET started_on = ?").run(day);
  }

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
      "You cannot have more than 9 habits at once. Pause one first.",
    );
    expect(
      habitError(new HabitRuleError("too_many", "x"), words, "weekly"),
    ).toBe("You cannot have more than 6 chores for this rhythm. Pause one first.");
    expect(dayWords("2026-12-21", "en", { weekday: "long" })).toBe("Monday");
    expect(dayWords("2026-12-21", "de", { weekday: "short" })).toBe("Mo");

    const keys = messageKeys("de").filter((key) => key.startsWith("habits_"));
    expect(keys.length).toBeGreaterThan(20);
    expect(messageKeys("en").filter((k) => k.startsWith("habits_"))).toEqual(
      keys,
    );
  });

  describe("cleaning plan", () => {
    it("offers the cleaning plan to fresh users and existing daily-habit users, and dismisses independently", async () => {
      await habits.refresh();
      expect(now()).toEqual({ view: "offer" });
      habits.openCleaning();
      const chosen = at("choose");
      expect(chosen.kind).toBe("cleaning");
      expect(chosen.suggestions).toHaveLength(7);
      expect(
        chosen.suggestions.filter((s) => s.preselected).map((s) => s.id),
      ).toEqual(["clean-bath", "clean-kitchen", "clean-floors", "clean-fridge"]);
      habits.back();
      expect(now()).toEqual({ view: "offer" });

      // Existing daily-habit learner sees the quiet cleaning offer below cards.
      await adopt("walk");
      expect(list().cleaningOffer).toBe(true);
      habits.dismissCleaning();
      expect(list().cleaningOffer).toBe(false);
      // Daily habit stays visible.
      expect(rows().map((r) => r.text)).toEqual(["10 Minuten gehen"]);
    });

    it("opens the cleaning chooser from the daily list and hides the offer once chores exist", async () => {
      await adopt("walk");
      expect(list().cleaningOffer).toBe(true);
      habits.openCleaning();
      expect(at("choose").kind).toBe("cleaning");
      await habits.choose(["clean-bath", "clean-fridge"]);
      expect(list().cleaningOffer).toBe(false);
      expect(list().day.habits.map((h) => [h.rhythm, h.starter_id])).toEqual([
        ["daily", "walk"],
        ["weekly", "clean-bath"],
        ["monthly", "clean-fridge"],
      ]);
    });

    it("keeps weekly and monthly chores out of the daily reminder (ADR 2026-12-25 D5)", async () => {
      await habits.refresh();
      habits.openCleaning();
      await habits.choose(["clean-bath", "clean-fridge"]);
      expect(list().day.habits.every((h) => !h.done)).toBe(true);
      expect(told.at(-1)).toBe(false);

      // Adding a daily habit turns the reminder on; ticking the daily habit turns it off
      // even while weekly and monthly chores remain open.
      habits.open();
      await habits.adopt("walk");
      expect(told.at(-1)).toBe(true);
      habits.back();
      const walk = list().day.habits.find((h) => h.rhythm === "daily")!;
      await habits.tick(walk.id);
      expect(told.at(-1)).toBe(false);
    });

    it("toggles showAllChores, folds back on hardDay toggle and rolls back on failure", async () => {
      await habits.refresh();
      habits.openCleaning();
      await habits.choose([
        "clean-bath",
        "clean-kitchen",
        "clean-floors",
        "clean-fridge",
      ]);
      expect(list().showAllChores).toBe(false);
      habits.toggleShowAllChores();
      expect(list().showAllChores).toBe(true);

      // Failed hardDay(true) restores showAllChores.
      const online = source;
      source = { ...source, hardDay: async () => fail("HTTP 503") };
      await habits.hardDay(true);
      expect(list().day.short_day).toBe(false);
      expect(list().showAllChores).toBe(true);
      source = online;

      await habits.hardDay(true);
      expect(list().day.short_day).toBe(true);
      expect(list().showAllChores).toBe(false);

      // Expanding "Show anyway" then turning hard day off folds back to the calm view.
      habits.toggleShowAllChores();
      expect(list().showAllChores).toBe(true);
      await habits.hardDay(false);
      expect(list().day.short_day).toBe(false);
      expect(list().showAllChores).toBe(false);
    });

    it("resets showAllChores when a midnight tick crosses into a new day", async () => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date(2026, 11, 27, 23, 58)); // Sunday night
      await habits.refresh();
      habits.openCleaning();
      await habits.choose(["clean-bath", "clean-kitchen", "clean-floors"]);
      habits.toggleShowAllChores();
      expect(list().showAllChores).toBe(true);

      vi.setSystemTime(new Date(2026, 11, 28, 0, 2)); // Monday morning
      await habits.tick(list().day.habits[0].id);
      expect(list().day.day).toBe("2026-12-28");
      expect(list().showAllChores).toBe(false);
    });

    it("hides cleaningOffer when chores exist only as paused and reports full-cap errors when all rhythms are full", async () => {
      await adopt("walk");
      habits.openCleaning();
      await habits.choose(["clean-bath"]);
      const bathId = list().day.habits.find(
        (h) => h.starter_id === "clean-bath",
      )!.id;
      await pauseHabit(db, { userId, habitId: bathId });
      await habits.refresh();
      expect(list().cleaningOffer).toBe(false);

      // Fill all three rhythms to their limits and verify openNew() refuses before opening.
      for (let i = 0; i < 8; i++) {
        await createHabit(db, { userId, title: `D${i}`, rhythm: "daily" });
      }
      for (let i = 0; i < 6; i++) {
        await createHabit(db, { userId, title: `W${i}`, rhythm: "weekly" });
        await createHabit(db, { userId, title: `M${i}`, rhythm: "monthly" });
      }
      await habits.refresh();
      habits.open();
      habits.openNew();
      expect(at("manage").error).toBe(tf("habits_too_many", { max: 9 }));
      habits.openNew("weekly");
      expect(at("manage").error).toBe(tf("habits_too_many_rhythm", { max: 6 }));
    });

    it("reorders weekly chores within their own rhythm without touching daily habits", async () => {
      await adopt("walk", "evening-reset");
      habits.openCleaning();
      await habits.choose(["clean-bath", "clean-kitchen", "clean-floors"]);
      habits.open();
      const weekly = at("manage").day.habits.filter(
        (h) => h.rhythm === "weekly",
      );
      await habits.move(weekly[0].id, 1);
      expect(at("manage").moved).toEqual({
        title: weekly[0].title,
        place: 2,
        of: 3,
      });
      expect(
        at("manage")
          .day.habits.filter((h) => h.rhythm === "weekly")
          .map((h) => h.starter_id),
      ).toEqual(["clean-kitchen", "clean-bath", "clean-floors"]);
      expect(
        at("manage")
          .day.habits.filter((h) => h.rhythm === "daily")
          .map((h) => h.starter_id),
      ).toEqual(["walk", "evening-reset"]);
    });

    it("creates custom weekly/monthly chores and formats weekly/monthly row notes", async () => {
      await habits.refresh();
      habits.open();
      await habits.choose([]);
      habits.openNew("weekly");
      await habits.save({
        title: "Blumen gießen",
        cue: "Sonntags",
        shortForm: "Nur Küche",
        rhythm: "weekly",
      });
      habits.openNew("monthly");
      await habits.save({
        title: "Filter reinigen",
        cue: "",
        shortForm: "",
        rhythm: "monthly",
      });
      habits.back();
      const [weekly, monthly] = list().day.habits;
      expect(habitRow(weekly, false, words).note).toBe("Diese Woche");
      expect(habitRow(monthly, false, words).note).toBe("Diesen Monat");

      await habits.tick(weekly.id);
      await habits.tick(monthly.id);
      const [weeklyDone, monthlyDone] = list().day.habits;
      expect(habitRow(weeklyDone, false, words).note).toBe(
        "Diese Woche · 1 von 1 Woche",
      );
      expect(habitRow(monthlyDone, false, words).note).toBe(
        "Diesen Monat · 1 von 1 Monat",
      );
      setLocale("en");
      expect(habitRow(weeklyDone, false, words).note).toBe(
        "This week · 1 of 1 week",
      );
      expect(habitRow(monthlyDone, false, words).note).toBe(
        "This month · 1 of 1 month",
      );
    });
  });
});

describe("the link to a lesson", () => {
  afterEach(() => setLocale("de"));

  it("names the language only where the lesson is in another one", () => {
    const lesson = { tileId: "x", url: "https://x", language: "de" } as const;
    setLocale("de");
    expect(whyWords(lesson, words)).toBe("Warum hilft das?");
    setLocale("en");
    expect(whyWords(lesson, words)).toBe("Why does this help? (in German)");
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

  it("opens the lesson in the system browser", () => {
    expect(main).toContain("wireExternalLink(habitsPage.why, openUrl)");
  });

  it("tells the reminder", () => {
    expect(main).toContain("reminderNotes.note({ habitOpen })");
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
    // The app and the network coming back: `reminder.test.ts` covers the callers.
    const look = main.slice(main.indexOf("function lookAgain("));
    expect(look.slice(0, 160)).toContain("habits.refresh()");
    const tab = main.slice(main.indexOf("nav.onTabChange("));
    expect(tab.slice(0, 120)).toContain("habits.refresh()");
    for (const moment of [
      "applyLocale(stored);",
      "await synchronize((message) => setStatus(message, true));",
    ]) {
      expect(main.slice(main.indexOf(moment)).slice(0, 200), moment).toContain(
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
