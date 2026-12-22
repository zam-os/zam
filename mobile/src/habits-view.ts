/**
 * The habits on the "Heute" tab (ADR 2026-12-22; plan phase 2).
 *
 * Three pieces. The *source* is the kernel on Mobile's own database. The
 * *controller* knows what is on screen and is free of DOM, so its rules are
 * tested. The *painter* turns a state into elements and nothing else.
 *
 * The kernel answers every tap with the whole day. Nothing here works out a
 * day, a count or a limit; before the answer arrives only the tick itself
 * changes, because a server database can take a moment.
 */

import type { Database } from "../../src/kernel/db/types.js";
import {
  adoptHabitStarters,
  getHabitDay,
  type HabitDay,
  type HabitDayState,
  HabitRuleError,
  type HabitToday,
  MAX_ACTIVE_HABITS,
  pauseHabit,
  setHabitCheck,
  setShortDay,
} from "../../src/kernel/habits/habit.js";
import {
  HABIT_STARTERS,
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

export interface HabitsSource {
  read(): Promise<HabitDay>;
  /** Exactly these starters are active afterwards; own habits stay. */
  choose(starterIds: readonly string[]): Promise<HabitDay>;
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
    async choose(starterIds) {
      const me = learner();
      const { habits } = await getHabitDay(db, me);
      for (const habit of habits) {
        if (habit.starter_id && !starterIds.includes(habit.starter_id)) {
          await pauseHabit(db, { ...me, habitId: habit.id });
        }
      }
      return adoptHabitStarters(db, { ...me, starterIds, locale: locale() });
    },
    tick: async (habitId, day, done) =>
      setHabitCheck(db, { ...learner(), habitId, day, done }),
    hardDay: async (short) => setShortDay(db, { ...learner(), short }),
  };
}

// ── What is on screen ────────────────────────────────────────────────────────

export interface HabitChoice {
  id: string;
  cue: string;
  title: string;
  shortForm: string;
  checked: boolean;
}

export type HabitsState =
  /** Switched off, no learner yet, or a library without habits. */
  | { view: "hidden"; justDismissed: boolean }
  | { view: "offer" }
  | {
      view: "choose";
      /** Where it was opened, and where it is shown. */
      from: "offer" | "list";
      choices: HabitChoice[];
      error: string | null;
    }
  | { view: "list"; day: HabitDay; error: string | null };

/** What the chooser offers: the learner's own wording where they have one. */
export function habitChoices(day: HabitDay, locale: Locale): HabitChoice[] {
  const none = day.habits.length === 0;
  return HABIT_STARTERS.map((starter) => {
    const text = habitStarterText(starter, locale);
    const active = day.habits.find((h) => h.starter_id === starter.id);
    const own =
      active ?? day.paused.find((h) => h.starter_id === starter.id) ?? text;
    return {
      id: starter.id,
      cue: own.cue,
      title: own.title,
      shortForm: own.short_form,
      checked: none ? starter.preselected : active !== undefined,
    };
  });
}

export interface HabitsControllerDeps {
  source: HabitsSource;
  locale(): Locale;
  paint(state: HabitsState): void;
  errorMessage(error: unknown): string;
  /** Whether this device shows habits at all. */
  shown: { get(): boolean; set(on: boolean): void };
}

export interface HabitsController {
  /** Read again: the tab or the app came into view, or a review ended. */
  refresh(): Promise<void>;
  /** Another library is about to open; nothing of this one may stay. */
  forget(): void;
  openChooser(): void;
  closeChooser(): void;
  choose(starterIds: readonly string[]): Promise<void>;
  tick(habitId: string): Promise<void>;
  hardDay(short: boolean): Promise<void>;
  /** "Nicht jetzt": hide the habits here and say where they went. */
  dismiss(): void;
  setShown(on: boolean): Promise<void>;
}

export function createHabitsController(
  deps: HabitsControllerDeps,
): HabitsController {
  const { source } = deps;
  /** On screen, with ticks the kernel has not confirmed yet. */
  let day: HabitDay | null = null;
  /** The kernel's last answer. */
  let stored: HabitDay | null = null;
  let choosing: { from: "offer" | "list"; choices: HabitChoice[] } | null =
    null;
  let error: string | null = null;
  let justDismissed = false;

  // One request after the other, so quick taps reach the kernel in the order
  // they were made. Only the last answer is painted: an earlier one does not
  // know the later taps yet.
  let queue: Promise<unknown> = Promise.resolve();
  let waiting = 0;

  function state(): HabitsState {
    if (!deps.shown.get() || !day) return { view: "hidden", justDismissed };
    if (choosing) return { view: "choose", ...choosing, error };
    if (day.habits.length === 0) return { view: "offer" };
    return { view: "list", day, error };
  }

  const paint = (): void => deps.paint(state());

  async function run(request: () => Promise<HabitDay>): Promise<boolean> {
    waiting += 1;
    const mine = queue.then(request);
    queue = mine.catch(() => {});
    try {
      stored = await mine;
      if (waiting === 1) {
        day = stored;
        paint();
      }
      return true;
    } catch (failure) {
      error = deps.errorMessage(failure);
      return false;
    } finally {
      waiting -= 1;
    }
  }

  /**
   * A read nobody asked for fails silently. A phone that wakes up may not have
   * its network yet, and the list stays. A paired library that no newer ZAM
   * has opened has no habit tables, and there is nothing to show.
   */
  async function read(): Promise<void> {
    if (await run(() => source.read())) return;
    error = null;
    paint();
  }

  /** After a failed change the screen goes back to what is stored. */
  async function change(request: () => Promise<HabitDay>): Promise<boolean> {
    error = null;
    paint();
    if (await run(request)) return true;
    const reason = error;
    if (!(await run(() => source.read()))) day = stored;
    error = reason;
    paint();
    return false;
  }

  return {
    async refresh() {
      justDismissed = false;
      if (!deps.shown.get()) {
        paint();
        return;
      }
      await read();
    },
    forget() {
      day = null;
      stored = null;
      choosing = null;
      error = null;
      paint();
    },
    openChooser() {
      if (!day) return;
      choosing = {
        from: day.habits.length === 0 ? "offer" : "list",
        choices: habitChoices(day, deps.locale()),
      };
      error = null;
      paint();
    },
    closeChooser() {
      choosing = null;
      error = null;
      paint();
    },
    async choose(starterIds) {
      if (!choosing) return;
      const open = choosing;
      // Keep the marks on screen should the change fail.
      choosing = {
        from: open.from,
        choices: open.choices.map((choice) => ({
          ...choice,
          checked: starterIds.includes(choice.id),
        })),
      };
      if (await change(() => source.choose(starterIds))) {
        choosing = null;
        paint();
      }
    },
    async tick(habitId) {
      const shown = day;
      const habit = shown?.habits.find((entry) => entry.id === habitId);
      // What the review log ticked is not the learner's to take back.
      if (!shown || !habit || habit.done_by === "reviews") return;
      const done = !habit.done;
      day = {
        ...shown,
        habits: shown.habits.map((entry) =>
          entry.id === habitId ? { ...entry, done } : entry,
        ),
      };
      // The day on screen, not the clock: a tap just after midnight belongs
      // to the list the learner is looking at.
      await change(() => source.tick(habitId, shown.day, done));
    },
    async hardDay(short) {
      if (!day) return;
      day = { ...day, short_day: short };
      await change(() => source.hardDay(short));
    },
    dismiss() {
      deps.shown.set(false);
      justDismissed = true;
      paint();
    },
    async setShown(on) {
      deps.shown.set(on);
      justDismissed = false;
      choosing = null;
      error = null;
      if (on) await read();
      else paint();
    },
  };
}

// ── Words ────────────────────────────────────────────────────────────────────

export interface HabitsText {
  t(key: string): string;
  tf(key: string, params: Record<string, string | number>): string;
}

/** A failed change in the learner's language. */
export function habitError(error: unknown, { t, tf }: HabitsText): string {
  if (error instanceof HabitRuleError && error.code === "too_many") {
    return tf("habits_too_many", { max: MAX_ACTIVE_HABITS });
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

// ── Painter ──────────────────────────────────────────────────────────────────

export interface HabitsElements {
  /** The learner's habits, at the top of the tab. */
  section: HTMLElement;
  adjust: HTMLButtonElement;
  list: HTMLUListElement;
  hardDay: HTMLInputElement;
  body: HTMLElement;
  status: HTMLElement;
  /** Below the cards: nobody has to pass an offer to reach their review. */
  offer: HTMLElement;
  offerOpen: HTMLButtonElement;
  offerDismiss: HTMLButtonElement;
  dismissed: HTMLElement;
  /** One form, moved to where it was opened. */
  chooser: HTMLFormElement;
  chooserTitle: HTMLElement;
  chooserList: HTMLUListElement;
  chooserStatus: HTMLElement;
  chooserCancel: HTMLButtonElement;
}

const SVG = "http://www.w3.org/2000/svg";

function span(className: string, text = ""): HTMLSpanElement {
  const node = document.createElement("span");
  node.className = className;
  node.textContent = text;
  return node;
}

function checkMark(): HTMLSpanElement {
  const mark = span("habit-tick");
  mark.setAttribute("aria-hidden", "true");
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  const path = document.createElementNS(SVG, "path");
  path.setAttribute("d", "M6.5 12.5l3.6 3.6 7.4-8");
  svg.append(path);
  mark.append(svg);
  return mark;
}

interface RowElements {
  button: HTMLButtonElement;
  cue: HTMLElement;
  text: HTMLElement;
  dots: HTMLElement;
  note: HTMLElement;
}

function createRow(onTap: () => void): { item: HTMLLIElement } & RowElements {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "row habit";
  button.setAttribute("role", "checkbox");
  button.addEventListener("click", onTap);
  const words = span("row-text");
  const cue = span("t-footnote");
  const text = span("habit-text");
  const week = span("habit-week");
  const dots = span("habit-dots");
  dots.setAttribute("aria-hidden", "true");
  const note = span("t-footnote");
  week.append(dots, note);
  words.append(cue, text, week);
  button.append(checkMark(), words);
  item.append(button);
  return { item, button, cue, text, dots, note };
}

function updateRow(elements: RowElements, row: HabitRow): void {
  const { button, cue, text, dots, note } = elements;
  button.setAttribute("aria-checked", String(row.done));
  if (row.locked) button.setAttribute("aria-disabled", "true");
  else button.removeAttribute("aria-disabled");
  cue.textContent = row.cue;
  cue.hidden = row.cue === "";
  text.textContent = row.text;
  note.textContent = row.note;
  dots.replaceChildren(...row.week.map((state) => span(`habit-dot ${state}`)));
}

export function createHabitsPainter(
  els: HabitsElements,
  words: HabitsText,
  controller: () => HabitsController,
): (state: HabitsState) => void {
  const { t } = words;
  // Rows are kept and updated: replacing the button under a finger would
  // throw VoiceOver and the keyboard back to the top of the page.
  let rows = new Map<string, RowElements>();
  let previous: HabitsState["view"] = "hidden";

  els.adjust.addEventListener("click", () => controller().openChooser());
  els.offerOpen.addEventListener("click", () => controller().openChooser());
  els.offerDismiss.addEventListener("click", () => controller().dismiss());
  els.hardDay.addEventListener(
    "change",
    () => void controller().hardDay(els.hardDay.checked),
  );
  els.chooserCancel.addEventListener("click", () =>
    controller().closeChooser(),
  );
  els.chooser.addEventListener("submit", (event) => {
    event.preventDefault();
    const checked = els.chooserList.querySelectorAll<HTMLInputElement>(
      "input[type=checkbox]:checked",
    );
    void controller().choose([...checked].map((input) => input.value));
  });

  function paintList(day: HabitDay): void {
    const next = day.habits.map((habit) =>
      habitRow(habit, day.short_day, words),
    );
    if (next.map((row) => row.id).join() !== [...rows.keys()].join()) {
      rows = new Map();
      els.list.replaceChildren(
        ...next.map((row) => {
          const { item, ...elements } = createRow(
            () => void controller().tick(row.id),
          );
          rows.set(row.id, elements);
          return item;
        }),
      );
    }
    for (const row of next) {
      const elements = rows.get(row.id);
      if (elements) updateRow(elements, row);
    }
    els.hardDay.checked = day.short_day;
  }

  function paintChoices(choices: HabitChoice[]): void {
    els.chooserList.replaceChildren(
      ...choices.map((choice) => {
        const item = document.createElement("li");
        const label = document.createElement("label");
        label.className = "row habit";
        const input = document.createElement("input");
        input.type = "checkbox";
        input.className = "sr-only";
        input.value = choice.id;
        input.checked = choice.checked;
        const text = span("row-text");
        text.append(
          span("t-footnote", choice.cue),
          span("habit-text", choice.title),
          span(
            "t-footnote",
            words.tf("habits_short_form", { text: choice.shortForm }),
          ),
        );
        label.append(input, checkMark(), text);
        item.append(label);
        return item;
      }),
    );
  }

  return (state) => {
    const choosing = state.view === "choose";
    const inSection =
      state.view === "list" || (choosing && state.from === "list");
    els.section.hidden = !inSection;
    els.body.hidden = choosing;
    els.adjust.hidden = choosing;
    els.offer.hidden = !(
      state.view === "offer" ||
      (choosing && state.from === "offer")
    );
    for (const child of els.offer.children) {
      if (child !== els.chooser) (child as HTMLElement).hidden = choosing;
    }
    els.chooser.hidden = !choosing;
    els.dismissed.hidden = !(state.view === "hidden" && state.justDismissed);

    if (state.view === "list") {
      paintList(state.day);
      const finished = state.day.habits.every((habit) => habit.done);
      els.status.classList.toggle("error", state.error !== null);
      els.status.textContent =
        state.error ?? (finished ? t("habits_all_done") : "");
    }
    if (choosing) {
      const host = state.from === "list" ? els.section : els.offer;
      if (els.chooser.parentElement !== host) host.append(els.chooser);
      els.chooserStatus.classList.toggle("error", state.error !== null);
      els.chooserStatus.textContent = state.error ?? "";
      // Painted once per opening, so a repaint cannot undo a mark.
      if (previous !== "choose") {
        paintChoices(state.choices);
        els.chooserTitle.focus();
        els.chooser.scrollIntoView({ block: "nearest" });
      }
    }
    // Closing the form must not drop the focus to the top of the page.
    if (previous === "choose" && state.view === "list") els.adjust.focus();
    if (previous === "choose" && state.view === "offer") els.offerOpen.focus();
    previous = state.view;
  };
}
