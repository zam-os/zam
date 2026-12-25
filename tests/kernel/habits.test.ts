/**
 * The habit tracker (ADR 2026-12-22). The clock is always passed in: every
 * rule here is about which local day something falls on.
 */

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  applySchemaAndMigrations,
  CURRENT_SCHEMA_VERSION,
  runMigrations,
} from "../../src/kernel/db/provision.js";
import {
  adoptHabitStarters,
  CLEANING_STARTERS,
  createHabit,
  createToken,
  DAILY_HABIT_STARTERS,
  type Database,
  deleteHabit,
  ensureCard,
  exportSnapshot,
  getHabitDay,
  HABIT_PERIOD_WINDOW,
  HABIT_STARTERS,
  type HabitDay,
  HabitRuleError,
  habitStarter,
  habitStarterText,
  importSnapshot,
  isHabitDayOver,
  MAX_ACTIVE_BY_RHYTHM,
  MAX_ACTIVE_HABITS,
  openDatabase,
  orderHabits,
  pauseHabit,
  resumeHabit,
  selectTodayChores,
  setHabitCheck,
  setShortDay,
  TODAY_CHORE_LIMIT,
  updateHabit,
  weekStartOf,
} from "../../src/kernel/index.js";

const timeZone = "Europe/Berlin";
const userId = "learner";

/** Noon in Berlin on a December day (UTC+1). */
const noon = (day: number): Date =>
  new Date(`2026-12-${String(day).padStart(2, "0")}T11:00:00.000Z`);
const at = (day: number) => ({ userId, timeZone, now: noon(day) });

const titles = (day: HabitDay) => day.habits.map((habit) => habit.title);
const states = (day: HabitDay, index = 0) =>
  day.habits[index].week.map((entry) => entry.state);

async function codeOf(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof HabitRuleError) return error.code;
    throw error;
  }
  return "no error";
}

describe("habits", () => {
  let dir: string;
  let db: Database;

  const open = (name: string) =>
    openDatabase({
      dbPath: join(dir, name),
      initialize: true,
      useConfiguredCloud: false,
    });

  beforeEach(async () => {
    dir = mkdtempSync(join(tmpdir(), "zam-habits-"));
    db = await open("test.db");
  });

  afterEach(async () => {
    await db.close();
    rmSync(dir, { recursive: true, force: true });
  });

  /** One own habit that began on `day`; returns its id. */
  async function begin(day: number, title = "Stretch"): Promise<string> {
    const after = await createHabit(db, { ...at(day), title });
    return after.habits[after.habits.length - 1].id;
  }

  const tick = (habitId: string, today: number, day?: string) =>
    setHabitCheck(db, { ...at(today), habitId, done: true, day });

  describe("starters", () => {
    it("offers five daily habits (three preselected) and seven cleaning chores (four preselected) that fit the text rules", async () => {
      expect(DAILY_HABIT_STARTERS).toHaveLength(5);
      expect(DAILY_HABIT_STARTERS.filter((s) => s.preselected)).toHaveLength(3);
      expect(CLEANING_STARTERS).toHaveLength(7);
      expect(
        CLEANING_STARTERS.filter((s) => s.rhythm === "weekly"),
      ).toHaveLength(4);
      expect(
        CLEANING_STARTERS.filter((s) => s.rhythm === "monthly"),
      ).toHaveLength(3);
      expect(CLEANING_STARTERS.filter((s) => s.preselected)).toHaveLength(4);
      expect(HABIT_STARTERS).toHaveLength(12);
      expect(new Set(HABIT_STARTERS.map((s) => s.id)).size).toBe(12);
      for (const starter of HABIT_STARTERS) {
        for (const text of Object.values(starter.texts)) {
          for (const value of [text.cue, text.title, text.short_form]) {
            expect(value.trim()).toBe(value);
            expect(value.length).toBeGreaterThan(0);
            expect(value.length).toBeLessThanOrEqual(80);
          }
        }
        if (starter.lesson) {
          const app = starter.lesson.tileId.replace("zam-academy:", "");
          expect(starter.lesson.url).toMatch(
            new RegExp(
              `^https://academy\\.zam-os\\.org/${app}/#lesson=[a-z0-9-]+$`,
            ),
          );
        }
      }
      // Every cleaning starter leads to a lesson in meister-klarheit-ordnung.
      for (const starter of CLEANING_STARTERS) {
        expect(starter.lesson?.tileId).toBe(
          "zam-academy:meister-klarheit-ordnung",
        );
      }
    });

    it("has its own words in each of ZAM's languages", () => {
      const walk = habitStarter("walk");
      if (!walk) throw new Error("missing starter");
      expect(habitStarterText(walk, "de").title).toBe("10 Minuten gehen");
      expect(habitStarterText(walk, "fr").title).toBe("Marcher 10 minutes");
      for (const { id, texts } of HABIT_STARTERS) {
        expect(Object.keys(texts).sort(), id).toEqual([
          "de",
          "en",
          "es",
          "fr",
          "ja",
          "pt",
          "zh",
        ]);
        const titles = Object.values(texts).map((text) => text.title);
        expect(new Set(titles).size, id).toBe(7);
      }
    });

    it("copies the chosen ones in the order of the day", async () => {
      const day = await adoptHabitStarters(db, {
        ...at(22),
        starterIds: ["evening-reset", "walk", "zam-cards"],
        locale: "de",
      });
      expect(titles(day)).toEqual([
        "ZAM-Karten wiederholen",
        "10 Minuten gehen",
        "12 Minuten Tagesreset",
      ]);
      expect(day.habits[2]).toMatchObject({
        starter_id: "evening-reset",
        cue: "Nach dem Abendessen",
        rhythm: "daily",
        started_on: "2026-12-22",
      });
    });

    it("can be repeated without undoing the learner's changes, and resumes a paused one", async () => {
      const adopt = (day: number) =>
        adoptHabitStarters(db, {
          ...at(day),
          starterIds: ["walk", "evening-reset"],
          locale: "de",
        });
      const [walk, reset] = (await adopt(20)).habits;
      await updateHabit(db, {
        ...at(20),
        habitId: walk.id,
        title: "Mit dem Hund raus",
      });
      await pauseHabit(db, { ...at(20), habitId: reset.id });

      const day = await adopt(22);
      expect(titles(day)).toEqual([
        "Mit dem Hund raus",
        "12 Minuten Tagesreset",
      ]);
      expect(day.habits.map((h) => h.id)).toEqual([walk.id, reset.id]);
      expect(day.paused).toEqual([]);
    });

    it("gives a starter added later its place in the day, unless the learner arranged the list", async () => {
      const adopt = (...starterIds: string[]) =>
        adoptHabitStarters(db, { ...at(22), starterIds, locale: "en" });
      const ids = (day: HabitDay) => day.habits.map((h) => h.starter_id);
      await adopt("zam-cards", "evening-reset");
      const day = await adopt("walk", "air-rooms");
      expect(ids(day)).toEqual([
        "air-rooms",
        "zam-cards",
        "walk",
        "evening-reset",
      ]);

      // Paused and taken up again: back between the same neighbours.
      const walk = day.habits[2].id;
      await pauseHabit(db, { ...at(22), habitId: walk });
      expect(ids(await adopt("walk"))).toEqual(ids(day));

      const reversed = day.habits.map((h) => h.id).reverse();
      await orderHabits(db, { ...at(22), habitIds: reversed });
      expect(ids(await adopt("vegetables"))).toEqual([
        "evening-reset",
        "walk",
        "zam-cards",
        "air-rooms",
        "vegetables",
      ]);
    });

    it("keeps a paused starter's place when another one is added", async () => {
      const adopt = (...starterIds: string[]) =>
        adoptHabitStarters(db, { ...at(22), starterIds, locale: "en" });
      const { habits } = await adopt("zam-cards", "walk", "evening-reset");
      await pauseHabit(db, { ...at(22), habitId: habits[1].id });
      await adopt("vegetables");
      const day = await resumeHabit(db, { ...at(22), habitId: habits[1].id });
      expect(day.habits.map((h) => h.starter_id)).toEqual([
        "zam-cards",
        "vegetables",
        "walk",
        "evening-reset",
      ]);
    });

    it("treats a paused habit of the learner's own as an arranged list", async () => {
      const own = await begin(22, "Diary");
      await adoptHabitStarters(db, {
        ...at(22),
        starterIds: ["evening-reset"],
        locale: "en",
      });
      await pauseHabit(db, { ...at(22), habitId: own });
      await adoptHabitStarters(db, {
        ...at(22),
        starterIds: ["walk"],
        locale: "en",
      });
      const day = await resumeHabit(db, { ...at(22), habitId: own });
      expect(titles(day)).toEqual([
        "Diary",
        "12-minute evening reset",
        "Walk for 10 minutes",
      ]);
    });

    it("adds several as a whole or not at all", async () => {
      await db.exec(
        `CREATE TRIGGER broken BEFORE INSERT ON habits WHEN NEW.starter_id = 'walk'
           BEGIN SELECT RAISE(ABORT, 'disk full'); END`,
      );
      await expect(
        adoptHabitStarters(db, {
          ...at(22),
          starterIds: ["air-rooms", "walk"],
          locale: "en",
        }),
      ).rejects.toThrow(/disk full/);
      expect((await getHabitDay(db, at(22))).habits).toEqual([]);
    });

    it("refuses an unknown starter and writes nothing", async () => {
      expect(
        await codeOf(
          adoptHabitStarters(db, {
            ...at(22),
            starterIds: ["walk", "nope"],
            locale: "de",
          }),
        ),
      ).toBe("unknown_starter");
      expect((await getHabitDay(db, at(22))).habits).toEqual([]);
    });
  });

  describe("the learner's list", () => {
    it("trims texts, and refuses empty, long and multi-line ones", async () => {
      const day = await createHabit(db, {
        ...at(22),
        title: "  Read  ",
        cue: " In bed ",
        shortForm: "One page",
      });
      expect(day.habits[0]).toMatchObject({
        starter_id: null,
        title: "Read",
        cue: "In bed",
        short_form: "One page",
      });
      const habitId = day.habits[0].id;
      for (const title of ["   ", "x".repeat(81), "a\nb"]) {
        expect(await codeOf(createHabit(db, { ...at(22), title }))).toBe(
          "text",
        );
        expect(
          await codeOf(updateHabit(db, { ...at(22), habitId, title })),
        ).toBe("text");
      }
    });

    it("changes only the texts that are given", async () => {
      const { habits } = await createHabit(db, {
        ...at(22),
        title: "Read",
        cue: "In bed",
        shortForm: "One page",
      });
      const day = await updateHabit(db, {
        ...at(22),
        habitId: habits[0].id,
        cue: "",
      });
      expect(day.habits[0]).toMatchObject({
        title: "Read",
        cue: "",
        short_form: "One page",
      });
    });

    it("keeps at most nine active, counting adopted and resumed ones", async () => {
      const first = await begin(20);
      for (let i = 1; i < MAX_ACTIVE_HABITS; i++) await begin(20, `Habit ${i}`);
      expect(await codeOf(begin(20, "One more"))).toBe("too_many");
      expect(
        await codeOf(
          adoptHabitStarters(db, {
            ...at(20),
            starterIds: ["walk"],
            locale: "en",
          }),
        ),
      ).toBe("too_many");

      await pauseHabit(db, { ...at(20), habitId: first });
      await begin(20, "In its place");
      expect(await codeOf(resumeHabit(db, { ...at(20), habitId: first }))).toBe(
        "too_many",
      );
    });

    it("reorders only with a complete list", async () => {
      const a = await begin(22, "A");
      const b = await begin(22, "B");
      const day = await orderHabits(db, { ...at(22), habitIds: [b, a] });
      expect(titles(day)).toEqual(["B", "A"]);
      for (const habitIds of [[a], [a, b, b], [a, b, "other"], [a, "other"]]) {
        expect(await codeOf(orderHabits(db, { ...at(22), habitIds }))).toBe(
          "order",
        );
      }
    });

    it("keeps the day of the pause when it is paused again", async () => {
      const habitId = await begin(20, "A");
      await pauseHabit(db, { ...at(20), habitId });
      const day = await pauseHabit(db, { ...at(22), habitId });
      expect(day.paused[0].paused_on).toBe("2026-12-20");
    });

    it("lines paused habits up behind a new order, so one that resumes does not jump ahead", async () => {
      const a = await begin(20, "A");
      const b = await begin(20, "B");
      const c = await begin(20, "C");
      await pauseHabit(db, { ...at(20), habitId: a });
      await orderHabits(db, { ...at(20), habitIds: [c, b] });
      const day = await resumeHabit(db, { ...at(22), habitId: a });
      expect(titles(day)).toEqual(["C", "B", "A"]);
    });

    it("gives a resumed habit its old place when nothing was reordered", async () => {
      const a = await begin(20, "A");
      await begin(20, "B");
      await pauseHabit(db, { ...at(20), habitId: a });
      const day = await resumeHabit(db, { ...at(22), habitId: a });
      expect(titles(day)).toEqual(["A", "B"]);
    });

    it("deletes a habit together with its ticked days, without relying on foreign keys", async () => {
      await db.exec("PRAGMA foreign_keys = OFF");
      const habitId = await begin(22);
      await tick(habitId, 22);
      const day = await deleteHabit(db, { ...at(22), habitId });
      expect(day.habits).toEqual([]);
      const left = (await db
        .prepare("SELECT COUNT(*) AS n FROM habit_checks")
        .get()) as { n: number };
      expect(Number(left.n)).toBe(0);
    });

    it("never shows or changes another learner's habit", async () => {
      const habitId = await begin(22);
      const other = { ...at(22), userId: "sibling" };
      expect((await getHabitDay(db, other)).habits).toEqual([]);
      for (const attempt of [
        setHabitCheck(db, { ...other, habitId, done: true }),
        updateHabit(db, { ...other, habitId, title: "Mine" }),
        pauseHabit(db, { ...other, habitId }),
        deleteHabit(db, { ...other, habitId }),
      ]) {
        expect(await codeOf(attempt)).toBe("not_found");
      }
      expect((await getHabitDay(db, at(22))).habits[0].done).toBe(false);
    });
  });

  describe("the week", () => {
    it("does not count an open today as a missed day", async () => {
      const habitId = await begin(22);
      const morning = await getHabitDay(db, at(22));
      expect(morning.day).toBe("2026-12-22");
      expect(morning.habits[0]).toMatchObject({
        done: false,
        done_by: null,
        done_days: 0,
        counted_days: 0,
      });
      const evening = await tick(habitId, 22);
      expect(evening.habits[0]).toMatchObject({
        done: true,
        done_by: "check",
        done_days: 1,
        counted_days: 1,
      });
    });

    it("shows seven days, oldest first, and leaves days before the start out", async () => {
      const habitId = await begin(19);
      await tick(habitId, 19);
      await tick(habitId, 21);
      const day = await getHabitDay(db, at(22));
      expect(day.habits[0].week.map((entry) => entry.day)).toEqual([
        "2026-12-16",
        "2026-12-17",
        "2026-12-18",
        "2026-12-19",
        "2026-12-20",
        "2026-12-21",
        "2026-12-22",
      ]);
      expect(states(day)).toEqual([
        "before",
        "before",
        "before",
        "done",
        "open",
        "done",
        "open",
      ]);
      expect(day.habits[0]).toMatchObject({ done_days: 2, counted_days: 3 });
    });

    it("crosses a year and the change to summer time", async () => {
      const newYear = { userId, timeZone, now: new Date("2027-01-02T11:00Z") };
      await createHabit(db, { ...newYear, title: "Stretch" });
      const winter = await getHabitDay(db, newYear);
      expect(winter.habits[0].week[0].day).toBe("2026-12-27");

      const spring = await getHabitDay(db, {
        ...newYear,
        now: new Date("2027-03-30T10:00:00.000Z"),
      });
      expect(spring.habits[0].week.map((entry) => entry.day)).toEqual([
        "2027-03-24",
        "2027-03-25",
        "2027-03-26",
        "2027-03-27",
        "2027-03-28",
        "2027-03-29",
        "2027-03-30",
      ]);
    });

    it("ends the day at local midnight, not at midnight UTC", async () => {
      const habitId = await begin(21);
      // 23:30 and 00:30 in Berlin, both on 21 December in UTC.
      const late = new Date("2026-12-21T22:30:00.000Z");
      const past = new Date("2026-12-21T23:30:00.000Z");
      await setHabitCheck(db, {
        userId,
        timeZone,
        now: late,
        habitId,
        done: true,
      });
      const day = await getHabitDay(db, { userId, timeZone, now: past });
      expect(day.day).toBe("2026-12-22");
      expect(day.habits[0].done).toBe(false);
      expect(states(day).slice(-2)).toEqual(["done", "open"]);
    });

    it("knows when a day read earlier has ended, in the learner's own zone", async () => {
      const day = await getHabitDay(db, at(21));
      expect(day.time_zone).toBe(timeZone);
      const before = new Date("2026-12-21T22:59:00.000Z");
      const after = new Date("2026-12-21T23:00:00.000Z");
      expect(isHabitDayOver(day, before)).toBe(false);
      expect(isHabitDayOver(day, after)).toBe(true);
    });

    it("takes a forgotten tick for the last seven days since the start, and takes one back", async () => {
      const habitId = await begin(10);
      const added = await tick(habitId, 22, "2026-12-16");
      expect(states(added)[0]).toBe("done");
      for (const day of ["2026-12-15", "2026-12-23", "yesterday"]) {
        expect(await codeOf(tick(habitId, 22, day))).toBe("day");
      }
      const young = await begin(21, "Young");
      expect(await codeOf(tick(young, 22, "2026-12-20"))).toBe("day");

      await tick(habitId, 22);
      await tick(habitId, 22);
      const undone = await setHabitCheck(db, {
        ...at(22),
        habitId,
        done: false,
      });
      expect(undone.habits[0].done).toBe(false);
    });
  });

  describe("a flight west across midnight", () => {
    // 00:10 on the 22nd in Berlin is 18:10 on the 21st in New York.
    const now = new Date("2026-12-21T23:10:00.000Z");
    const berlin = { userId, now, timeZone };
    const newYork = { userId, now, timeZone: "America/New_York" };

    it("counts a new habit from today, in the week and for a tick alike", async () => {
      const { habits } = await createHabit(db, { ...berlin, title: "Stretch" });
      expect(habits[0].started_on).toBe("2026-12-22");

      const open = await getHabitDay(db, newYork);
      expect(open.day).toBe("2026-12-21");
      expect(open.habits[0]).toMatchObject({ done: false, done_days: 0 });
      expect(states(open).slice(-2)).toEqual(["before", "open"]);

      const ticked = await setHabitCheck(db, {
        ...newYork,
        habitId: habits[0].id,
        done: true,
      });
      expect(ticked.habits[0]).toMatchObject({
        done: true,
        done_days: 1,
        counted_days: 1,
      });
      expect(states(ticked).slice(-2)).toEqual(["before", "done"]);
    });

    it("still takes a pause back as a slip", async () => {
      const habitId = await begin(20);
      await pauseHabit(db, { ...berlin, habitId });
      const day = await resumeHabit(db, { ...newYork, habitId });
      expect(day.habits[0].started_on).toBe("2026-12-20");
    });
  });

  describe("pausing", () => {
    it("starts afresh after a pause, so the pause is not a row of missed days", async () => {
      const habitId = await begin(10);
      await tick(habitId, 17);
      const paused = await pauseHabit(db, { ...at(18), habitId });
      expect(paused.habits).toEqual([]);
      expect(paused.paused.map((habit) => habit.id)).toEqual([habitId]);
      expect(await codeOf(tick(habitId, 18))).toBe("paused");

      const day = await resumeHabit(db, { ...at(22), habitId });
      expect(states(day)).toEqual([...Array(6).fill("before"), "open"]);
      expect(day.habits[0].counted_days).toBe(0);
    });

    it("treats a pause undone on the same day as a slip", async () => {
      const habitId = await begin(20);
      await tick(habitId, 20);
      await pauseHabit(db, { ...at(22), habitId });
      const day = await resumeHabit(db, { ...at(22), habitId });
      expect(day.habits[0]).toMatchObject({
        started_on: "2026-12-20",
        done_days: 1,
        counted_days: 2,
      });
    });
  });

  describe("the hard day", () => {
    it("ends with the day, is the learner's own and leaves one row", async () => {
      await begin(20);
      await setShortDay(db, { ...at(20), short: true });
      expect(
        (await setShortDay(db, { ...at(21), short: true })).short_day,
      ).toBe(true);
      expect(
        (await getHabitDay(db, { ...at(21), userId: "sibling" })).short_day,
      ).toBe(false);
      expect((await getHabitDay(db, at(22))).short_day).toBe(false);
      expect(await db.prepare("SELECT * FROM habit_short_days").all()).toEqual([
        { user_id: userId, day: "2026-12-21" },
      ]);
    });

    it("can be taken back", async () => {
      await setShortDay(db, { ...at(22), short: true });
      const day = await setShortDay(db, { ...at(22), short: false });
      expect(day.short_day).toBe(false);
      expect(await db.prepare("SELECT * FROM habit_short_days").all()).toEqual(
        [],
      );
    });
  });

  describe("the ZAM cards habit", () => {
    let cards: Array<{ id: string; token_id: string }>;

    beforeEach(async () => {
      cards = [];
      for (const slug of ["one", "two", "three"]) {
        const token = await createToken(db, {
          slug,
          concept: `Concept ${slug}`,
          domain: "test",
          bloom_level: 1,
        });
        cards.push(await ensureCard(db, token.id, userId));
      }
    });

    let logs = 0;
    async function review(index: number, reviewedAt: string): Promise<void> {
      await db
        .prepare(
          `INSERT INTO review_logs
             (id, card_id, token_id, user_id, rating, scheduled_at, reviewed_at)
           VALUES (?, ?, ?, ?, 3, ?, ?)`,
        )
        .run(
          `log-${logs++}`,
          cards[index].id,
          cards[index].token_id,
          userId,
          reviewedAt,
          reviewedAt,
        );
    }

    const adoptCards = (day: number) =>
      adoptHabitStarters(db, {
        ...at(day),
        starterIds: ["zam-cards"],
        locale: "de",
      });

    it("is done once three different cards were rated on that local day", async () => {
      await adoptCards(20);
      // 00:10 in Berlin on the 22nd; the 21st in UTC. SQLite's own format too.
      await review(0, "2026-12-21T23:10:00.000Z");
      await review(0, "2026-12-22T09:00:00.000Z");
      await review(1, "2026-12-22 09:01:00");
      expect((await getHabitDay(db, at(22))).habits[0].done).toBe(false);

      await review(2, "2026-12-22T09:02:00.000Z");
      const day = await getHabitDay(db, at(22));
      expect(day.habits[0]).toMatchObject({ done: true, done_by: "reviews" });
      expect(states(day).slice(-3)).toEqual(["open", "open", "done"]);
    });

    it("says for each day of the week who ticked it", async () => {
      const habitId = (await adoptCards(19)).habits[0].id;
      await tick(habitId, 20);
      for (const index of [0, 1, 2]) {
        await review(index, "2026-12-21T09:00:00.000Z");
      }
      const { week } = (await getHabitDay(db, at(22))).habits[0];
      expect(week.slice(-5).map((entry) => entry.done_by)).toEqual([
        null,
        null,
        "check",
        "reviews",
        null,
      ]);
    });

    it("can be ticked by hand when fewer cards are due", async () => {
      const { habits } = await adoptCards(22);
      const day = await tick(habits[0].id, 22);
      expect(day.habits[0]).toMatchObject({ done: true, done_by: "check" });
    });

    it("credits the review log over a tick by hand, and stays done when that is taken back", async () => {
      const habitId = (await adoptCards(22)).habits[0].id;
      await tick(habitId, 22);
      for (const index of [0, 1, 2]) {
        await review(index, "2026-12-22T09:00:00.000Z");
      }
      expect((await getHabitDay(db, at(22))).habits[0].done_by).toBe("reviews");

      const day = await setHabitCheck(db, {
        ...at(22),
        habitId,
        done: false,
      });
      expect(day.habits[0]).toMatchObject({ done: true, done_by: "reviews" });
      expect(await db.prepare("SELECT * FROM habit_checks").all()).toEqual([]);
    });

    it("does not claim reviews from before the habit began, and ticks no other habit", async () => {
      for (const index of [0, 1, 2]) {
        await review(index, "2026-12-21T09:00:00.000Z");
      }
      await adoptCards(22);
      await begin(20);
      const day = await getHabitDay(db, at(22));
      expect(states(day, 0).slice(-2)).toEqual(["before", "open"]);
      expect(states(day, 1).slice(-2)).toEqual(["open", "open"]);
    });

    it("leaves cards and reviews untouched, whatever happens to habits", async () => {
      await review(0, "2026-12-22T09:00:00.000Z");
      const read = async () => ({
        cards: await db.prepare("SELECT * FROM cards ORDER BY id").all(),
        logs: await db.prepare("SELECT * FROM review_logs ORDER BY id").all(),
      });
      const before = await read();
      const { habits } = await adoptCards(22);
      await tick(habits[0].id, 22);
      await setShortDay(db, { ...at(22), short: true });
      await pauseHabit(db, { ...at(22), habitId: habits[0].id });
      await deleteHabit(db, { ...at(22), habitId: habits[0].id });
      expect(await read()).toEqual(before);
    });
  });

  describe("library", () => {
    it("neither shows nor changes a habit with a rhythm it does not know", async () => {
      const adopt = (day: number) =>
        adoptHabitStarters(db, {
          ...at(day),
          starterIds: ["walk", "evening-reset"],
          locale: "en",
        });
      const habitId = (await adopt(20)).habits[0].id;
      await pauseHabit(db, { ...at(20), habitId });
      await db
        .prepare("UPDATE habits SET rhythm = 'quarterly' WHERE id = ?")
        .run(habitId);
      const row = () =>
        db.prepare("SELECT * FROM habits WHERE id = ?").get(habitId);
      const before = await row();

      const day = await adopt(22);
      expect(titles(day)).toEqual(["12-minute evening reset"]);
      expect(day.paused).toEqual([]);
      await orderHabits(db, { ...at(22), habitIds: [day.habits[0].id] });
      const ref = { ...at(22), habitId };
      for (const attempt of [
        updateHabit(db, { ...ref, title: "Mine" }),
        pauseHabit(db, ref),
        resumeHabit(db, ref),
        setHabitCheck(db, { ...ref, done: true }),
        deleteHabit(db, ref),
      ]) {
        expect(await codeOf(attempt)).toBe("unknown_rhythm");
      }
      expect(await row()).toEqual(before);
    });

    it("refuses the team library, also on a handle that learns its dialect late", async () => {
      let queries = 0;
      const team = (known: boolean): Database => {
        let dialect: Database["dialect"] = known ? "postgres" : undefined;
        const handle: Database = {
          get dialect() {
            return dialect;
          },
          prepare: (sql) => {
            queries++;
            dialect = "postgres";
            return db.prepare(sql);
          },
          exec: (sql) => db.exec(sql),
          pragma: (source) => db.pragma(source),
          transaction: (fn) => db.transaction(() => fn(handle)),
          close: async () => {},
        };
        return handle;
      };
      for (const known of [true, false]) {
        for (const attempt of [
          () => getHabitDay(team(known), at(22)),
          () => createHabit(team(known), { ...at(22), title: "Read" }),
          () => setShortDay(team(known), { ...at(22), short: true }),
        ]) {
          expect(await codeOf(attempt())).toBe("team_library");
        }
        // A handle that knows is refused before it asks the server anything.
        if (known) expect(queries).toBe(0);
      }
      expect(await db.prepare("SELECT * FROM habits").all()).toEqual([]);
      expect(await db.prepare("SELECT * FROM habit_short_days").all()).toEqual(
        [],
      );
    });

    it("travels in a snapshot", async () => {
      const habitId = await begin(21);
      await tick(habitId, 21);
      const chores = await adoptHabitStarters(db, {
        ...at(21),
        starterIds: ["clean-bath", "clean-fridge"],
        locale: "de",
      });
      await tick(chores.habits[1].id, 21);
      await setShortDay(db, { ...at(22), short: true });
      const before = await getHabitDay(db, at(22));

      const target = await open("target.db");
      await importSnapshot(target, await exportSnapshot(db));
      expect(await getHabitDay(target, at(22))).toEqual(before);
      await target.close();
    });

    it("adds the tables to a version-52 library, and running M053 twice changes nothing", async () => {
      for (const table of ["habit_checks", "habit_short_days", "habits"]) {
        await db.exec(`DROP TABLE ${table}`);
      }
      await db
        .prepare(
          "UPDATE zam_schema_version SET version = ? WHERE singleton = 1",
        )
        .run(52);

      await applySchemaAndMigrations(db);
      const habitId = await begin(22);
      await tick(habitId, 22);
      await runMigrations(db);

      const marker = (await db
        .prepare("SELECT version FROM zam_schema_version WHERE singleton = 1")
        .get()) as { version: number };
      expect(Number(marker.version)).toBe(CURRENT_SCHEMA_VERSION);
      expect(CURRENT_SCHEMA_VERSION).toBeGreaterThanOrEqual(53);
      expect((await getHabitDay(db, at(22))).habits[0].done).toBe(true);
    });
  });

  describe("cleaning plan (weekly and monthly)", () => {
    const on = (isoDay: string) => ({
      userId,
      timeZone,
      now: new Date(`${isoDay}T11:00:00.000Z`),
    });

    it("adopts weekly and monthly starters with their rhythm and keeps starter order per rhythm", async () => {
      // Custom-order daily habits first.
      const daily = await adoptHabitStarters(db, {
        ...on("2026-12-22"),
        starterIds: ["walk", "evening-reset"],
        locale: "en",
      });
      await orderHabits(db, {
        ...on("2026-12-22"),
        habitIds: daily.habits.map((h) => h.id).reverse(),
      });

      // Adopt out-of-order weekly + monthly starters: they still land in starter order
      // while daily keeps its custom order.
      const after = await adoptHabitStarters(db, {
        ...on("2026-12-22"),
        starterIds: ["clean-floors", "clean-fridge", "clean-bath"],
        locale: "en",
      });
      expect(after.habits.map((h) => [h.rhythm, h.starter_id])).toEqual([
        ["daily", "evening-reset"],
        ["daily", "walk"],
        ["weekly", "clean-bath"],
        ["weekly", "clean-floors"],
        ["monthly", "clean-fridge"],
      ]);

      // Adding a weekly starter later slots it into weekly recommendation order.
      const added = await adoptHabitStarters(db, {
        ...on("2026-12-22"),
        starterIds: ["clean-kitchen"],
        locale: "en",
      });
      expect(
        added.habits
          .filter((h) => h.rhythm === "weekly")
          .map((h) => h.starter_id),
      ).toEqual(["clean-bath", "clean-kitchen", "clean-floors"]);
    });

    it("creates custom weekly and monthly chores and rejects unsupported rhythms", async () => {
      const w = await createHabit(db, {
        ...on("2026-12-22"),
        title: "Water the plants",
        cue: "Sunday morning",
        shortForm: "Only the kitchen herbs",
        rhythm: "weekly",
      });
      expect(w.habits[0]).toMatchObject({
        rhythm: "weekly",
        starter_id: null,
        title: "Water the plants",
        cue: "Sunday morning",
        short_form: "Only the kitchen herbs",
      });
      const m = await createHabit(db, {
        ...on("2026-12-22"),
        title: "Test smoke alarms",
        rhythm: "monthly",
      });
      expect(m.habits[1].rhythm).toBe("monthly");

      expect(
        await codeOf(
          createHabit(db, {
            ...on("2026-12-22"),
            title: "Nope",
            rhythm: "yearly" as never,
          }),
        ),
      ).toBe("unknown_rhythm");
    });

    it("enforces separate active caps per rhythm (9 daily, 6 weekly, 6 monthly)", async () => {
      expect(MAX_ACTIVE_BY_RHYTHM).toEqual({
        daily: 9,
        weekly: 6,
        monthly: 6,
      });
      for (let i = 0; i < 9; i++) {
        await createHabit(db, {
          ...on("2026-12-22"),
          title: `Daily ${i}`,
          rhythm: "daily",
        });
      }
      // Full daily list does not block adding weekly or monthly chores.
      for (let i = 0; i < 6; i++) {
        await createHabit(db, {
          ...on("2026-12-22"),
          title: `Weekly ${i}`,
          rhythm: "weekly",
        });
      }
      expect(
        await codeOf(
          createHabit(db, {
            ...on("2026-12-22"),
            title: "Weekly 7",
            rhythm: "weekly",
          }),
        ),
      ).toBe("too_many");
      expect(
        await codeOf(
          adoptHabitStarters(db, {
            ...on("2026-12-22"),
            starterIds: ["clean-bath"],
            locale: "en",
          }),
        ),
      ).toBe("too_many");

      // Monthly still has room up to 6.
      for (let i = 0; i < 6; i++) {
        await createHabit(db, {
          ...on("2026-12-22"),
          title: `Monthly ${i}`,
          rhythm: "monthly",
        });
      }
      expect(
        await codeOf(
          createHabit(db, {
            ...on("2026-12-22"),
            title: "Monthly 7",
            rhythm: "monthly",
          }),
        ),
      ).toBe("too_many");
    });

    it("counts a weekly chore over ISO Monday–Sunday weeks across year boundaries, with 4-week history", async () => {
      expect(weekStartOf("2026-12-27")).toBe("2026-12-21"); // Sunday -> Monday
      expect(weekStartOf("2026-12-28")).toBe("2026-12-28"); // Monday -> Monday
      expect(weekStartOf("2027-01-02")).toBe("2026-12-28"); // Saturday across year

      const created = await createHabit(db, {
        ...on("2026-12-03"), // Thursday of week 2026-11-30..2026-12-06
        title: "Clean bath",
        rhythm: "weekly",
      });
      const id = created.habits[0].id;

      // Tick on Tuesday 2026-12-22 (week 2026-12-21..2026-12-27).
      const tue = await setHabitCheck(db, {
        ...on("2026-12-22"),
        habitId: id,
        done: true,
      });
      expect(tue.habits[0]).toMatchObject({
        done: true,
        checked_today: true,
        done_days: 1,
        counted_days: 4, // 3 past open weeks + 1 done current week
      });
      expect(tue.habits[0].week).toHaveLength(HABIT_PERIOD_WINDOW);
      expect(tue.habits[0].week.map((e) => e.state)).toEqual([
        "open",
        "open",
        "open",
        "done",
      ]);

      // On Thursday of the same week: still done, but not checked_today.
      const thu = await getHabitDay(db, on("2026-12-24"));
      expect(thu.habits[0]).toMatchObject({
        done: true,
        checked_today: false,
      });

      // Ticking again on Thursday does not insert a duplicate check row.
      await setHabitCheck(db, {
        ...on("2026-12-24"),
        habitId: id,
        done: true,
      });
      const rows = (await db
        .prepare("SELECT day FROM habit_checks WHERE habit_id = ?")
        .all(id)) as Array<{ day: string }>;
      expect(rows).toEqual([{ day: "2026-12-22" }]);

      // Unticking on Thursday clears Tuesday's check for this week.
      const undone = await setHabitCheck(db, {
        ...on("2026-12-24"),
        habitId: id,
        done: false,
      });
      expect(undone.habits[0]).toMatchObject({
        done: false,
        checked_today: false,
        done_days: 0,
        counted_days: 3, // current open week not counted as missed
      });

      // Tick again on Sunday 2026-12-27; on Monday 2026-12-28 new week opens cleanly.
      await setHabitCheck(db, {
        ...on("2026-12-27"),
        habitId: id,
        done: true,
      });
      const nextMon = await getHabitDay(db, on("2026-12-28"));
      expect(nextMon.habits[0]).toMatchObject({
        done: false,
        checked_today: false,
        done_days: 1,
        counted_days: 3,
      });
      expect(nextMon.habits[0].week.map((e) => [e.day, e.state])).toEqual([
        ["2026-12-13", "open"],
        ["2026-12-20", "open"],
        ["2026-12-27", "done"],
        ["2026-12-28", "open"],
      ]);

      // Adding a forgotten tick for a past week works, and rejecting an older/future day fails.
      const backfilled = await setHabitCheck(db, {
        ...on("2026-12-28"),
        habitId: id,
        day: "2026-12-20",
        done: true,
      });
      expect(backfilled.habits[0].week.map((e) => e.state)).toEqual([
        "open",
        "done",
        "done",
        "open",
      ]);
      for (const badDay of [
        "2026-12-06", // 4 weeks ago, outside window
        "2026-12-29", // future
        "2026-02-30", // invalid calendar date
        "not-a-day",
      ]) {
        expect(
          await codeOf(
            setHabitCheck(db, {
              ...on("2026-12-28"),
              habitId: id,
              day: badDay,
              done: true,
            }),
          ),
        ).toBe("day");
      }
    });

    it("counts a monthly chore over calendar months including leap-year February, with 4-month history", async () => {
      const created = await createHabit(db, {
        ...on("2028-01-15"),
        title: "Check fridge",
        rhythm: "monthly",
      });
      const id = created.habits[0].id;

      // On 2028-04-05 (leap year): window is Jan, Feb (29 days!), Mar, Apr.
      const apr = await getHabitDay(db, on("2028-04-05"));
      expect(apr.habits[0].week).toEqual([
        { day: "2028-01-31", state: "open", done_by: null },
        { day: "2028-02-29", state: "open", done_by: null },
        { day: "2028-03-31", state: "open", done_by: null },
        { day: "2028-04-05", state: "open", done_by: null },
      ]);

      // Tick February retroactively and April today.
      await setHabitCheck(db, {
        ...on("2028-04-05"),
        habitId: id,
        day: "2028-02-29",
        done: true,
      });
      const ticked = await setHabitCheck(db, {
        ...on("2028-04-05"),
        habitId: id,
        done: true,
      });
      expect(ticked.habits[0]).toMatchObject({
        done: true,
        checked_today: true,
        done_days: 2,
        counted_days: 4,
      });

      // Later in April: still done, not checked_today; unticking clears April.
      const later = await getHabitDay(db, on("2028-04-20"));
      expect(later.habits[0]).toMatchObject({
        done: true,
        checked_today: false,
      });
      const cleared = await setHabitCheck(db, {
        ...on("2028-04-20"),
        habitId: id,
        done: false,
      });
      expect(cleared.habits[0]).toMatchObject({
        done: false,
        checked_today: false,
        done_days: 1,
        counted_days: 3,
      });

      // A monthly chore started in March marks Jan and Feb as "before" and rejects ticks there.
      const newer = await createHabit(db, {
        ...on("2028-03-10"),
        title: "Machine care",
        rhythm: "monthly",
      });
      const newerId = newer.habits[1].id;
      const viewed = await getHabitDay(db, on("2028-04-05"));
      expect(viewed.habits[1].week.map((e) => e.state)).toEqual([
        "before",
        "before",
        "open",
        "open",
      ]);
      expect(
        await codeOf(
          setHabitCheck(db, {
            ...on("2028-04-05"),
            habitId: newerId,
            day: "2028-02-29",
            done: true,
          }),
        ),
      ).toBe("day");
    });

    it("starts fresh after a multi-week pause so paused periods are never missed", async () => {
      const { habits } = await createHabit(db, {
        ...on("2026-11-02"),
        title: "Clean bath",
        rhythm: "weekly",
      });
      const id = habits[0].id;
      await pauseHabit(db, { ...on("2026-11-10"), habitId: id });
      const resumed = await resumeHabit(db, {
        ...on("2026-12-22"),
        habitId: id,
      });
      expect(resumed.habits[0].week.map((e) => e.state)).toEqual([
        "before",
        "before",
        "before",
        "open",
      ]);
      expect(resumed.habits[0].counted_days).toBe(0);
    });

    it("selects at most two chores for Today, keeps today's ticks stable, and clears on a hard day", async () => {
      expect(TODAY_CHORE_LIMIT).toBe(2);
      const day0 = await adoptHabitStarters(db, {
        ...on("2026-12-21"), // Monday
        starterIds: [
          "walk",
          "clean-bath",
          "clean-kitchen",
          "clean-floors",
          "clean-fridge",
        ],
        locale: "en",
      });
      const first = selectTodayChores(day0);
      expect(first.all.map((h) => h.starter_id)).toEqual([
        "clean-bath",
        "clean-kitchen",
        "clean-floors",
        "clean-fridge",
      ]);
      expect(first.focus.map((h) => h.starter_id)).toEqual([
        "clean-bath",
        "clean-kitchen",
      ]);
      expect(first.hiddenCount).toBe(2);
      expect(first).toMatchObject({
        weeklyDone: 0,
        weeklyTotal: 3,
        monthlyDone: 0,
        monthlyTotal: 1,
        allDone: false,
      });

      // Ticking the second focused chore keeps the exact same two rows in order.
      const kitchen = first.all[1].id;
      const day1 = await setHabitCheck(db, {
        ...on("2026-12-21"),
        habitId: kitchen,
        done: true,
      });
      const afterTick = selectTodayChores(day1);
      expect(afterTick.focus.map((h) => [h.starter_id, h.done])).toEqual([
        ["clean-bath", false],
        ["clean-kitchen", true],
      ]);
      expect(afterTick.weeklyDone).toBe(1);

      // Next day (Tuesday): clean-kitchen was done yesterday so it steps aside;
      // clean-bath and clean-floors take the two open slots.
      const day2 = await getHabitDay(db, on("2026-12-22"));
      expect(
        selectTodayChores(day2).focus.map((h) => h.starter_id),
      ).toEqual(["clean-bath", "clean-floors"]);

      // On a hard day: weekly and monthly chores step aside completely.
      const hard = await setShortDay(db, {
        ...on("2026-12-22"),
        short: true,
      });
      const onHard = selectTodayChores(hard);
      expect(onHard.focus).toEqual([]);
      expect(onHard.hiddenCount).toBe(4);
      expect(onHard.all).toHaveLength(4);
    });

    it("handles same-week pause/resume, DST transitions, flight west and unknown-rhythm starter collisions", async () => {
      // Tick Monday, pause Tuesday, resume Thursday (same ISO week): week remains done and can be unticked.
      const { habits: created } = await createHabit(db, {
        ...on("2026-12-21"),
        title: "Clean bath",
        rhythm: "weekly",
      });
      const bathId = created[0].id;
      await setHabitCheck(db, {
        ...on("2026-12-21"),
        habitId: bathId,
        done: true,
      });
      await pauseHabit(db, { ...on("2026-12-22"), habitId: bathId });
      const resumed = await resumeHabit(db, {
        ...on("2026-12-24"),
        habitId: bathId,
      });
      expect(resumed.habits[0].done).toBe(true);
      const unticked = await setHabitCheck(db, {
        ...on("2026-12-24"),
        habitId: bathId,
        done: false,
      });
      expect(unticked.habits[0].done).toBe(false);

      // DST spring forward (2027-03-28) and fall back (2027-10-31) keep exact 7-day ISO weeks.
      const spring = await getHabitDay(db, {
        userId,
        timeZone,
        now: new Date("2027-04-02T10:00:00.000Z"),
      });
      expect(spring.habits[0].week.map((e) => e.day)).toEqual([
        "2027-03-14",
        "2027-03-21",
        "2027-03-28",
        "2027-04-02",
      ]);
      const autumn = await getHabitDay(db, {
        userId,
        timeZone,
        now: new Date("2027-11-03T11:00:00.000Z"),
      });
      expect(autumn.habits[0].week.map((e) => e.day)).toEqual([
        "2027-10-17",
        "2027-10-24",
        "2027-10-31",
        "2027-11-03",
      ]);

      // Flight west across midnight on a weekly chore still counts from today without failing.
      const instant = new Date("2026-12-21T23:10:00.000Z"); // Tue in Berlin, Mon in New York
      const berlin = await adoptHabitStarters(db, {
        userId,
        timeZone,
        now: instant,
        starterIds: ["clean-kitchen"],
        locale: "en",
      });
      const kitchenId = berlin.habits.find(
        (h) => h.starter_id === "clean-kitchen",
      )!.id;
      const nyTicked = await setHabitCheck(db, {
        userId,
        timeZone: "America/New_York",
        now: instant,
        habitId: kitchenId,
        done: true,
      });
      expect(
        nyTicked.habits.find((h) => h.id === kitchenId),
      ).toMatchObject({ done: true, checked_today: true });

      // An existing row whose starter_id matches a known cleaning starter but has an unknown rhythm
      // is left completely untouched by adoptHabitStarters.
      await db
        .prepare("UPDATE habits SET rhythm = 'quarterly' WHERE id = ?")
        .run(kitchenId);
      const before = await db
        .prepare("SELECT * FROM habits WHERE id = ?")
        .get(kitchenId);
      const afterAdopt = await adoptHabitStarters(db, {
        ...on("2026-12-24"),
        starterIds: ["clean-kitchen", "clean-floors"],
        locale: "en",
      });
      expect(afterAdopt.habits.some((h) => h.id === kitchenId)).toBe(false);
      expect(
        afterAdopt.habits.some((h) => h.starter_id === "clean-floors"),
      ).toBe(true);
      expect(
        await db.prepare("SELECT * FROM habits WHERE id = ?").get(kitchenId),
      ).toEqual(before);
    });
  });
});
