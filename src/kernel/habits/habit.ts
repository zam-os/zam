/**
 * The habit tracker (ADR 2026-12-22): what a learner wants to hold on to
 * every day, beside their cards and never mixed with them.
 *
 * A habit is not a card. It has no rating and no schedule, and nothing here
 * reads or writes FSRS state. The one connection runs the other way: the
 * starter for ZAM cards reads the review log, so nobody ticks work ZAM has
 * already seen.
 *
 * What is deliberately missing (Decision 3): no streak, no score, and no
 * record of whether a day was done in its short form. A tick is a tick.
 *
 * Habits belong to a personal library. On the team library every function
 * here refuses (Decision 6): an employer's database is no place for them.
 *
 * A row whose rhythm this version does not know belongs to a newer client.
 * It is not shown and not changed.
 *
 * Every function returns the whole day, so a surface renders from one shape.
 */

import { ulid } from "ulid";
import { dialectOf, nowIso, parseStoredTimestampUtc } from "../db/sql.js";
import type { Database } from "../db/types.js";
import {
  localDayFormatter,
  resolvePresentationTimeZone,
} from "../scheduler/presentation.js";
import type { SupportedLocale } from "../system/locale.js";
import {
  HABIT_STARTERS,
  habitStarter,
  habitStarterText,
  REVIEWS_STARTER_ID,
} from "./starters.js";

// ── Types ────────────────────────────────────────────────────────────────────

/** More than this is a to-do list, not a handful of habits. */
export const MAX_ACTIVE_HABITS = 9;

/** Days a surface shows and a forgotten tick can still be added for. */
export const HABIT_WINDOW_DAYS = 7;

/** Different cards rated on one day that tick the ZAM cards habit. */
export const REVIEWS_HABIT_CARDS = 3;

export interface Habit {
  id: string;
  user_id: string;
  /** The starter it came from; null for a habit the learner wrote. */
  starter_id: string | null;
  title: string;
  /** The moment that starts it. May be empty. */
  cue: string;
  /** What is left of it on a hard day. May be empty. */
  short_form: string;
  /**
   * `daily` today. The cleaning plan adds slower ones; a client skips a
   * habit whose rhythm it does not know instead of showing it as daily.
   */
  rhythm: string;
  position: number;
  /** Local day the habit began, or began again after a pause. */
  started_on: string;
  /** Local day it was paused; null while it is active. */
  paused_on: string | null;
  created_at: string;
  updated_at: string;
}

/** `before`: the habit had not started (again) yet, so nothing was missed. */
export type HabitDayState = "done" | "open" | "before";

export interface HabitWeekDay {
  day: string;
  state: HabitDayState;
}

export interface HabitToday extends Habit {
  done: boolean;
  /** Who ticked today: the learner, or the review log. */
  done_by: "check" | "reviews" | null;
  /** The last seven days, oldest first, ending today. */
  week: HabitWeekDay[];
  done_days: number;
  /**
   * Days the habit could have been done in that window. Today counts once it
   * is done: an open morning is not a missed day.
   */
  counted_days: number;
}

export interface HabitDay {
  /** The learner's local calendar day, `YYYY-MM-DD`. */
  day: string;
  /** The zone `day` was taken in; see {@link isHabitDayOver}. */
  time_zone: string;
  /** "Today is a hard day": show the short forms. Ends with the day. */
  short_day: boolean;
  habits: HabitToday[];
  paused: Habit[];
}

interface HabitContext {
  userId: string;
  now?: Date;
  /** IANA zone; default is the learner's setting, then the device's. */
  timeZone?: string;
}

export type GetHabitDayInput = HabitContext;

export interface AdoptHabitStartersInput extends HabitContext {
  starterIds: readonly string[];
  /** Starters to set aside in the same step, for a list that was edited. */
  pauseStarterIds?: readonly string[];
  locale: SupportedLocale;
}

export interface CreateHabitInput extends HabitContext {
  title: string;
  cue?: string;
  shortForm?: string;
}

export interface HabitRef extends HabitContext {
  habitId: string;
}

export interface UpdateHabitInput extends HabitRef {
  title?: string;
  cue?: string;
  shortForm?: string;
}

export interface OrderHabitsInput extends HabitContext {
  /** Every active habit once, in the new order. */
  habitIds: readonly string[];
}

export interface SetHabitCheckInput extends HabitRef {
  done: boolean;
  /** One of the last seven days; default today. */
  day?: string;
}

export interface SetShortDayInput extends HabitContext {
  short: boolean;
}

export type HabitRuleCode =
  | "team_library"
  | "not_found"
  | "unknown_rhythm"
  | "unknown_starter"
  | "too_many"
  | "text"
  | "paused"
  | "day"
  | "order";

/** A refusal by one of the habit rules; `code` is for a translated message. */
export class HabitRuleError extends Error {
  readonly code: HabitRuleCode;

  constructor(code: HabitRuleCode, message: string) {
    super(message);
    this.name = "HabitRuleError";
    this.code = code;
  }
}

// ── Text and days ────────────────────────────────────────────────────────────

const TEXT_MAX = 80;

function cleanText(value: string, label: string, required: boolean): string {
  const text = value.trim();
  if (required && text.length === 0) {
    throw new HabitRuleError("text", `${label} must not be empty`);
  }
  if (text.length > TEXT_MAX) {
    throw new HabitRuleError(
      "text",
      `${label} must be at most ${TEXT_MAX} characters`,
    );
  }
  if (/\p{Cc}/u.test(text)) {
    throw new HabitRuleError(
      "text",
      `${label} must be plain text on one line, without control characters`,
    );
  }
  return text;
}

/** A calendar day `by` days away. Calendar arithmetic, so DST cannot shift it. */
function shiftDay(day: string, by: number): string {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, date + by))
    .toISOString()
    .slice(0, 10);
}

/** The window ending on `today`, oldest first. */
function windowDays(today: string): string[] {
  return Array.from({ length: HABIT_WINDOW_DAYS }, (_, index) =>
    shiftDay(today, index - HABIT_WINDOW_DAYS + 1),
  );
}

interface Clock {
  now: Date;
  today: string;
  timeZone: string;
  /** Local day of any instant, in the zone `today` was taken in. */
  dayOf: (instant: Date) => string;
}

async function clockFor(db: Database, input: HabitContext): Promise<Clock> {
  const now = input.now ?? new Date();
  const timeZone = await resolvePresentationTimeZone(db, input.timeZone);
  const dayOf = localDayFormatter(timeZone);
  return { now, today: dayOf(now), timeZone, dayOf };
}

/**
 * Whether a day read earlier has ended, for a surface that wakes up with it.
 * Its ticks are then another day's and must not pass for today's.
 */
export function isHabitDayOver(day: HabitDay, now: Date = new Date()): boolean {
  return localDayFormatter(day.time_zone)(now) !== day.day;
}

// ── Rows ─────────────────────────────────────────────────────────────────────

function refuseTeamLibrary(db: Database): void {
  if (dialectOf(db) === "postgres") {
    throw new HabitRuleError(
      "team_library",
      "Habits are kept in a personal library, not in the team library",
    );
  }
}

/**
 * All of the learner's habits in order. Asks about the team library again: a
 * lazily opened handle does not know its dialect before it has answered a
 * query, so the check at the entrance may have passed it.
 */
async function loadHabits(db: Database, userId: string): Promise<Habit[]> {
  const rows = (await db
    .prepare("SELECT * FROM habits WHERE user_id = ? ORDER BY position, id")
    .all(userId)) as Habit[];
  refuseTeamLibrary(db);
  return rows;
}

function isShown(habit: Habit): boolean {
  return habit.rhythm === "daily";
}

function requireHabit(habits: Habit[], habitId: string): Habit {
  const habit = habits.find((entry) => entry.id === habitId);
  if (!habit) {
    throw new HabitRuleError("not_found", `Habit not found: ${habitId}`);
  }
  if (!isShown(habit)) {
    throw new HabitRuleError(
      "unknown_rhythm",
      "This habit was made with a newer ZAM. Update ZAM to change it.",
    );
  }
  return habit;
}

/**
 * First local day a habit counts for. After a flight west `started_on` can be
 * tomorrow; the habit then counts from today, so it neither vanishes nor
 * refuses a tick. The one rule for today, the week and a tick.
 */
function countsFrom(habit: Habit, today: string): string {
  return habit.started_on > today ? today : habit.started_on;
}

function activeHabits(habits: Habit[]): Habit[] {
  return habits.filter((habit) => isShown(habit) && habit.paused_on === null);
}

function pausedHabits(habits: Habit[]): Habit[] {
  return habits.filter((habit) => isShown(habit) && habit.paused_on !== null);
}

function requireRoom(habits: Habit[], adding: number): void {
  if (activeHabits(habits).length + adding > MAX_ACTIVE_HABITS) {
    throw new HabitRuleError(
      "too_many",
      `At most ${MAX_ACTIVE_HABITS} habits can be active. Pause one first.`,
    );
  }
}

function nextPosition(habits: Habit[]): number {
  return Math.max(0, ...habits.map((habit) => habit.position)) + 1;
}

async function insertHabit(
  db: Database,
  userId: string,
  clock: Clock,
  position: number,
  starterId: string | null,
  text: { title: string; cue: string; short_form: string },
): Promise<void> {
  const at = nowIso(clock.now);
  await db
    .prepare(
      `INSERT INTO habits
         (id, user_id, starter_id, title, cue, short_form, rhythm, position,
          started_on, paused_on, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 'daily', ?, ?, NULL, ?, ?)`,
    )
    .run(
      ulid(),
      userId,
      starterId,
      text.title,
      text.cue,
      text.short_form,
      position,
      clock.today,
      at,
      at,
    );
}

async function pauseRow(
  db: Database,
  habit: Habit,
  clock: Clock,
): Promise<void> {
  await db
    .prepare("UPDATE habits SET paused_on = ?, updated_at = ? WHERE id = ?")
    .run(clock.today, nowIso(clock.now), habit.id);
}

/** Number these habits 1, 2, 3 … in the order given. */
async function writeOrder(
  db: Database,
  habitIds: readonly string[],
  clock: Clock,
): Promise<void> {
  for (const [index, id] of habitIds.entries()) {
    await db
      .prepare("UPDATE habits SET position = ?, updated_at = ? WHERE id = ?")
      .run(index + 1, nowIso(clock.now), id);
  }
}

const placeInDay = (habit: Habit): number =>
  HABIT_STARTERS.findIndex((starter) => starter.id === habit.starter_id);

/**
 * Starters only, in the order of a day, paused ones included: nobody has
 * arranged this list.
 */
function isInDayOrder(habits: Habit[]): boolean {
  const places = habits.map(placeInDay);
  return places.every(
    (place, index) => place >= 0 && (index === 0 || places[index - 1] < place),
  );
}

/**
 * A pause that ends the day it began was a slip, and the week stays as it
 * was. A longer one starts afresh, so the days between are not missed days.
 */
async function resumeRow(
  db: Database,
  habit: Habit,
  clock: Clock,
): Promise<void> {
  const undone = habit.paused_on !== null && habit.paused_on >= clock.today;
  const startedOn = undone ? habit.started_on : clock.today;
  await db
    .prepare(
      "UPDATE habits SET paused_on = NULL, started_on = ?, updated_at = ? WHERE id = ?",
    )
    .run(startedOn, nowIso(clock.now), habit.id);
}

// ── Read ─────────────────────────────────────────────────────────────────────

/** Local days from `from` on with enough different cards rated. */
async function daysWithReviews(
  db: Database,
  userId: string,
  from: string,
  dayOf: (instant: Date) => string,
): Promise<Set<string>> {
  // Coarse bound for the database: stored instants are UTC and start with
  // their calendar date, and two days cover any offset. `dayOf` decides.
  const rows = (await db
    .prepare(
      "SELECT card_id, reviewed_at FROM review_logs WHERE user_id = ? AND reviewed_at >= ?",
    )
    .all(userId, shiftDay(from, -2))) as Array<{
    card_id: string;
    reviewed_at: string;
  }>;
  const cards = new Map<string, Set<string>>();
  for (const row of rows) {
    const ms = parseStoredTimestampUtc(String(row.reviewed_at));
    if (Number.isNaN(ms)) continue;
    const day = dayOf(new Date(ms));
    const seen = cards.get(day) ?? new Set<string>();
    seen.add(row.card_id);
    cards.set(day, seen);
  }
  return new Set(
    [...cards]
      .filter(([, seen]) => seen.size >= REVIEWS_HABIT_CARDS)
      .map(([day]) => day),
  );
}

async function readDay(
  db: Database,
  userId: string,
  clock: Clock,
): Promise<HabitDay> {
  const habits = await loadHabits(db, userId);
  const active = activeHabits(habits);
  const days = windowDays(clock.today);

  const checks = (await db
    .prepare(
      `SELECT c.habit_id, c.day
         FROM habit_checks c
         JOIN habits h ON h.id = c.habit_id
        WHERE h.user_id = ? AND c.day >= ?`,
    )
    .all(userId, days[0])) as Array<{ habit_id: string; day: string }>;
  const checked = new Set(checks.map((row) => `${row.habit_id} ${row.day}`));

  const reviewed = active.some((h) => h.starter_id === REVIEWS_STARTER_ID)
    ? await daysWithReviews(db, userId, days[0], clock.dayOf)
    : new Set<string>();

  const shortDay = (await db
    .prepare("SELECT day FROM habit_short_days WHERE user_id = ?")
    .get(userId)) as { day: string } | undefined;

  const doneBy = (habit: Habit, day: string): HabitToday["done_by"] => {
    if (habit.starter_id === REVIEWS_STARTER_ID && reviewed.has(day)) {
      return "reviews";
    }
    return checked.has(`${habit.id} ${day}`) ? "check" : null;
  };

  return {
    day: clock.today,
    time_zone: clock.timeZone,
    short_day: shortDay?.day === clock.today,
    habits: active.map((habit) => {
      const week = days.map((day): HabitWeekDay => {
        if (day < countsFrom(habit, clock.today)) {
          return { day, state: "before" };
        }
        return { day, state: doneBy(habit, day) ? "done" : "open" };
      });
      const today = doneBy(habit, clock.today);
      return {
        ...habit,
        done: today !== null,
        done_by: today,
        week,
        done_days: week.filter((entry) => entry.state === "done").length,
        counted_days: week.filter(
          (entry) =>
            entry.state === "done" ||
            (entry.state === "open" && entry.day !== clock.today),
        ).length,
      };
    }),
    paused: pausedHabits(habits),
  };
}

/** Today's habits with their last seven days. */
export async function getHabitDay(
  db: Database,
  input: GetHabitDayInput,
): Promise<HabitDay> {
  refuseTeamLibrary(db);
  return readDay(db, input.userId, await clockFor(db, input));
}

/** Run one change on the learner's habits and return the day after it. */
async function changeHabits(
  db: Database,
  input: HabitContext,
  change: (tx: Database, habits: Habit[], clock: Clock) => Promise<void>,
): Promise<HabitDay> {
  refuseTeamLibrary(db);
  const clock = await clockFor(db, input);
  return db.transaction(async (tx) => {
    await change(tx, await loadHabits(tx, input.userId), clock);
    return readDay(tx, input.userId, clock);
  });
}

// ── The learner's list ───────────────────────────────────────────────────────

/**
 * Take starters over as the learner's own habits. Safe to repeat: one that is
 * already there stays as the learner changed it, and a paused one resumes.
 * One that a newer client gave a rhythm unknown here is left alone.
 *
 * A starter added later takes its place in the day. Once the learner has
 * arranged the list or added a habit of their own, it goes to the end.
 *
 * Pausing others belongs to the same step, so that an edited list is saved as
 * a whole or not at all.
 */
export async function adoptHabitStarters(
  db: Database,
  input: AdoptHabitStartersInput,
): Promise<HabitDay> {
  const wanted = new Set(input.starterIds);
  const unwanted = new Set(input.pauseStarterIds);
  for (const id of [...wanted, ...unwanted]) {
    if (!habitStarter(id)) {
      throw new HabitRuleError("unknown_starter", `Unknown starter: ${id}`);
    }
  }
  return changeHabits(db, input, async (tx, before, clock) => {
    for (const habit of activeHabits(before)) {
      if (habit.starter_id && unwanted.has(habit.starter_id)) {
        await pauseRow(tx, habit, clock);
      }
    }
    const habits = await loadHabits(tx, input.userId);
    const known = new Map(habits.map((habit) => [habit.starter_id, habit]));
    const chosen = HABIT_STARTERS.filter((starter) => {
      const habit = known.get(starter.id);
      return wanted.has(starter.id) && (!habit || isShown(habit));
    });
    requireRoom(
      habits,
      chosen.filter((starter) => {
        const habit = known.get(starter.id);
        return !habit || habit.paused_on !== null;
      }).length,
    );
    const inDayOrder = isInDayOrder(habits.filter(isShown));
    let position = nextPosition(habits);
    for (const starter of chosen) {
      const habit = known.get(starter.id);
      if (!habit) {
        const text = habitStarterText(starter, input.locale);
        await insertHabit(
          tx,
          input.userId,
          clock,
          position++,
          starter.id,
          text,
        );
      } else if (habit.paused_on !== null) {
        await resumeRow(tx, habit, clock);
      }
    }
    if (chosen.length > 0 && inDayOrder) {
      const inOrder = (await loadHabits(tx, input.userId))
        .filter(isShown)
        .sort((a, b) => placeInDay(a) - placeInDay(b));
      await writeOrder(
        tx,
        inOrder.map((habit) => habit.id),
        clock,
      );
    }
  });
}

/** Add a habit in the learner's own words. */
export async function createHabit(
  db: Database,
  input: CreateHabitInput,
): Promise<HabitDay> {
  const text = {
    title: cleanText(input.title, "title", true),
    cue: cleanText(input.cue ?? "", "cue", false),
    short_form: cleanText(input.shortForm ?? "", "shortForm", false),
  };
  return changeHabits(db, input, async (tx, habits, clock) => {
    requireRoom(habits, 1);
    await insertHabit(
      tx,
      input.userId,
      clock,
      nextPosition(habits),
      null,
      text,
    );
  });
}

/** Change the texts that are given. */
export async function updateHabit(
  db: Database,
  input: UpdateHabitInput,
): Promise<HabitDay> {
  return changeHabits(db, input, async (tx, habits, clock) => {
    const habit = requireHabit(habits, input.habitId);
    await tx
      .prepare(
        "UPDATE habits SET title = ?, cue = ?, short_form = ?, updated_at = ? WHERE id = ?",
      )
      .run(
        cleanText(input.title ?? habit.title, "title", true),
        cleanText(input.cue ?? habit.cue, "cue", false),
        cleanText(input.shortForm ?? habit.short_form, "shortForm", false),
        nowIso(clock.now),
        habit.id,
      );
  });
}

/**
 * Put the active habits in a new order. The paused ones line up behind them,
 * so one that resumes later cannot land in front of a deliberate order.
 */
export async function orderHabits(
  db: Database,
  input: OrderHabitsInput,
): Promise<HabitDay> {
  return changeHabits(db, input, async (tx, habits, clock) => {
    const active = activeHabits(habits).map((habit) => habit.id);
    const given = new Set(input.habitIds);
    if (
      given.size !== input.habitIds.length ||
      given.size !== active.length ||
      !active.every((id) => given.has(id))
    ) {
      throw new HabitRuleError(
        "order",
        "The order must name every active habit once",
      );
    }
    const paused = pausedHabits(habits).map((habit) => habit.id);
    await writeOrder(tx, [...input.habitIds, ...paused], clock);
  });
}

/** Set a habit aside without losing it. */
export async function pauseHabit(
  db: Database,
  input: HabitRef,
): Promise<HabitDay> {
  return changeHabits(db, input, async (tx, habits, clock) => {
    const habit = requireHabit(habits, input.habitId);
    if (habit.paused_on === null) await pauseRow(tx, habit, clock);
  });
}

export async function resumeHabit(
  db: Database,
  input: HabitRef,
): Promise<HabitDay> {
  return changeHabits(db, input, async (tx, habits, clock) => {
    const habit = requireHabit(habits, input.habitId);
    if (habit.paused_on === null) return;
    requireRoom(habits, 1);
    await resumeRow(tx, habit, clock);
  });
}

/** Remove a habit and every day it was ticked. */
export async function deleteHabit(
  db: Database,
  input: HabitRef,
): Promise<HabitDay> {
  return changeHabits(db, input, async (tx, habits) => {
    const habit = requireHabit(habits, input.habitId);
    // Not left to ON DELETE CASCADE: SQLite applies it only on a connection
    // that switched foreign keys on.
    await tx
      .prepare("DELETE FROM habit_checks WHERE habit_id = ?")
      .run(habit.id);
    await tx.prepare("DELETE FROM habits WHERE id = ?").run(habit.id);
  });
}

// ── The day ──────────────────────────────────────────────────────────────────

/**
 * Tick a habit, or take the tick back. A day the review log ticked stays done
 * either way: that is what happened.
 */
export async function setHabitCheck(
  db: Database,
  input: SetHabitCheckInput,
): Promise<HabitDay> {
  return changeHabits(db, input, async (tx, habits, clock) => {
    const habit = requireHabit(habits, input.habitId);
    if (habit.paused_on !== null) {
      throw new HabitRuleError("paused", "This habit is paused");
    }
    const day = input.day ?? clock.today;
    if (
      !windowDays(clock.today).includes(day) ||
      day < countsFrom(habit, clock.today)
    ) {
      throw new HabitRuleError(
        "day",
        `A tick is for one of the last ${HABIT_WINDOW_DAYS} days since the habit started`,
      );
    }
    if (input.done) {
      await tx
        .prepare(
          `INSERT INTO habit_checks (habit_id, day, checked_at) VALUES (?, ?, ?)
           ON CONFLICT(habit_id, day) DO NOTHING`,
        )
        .run(habit.id, day, nowIso(clock.now));
    } else {
      await tx
        .prepare("DELETE FROM habit_checks WHERE habit_id = ? AND day = ?")
        .run(habit.id, day);
    }
  });
}

/**
 * "Today is a hard day": the surface shows the short forms until midnight.
 * One row per learner, overwritten each time, so ZAM keeps no list of
 * someone's hard days.
 */
export async function setShortDay(
  db: Database,
  input: SetShortDayInput,
): Promise<HabitDay> {
  return changeHabits(db, input, async (tx, _habits, clock) => {
    if (input.short) {
      await tx
        .prepare(
          `INSERT INTO habit_short_days (user_id, day) VALUES (?, ?)
           ON CONFLICT(user_id) DO UPDATE SET day = excluded.day`,
        )
        .run(input.userId, clock.today);
    } else {
      await tx
        .prepare("DELETE FROM habit_short_days WHERE user_id = ?")
        .run(input.userId);
    }
  });
}
