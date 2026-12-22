/**
 * The habits on the "Heute" tab (ADR 2026-12-22; plan phases 2 and 3).
 *
 * Three pieces. The *source* is the kernel on Mobile's own database. The
 * *controller* knows what is on screen and is free of DOM, so its rules are
 * tested. The *painter* (`habits-painter.ts`) turns a state into elements and
 * nothing else.
 *
 * The kernel answers every tap with the whole day. Nothing here works out a
 * day, a count or a limit; before the answer arrives only the tick and the
 * order change on screen, because a server database can take a moment.
 */

import type { Database } from "../../src/kernel/db/types.js";
import {
  adoptHabitStarters,
  createHabit,
  deleteHabit,
  getHabitDay,
  HABIT_TEXT_MAX,
  type Habit,
  type HabitDay,
  type HabitDayState,
  HabitRuleError,
  type HabitToday,
  type HabitWeekDay,
  isHabitDayOver,
  MAX_ACTIVE_HABITS,
  orderHabits,
  pauseHabit,
  resumeHabit,
  setHabitCheck,
  setShortDay,
  updateHabit,
} from "../../src/kernel/habits/habit.js";
import {
  HABIT_STARTERS,
  type HabitLesson,
  type HabitStarter,
  habitStarter,
  habitStarterText,
} from "../../src/kernel/habits/starters.js";
import type { Locale } from "./i18n.js";

/** Whether this device shows habits; on until the learner says "Nicht jetzt". */
const SHOWN_STORAGE_KEY = "zam.mobile-habits-shown.v1";

export function readHabitsShown(storage: Pick<Storage, "getItem">): boolean {
  return storage.getItem(SHOWN_STORAGE_KEY) !== "no";
}

export function writeHabitsShown(
  storage: Pick<Storage, "setItem">,
  on: boolean,
): void {
  storage.setItem(SHOWN_STORAGE_KEY, on ? "yes" : "no");
}

// ── Source ───────────────────────────────────────────────────────────────────

/** What a learner writes about a habit; only the title is required. */
export interface HabitDraft {
  title: string;
  cue: string;
  shortForm: string;
}

export interface HabitsSource {
  read(): Promise<HabitDay>;
  adopt(starterIds: readonly string[]): Promise<HabitDay>;
  create(draft: HabitDraft): Promise<HabitDay>;
  /** Only the texts that were changed. */
  edit(habitId: string, changed: Partial<HabitDraft>): Promise<HabitDay>;
  /** Every active habit once, in the new order. */
  order(habitIds: readonly string[]): Promise<HabitDay>;
  pause(habitId: string): Promise<HabitDay>;
  resume(habitId: string): Promise<HabitDay>;
  remove(habitId: string): Promise<HabitDay>;
  tick(habitId: string, day: string, done: boolean): Promise<HabitDay>;
  hardDay(short: boolean): Promise<HabitDay>;
}

export function kernelHabitsSource(
  db: Database,
  userId: () => string | null,
  locale: () => Locale,
): HabitsSource {
  const learner = (): { userId: string } => {
    const id = userId();
    if (!id) throw new Error("No learner is loaded.");
    return { userId: id };
  };
  return {
    read: async () => getHabitDay(db, learner()),
    adopt: async (starterIds) =>
      adoptHabitStarters(db, { ...learner(), starterIds, locale: locale() }),
    create: async (draft) => createHabit(db, { ...learner(), ...draft }),
    edit: async (habitId, changed) =>
      updateHabit(db, { ...learner(), habitId, ...changed }),
    order: async (habitIds) => orderHabits(db, { ...learner(), habitIds }),
    pause: async (habitId) => pauseHabit(db, { ...learner(), habitId }),
    resume: async (habitId) => resumeHabit(db, { ...learner(), habitId }),
    remove: async (habitId) => deleteHabit(db, { ...learner(), habitId }),
    tick: async (habitId, day, done) =>
      setHabitCheck(db, { ...learner(), habitId, day, done }),
    hardDay: async (short) => setShortDay(db, { ...learner(), short }),
  };
}

// ── What is on screen ────────────────────────────────────────────────────────

/** A starter as the learner reads it. */
export interface HabitSuggestion {
  id: string;
  cue: string;
  title: string;
  shortForm: string;
  preselected: boolean;
}

export type HabitsState =
  /** Switched off, not read yet, or a library without habits. */
  | { view: "hidden"; justDismissed: boolean }
  /** Nothing could be read, so there is nothing to show but that. */
  | { view: "failed" }
  /** No active habit. */
  | { view: "offer" }
  /** The first choice, by someone who never had a habit. */
  | {
      view: "choose";
      suggestions: HabitSuggestion[];
      busy: boolean;
      error: string | null;
    }
  | { view: "list"; day: HabitDay; error: string | null }
  /** The whole list: its order, what is paused, what could be added. */
  | {
      view: "manage";
      day: HabitDay;
      suggestions: HabitSuggestion[];
      /** The habit that was moved last, for a screen reader. */
      moved: { title: string; place: number } | null;
      busy: boolean;
      error: string | null;
    }
  /** One habit. */
  | {
      view: "habit";
      habit: Habit;
      /** The last seven days; null while the habit is paused. */
      week: HabitWeekDay[] | null;
      lesson: HabitLesson | null;
      /** The next tap on "Löschen" deletes. */
      armed: boolean;
      busy: boolean;
      error: string | null;
    }
  /** The texts of one habit, or of a new one. */
  | {
      view: "form";
      habitId: string | null;
      /** What the fields hold when the form opens. */
      draft: HabitDraft;
      busy: boolean;
      error: string | null;
    };

/** Where the learner is. Each place knows the way back. */
type Home = { at: "home" };
type Manage = { at: "manage" };
type OneHabit = { at: "habit"; id: string; back: Home | Manage };
type Place =
  | Home
  | { at: "choose" }
  | Manage
  | OneHabit
  | {
      at: "form";
      id: string | null;
      draft: HabitDraft;
      back: OneHabit | Manage;
    };

const HOME: Home = { at: "home" };
const MANAGE: Manage = { at: "manage" };

function suggestion(starter: HabitStarter, locale: Locale): HabitSuggestion {
  const text = habitStarterText(starter, locale);
  return {
    id: starter.id,
    cue: text.cue,
    title: text.title,
    shortForm: text.short_form,
    preselected: starter.preselected,
  };
}

/** The starters the learner does not have, not even set aside. */
export function habitSuggestions(
  day: HabitDay,
  locale: Locale,
): HabitSuggestion[] {
  const taken = new Set(
    [...day.habits, ...day.paused].map((habit) => habit.starter_id),
  );
  return HABIT_STARTERS.filter((starter) => !taken.has(starter.id)).map(
    (starter) => suggestion(starter, locale),
  );
}

export interface HabitsControllerDeps {
  source: HabitsSource;
  locale(): Locale;
  paint(state: HabitsState): void;
  errorMessage(error: unknown): string;
  /** Whether this device shows habits at all. */
  shown: { get(): boolean; set(on: boolean): void };
  /** For the daily reminder: whether a habit of today is still open. */
  habitOpen(open: boolean): void;
}

export interface HabitsController {
  /** Read again: the tab, the app or the network came back. */
  refresh(): Promise<void>;
  /** Another library is about to open; nothing of this one may stay. */
  forget(): void;
  /** Tick, or take the tick back; without a day the one on screen. */
  tick(habitId: string, day?: string): Promise<void>;
  hardDay(short: boolean): Promise<void>;

  /** From the offer or the list: the first choice, or the whole list. */
  open(): void;
  openHabit(habitId: string): void;
  /** The texts of the open habit. */
  openTexts(): void;
  /** An empty form for a habit of the learner's own. */
  openNew(): void;
  /** One step back, without saving. */
  back(): void;

  choose(starterIds: readonly string[]): Promise<void>;
  adopt(starterId: string): Promise<void>;
  move(habitId: string, by: -1 | 1): Promise<void>;
  save(draft: HabitDraft): Promise<void>;
  /** Pause the open habit, or go on with it. */
  setPaused(paused: boolean): Promise<void>;
  /** Delete the open habit; the first tap only asks. */
  remove(): Promise<void>;

  /** "Nicht jetzt": hide the habits here and say where they went. */
  dismiss(): void;
  setShown(on: boolean): Promise<void>;
}

/** A message, and the place where its cause was tapped. */
interface Failure {
  text: string;
  at: string;
}

const nameOf = (place: Place): string =>
  "id" in place ? `${place.at} ${place.id}` : place.at;

/** The requests to one library, answered in the order they were made. */
interface Line {
  last: Promise<unknown>;
  /** Changes on their way. Reads do not count: they bring nothing along. */
  changes: number;
}

type Outcome = "done" | "left" | { failure: unknown };

/**
 * A paired library that no newer ZAM has opened yet has no habit tables, and a
 * team library has no habits. There is nothing to show, and nothing is wrong.
 */
function hasNoHabits(failure: unknown): boolean {
  if (failure instanceof HabitRuleError) return failure.code === "team_library";
  return failure instanceof Error && /no such table/i.test(failure.message);
}

/** One line of plain text: a paste can bring line breaks and tabs along. */
function oneLine(text: string): string {
  return text.replace(/\s+/gu, " ").trim();
}

function withTick(habit: HabitToday, on: HabitDay, day: string): HabitToday {
  const done = habit.week.find((entry) => entry.day === day)?.state !== "done";
  return {
    ...habit,
    done: day === on.day ? done : habit.done,
    week: habit.week.map((entry) =>
      entry.day === day
        ? {
            day,
            state: done ? "done" : "open",
            done_by: done ? "check" : null,
          }
        : entry,
    ),
  };
}

export function createHabitsController(
  deps: HabitsControllerDeps,
): HabitsController {
  const { source } = deps;
  /** On screen, with changes the kernel has not confirmed yet. */
  let day: HabitDay | null = null;
  /** The kernel's last answer. */
  let stored: HabitDay | null = null;
  let place: Place = HOME;
  /** A change is being saved that must not be sent twice or walked away from. */
  let busy = false;
  let armed = false;
  let moved: { title: string; place: number } | null = null;
  let failed = false;
  let failure: Failure | null = null;
  let justDismissed = false;
  let count = 0;
  /** The number of the last saved change to one thing, such as the order. */
  let settled = new Map<string, number>();
  // Replaced when another library opens: what still waits in the old line
  // must neither run on the new library nor paint the old one.
  let line: Line = { last: Promise.resolve(), changes: 0 };

  const find = (on: HabitDay, id: string): Habit | undefined =>
    [...on.habits, ...on.paused].find((habit) => habit.id === id);

  function state(): HabitsState {
    if (!deps.shown.get()) return { view: "hidden", justDismissed };
    // Told where it happened: in a form it would read as if that had failed.
    const error = failure?.at === nameOf(place) ? failure.text : null;
    // Two places need no day: what is typed there outlasts midnight.
    if (place.at === "choose") {
      return {
        view: "choose",
        suggestions: HABIT_STARTERS.map((s) => suggestion(s, deps.locale())),
        busy,
        error,
      };
    }
    if (place.at === "form") {
      return {
        view: "form",
        habitId: place.id,
        draft: place.draft,
        busy,
        error,
      };
    }
    if (!day) {
      return failed ? { view: "failed" } : { view: "hidden", justDismissed };
    }
    if (place.at === "manage") {
      const suggestions = habitSuggestions(day, deps.locale());
      return { view: "manage", day, suggestions, moved, busy, error };
    }
    const habit = place.at === "habit" ? find(day, place.id) : undefined;
    if (habit) {
      return {
        view: "habit",
        habit,
        week: day.habits.find((entry) => entry.id === habit.id)?.week ?? null,
        lesson: habitStarter(habit.starter_id)?.lesson ?? null,
        armed,
        busy,
        error,
      };
    }
    if (day.habits.length === 0) return { view: "offer" };
    return { view: "list", day, error };
  }

  /** The place is gone with its habit. A message about that comes along. */
  function retreat(from: Place & { back: Place }): void {
    place = from.back;
    if (failure?.at === nameOf(from)) {
      failure = { ...failure, at: nameOf(place) };
    }
  }

  function paint(): void {
    // The open habit was deleted, here or on another device.
    if (place.at === "habit" && day && !find(day, place.id)) retreat(place);
    deps.paint(state());
  }

  function go(to: Place): void {
    // Read where it stood, so it is done with.
    if (failure?.at === nameOf(place)) failure = null;
    place = to;
    armed = false;
    moved = null;
    paint();
  }

  /**
   * One request after the other, so quick taps reach the kernel in the order
   * they were made. While another change is on its way an answer stays off the
   * screen: it does not know the later taps yet.
   */
  async function run(
    request: () => Promise<HabitDay>,
    isChange: boolean,
  ): Promise<Outcome> {
    const mine = line;
    if (isChange) mine.changes += 1;
    const answer = mine.last.then(() => (mine === line ? request() : null));
    mine.last = answer.catch(() => {});
    let after: HabitDay | null = null;
    let problem: { failure: unknown } | null = null;
    try {
      after = await answer;
    } catch (cause) {
      problem = { failure: cause };
    }
    if (isChange) mine.changes -= 1;
    if (mine !== line || (!after && !problem)) return "left";
    if (after) stored = after;
    // An answer can come after the night it was asked in. It must not bring
    // back a day that is over.
    if (mine.changes === 0 && (after || isChange)) {
      if (stored && !isHabitDayOver(stored)) {
        day = stored;
        tellReminder(day);
      } else if (problem) day = null;
    }
    return problem ?? "done";
  }

  /** A habit that is hidden here is no reason for a reminder either. */
  function tellReminder(on: HabitDay | null): void {
    const open = on?.habits.some((habit) => !habit.done) ?? false;
    deps.habitOpen(open && deps.shown.get());
  }

  /** Whether there is nothing to show because nothing could be read. */
  function noteRead(outcome: "done" | { failure: unknown }): void {
    failed = outcome !== "done" && !hasNoHabits(outcome.failure);
  }

  async function refresh(): Promise<void> {
    justDismissed = false;
    armed = false;
    if (deps.shown.get()) {
      // Yesterday's ticks must not pass for today's, and a tap on them would
      // change yesterday. Better nothing until the new day is read.
      if (day && isHabitDayOver(day)) {
        day = null;
        stored = null;
        failed = false;
        failure = null;
      }
      paint();
      const outcome = await run(() => source.read(), false);
      if (outcome === "left") return;
      // With a list of today on screen a failure stays silent: a phone that
      // wakes up may not have its network yet.
      noteRead(outcome);
      if (outcome === "done") failure = null;
      // No network says nothing about habits, but a library without any does.
      else if (hasNoHabits(outcome.failure)) tellReminder(null);
    } else {
      tellReminder(null);
    }
    paint();
  }

  /**
   * A change that shows at once. After a failure the screen goes back to what
   * is stored. `what` names the thing that is set: once a later change to it
   * was saved, an earlier failure is no news any more.
   */
  async function change(
    what: string,
    request: () => Promise<HabitDay>,
  ): Promise<Outcome> {
    const number = ++count;
    const from = nameOf(place);
    armed = false;
    failure = null;
    paint();
    const outcome = await run(request, true);
    if (outcome === "left") return outcome;
    if (outcome === "done") {
      settled.set(what, number);
    } else {
      const again = await run(() => source.read(), false);
      if (again === "left") return again;
      noteRead(again);
      moved = null;
      if ((settled.get(what) ?? 0) < number) {
        failure = { text: deps.errorMessage(outcome.failure), at: from };
      }
    }
    paint();
    return outcome;
  }

  /** A change that shows once it is saved, and then goes on to `next`. */
  async function submit(
    request: () => Promise<HabitDay>,
    next: Place = place,
  ): Promise<void> {
    if (busy) return;
    busy = true;
    moved = null;
    const outcome = await change("submit", request);
    // Another library is open, and `forget` has cleaned up.
    if (outcome === "left") return;
    busy = false;
    if (outcome === "done") place = next;
    // Someone deleted the habit whose texts were just sent.
    if (place.at === "form" && place.id && day && !find(day, place.id)) {
      retreat(place);
    }
    paint();
  }

  return {
    refresh,
    forget() {
      line = { last: Promise.resolve(), changes: 0 };
      settled = new Map();
      day = null;
      stored = null;
      busy = false;
      failed = false;
      failure = null;
      justDismissed = false;
      go(HOME);
    },
    async tick(habitId, on) {
      const shown = day;
      if (!shown || busy) return;
      // The day on screen, not the clock: a tap just after midnight belongs
      // to the list the learner is looking at.
      const target = on ?? shown.day;
      const entry = shown.habits
        .find((habit) => habit.id === habitId)
        ?.week.find((candidate) => candidate.day === target);
      // What the review log ticked is not the learner's to take back.
      if (!entry || entry.state === "before" || entry.done_by === "reviews") {
        return;
      }
      day = {
        ...shown,
        habits: shown.habits.map((habit) =>
          habit.id === habitId ? withTick(habit, shown, target) : habit,
        ),
      };
      await change(`tick ${habitId} ${target}`, () =>
        source.tick(habitId, target, entry.state !== "done"),
      );
    },
    async hardDay(short) {
      if (!day) return;
      day = { ...day, short_day: short };
      await change("hard day", () => source.hardDay(short));
    },

    open() {
      if (!day || place.at !== "home") return;
      const first = day.habits.length === 0 && day.paused.length === 0;
      go(first ? { at: "choose" } : MANAGE);
    },
    openHabit(habitId) {
      if (busy || (place.at !== "home" && place.at !== "manage")) return;
      go({ at: "habit", id: habitId, back: place });
    },
    openTexts() {
      if (busy || !day || place.at !== "habit") return;
      const habit = find(day, place.id);
      if (!habit) return;
      const draft = {
        title: habit.title,
        cue: habit.cue,
        shortForm: habit.short_form,
      };
      go({ at: "form", id: habit.id, draft, back: place });
    },
    openNew() {
      if (busy || !day || place.at !== "manage") return;
      // Said before three fields are filled in for nothing.
      if (day.habits.length >= MAX_ACTIVE_HABITS) {
        const full = new HabitRuleError("too_many", "No room for another one");
        failure = { text: deps.errorMessage(full), at: nameOf(place) };
        paint();
        return;
      }
      const draft = { title: "", cue: "", shortForm: "" };
      go({ at: "form", id: null, draft, back: MANAGE });
    },
    back() {
      // A save on its way cannot be called back, so it is not pretended.
      if (busy) return;
      go(place.at === "habit" || place.at === "form" ? place.back : HOME);
    },

    async choose(starterIds) {
      if (place.at !== "choose") return;
      // Nothing fits: the whole list has room for a habit of their own.
      if (starterIds.length === 0) {
        if (!busy) go(MANAGE);
        return;
      }
      await submit(() => source.adopt(starterIds), HOME);
    },
    async adopt(starterId) {
      if (place.at !== "manage") return;
      await submit(() => source.adopt([starterId]));
    },
    async move(habitId, by) {
      if (busy || !day || place.at !== "manage") return;
      const habits = [...day.habits];
      const from = habits.findIndex((habit) => habit.id === habitId);
      const to = from + by;
      if (from < 0 || to < 0 || to >= habits.length) return;
      const [habit] = habits.splice(from, 1);
      habits.splice(to, 0, habit);
      day = { ...day, habits };
      moved = { title: habit.title, place: to + 1 };
      const order = habits.map((entry) => entry.id);
      await change("order", () => source.order(order));
    },
    async save(draft) {
      if (busy || place.at !== "form") return;
      const { id, back, draft: opened } = place;
      const text: HabitDraft = {
        title: oneLine(draft.title),
        cue: oneLine(draft.cue),
        shortForm: oneLine(draft.shortForm),
      };
      if (id === null) {
        await submit(() => source.create(text), back);
        return;
      }
      // Only what the learner changed: another device may have changed the
      // rest since the form was opened.
      const changed: Partial<HabitDraft> = {};
      for (const field of ["title", "cue", "shortForm"] as const) {
        if (text[field] !== opened[field]) changed[field] = text[field];
      }
      if (Object.keys(changed).length === 0) go(back);
      else await submit(() => source.edit(id, changed), back);
    },
    async setPaused(paused) {
      if (place.at !== "habit") return;
      const { id } = place;
      await submit(() => (paused ? source.pause(id) : source.resume(id)));
    },
    async remove() {
      if (busy || place.at !== "habit") return;
      const { id, back } = place;
      if (!armed) {
        armed = true;
        failure = null;
        paint();
        return;
      }
      await submit(() => source.remove(id), back);
    },

    dismiss() {
      deps.shown.set(false);
      justDismissed = true;
      paint();
    },
    async setShown(on) {
      deps.shown.set(on);
      if (!busy) go(HOME);
      await refresh();
    },
  };
}

// ── Words ────────────────────────────────────────────────────────────────────

export interface HabitsText {
  t(key: string): string;
  tf(key: string, params: Record<string, string | number>): string;
  locale(): Locale;
}

/** A failed change in the learner's language. */
export function habitError(
  error: unknown,
  { t, tf }: Pick<HabitsText, "t" | "tf">,
): string {
  if (error instanceof HabitRuleError) {
    if (error.code === "too_many") {
      return tf("habits_too_many", { max: MAX_ACTIVE_HABITS });
    }
    if (error.code === "text") {
      return tf("habits_text", { max: HABIT_TEXT_MAX });
    }
    // Every other rule can only refuse a tap here when another device changed
    // the habit meanwhile. The list on screen is current again by then.
    return t("habits_outdated");
  }
  return tf("habits_failed", {
    error: error instanceof Error ? error.message : t("habits_failed_unknown"),
  });
}

export interface HabitRow {
  id: string;
  cue: string;
  text: string;
  week: HabitDayState[];
  /** "5 von 7 Tagen", or who ticked it. Empty before the first counted day. */
  note: string;
  done: boolean;
  locked: boolean;
}

export function habitRow(
  habit: HabitToday,
  shortDay: boolean,
  { t, tf }: HabitsText,
): HabitRow {
  const days = habit.counted_days;
  const notes = [
    days === 0
      ? ""
      : days === 1
        ? tf("habits_days_one", { done: habit.done_days })
        : tf("habits_days", { done: habit.done_days, days }),
    habit.done_by === "reviews" ? t("habits_by_reviews") : "",
  ];
  return {
    id: habit.id,
    cue: habit.cue,
    text: (shortDay && habit.short_form) || habit.title,
    week: habit.week.map((entry) => entry.state),
    note: notes.filter(Boolean).join(" · "),
    done: habit.done,
    locked: habit.done_by === "reviews",
  };
}

/** A calendar day in words; it has no time and so no time zone. */
export function dayWords(
  day: string,
  locale: Locale,
  format: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat(locale, { ...format, timeZone: "UTC" }).format(
    new Date(`${day}T00:00:00Z`),
  );
}

/** "Warum hilft das?", with the lesson's language where it is another one. */
export function whyWords(
  lesson: HabitLesson,
  { t, tf, locale }: HabitsText,
): string {
  if (lesson.language === locale()) return t("habits_why");
  const names = new Intl.DisplayNames([locale()], { type: "language" });
  return tf("habits_why_in", {
    language: names.of(lesson.language) ?? lesson.language,
  });
}
