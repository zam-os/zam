/**
 * The habit tracker (ADR 2026-12-22) and the cleaning plan (ADR 2026-12-25):
 * daily habits beside weekly and monthly chores, never mixed with cards.
 *
 * A habit or chore is not a card. It has no rating and no schedule, and
 * nothing here reads or writes FSRS state. The one connection runs the other
 * way: the daily starter for ZAM cards reads the review log, so nobody ticks
 * work ZAM has already seen.
 *
 * What is deliberately missing (Decision 3): no streak, no score, no overdue
 * carry-over, and no record of whether a day was done in its short form. A
 * tick is a tick.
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
  HABIT_RHYTHMS,
  HABIT_STARTERS,
  type HabitRhythm,
  habitStarter,
  habitStarterText,
  REVIEWS_STARTER_ID,
} from "./starters.js";

// ── Types ────────────────────────────────────────────────────────────────────

/** Active daily habit cap; more than this is a to-do list. */
export const MAX_ACTIVE_HABITS = 9;

/** Active cap per rhythm so daily habits and the cleaning plan coexist. */
export const MAX_ACTIVE_BY_RHYTHM: Record<HabitRhythm, number> = {
  daily: MAX_ACTIVE_HABITS,
  weekly: 6,
  monthly: 6,
};

/** Days shown and tickable for a daily habit. */
export const HABIT_WINDOW_DAYS = 7;

/** Periods shown and tickable for a weekly (4 weeks) or monthly (4 months) chore. */
export const HABIT_PERIOD_WINDOW = 4;

/** Maximum weekly/monthly chores shown on Today by default (ADR 2026-12-25 D3). */
export const TODAY_CHORE_LIMIT = 2;

/** Different cards rated on one day that tick the ZAM cards habit. */
export const REVIEWS_HABIT_CARDS = 3;

export interface Habit {
  id: string;
  user_id: string;
  /** The starter it came from; null for an item the learner wrote. */
  starter_id: string | null;
  title: string;
  /** The moment that starts it. May be empty. */
  cue: string;
  /** What is left of it on a hard day. May be empty. */
  short_form: string;
  /**
   * `daily`, `weekly`, or `monthly` today. A client skips a row whose rhythm
   * it does not know instead of showing it as daily.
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

/** A habit whose rhythm this version of ZAM knows. */
export interface ShownHabit extends Habit {
  rhythm: HabitRhythm;
}

/** `before`: the habit had not started (again) yet, so nothing was missed. */
export type HabitDayState = "done" | "open" | "before";

/** Who ticked a day or period: the learner, or the review log. */
export type HabitDoneBy = "check" | "reviews";

export interface HabitWeekDay {
  /**
   * Calendar day representing the slot: for `daily` the day itself; for
   * `weekly` / `monthly` today for the current period and the period's last
   * calendar day for earlier periods.
   */
  day: string;
  state: HabitDayState;
  /** Null unless the slot is done. Only a learner's own tick can go back. */
  done_by: HabitDoneBy | null;
}

export interface HabitToday extends ShownHabit {
  done: boolean;
  /** Whether a check was recorded on `day` (today) itself. */
  checked_today: boolean;
  /** Who ticked the current day or period. */
  done_by: HabitDoneBy | null;
  /**
   * History slots, oldest first, ending with the current one: 7 days for
   * `daily`, 4 ISO weeks for `weekly`, 4 calendar months for `monthly`.
   */
  week: HabitWeekDay[];
  done_days: number;
  /**
   * Slots the habit could have been done in that window. The current slot
   * counts once it is done: an open morning, week or month is not missed.
   */
  counted_days: number;
}

export interface HabitDay {
  /** The learner's local calendar day, `YYYY-MM-DD`. */
  day: string;
  /** The zone `day` was taken in; see {@link isHabitDayOver}. */
  time_zone: string;
  /** "Today is a hard day": short forms for daily, chores wait. Ends at midnight. */
  short_day: boolean;
  habits: HabitToday[];
  paused: ShownHabit[];
}

/** Calm Today selection for weekly and monthly chores (ADR 2026-12-25 D3–D4). */
export interface TodayChoresSummary {
  /** All active weekly and monthly chores, weekly first, in learner order. */
  all: HabitToday[];
  /**
   * Default Today selection: empty on a hard day; otherwise chores ticked
   * today plus open chores up to {@link TODAY_CHORE_LIMIT}, preserving order
   * so ticking never jumps or hides a row under the learner's finger.
   */
  focus: HabitToday[];
  hiddenCount: number;
  weeklyDone: number;
  weeklyTotal: number;
  monthlyDone: number;
  monthlyTotal: number;
  allDone: boolean;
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
  locale: SupportedLocale;
}

export interface CreateHabitInput extends HabitContext {
  title: string;
  cue?: string;
  shortForm?: string;
  /** Defaults to `"daily"`. */
  rhythm?: HabitRhythm;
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
  /** A day inside the item's history window; default today. */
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

// ── Text, days and periods ───────────────────────────────────────────────────

/** Longest title, cue and short form. */
export const HABIT_TEXT_MAX = 80;

export function isHabitRhythm(value: string): value is HabitRhythm {
  return value === "daily" || value === "weekly" || value === "monthly";
}

function cleanText(value: string, label: string, required: boolean): string {
  const text = value.trim();
  if (required && text.length === 0) {
    throw new HabitRuleError("text", `${label} must not be empty`);
  }
  if (text.length > HABIT_TEXT_MAX) {
    throw new HabitRuleError(
      "text",
      `${label} must be at most ${HABIT_TEXT_MAX} characters`,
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

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

function isCalendarDay(value: string): boolean {
  if (!ISO_DAY.test(value)) return false;
  const [year, month, date] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, date));
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

/** A calendar day `by` days away. Calendar arithmetic, so DST cannot shift it. */
function shiftDay(day: string, by: number): string {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, date + by))
    .toISOString()
    .slice(0, 10);
}

/** Monday of the ISO week containing `day` (`YYYY-MM-DD`). */
export function weekStartOf(day: string): string {
  const [year, month, date] = day.split("-").map(Number);
  const dow = (new Date(Date.UTC(year, month - 1, date)).getUTCDay() + 6) % 7;
  return shiftDay(day, -dow);
}

interface Period {
  start: string;
  end: string;
  keyDay: string;
  current: boolean;
}

/**
 * The history window ending on the period that holds `today`, oldest first.
 * Daily: 7 calendar days. Weekly: 4 ISO weeks (Monday–Sunday). Monthly: 4
 * calendar months.
 */
function periodsFor(rhythm: HabitRhythm, today: string): Period[] {
  if (rhythm === "daily") {
    return Array.from({ length: HABIT_WINDOW_DAYS }, (_, index) => {
      const day = shiftDay(today, index - HABIT_WINDOW_DAYS + 1);
      return {
        start: day,
        end: day,
        keyDay: day,
        current: index === HABIT_WINDOW_DAYS - 1,
      };
    });
  }
  if (rhythm === "weekly") {
    const currentStart = weekStartOf(today);
    return Array.from({ length: HABIT_PERIOD_WINDOW }, (_, index) => {
      const offset = index - HABIT_PERIOD_WINDOW + 1;
      const start = shiftDay(currentStart, offset * 7);
      const end = shiftDay(start, 6);
      const current = offset === 0;
      return { start, end, keyDay: current ? today : end, current };
    });
  }
  const [year, month] = today.split("-").map(Number);
  return Array.from({ length: HABIT_PERIOD_WINDOW }, (_, index) => {
    const offset = index - HABIT_PERIOD_WINDOW + 1;
    const start = new Date(Date.UTC(year, month - 1 + offset, 1))
      .toISOString()
      .slice(0, 10);
    const end = new Date(Date.UTC(year, month + offset, 0))
      .toISOString()
      .slice(0, 10);
    const current = offset === 0;
    return { start, end, keyDay: current ? today : end, current };
  });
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

/**
 * Select the weekly and monthly chores shown on Today (ADR 2026-12-25 D3–D4).
 * Surfaces render from this instead of computing limits or counts of their own.
 */
export function selectTodayChores(day: HabitDay): TodayChoresSummary {
  const weekly = day.habits.filter((habit) => habit.rhythm === "weekly");
  const monthly = day.habits.filter((habit) => habit.rhythm === "monthly");
  const all = [...weekly, ...monthly];
  const weeklyDone = weekly.filter((habit) => habit.done).length;
  const monthlyDone = monthly.filter((habit) => habit.done).length;
  const allDone = all.length > 0 && all.every((habit) => habit.done);

  if (day.short_day) {
    return {
      all,
      focus: [],
      hiddenCount: all.length,
      weeklyDone,
      weeklyTotal: weekly.length,
      monthlyDone,
      monthlyTotal: monthly.length,
      allDone,
    };
  }

  const selected = new Set<string>();
  for (const chore of all) {
    if (chore.done && chore.checked_today) selected.add(chore.id);
  }
  let openRemaining = Math.max(0, TODAY_CHORE_LIMIT - selected.size);
  for (const chore of all) {
    if (openRemaining === 0) break;
    if (!chore.done) {
      selected.add(chore.id);
      openRemaining -= 1;
    }
  }
  const focus = all.filter((chore) => selected.has(chore.id));
  return {
    all,
    focus,
    hiddenCount: all.length - focus.length,
    weeklyDone,
    weeklyTotal: weekly.length,
    monthlyDone,
    monthlyTotal: monthly.length,
    allDone,
  };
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

function isShown(habit: Habit): habit is ShownHabit {
  return isHabitRhythm(habit.rhythm);
}

function requireHabit(habits: Habit[], habitId: string): ShownHabit {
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
 * refuses a tick. The one rule for today, the window and a tick.
 */
function countsFrom(habit: Habit, today: string): string {
  return habit.started_on > today ? today : habit.started_on;
}

function activeHabits(habits: Habit[]): ShownHabit[] {
  return habits.filter(
    (habit): habit is ShownHabit => isShown(habit) && habit.paused_on === null,
  );
}

function pausedHabits(habits: Habit[]): ShownHabit[] {
  return habits.filter(
    (habit): habit is ShownHabit => isShown(habit) && habit.paused_on !== null,
  );
}

function requireRoom(
  habits: Habit[],
  rhythm: HabitRhythm,
  adding: number,
): void {
  const activeCount = activeHabits(habits).filter(
    (habit) => habit.rhythm === rhythm,
  ).length;
  const max = MAX_ACTIVE_BY_RHYTHM[rhythm];
  if (activeCount + adding > max) {
    throw new HabitRuleError(
      "too_many",
      `At most ${max} ${rhythm} items can be active. Pause one first.`,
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
  rhythm: HabitRhythm,
  text: { title: string; cue: string; short_form: string },
): Promise<void> {
  const at = nowIso(clock.now);
  await db
    .prepare(
      `INSERT INTO habits
         (id, user_id, starter_id, title, cue, short_form, rhythm, position,
          started_on, paused_on, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`,
    )
    .run(
      ulid(),
      userId,
      starterId,
      text.title,
      text.cue,
      text.short_form,
      rhythm,
      position,
      clock.today,
      at,
      at,
    );
}

/** Number these habits 1, 2, 3 … in the order given. */
async function writeOrder(
  db: Database,
  habits: readonly Habit[],
  clock: Clock,
): Promise<void> {
  const at = nowIso(clock.now);
  for (const [index, habit] of habits.entries()) {
    if (habit.position === index + 1) continue;
    await db
      .prepare("UPDATE habits SET position = ?, updated_at = ? WHERE id = ?")
      .run(index + 1, at, habit.id);
  }
}

const placeInDay = (habit: Habit): number =>
  HABIT_STARTERS.findIndex((starter) => starter.id === habit.starter_id);

/**
 * Starters only, in recommendation order, paused ones included: nobody has
 * arranged this rhythm's list.
 */
function isInDayOrder(habits: Habit[]): boolean {
  const places = habits.map(placeInDay);
  return places.every(
    (place, index) => place >= 0 && (index === 0 || places[index - 1] < place),
  );
}

/**
 * A pause that ends the day it began was a slip, and the window stays as it
 * was. A longer one starts afresh, so the time between is not missed.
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
  const dailyPeriods = periodsFor("daily", clock.today);
  const periodsByRhythm: Record<HabitRhythm, Period[]> = {
    daily: dailyPeriods,
    weekly: periodsFor("weekly", clock.today),
    monthly: periodsFor("monthly", clock.today),
  };

  let earliest = dailyPeriods[0].start;
  for (const habit of active) {
    const start = periodsByRhythm[habit.rhythm][0].start;
    if (start < earliest) earliest = start;
  }

  const checks = (await db
    .prepare(
      `SELECT c.habit_id, c.day
         FROM habit_checks c
         JOIN habits h ON h.id = c.habit_id
        WHERE h.user_id = ? AND c.day >= ?`,
    )
    .all(userId, earliest)) as Array<{ habit_id: string; day: string }>;
  const checksByHabit = new Map<string, string[]>();
  for (const row of checks) {
    const list = checksByHabit.get(row.habit_id);
    if (list) list.push(row.day);
    else checksByHabit.set(row.habit_id, [row.day]);
  }

  const reviewed = active.some(
    (h) => h.rhythm === "daily" && h.starter_id === REVIEWS_STARTER_ID,
  )
    ? await daysWithReviews(db, userId, dailyPeriods[0].start, clock.dayOf)
    : new Set<string>();

  const shortDay = (await db
    .prepare("SELECT day FROM habit_short_days WHERE user_id = ?")
    .get(userId)) as { day: string } | undefined;

  return {
    day: clock.today,
    time_zone: clock.timeZone,
    short_day: shortDay?.day === clock.today,
    habits: active.map((habit) => {
      const from = countsFrom(habit, clock.today);
      const habitChecks = checksByHabit.get(habit.id) ?? [];
      const periods = periodsByRhythm[habit.rhythm];
      const week = periods.map((period): HabitWeekDay => {
        if (period.end < from) {
          return { day: period.keyDay, state: "before", done_by: null };
        }
        let by: HabitDoneBy | null = null;
        if (habit.rhythm === "daily") {
          if (
            habit.starter_id === REVIEWS_STARTER_ID &&
            reviewed.has(period.start)
          ) {
            by = "reviews";
          } else if (habitChecks.includes(period.start)) {
            by = "check";
          }
        } else if (
          habitChecks.some((day) => day >= period.start && day <= period.end)
        ) {
          by = "check";
        }
        return {
          day: period.keyDay,
          state: by ? "done" : "open",
          done_by: by,
        };
      });
      const current = week[week.length - 1];
      const done = current.state === "done";
      return {
        ...habit,
        done,
        checked_today:
          habit.rhythm === "daily" ? done : habitChecks.includes(clock.today),
        done_by: current.done_by,
        week,
        done_days: week.filter((entry) => entry.state === "done").length,
        counted_days: week.filter(
          (entry, index) =>
            entry.state === "done" ||
            (entry.state === "open" && index !== week.length - 1),
        ).length,
      };
    }),
    paused: pausedHabits(habits),
  };
}

/** Today's habits and chores with their history windows. */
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
 * Take starters over as the learner's own habits or chores. Safe to repeat:
 * one that is already there stays as the learner changed it, and a paused one
 * resumes. One that a newer client gave a rhythm unknown here is left alone.
 *
 * A starter added later takes its place in its rhythm's recommendation order,
 * unless the learner has arranged that rhythm's list or added their own item.
 */
export async function adoptHabitStarters(
  db: Database,
  input: AdoptHabitStartersInput,
): Promise<HabitDay> {
  const wanted = new Set(input.starterIds);
  for (const id of wanted) {
    if (!habitStarter(id)) {
      throw new HabitRuleError("unknown_starter", `Unknown starter: ${id}`);
    }
  }
  return changeHabits(db, input, async (tx, habits, clock) => {
    const known = new Map(habits.map((habit) => [habit.starter_id, habit]));
    const chosen = HABIT_STARTERS.filter((starter) => {
      const habit = known.get(starter.id);
      return wanted.has(starter.id) && (!habit || isShown(habit));
    });
    for (const rhythm of HABIT_RHYTHMS) {
      const adding = chosen.filter((starter) => {
        if (starter.rhythm !== rhythm) return false;
        const habit = known.get(starter.id);
        return !habit || habit.paused_on !== null;
      }).length;
      if (adding > 0) requireRoom(habits, rhythm, adding);
    }
    const inOrderByRhythm = new Map<HabitRhythm, boolean>(
      HABIT_RHYTHMS.map((rhythm) => [
        rhythm,
        isInDayOrder(habits.filter((habit) => habit.rhythm === rhythm)),
      ]),
    );
    const touchedRhythms = new Set(chosen.map((starter) => starter.rhythm));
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
          starter.rhythm,
          text,
        );
      } else if (habit.paused_on !== null) {
        await resumeRow(tx, habit, clock);
      }
    }
    if (chosen.length > 0) {
      const allShown = (await loadHabits(tx, input.userId)).filter(isShown);
      const ordered: ShownHabit[] = [];
      for (const rhythm of HABIT_RHYTHMS) {
        const rows = allShown.filter((habit) => habit.rhythm === rhythm);
        if (touchedRhythms.has(rhythm) && inOrderByRhythm.get(rhythm)) {
          rows.sort((a, b) => placeInDay(a) - placeInDay(b));
        }
        ordered.push(...rows);
      }
      await writeOrder(tx, ordered, clock);
    }
  });
}

/** Add a habit or chore in the learner's own words. */
export async function createHabit(
  db: Database,
  input: CreateHabitInput,
): Promise<HabitDay> {
  const rhythm = input.rhythm ?? "daily";
  if (!isHabitRhythm(rhythm)) {
    throw new HabitRuleError(
      "unknown_rhythm",
      `Unsupported rhythm: ${String(rhythm)}`,
    );
  }
  const text = {
    title: cleanText(input.title, "title", true),
    cue: cleanText(input.cue ?? "", "cue", false),
    short_form: cleanText(input.shortForm ?? "", "shortForm", false),
  };
  return changeHabits(db, input, async (tx, habits, clock) => {
    requireRoom(habits, rhythm, 1);
    await insertHabit(
      tx,
      input.userId,
      clock,
      nextPosition(habits),
      null,
      rhythm,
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
    const byId = new Map(habits.map((habit) => [habit.id, habit]));
    const ordered = [
      ...input.habitIds.map((id) => byId.get(id) as Habit),
      ...pausedHabits(habits),
    ];
    await writeOrder(tx, ordered, clock);
  });
}

/** Set a habit aside without losing it. */
export async function pauseHabit(
  db: Database,
  input: HabitRef,
): Promise<HabitDay> {
  return changeHabits(db, input, async (tx, habits, clock) => {
    const habit = requireHabit(habits, input.habitId);
    if (habit.paused_on !== null) return;
    await tx
      .prepare("UPDATE habits SET paused_on = ?, updated_at = ? WHERE id = ?")
      .run(clock.today, nowIso(clock.now), habit.id);
  });
}

export async function resumeHabit(
  db: Database,
  input: HabitRef,
): Promise<HabitDay> {
  return changeHabits(db, input, async (tx, habits, clock) => {
    const habit = requireHabit(habits, input.habitId);
    if (habit.paused_on === null) return;
    requireRoom(habits, habit.rhythm, 1);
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
 * Tick a habit or chore, or take the tick back. A day the review log ticked
 * stays done either way: that is what happened. For weekly and monthly chores,
 * unticking removes every check in that period so a tick from an earlier day
 * of the week or month can be undone cleanly.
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
    const from = countsFrom(habit, clock.today);
    if (!isCalendarDay(day) || day > clock.today) {
      throw new HabitRuleError(
        "day",
        "A tick must be for a valid calendar day up to today",
      );
    }
    const periods = periodsFor(habit.rhythm, clock.today);
    const period = periods.find(
      (candidate) => day >= candidate.start && day <= candidate.end,
    );
    if (!period || period.end < from) {
      throw new HabitRuleError(
        "day",
        habit.rhythm === "daily"
          ? `A tick is for one of the last ${HABIT_WINDOW_DAYS} days since the habit started`
          : `A tick is for one of the last ${HABIT_PERIOD_WINDOW} ${habit.rhythm === "weekly" ? "weeks" : "months"} since the chore started`,
      );
    }
    if (habit.rhythm === "daily") {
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
      return;
    }

    if (input.done) {
      const existing = await tx
        .prepare(
          `SELECT 1 FROM habit_checks
            WHERE habit_id = ? AND day >= ? AND day <= ?
            LIMIT 1`,
        )
        .get(habit.id, period.start, period.end);
      if (!existing) {
        await tx
          .prepare(
            `INSERT INTO habit_checks (habit_id, day, checked_at) VALUES (?, ?, ?)
             ON CONFLICT(habit_id, day) DO NOTHING`,
          )
          .run(habit.id, day, nowIso(clock.now));
      }
    } else {
      await tx
        .prepare(
          `DELETE FROM habit_checks
            WHERE habit_id = ? AND day >= ? AND day <= ?`,
        )
        .run(habit.id, period.start, period.end);
    }
  });
}

/**
 * "Today is a hard day": daily habits show their short forms and weekly or
 * monthly chores wait until midnight. One row per learner, overwritten each
 * time, so ZAM keeps no list of someone's hard days.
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
