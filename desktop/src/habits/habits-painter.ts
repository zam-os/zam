/**
 * The elements of the habits and cleaning plan on "Heute". What is shown is
 * decided in `habits-view.ts`; this file only turns that state into the page
 * and taps into calls. Phone and Studio have the same ids and classes in their
 * `index.html`, each with its own styles.
 *
 * Elements are kept and updated. Replacing the button under a finger would
 * throw VoiceOver and the keyboard back to the top of the page. For the same
 * reason the focus moves along whenever one part of the section makes way for
 * another.
 */

import {
  HABIT_TEXT_MAX,
  type HabitWeekDay,
  REVIEWS_HABIT_CARDS,
  type ShownHabit,
  selectTodayChores,
  weekStartOf,
} from "../../../src/kernel/habits/habit.js";
import type { HabitRhythm } from "../../../src/kernel/habits/starters.js";
import {
  type ChooserKind,
  dayWords,
  type HabitRow,
  type HabitSuggestion,
  type HabitsController,
  type HabitsState,
  type HabitsText,
  habitRow,
  rhythmWords,
  whyWords,
} from "./habits-view.js";

function byId<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`missing element #${id}`);
  return node as T;
}

/** Everything the painter needs of the page. */
export function habitsElements() {
  return {
    /** At the top of the tab: the list, and what opens in its place. */
    section: byId("habits"),
    head: byId("habits-head"),
    adjust: byId<HTMLButtonElement>("habits-adjust"),
    body: byId("habits-body"),
    list: byId("habits-list"),
    chores: byId("habits-chores"),
    choresTitle: byId("habits-chores-title"),
    choresSummary: byId("habits-chores-summary"),
    choresNote: byId("habits-chores-note"),
    choresList: byId("habits-chores-list"),
    choresToggle: byId<HTMLButtonElement>("habits-chores-toggle"),
    hardDay: byId<HTMLInputElement>("habits-hard-day"),
    status: byId("habits-status"),

    /** Below the cards: nobody has to pass an offer to reach their review. */
    offer: byId("habits-offer"),
    offerText: byId("habits-offer-text"),
    offerHeading: byId("habits-offer-heading"),
    offerBody: byId("habits-offer-body"),
    offerOpen: byId<HTMLButtonElement>("habits-offer-open"),
    offerCleaning: byId<HTMLButtonElement>("habits-offer-cleaning"),
    offerDismiss: byId<HTMLButtonElement>("habits-offer-dismiss"),
    dismissed: byId("habits-dismissed"),
    failed: byId("habits-failed"),
    retry: byId<HTMLButtonElement>("habits-retry"),

    chooser: byId<HTMLFormElement>("habits-chooser"),
    chooserTitle: byId("habits-chooser-title"),
    chooserHint: byId("habits-chooser-hint"),
    chooserList: byId("habits-chooser-list"),
    chooserStatus: byId("habits-chooser-status"),
    chooserSave: byId<HTMLButtonElement>("habits-chooser-save"),
    chooserCancel: byId<HTMLButtonElement>("habits-chooser-cancel"),

    manage: byId("habits-manage"),
    manageTitle: byId("habits-manage-title"),
    manageStatus: byId("habits-manage-status"),
    moved: byId("habits-moved"),
    activeDailyTitle: byId("habits-active-daily-title"),
    active: byId("habits-active"),
    activeWeeklyGroup: byId("habits-active-weekly-group"),
    activeWeekly: byId("habits-active-weekly"),
    activeMonthlyGroup: byId("habits-active-monthly-group"),
    activeMonthly: byId("habits-active-monthly"),
    own: byId<HTMLButtonElement>("habits-own"),
    pausedGroup: byId("habits-paused-group"),
    paused: byId("habits-paused"),
    suggestedGroup: byId("habits-suggested-group"),
    suggested: byId("habits-suggested"),
    manageDone: byId<HTMLButtonElement>("habits-manage-done"),

    habit: byId("habits-habit"),
    habitBack: byId<HTMLButtonElement>("habits-habit-back"),
    habitRhythm: byId("habits-habit-rhythm"),
    habitCue: byId("habits-habit-cue"),
    habitTitle: byId("habits-habit-title"),
    habitShort: byId("habits-habit-short"),
    habitPaused: byId("habits-habit-paused"),
    week: byId("habits-week"),
    weekTitle: byId("habits-week-title"),
    weekHint: byId("habits-week-hint"),
    days: byId("habits-days"),
    weekReviews: byId("habits-week-reviews"),
    habitStatus: byId("habits-habit-status"),
    why: byId<HTMLAnchorElement>("habits-why"),
    texts: byId<HTMLButtonElement>("habits-texts"),
    pause: byId<HTMLButtonElement>("habits-pause"),
    remove: byId<HTMLButtonElement>("habits-remove"),

    form: byId<HTMLFormElement>("habits-form"),
    formTitle: byId("habits-form-title"),
    rhythmGroup: byId("habits-field-rhythm"),
    rhythmDaily: byId<HTMLInputElement>("habits-rhythm-daily"),
    rhythmWeekly: byId<HTMLInputElement>("habits-rhythm-weekly"),
    rhythmMonthly: byId<HTMLInputElement>("habits-rhythm-monthly"),
    fieldTitle: byId<HTMLInputElement>("habits-field-title"),
    fieldCue: byId<HTMLInputElement>("habits-field-cue"),
    fieldShort: byId<HTMLInputElement>("habits-field-short"),
    formStatus: byId("habits-form-status"),
    formSave: byId<HTMLButtonElement>("habits-form-save"),
    formCancel: byId<HTMLButtonElement>("habits-form-cancel"),
  };
}

export type HabitsElements = ReturnType<typeof habitsElements>;

// ── Building blocks ──────────────────────────────────────────────────────────

const SVG = "http://www.w3.org/2000/svg";
const CHECK = "M6.5 12.5l3.6 3.6 7.4-8";
const UP = "M6 14.5l6-6 6 6";
const DOWN = "M6 9.5l6 6 6-6";
const PLUS = "M12 5.5v13M5.5 12h13";
const CHEVRON = "M9 5.5l6.5 6.5L9 18.5";

function icon(path: string): SVGSVGElement {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const line = document.createElementNS(SVG, "path");
  line.setAttribute("d", path);
  svg.append(line);
  return svg;
}

function span(className: string, text = ""): HTMLSpanElement {
  const node = document.createElement("span");
  node.className = className;
  node.textContent = text;
  return node;
}

/** A line that is not there when there is nothing to say. */
function setText(node: HTMLElement, text: string): void {
  node.textContent = text;
  node.hidden = text === "";
}

function checkMark(): HTMLSpanElement {
  const mark = span("habit-tick");
  mark.setAttribute("aria-hidden", "true");
  mark.append(icon(CHECK));
  return mark;
}

function button(className: string, onTap: () => void): HTMLButtonElement {
  const node = document.createElement("button");
  node.type = "button";
  node.className = className;
  node.addEventListener("click", onTap);
  return node;
}

/** Not `disabled`, which would drop the focus. */
function setUnavailable(node: HTMLElement, unavailable: boolean): void {
  if (unavailable) node.setAttribute("aria-disabled", "true");
  else node.removeAttribute("aria-disabled");
}

/** Cue above, the habit, and a small line below it. */
function rowWords(): {
  node: HTMLSpanElement;
  set(cue: string, title: string, small: string): void;
} {
  const node = span("row-text");
  const cue = span("t-footnote");
  const title = span("");
  const small = span("t-footnote");
  node.append(cue, title, small);
  return {
    node,
    set(cueText, titleText, smallText) {
      setText(cue, cueText);
      title.textContent = titleText;
      setText(small, smallText);
    },
  };
}

interface Kept<T> {
  item: HTMLElement;
  /** What takes the focus for this entry. */
  main: HTMLElement;
  update(entry: T): void;
}

/** A list that keeps one element per entry, also when the order changes. */
function keptList<T extends { id: string }>(
  list: HTMLElement,
  create: (id: string) => Kept<T>,
): {
  paint(entries: readonly T[]): void;
  main(id: string): HTMLElement | null;
} {
  let kept = new Map<string, Kept<T>>();
  return {
    paint(entries) {
      const next = new Map(
        entries.map((entry) => [
          entry.id,
          kept.get(entry.id) ?? create(entry.id),
        ]),
      );
      const same = [...next.keys()].join() === [...kept.keys()].join();
      kept = next;
      for (const entry of entries) next.get(entry.id)?.update(entry);
      if (same) return;
      const focused = document.activeElement;
      list.replaceChildren(...[...next.values()].map((entry) => entry.item));
      // Moving an element takes the focus away from it.
      if (focused && list.contains(focused)) (focused as HTMLElement).focus();
    },
    main: (id) => kept.get(id)?.main ?? null,
  };
}

/** The parts that open in place of the list or the offer. */
function isPanel(view: HabitsState["view"]): boolean {
  return ["choose", "manage", "habit", "form"].includes(view);
}

// ── The painter ──────────────────────────────────────────────────────────────

export function createHabitsPainter(
  els: HabitsElements,
  words: HabitsText,
  controller: () => HabitsController,
): (state: HabitsState) => void {
  const { t, tf } = words;
  let previous: HabitsState = { view: "hidden", justDismissed: false };
  /** The suggestion just taken over; its row moves to the list above. */
  let adopted: string | null = null;

  els.adjust.addEventListener("click", () => controller().open());
  els.offerOpen.addEventListener("click", () => {
    if (previous.view === "list") controller().openCleaning();
    else controller().open();
  });
  els.offerCleaning.addEventListener("click", () =>
    controller().openCleaning(),
  );
  els.offerDismiss.addEventListener("click", () => {
    if (previous.view === "list") controller().dismissCleaning();
    else controller().dismiss();
  });
  els.choresToggle.addEventListener("click", () =>
    controller().toggleShowAllChores(),
  );
  els.retry.addEventListener("click", () => void controller().refresh());
  els.hardDay.addEventListener(
    "change",
    () => void controller().hardDay(els.hardDay.checked),
  );
  for (const back of [
    els.chooserCancel,
    els.manageDone,
    els.habitBack,
    els.formCancel,
  ]) {
    back.addEventListener("click", () => controller().back());
  }
  els.chooser.addEventListener("submit", (event) => {
    event.preventDefault();
    void controller().choose(marked());
  });
  els.own.addEventListener("click", () => controller().openNew());
  els.texts.addEventListener("click", () => controller().openTexts());
  els.pause.addEventListener("click", () => {
    if (previous.view === "habit") {
      void controller().setPaused(previous.week !== null);
    }
  });
  els.remove.addEventListener("click", () => void controller().remove());
  let selectedRhythm: HabitRhythm = "daily";
  for (const [radio, value] of [
    [els.rhythmDaily, "daily"],
    [els.rhythmWeekly, "weekly"],
    [els.rhythmMonthly, "monthly"],
  ] as const) {
    radio.addEventListener("change", () => {
      if (previous.view === "form" && previous.busy) {
        els.rhythmDaily.checked = selectedRhythm === "daily";
        els.rhythmWeekly.checked = selectedRhythm === "weekly";
        els.rhythmMonthly.checked = selectedRhythm === "monthly";
        return;
      }
      selectedRhythm = value;
    });
  }
  els.form.addEventListener("submit", (event) => {
    event.preventDefault();
    const creating = previous.view === "form" && previous.habitId === null;
    const rhythm: HabitRhythm = els.rhythmWeekly.checked
      ? "weekly"
      : els.rhythmMonthly.checked
        ? "monthly"
        : "daily";
    void controller().save({
      title: els.fieldTitle.value,
      cue: els.fieldCue.value,
      shortForm: els.fieldShort.value,
      ...(creating ? { rhythm } : {}),
    });
  });
  for (const field of [els.fieldTitle, els.fieldCue, els.fieldShort]) {
    field.maxLength = HABIT_TEXT_MAX;
  }

  // ── The list ───────────────────────────────────────────────────────────────

  function makeTickRows(list: HTMLElement) {
    return keptList<HabitRow>(list, (id) => {
      const item = document.createElement("li");
      const tick = button("row habit", () => void controller().tick(id));
      tick.setAttribute("role", "checkbox");
      const text = span("row-text");
      const cue = span("t-footnote");
      const title = span("");
      const week = span("habit-week");
      const dots = span("habit-dots");
      dots.setAttribute("aria-hidden", "true");
      const note = span("t-footnote");
      week.append(dots, note);
      text.append(cue, title, week);
      tick.append(checkMark(), text);
      const more = button("btn icon", () => controller().openHabit(id));
      more.textContent = "⋯";
      item.append(tick, more);
      return {
        item,
        main: more,
        update(row) {
          tick.setAttribute("aria-checked", String(row.done));
          setUnavailable(tick, row.locked);
          setText(cue, row.cue);
          title.textContent = row.text;
          note.textContent = row.note;
          dots.replaceChildren(
            ...row.week.map((state) => span(`habit-dot ${state}`)),
          );
          more.setAttribute(
            "aria-label",
            tf("habits_more", { title: row.text }),
          );
        },
      };
    });
  }

  const rows = makeTickRows(els.list);
  const choreRows = makeTickRows(els.choresList);

  function paintList(state: HabitsState & { view: "list" }): void {
    const { day, showAllChores, cleaningOffer, error } = state;
    const daily = day.habits.filter((habit) => habit.rhythm === "daily");
    els.list.hidden = daily.length === 0;
    rows.paint(daily.map((habit) => habitRow(habit, day.short_day, words)));

    const chores = selectTodayChores(day);
    els.chores.hidden = chores.all.length === 0;
    if (chores.all.length > 0) {
      const summaryParts: string[] = [];
      if (chores.weeklyTotal > 0) {
        summaryParts.push(
          tf("habits_cleaning_summary_week", {
            done: chores.weeklyDone,
            total: chores.weeklyTotal,
          }),
        );
      }
      if (chores.monthlyTotal > 0) {
        summaryParts.push(
          tf("habits_cleaning_summary_month", {
            done: chores.monthlyDone,
            total: chores.monthlyTotal,
          }),
        );
      }
      setText(els.choresSummary, summaryParts.join(" · "));

      const shownChores = showAllChores ? chores.all : chores.focus;
      choreRows.paint(
        shownChores.map((habit) => habitRow(habit, day.short_day, words)),
      );
      els.choresList.hidden = shownChores.length === 0;

      let noteText = "";
      if (day.short_day && !showAllChores) {
        noteText = t("habits_cleaning_wait");
      } else if (!showAllChores && shownChores.length === 0 && chores.allDone) {
        if (chores.weeklyTotal > 0 && chores.monthlyTotal > 0) {
          noteText = t("habits_cleaning_done");
        } else if (chores.weeklyTotal > 0) {
          noteText = t("habits_cleaning_done_week");
        } else {
          noteText = t("habits_cleaning_done_month");
        }
      }
      setText(els.choresNote, noteText);

      const needToggle = showAllChores || chores.hiddenCount > 0;
      els.choresToggle.hidden = !needToggle;
      els.choresToggle.setAttribute("aria-expanded", String(showAllChores));
      if (needToggle) {
        els.choresToggle.textContent = showAllChores
          ? t("habits_cleaning_show_less")
          : day.short_day
            ? t("habits_cleaning_show_anyway")
            : tf("habits_cleaning_show_all", { count: chores.all.length });
      }
    }

    els.hardDay.checked = day.short_day;
    const finishedDaily =
      daily.length > 0 && daily.every((habit) => habit.done);
    paintStatus(els.status, error, finishedDaily ? t("habits_all_done") : "");

    if (cleaningOffer) {
      els.offerHeading.textContent = t("habits_cleaning_offer_title");
      els.offerBody.textContent = t("habits_cleaning_offer_body");
      els.offerOpen.textContent = t("habits_offer_open");
      els.offerCleaning.hidden = true;
    }
  }

  function paintStatus(
    node: HTMLElement,
    error: string | null,
    otherwise = "",
  ): void {
    const text = error ?? otherwise;
    const news = error !== null && node.textContent !== text;
    node.classList.toggle("error", error !== null);
    node.textContent = text;
    // In a long list the tap can be far away from the message.
    if (news) node.scrollIntoView({ block: "nearest" });
  }

  // ── The first choice ───────────────────────────────────────────────────────

  /** The language and group the choices are painted in. */
  let choicesIn = "";
  let choicesKind: ChooserKind | null = null;

  const marked = (): string[] =>
    [
      ...els.chooserList.querySelectorAll<HTMLInputElement>(
        "input[type=checkbox]:checked",
      ),
    ].map((input) => input.value);

  const cueWithRhythm = (rhythm: HabitRhythm, cue: string): string =>
    rhythm === "daily"
      ? cue
      : [rhythmWords(rhythm, words), cue].filter(Boolean).join(" · ");

  /** Without `marks`, what ZAM recommends is marked. */
  function paintChoices(
    kind: ChooserKind,
    suggestions: readonly HabitSuggestion[],
    marks: readonly string[] | null,
  ): void {
    choicesIn = words.locale();
    choicesKind = kind;
    els.chooserList.replaceChildren(
      ...suggestions.map((choice) => {
        const item = document.createElement("li");
        const label = document.createElement("label");
        label.className = "row habit";
        const input = document.createElement("input");
        input.type = "checkbox";
        input.className = "sr-only";
        input.value = choice.id;
        input.checked = marks?.includes(choice.id) ?? choice.preselected;
        const text = rowWords();
        text.set(
          cueWithRhythm(choice.rhythm, choice.cue),
          choice.title,
          shortWords(choice.shortForm),
        );
        label.append(input, checkMark(), text.node);
        item.append(label);
        return item;
      }),
    );
  }

  const shortWords = (text: string): string =>
    text === "" ? "" : tf("habits_short_form", { text });

  // ── The whole list ─────────────────────────────────────────────────────────

  interface Movable extends ShownHabit {
    place: number;
    of: number;
  }

  function makeMovableList(list: HTMLElement) {
    return keptList<Movable>(list, (id) => {
      const item = document.createElement("li");
      const up = button("icon-btn", () => void controller().move(id, -1));
      const down = button("icon-btn", () => void controller().move(id, 1));
      up.append(icon(UP));
      down.append(icon(DOWN));
      const { open, set } = habitButton(id, false);
      item.append(up, down, open);
      return {
        item,
        main: open,
        update(habit) {
          const { title, place, of } = habit;
          set(habit);
          up.setAttribute("aria-label", tf("habits_up", { title }));
          down.setAttribute("aria-label", tf("habits_down", { title }));
          setUnavailable(up, place === 1);
          setUnavailable(down, place === of);
        },
      };
    });
  }

  const active = makeMovableList(els.active);
  const activeWeekly = makeMovableList(els.activeWeekly);
  const activeMonthly = makeMovableList(els.activeMonthly);

  const paused = keptList<ShownHabit>(els.paused, (id) => {
    const item = document.createElement("li");
    const { open, set } = habitButton(id, true);
    item.append(open);
    return { item, main: open, update: set };
  });

  /** Opens one habit. */
  function habitButton(
    id: string,
    showRhythm: boolean,
  ): {
    open: HTMLButtonElement;
    set(habit: ShownHabit): void;
  } {
    const open = button("row", () => controller().openHabit(id));
    const text = rowWords();
    const chevron = icon(CHEVRON);
    chevron.setAttribute("class", "habit-chevron");
    open.append(text.node, chevron);
    return {
      open,
      set: (habit) =>
        text.set(
          showRhythm ? cueWithRhythm(habit.rhythm, habit.cue) : habit.cue,
          habit.title,
          "",
        ),
    };
  }

  const suggested = keptList<HabitSuggestion>(els.suggested, (id) => {
    const item = document.createElement("li");
    const add = button("row habit-add", () => {
      adopted = id;
      void controller().adopt(id);
    });
    const text = rowWords();
    add.append(text.node, icon(PLUS));
    item.append(add);
    return {
      item,
      main: add,
      update({ rhythm, cue, title }) {
        text.set(cueWithRhythm(rhythm, cue), title, "");
        add.setAttribute("aria-label", tf("habits_add", { title }));
      },
    };
  });

  function paintManage(state: HabitsState & { view: "manage" }): void {
    const { day, suggestions, moved } = state;
    const daily = day.habits.filter((h) => h.rhythm === "daily");
    const weekly = day.habits.filter((h) => h.rhythm === "weekly");
    const monthly = day.habits.filter((h) => h.rhythm === "monthly");
    const hasChores = weekly.length > 0 || monthly.length > 0;

    const showDailyHeading = daily.length > 0 && hasChores;
    els.activeDailyTitle.hidden = !showDailyHeading;
    els.active.setAttribute(
      "aria-labelledby",
      showDailyHeading ? "habits-active-daily-title" : "habits-manage-title",
    );
    active.paint(
      daily.map((habit, index) => ({
        ...habit,
        place: index + 1,
        of: daily.length,
      })),
    );
    els.active.hidden = daily.length === 0;

    activeWeekly.paint(
      weekly.map((habit, index) => ({
        ...habit,
        place: index + 1,
        of: weekly.length,
      })),
    );
    els.activeWeeklyGroup.hidden = weekly.length === 0;

    activeMonthly.paint(
      monthly.map((habit, index) => ({
        ...habit,
        place: index + 1,
        of: monthly.length,
      })),
    );
    els.activeMonthlyGroup.hidden = monthly.length === 0;

    paused.paint(day.paused);
    els.pausedGroup.hidden = day.paused.length === 0;
    suggested.paint(suggestions);
    els.suggestedGroup.hidden = suggestions.length === 0;
    els.moved.textContent = moved ? tf("habits_moved", moved) : "";
    paintStatus(els.manageStatus, state.error);
    if (state.busy) return;
    const added = day.habits.find((habit) => habit.starter_id === adopted);
    if (adopted !== null && added) {
      (
        active.main(added.id) ??
        activeWeekly.main(added.id) ??
        activeMonthly.main(added.id)
      )?.focus();
    }
    adopted = null;
  }

  // ── One habit ──────────────────────────────────────────────────────────────

  const days = keptList<
    HabitWeekDay & { id: string; rhythm: HabitRhythm; busy: boolean }
  >(els.days, (id) => {
    const node = button("habit-day", () => {
      if (previous.view === "habit") {
        void controller().tick(previous.habit.id, id);
      }
    });
    node.setAttribute("role", "checkbox");
    const name = span("t-footnote");
    name.setAttribute("aria-hidden", "true");
    node.append(name, checkMark());
    return {
      item: node,
      main: node,
      update({ day, state, done_by, rhythm, busy }) {
        const locale = words.locale();
        let shortLabel: string;
        let full: string;
        if (rhythm === "weekly") {
          const monday = weekStartOf(day);
          shortLabel = dayWords(monday, locale, {
            day: "numeric",
            month: "short",
          });
          full = tf("habits_week_of", {
            day: dayWords(monday, locale, { day: "numeric", month: "long" }),
          });
        } else if (rhythm === "monthly") {
          shortLabel = dayWords(day, locale, { month: "short" });
          full = dayWords(day, locale, { month: "long", year: "numeric" });
        } else {
          shortLabel = dayWords(day, locale, { weekday: "short" });
          full = dayWords(day, locale, {
            weekday: "long",
            day: "numeric",
            month: "long",
          });
        }
        name.textContent = shortLabel;
        // Why a slot cannot be tapped, for someone who does not see the specks
        // and the note below.
        const reason =
          state === "before"
            ? t("habits_day_before")
            : done_by === "reviews"
              ? t("habits_by_reviews")
              : "";
        node.setAttribute("aria-label", reason ? `${full}, ${reason}` : full);
        node.setAttribute("aria-checked", String(state === "done"));
        node.classList.toggle("before", state === "before");
        setUnavailable(node, reason !== "" || busy);
      },
    };
  });

  function paintHabit(state: HabitsState & { view: "habit" }): void {
    const { habit, week, lesson, armed, busy } = state;
    setText(
      els.habitRhythm,
      habit.rhythm === "daily" ? "" : rhythmWords(habit.rhythm, words),
    );
    setText(els.habitCue, habit.cue);
    els.habitTitle.textContent = habit.title;
    setText(els.habitShort, shortWords(habit.short_form));
    setText(
      els.habitPaused,
      habit.paused_on === null
        ? ""
        : tf("habits_paused_since", {
            day: dayWords(habit.paused_on, words.locale(), {
              day: "numeric",
              month: "long",
            }),
          }),
    );
    els.week.hidden = week === null;
    els.weekTitle.textContent = t(
      habit.rhythm === "weekly"
        ? "habits_weeks_title"
        : habit.rhythm === "monthly"
          ? "habits_months_title"
          : "habits_week",
    );
    els.weekHint.textContent = t(
      habit.rhythm === "weekly"
        ? "habits_weeks_hint"
        : habit.rhythm === "monthly"
          ? "habits_months_hint"
          : "habits_week_hint",
    );
    const shown = week ?? [];
    els.days.classList.toggle("habit-days--four", shown.length === 4);
    days.paint(
      shown.map((entry) => ({
        ...entry,
        id: entry.day,
        rhythm: habit.rhythm,
        busy,
      })),
    );
    // Only where an earlier slot can be tapped at all.
    els.weekHint.hidden = !shown
      .slice(0, -1)
      .some((entry) => entry.state !== "before" && entry.done_by !== "reviews");
    setText(
      els.weekReviews,
      shown.some((entry) => entry.done_by === "reviews")
        ? tf("habits_week_reviews", { cards: REVIEWS_HABIT_CARDS })
        : "",
    );
    paintStatus(els.habitStatus, state.error);
    // The address comes from ZAM's code, never from the library.
    els.why.hidden = lesson === null;
    if (lesson) {
      els.why.href = lesson.url;
      els.why.hreflang = lesson.language;
      els.why.textContent = whyWords(lesson, words);
    }
    els.pause.textContent = t(week ? "habits_pause" : "habits_resume");
    els.remove.textContent = t(armed ? "habits_remove_sure" : "habits_remove");
    for (const node of [els.habitBack, els.texts, els.pause, els.remove]) {
      setUnavailable(node, busy);
    }
  }

  // ── Texts ──────────────────────────────────────────────────────────────────

  function paintForm(state: HabitsState & { view: "form" }): void {
    const news = state.error !== null && els.formStatus.textContent === "";
    paintStatus(els.formStatus, state.error);
    // The one field that must not be empty.
    const missing = state.error !== null && els.fieldTitle.value.trim() === "";
    if (missing) els.fieldTitle.setAttribute("aria-invalid", "true");
    else els.fieldTitle.removeAttribute("aria-invalid");
    if (missing && news) els.fieldTitle.focus();
    setUnavailable(els.formSave, state.busy);
    setUnavailable(els.formCancel, state.busy);
    for (const radio of [
      els.rhythmDaily,
      els.rhythmWeekly,
      els.rhythmMonthly,
    ]) {
      setUnavailable(radio, state.busy);
    }
    els.rhythmGroup.hidden = state.habitId !== null;
    els.formTitle.textContent = t(
      state.habitId === null ? "habits_new" : "habits_texts",
    );
    // Filled once per opening, so a repaint cannot undo what was typed.
    if (previous.view === "form") return;
    els.fieldTitle.value = state.draft.title;
    els.fieldCue.value = state.draft.cue;
    els.fieldShort.value = state.draft.shortForm;
    const rhythm = state.draft.rhythm ?? "daily";
    selectedRhythm = rhythm;
    els.rhythmDaily.checked = rhythm === "daily";
    els.rhythmWeekly.checked = rhythm === "weekly";
    els.rhythmMonthly.checked = rhythm === "monthly";
  }

  // ── Focus ──────────────────────────────────────────────────────────────────

  /**
   * Where the focus goes when one part makes way for another. Without a panel
   * before it, a part only takes it over from the button to try again.
   */
  function focusAfter(
    from: HabitsState,
    to: HabitsState,
    retried: boolean,
  ): HTMLElement | null {
    switch (to.view) {
      case "hidden":
        // The button just tapped is gone; the note that replaces it takes the
        // focus and is read out.
        return to.justDismissed ? els.dismissed : null;
      case "failed":
        return null;
      case "offer":
        return isPanel(from.view) || retried ? els.offerOpen : null;
      case "list": {
        if (!isPanel(from.view)) return retried ? els.adjust : null;
        if (from.view === "choose" && from.kind === "cleaning" && to.cleaningOffer) {
          return els.offerOpen;
        }
        if (from.view === "habit") {
          return (
            rows.main(from.habit.id) ??
            choreRows.main(from.habit.id) ??
            els.adjust
          );
        }
        return els.adjust;
      }
      case "choose":
        return els.chooserTitle;
      case "manage": {
        if (from.view === "form") return els.own;
        const row =
          from.view === "habit"
            ? (active.main(from.habit.id) ??
              activeWeekly.main(from.habit.id) ??
              activeMonthly.main(from.habit.id) ??
              paused.main(from.habit.id))
            : null;
        return row ?? els.manageTitle;
      }
      case "habit":
        return from.view === "form" ? els.texts : els.habitTitle;
      case "form":
        return els.formTitle;
    }
  }

  return (state) => {
    const { view } = state;
    // Asked before the button is hidden, which takes the focus away from it.
    const retried = document.activeElement === els.retry;
    const showListOffer = view === "list" && state.cleaningOffer;
    els.section.hidden = !["list", "manage", "habit", "form"].includes(view);
    els.head.hidden = view !== "list";
    els.body.hidden = view !== "list";
    els.manage.hidden = view !== "manage";
    els.habit.hidden = view !== "habit";
    els.form.hidden = view !== "form";
    els.offer.hidden = view !== "offer" && view !== "choose" && !showListOffer;
    els.offerText.hidden = view !== "offer" && !showListOffer;
    els.chooser.hidden = view !== "choose";
    els.failed.hidden = view !== "failed";
    els.dismissed.hidden = !(view === "hidden" && state.justDismissed);

    if (view !== "manage") adopted = null;
    if (view === "offer") {
      els.offerHeading.textContent = t("habits_offer_title");
      els.offerBody.textContent = t("habits_offer_body");
      els.offerOpen.textContent = t("habits_offer_open");
      els.offerCleaning.hidden = false;
    }
    if (view === "list") paintList(state);
    if (view === "manage") paintManage(state);
    if (view === "habit") paintHabit(state);
    if (view === "form") paintForm(state);
    if (view === "choose") {
      els.chooserTitle.textContent = t(
        state.kind === "cleaning"
          ? "habits_cleaning_choose_title"
          : "habits_choose_title",
      );
      els.chooserHint.textContent = t(
        state.kind === "cleaning"
          ? "habits_cleaning_choose_hint"
          : "habits_choose_hint",
      );
      paintStatus(els.chooserStatus, state.error);
      setUnavailable(els.chooserSave, state.busy);
      setUnavailable(els.chooserCancel, state.busy);
      // Painted once per opening, so a repaint cannot undo a mark; and again
      // with the marks when the learner changes the language meanwhile.
      const opened = previous.view !== "choose" || choicesKind !== state.kind;
      if (opened || choicesIn !== words.locale()) {
        paintChoices(state.kind, state.suggestions, opened ? null : marked());
      }
    }

    const before = previous;
    previous = state;
    // A list that comes back after a pause of the app takes nothing over.
    if (before.view === view || before.view === "hidden") return;
    focusAfter(before, state, retried)?.focus();
    if (view === "choose") els.chooser.scrollIntoView({ block: "nearest" });
  };
}
