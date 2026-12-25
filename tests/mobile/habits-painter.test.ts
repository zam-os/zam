/**
 * What the habits put on the page: words, roles, focus, and which part is
 * shown. The rules behind it are tested in `habits-view.test.ts`.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createHabitsPainter,
  habitsElements,
} from "../../desktop/src/habits/habits-painter.js";
import type {
  HabitSuggestion,
  HabitsController,
  HabitsState,
} from "../../desktop/src/habits/habits-view.js";
import { getLocale, setLocale, t, tf } from "../../mobile/src/i18n.js";
import {
  HABIT_TEXT_MAX,
  type HabitDay,
  type HabitToday,
  type HabitWeekDay,
} from "../../src/kernel/habits/habit.js";
import { PageElement } from "../helpers/habits-dom.js";

type Page = Record<keyof ReturnType<typeof habitsElements>, PageElement>;

describe("the habits painter", () => {
  let page: Page;
  let calls: unknown[][];
  let paint: (state: HabitsState) => void;

  const week: HabitWeekDay[] = [
    { day: "2026-12-20", state: "before", done_by: null },
    { day: "2026-12-21", state: "done", done_by: "check" },
    { day: "2026-12-22", state: "open", done_by: null },
  ];
  const habit = (id: string, more: Partial<HabitToday> = {}): HabitToday => ({
    id,
    user_id: "me",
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
    checked_today: false,
    done_by: null,
    week,
    done_days: 1,
    counted_days: 1,
    ...more,
  });
  const dayOf = (
    habits: HabitToday[],
    more: Partial<HabitDay> = {},
  ): HabitDay => ({
    day: "2026-12-22",
    time_zone: "Europe/Berlin",
    short_day: false,
    habits,
    paused: [],
    ...more,
  });
  const listOf = (
    habits: HabitToday[],
    more: Partial<HabitDay> = {},
    error: string | null = null,
    extra: { showAllChores?: boolean; cleaningOffer?: boolean } = {},
  ): HabitsState => ({
    view: "list",
    day: dayOf(habits, more),
    showAllChores: extra.showAllChores ?? false,
    cleaningOffer: extra.cleaningOffer ?? false,
    error,
  });
  const suggestions: HabitSuggestion[] = ["a", "b"].map((id) => ({
    id,
    rhythm: "daily",
    cue: "Abends",
    title: `Vorschlag ${id}`,
    shortForm: "Kurz",
    preselected: id === "a",
  }));
  const choose = (
    more: Partial<HabitsState & { view: "choose" }> = {},
  ): HabitsState => ({
    view: "choose",
    kind: "daily",
    suggestions,
    busy: false,
    error: null,
    ...more,
  });
  const manage = (
    habits: HabitToday[],
    more: Partial<HabitsState & { view: "manage" }> = {},
  ): HabitsState => ({
    view: "manage",
    day: dayOf(habits),
    suggestions: [],
    moved: null,
    busy: false,
    error: null,
    ...more,
  });
  const one = (
    more: Partial<HabitsState & { view: "habit" }> = {},
  ): HabitsState => ({
    view: "habit",
    habit: habit("a"),
    week,
    lesson: null,
    armed: false,
    busy: false,
    error: null,
    ...more,
  });
  const form = (
    more: Partial<HabitsState & { view: "form" }> = {},
  ): HabitsState => ({
    view: "form",
    habitId: null,
    draft: { title: "", cue: "", shortForm: "" },
    busy: false,
    error: null,
    ...more,
  });
  const buttons = (list: PageElement) => list.all("button") as PageElement[];
  const typed = (field: PageElement, text: string) =>
    Object.assign(field, { value: text });
  const submit = (node: PageElement) =>
    node.emit("submit", { preventDefault() {} });

  beforeEach(() => {
    setLocale("de");
    PageElement.focused = null;
    const byId = new Map<string, PageElement>();
    vi.stubGlobal("document", {
      get activeElement() {
        return PageElement.focused;
      },
      createElement: (tag: string) => new PageElement(tag),
      createElementNS: (_: string, tag: string) => new PageElement(tag),
      getElementById: (id: string) => {
        const node = byId.get(id) ?? new PageElement(id);
        byId.set(id, node);
        return node;
      },
    });
    const elements = habitsElements();
    page = elements as unknown as Page;
    calls = [];
    const controller = new Proxy({} as HabitsController, {
      get:
        (_, name) =>
        (...args: unknown[]) => {
          calls.push([name, ...args]);
        },
    });
    paint = createHabitsPainter(
      elements,
      { t, tf, locale: getLocale },
      () => controller,
    );
  });

  afterEach(() => vi.unstubAllGlobals());

  describe("the list", () => {
    it("tells assistive technology what each row is and whether it is ticked", () => {
      paint(
        listOf([
          habit("a"),
          habit("b", { done: true, done_by: "reviews", cue: "" }),
        ]),
      );
      const [open, more, done] = buttons(page.list);
      expect(open.attribute("role")).toBe("checkbox");
      expect(open.attribute("aria-checked")).toBe("false");
      expect(open.attribute("aria-disabled")).toBeUndefined();
      expect(open.words()).toBe("Abends | Habit a | 1 von 1 Tag");
      expect(more.attribute("aria-label")).toBe("Mehr zu: Habit a");
      expect(done.attribute("aria-checked")).toBe("true");
      expect(done.attribute("aria-disabled")).toBe("true");
      expect(done.words()).toMatch(/^Habit b/);
      const dots = open
        .all("span")
        .filter((dot) => dot.className.startsWith("habit-dot "));
      expect(dots.map((dot) => dot.className)).toEqual([
        "habit-dot before",
        "habit-dot done",
        "habit-dot open",
      ]);
      open.click();
      more.click();
      expect(calls).toEqual([
        ["tick", "a"],
        ["openHabit", "a"],
      ]);
    });

    it("keeps the row under the finger, also when the order changes", () => {
      paint(listOf([habit("a"), habit("b")]));
      const [a, , b] = buttons(page.list);
      paint(listOf([habit("a", { done: true }), habit("b")]));
      expect(buttons(page.list)[0]).toBe(a);
      expect(a.attribute("aria-checked")).toBe("true");
      paint(listOf([habit("b"), habit("a"), habit("c")]));
      expect(buttons(page.list)[0]).toBe(b);
      expect(buttons(page.list)[2]).toBe(a);
      paint(listOf([habit("b")]));
      expect(buttons(page.list)).toHaveLength(2);
    });

    it("shows the short forms and the switch on a hard day", () => {
      paint(listOf([habit("a")], { short_day: true }));
      expect(page.hardDay.checked).toBe(true);
      expect(buttons(page.list)[0].words()).toContain("Kurz");
      paint(listOf([habit("a")]));
      expect(page.hardDay.checked).toBe(false);
    });

    it("says when all is done, and an error instead of it", () => {
      paint(listOf([habit("a", { done: true }), habit("b")]));
      expect(page.status.textContent).toBe("");
      paint(listOf([habit("a", { done: true })]));
      expect(page.status.textContent).toBe(t("habits_all_done"));
      expect(page.status.scrolled).toBe(0);
      paint(listOf([habit("a", { done: true })], {}, "kaputt"));
      expect(page.status.textContent).toBe("kaputt");
      expect(page.status.classList.contains("error")).toBe(true);
      // The tap can be far away from the message.
      expect(page.status.scrolled).toBe(1);
    });
  });

  describe("the first choice", () => {
    it("marks the recommendation once and never undoes the learner's marks", () => {
      paint(choose());
      const boxes = page.chooserList.all("input") as PageElement[];
      expect(boxes.map((box) => box.checked)).toEqual([true, false]);
      boxes[1].checked = true;
      paint(choose({ error: "kaputt" }));
      expect(page.chooserList.all("input")).toEqual(boxes);
      expect(page.chooserStatus.textContent).toBe("kaputt");
      submit(page.chooser);
      expect(calls).toEqual([["choose", ["a", "b"]]]);
    });

    it("changes the language of an open choice and keeps the marks", () => {
      paint(choose());
      const [a, b] = page.chooserList.all("input") as PageElement[];
      a.checked = false;
      b.checked = true;
      setLocale("en");
      const inEnglish = suggestions.map((choice) => ({
        ...choice,
        title: `Suggestion ${choice.id}`,
      }));
      paint(choose({ suggestions: inEnglish }));
      expect(page.chooserList.words()).toContain("Suggestion a");
      submit(page.chooser);
      expect(calls).toEqual([["choose", ["b"]]]);
      // Opened again, the recommendation is marked.
      paint(listOf([]));
      paint(choose({ suggestions: inEnglish }));
      submit(page.chooser);
      expect(calls[1]).toEqual(["choose", ["a"]]);
    });
  });

  describe("the whole list", () => {
    it("tells of a failure, and of a move only while it is news", () => {
      const moved = { title: "Habit a", place: 1, of: 1 };
      paint(manage([habit("a")], { moved }));
      expect(page.moved.textContent).not.toBe("");
      paint(manage([habit("a")], { error: "kaputt" }));
      expect(page.moved.textContent).toBe("");
      expect(page.manageStatus.textContent).toBe("kaputt");
      expect(page.manageStatus.classList.contains("error")).toBe(true);
      paint(manage([habit("a")]));
      expect(page.manageStatus.textContent).toBe("");
    });

    it("moves, opens and adds, and says for whom", () => {
      paint(
        manage([habit("a"), habit("b")], {
          day: dayOf([habit("a"), habit("b")], {
            paused: [habit("p", { paused_on: "2026-12-20" })],
          }),
          suggestions,
        }),
      );
      const [up, down, open, up2, down2] = buttons(page.active);
      expect(up.attribute("aria-label")).toBe("Nach oben: Habit a");
      expect(down.attribute("aria-label")).toBe("Nach unten: Habit a");
      const unavailable = [up, down, up2, down2].map((node) =>
        node.attribute("aria-disabled"),
      );
      expect(unavailable).toEqual(["true", undefined, undefined, "true"]);
      expect(open.words()).toBe("Abends | Habit a");
      const [paused] = buttons(page.paused);
      const [add] = buttons(page.suggested);
      expect(add.attribute("aria-label")).toBe("Hinzufügen: Vorschlag a");
      for (const node of [up, down, open, paused, add, page.own]) node.click();
      page.manageDone.click();
      expect(calls).toEqual([
        ["move", "a", -1],
        ["move", "a", 1],
        ["openHabit", "a"],
        ["openHabit", "p"],
        ["adopt", "a"],
        ["openNew"],
        ["back"],
      ]);
    });

    it("leaves out a group that is empty", () => {
      paint(manage([]));
      expect(page.active.hidden).toBe(true);
      expect(page.pausedGroup.hidden).toBe(true);
      expect(page.suggestedGroup.hidden).toBe(true);
      paint(manage([habit("a")], { suggestions }));
      expect(page.active.hidden).toBe(false);
      expect(page.suggestedGroup.hidden).toBe(false);
    });

    it("keeps the focus on the arrow and says where the habit is now", () => {
      paint(manage([habit("a"), habit("b")]));
      const down = buttons(page.active)[1];
      down.focus();
      PageElement.focused = down;
      paint(
        manage([habit("b"), habit("a")], {
          moved: { title: "Habit a", place: 2, of: 2 },
        }),
      );
      expect(PageElement.focused).toBe(down);
      expect(buttons(page.active)[4]).toBe(down);
      expect(down.attribute("aria-disabled")).toBe("true");
      expect(page.moved.textContent).toBe(
        "Habit a steht jetzt an Stelle 2 von 2.",
      );
    });

    it("moves the focus along with a suggestion that was taken over", () => {
      paint(manage([], { suggestions }));
      buttons(page.suggested)[0].click();
      paint(manage([], { suggestions, busy: true }));
      const added = habit("x", { starter_id: "a" });
      paint(manage([added], { suggestions: [suggestions[1]], busy: true }));
      paint(manage([added], { suggestions: [suggestions[1]] }));
      expect(PageElement.focused).toBe(buttons(page.active)[2]);
      // Only once: later paints leave the focus where the learner puts it.
      page.own.focus();
      paint(manage([added], { suggestions: [suggestions[1]] }));
      expect(PageElement.focused).toBe(page.own);
    });
  });

  describe("one habit", () => {
    it("shows what the learner wrote, and what went wrong", () => {
      paint(one({ error: "kaputt" }));
      expect(page.habitCue.textContent).toBe("Abends");
      expect(page.habitTitle.textContent).toBe("Habit a");
      expect(page.habitShort.textContent).toBe("An schweren Tagen: Kurz");
      expect(page.habitStatus.textContent).toBe("kaputt");
      paint(one({ habit: habit("a", { cue: "", short_form: "" }) }));
      expect(page.habitCue.hidden).toBe(true);
      expect(page.habitShort.hidden).toBe(true);
      expect(page.habitStatus.textContent).toBe("");
    });

    it("says why a day cannot be tapped, and asks for a tap only where one helps", () => {
      paint(one());
      expect(page.weekHint.hidden).toBe(false);
      expect(page.weekReviews.hidden).toBe(true);
      const reviewed = week.map((entry) =>
        entry.state === "done"
          ? { ...entry, done_by: "reviews" as const }
          : entry,
      );
      paint(one({ week: reviewed }));
      expect(page.weekReviews.textContent).toBe(
        "Ab 3 wiederholten Karten hakt ZAM den Tag selbst ab.",
      );
      // Nothing but today can be tapped, as on the day a habit begins.
      expect(page.weekHint.hidden).toBe(true);
    });

    it("names each day in full and ticks the one that was tapped", () => {
      const locked: HabitWeekDay = {
        day: "2026-12-19",
        state: "done",
        done_by: "reviews",
      };
      paint(one({ week: [locked, ...week] }));
      const days = buttons(page.days);
      expect(days.map((node) => node.attribute("aria-label"))).toEqual([
        "Samstag, 19. Dezember, von ZAM abgehakt",
        "Sonntag, 20. Dezember, vor dem Beginn",
        "Montag, 21. Dezember",
        "Dienstag, 22. Dezember",
      ]);
      expect(days.map((node) => node.attribute("aria-checked"))).toEqual([
        "true",
        "false",
        "true",
        "false",
      ]);
      expect(days.map((node) => node.attribute("aria-disabled"))).toEqual([
        "true",
        "true",
        undefined,
        undefined,
      ]);
      expect(days.map((node) => node.attribute("role"))).toEqual(
        Array(4).fill("checkbox"),
      );
      expect(days.map((node) => node.words())).toEqual([
        "Sa",
        "So",
        "Mo",
        "Di",
      ]);
      expect(days.map((node) => node.classList.contains("before"))).toEqual([
        false,
        true,
        false,
        false,
      ]);
      days[2].click();
      expect(calls).toEqual([["tick", "a", "2026-12-21"]]);
      paint(one({ week: [locked, ...week] }));
      expect(buttons(page.days)[2]).toBe(days[2]);
    });

    it("shows the lesson with its language, and nothing without one", () => {
      paint(one());
      expect(page.why.hidden).toBe(true);
      const url = "https://academy.zam-os.org/x/#lesson=y";
      paint(one({ lesson: { tileId: "x", url, language: "de" } }));
      expect(page.why).toMatchObject({
        hidden: false,
        href: url,
        hreflang: "de",
        textContent: "Warum hilft das?",
      });
      setLocale("en");
      paint(one({ lesson: { tileId: "x", url, language: "de" } }));
      expect(page.why.textContent).toBe("Why does this help? (in German)");
    });

    it("offers to go on with a paused one, and asks twice before deleting", () => {
      paint(one());
      expect(page.week.hidden).toBe(false);
      expect(page.habitPaused.hidden).toBe(true);
      expect(page.pause.textContent).toBe("Pausieren");
      expect(page.remove.textContent).toBe("Löschen");
      page.pause.click();
      paint(
        one({
          habit: habit("a", { paused_on: "2026-12-20", short_form: "" }),
          week: null,
          armed: true,
        }),
      );
      expect(page.week.hidden).toBe(true);
      expect(page.habitPaused.textContent).toBe("Pausiert seit 20. Dezember");
      expect(page.habitShort.hidden).toBe(true);
      expect(page.pause.textContent).toBe("Fortsetzen");
      expect(page.remove.textContent).toBe(t("habits_remove_sure"));
      page.pause.click();
      page.remove.click();
      expect(calls).toEqual([
        ["setPaused", true],
        ["setPaused", false],
        ["remove"],
      ]);
    });
  });

  describe("the texts", () => {
    it("fills the fields once, so a repaint keeps what was typed", () => {
      const draft = { title: "Lesen", cue: "Abends", shortForm: "Eine Seite" };
      paint(form({ habitId: "a", draft }));
      expect(page.formTitle.textContent).toBe("Texte ändern");
      expect(page.fieldTitle.value).toBe("Lesen");
      for (const field of [page.fieldTitle, page.fieldCue, page.fieldShort]) {
        expect(field.maxLength).toBe(HABIT_TEXT_MAX);
      }
      typed(page.fieldTitle, "Vorlesen");
      paint(form({ habitId: "a", draft, error: "kaputt", busy: true }));
      expect(page.fieldTitle.value).toBe("Vorlesen");
      expect(page.formStatus.textContent).toBe("kaputt");
      submit(page.form);
      expect(calls).toEqual([["save", { ...draft, title: "Vorlesen" }]]);

      paint(manage([habit("a")]));
      paint(form({ draft: { title: "", cue: "", shortForm: "", rhythm: "weekly" } }));
      expect(page.formTitle.textContent).toBe("Eigene Gewohnheit");
      expect(page.rhythmGroup.hidden).toBe(false);
      expect(page.rhythmWeekly.checked).toBe(true);
      expect(page.fieldTitle.value).toBe("");
      typed(page.fieldTitle, "Blumen gießen");
      submit(page.form);
      expect(calls.at(-1)).toEqual([
        "save",
        { title: "Blumen gießen", cue: "", shortForm: "", rhythm: "weekly" },
      ]);
    });

    it("leads to the field that is missing, and leaves the focus alone for any other failure", () => {
      paint(form());
      typed(page.fieldTitle, " ");
      paint(form({ error: "fehlt" }));
      expect(PageElement.focused).toBe(page.fieldTitle);
      expect(page.fieldTitle.attribute("aria-invalid")).toBe("true");
      page.fieldCue.focus();
      paint(form({ error: "fehlt" }));
      expect(PageElement.focused).toBe(page.fieldCue);

      typed(page.fieldTitle, "Lesen");
      paint(form());
      paint(form({ error: "HTTP 503" }));
      expect(page.fieldTitle.attribute("aria-invalid")).toBeUndefined();
      expect(PageElement.focused).toBe(page.fieldCue);
    });
  });

  it("marks buttons as unavailable while a change is being saved, without dropping the focus", () => {
    const check = (state: HabitsState, nodes: PageElement[]) => {
      paint({ ...state, busy: true } as HabitsState);
      for (const node of nodes) {
        expect(node.attribute("aria-disabled")).toBe("true");
        expect(node.disabled).toBe(false);
      }
      paint(state);
      for (const node of nodes) {
        expect(node.attribute("aria-disabled")).toBeUndefined();
      }
    };
    check(choose(), [page.chooserSave, page.chooserCancel]);
    check(one(), [page.habitBack, page.texts, page.pause, page.remove]);
    paint(one({ busy: true }));
    for (const day of buttons(page.days)) {
      expect(day.attribute("aria-disabled")).toBe("true");
    }
    check(form(), [page.formSave, page.formCancel]);
  });

  it("moves the focus with the content, forward and back", () => {
    const a = habit("a");
    const steps: Array<[HabitsState, () => PageElement | null]> = [
      [{ view: "offer" }, () => null],
      [choose(), () => page.chooserTitle],
      [{ view: "offer" }, () => page.offerOpen],
      [choose(), () => page.chooserTitle],
      [listOf([a]), () => page.adjust],
      [one(), () => page.habitTitle],
      [listOf([a]), () => buttons(page.list)[1]],
      [manage([a]), () => page.manageTitle],
      [one(), () => page.habitTitle],
      [form({ habitId: "a" }), () => page.formTitle],
      [one(), () => page.texts],
      [manage([a]), () => buttons(page.active)[2]],
      [form(), () => page.formTitle],
      [manage([a]), () => page.own],
      [one({ habit: habit("gone") }), () => page.habitTitle],
      [manage([a]), () => page.manageTitle],
      [listOf([a]), () => page.adjust],
      // Not the learner's doing, so the focus stays where it is.
      [{ view: "offer" }, () => null],
      [listOf([a]), () => null],
      [{ view: "failed" }, () => null],
      [listOf([a]), () => null],
      [{ view: "hidden", justDismissed: false }, () => null],
      [manage([a]), () => null],
      [{ view: "offer" }, () => page.offerOpen],
      [{ view: "hidden", justDismissed: true }, () => page.dismissed],
    ];
    for (const [index, [state, expected]] of steps.entries()) {
      PageElement.focused = null;
      paint(state);
      expect(PageElement.focused, `step ${index}`).toBe(expected());
    }
  });

  it("hands the focus on from the button to try again", () => {
    for (const [state, expected] of [
      [listOf([habit("a")]), page.adjust],
      [{ view: "offer" }, page.offerOpen],
    ] as const) {
      paint({ view: "offer" });
      paint({ view: "failed" });
      page.retry.focus();
      paint(state);
      expect(PageElement.focused).toBe(expected);
    }
  });

  it("shows one thing at a time", () => {
    const parts = [
      "section",
      "head",
      "body",
      "manage",
      "habit",
      "form",
      "offer",
      "offerText",
      "chooser",
      "failed",
      "dismissed",
    ] as const;
    const visible = () => parts.filter((name) => !page[name].hidden);
    const cases: Array<[HabitsState, string[]]> = [
      [{ view: "hidden", justDismissed: false }, []],
      [{ view: "hidden", justDismissed: true }, ["dismissed"]],
      [{ view: "failed" }, ["failed"]],
      [{ view: "offer" }, ["offer", "offerText"]],
      [choose(), ["offer", "chooser"]],
      [listOf([habit("a")]), ["section", "head", "body"]],
      [manage([]), ["section", "manage"]],
      [one(), ["section", "habit"]],
      [form(), ["section", "form"]],
    ];
    for (const [state, expected] of cases) {
      paint(state);
      expect(visible()).toEqual(expected);
    }
  });

  it("wires the offer, the retry and every way back", () => {
    for (const name of [
      "offerOpen",
      "adjust",
      "offerDismiss",
      "retry",
      "chooserCancel",
      "habitBack",
      "formCancel",
      "texts",
    ] as const) {
      page[name].click();
    }
    page.hardDay.checked = true;
    page.hardDay.emit("change");
    expect(calls).toEqual([
      ["open"],
      ["open"],
      ["dismiss"],
      ["refresh"],
      ["back"],
      ["back"],
      ["back"],
      ["openTexts"],
      ["hardDay", true],
    ]);
  });

  describe("cleaning plan", () => {
    const fourWeeks: HabitWeekDay[] = [
      { day: "2026-12-06", state: "open", done_by: null },
      { day: "2026-12-13", state: "done", done_by: "check" },
      { day: "2026-12-20", state: "open", done_by: null },
      { day: "2026-12-22", state: "open", done_by: null },
    ];
    const fourMonths: HabitWeekDay[] = [
      { day: "2026-09-30", state: "before", done_by: null },
      { day: "2026-10-31", state: "open", done_by: null },
      { day: "2026-11-30", state: "done", done_by: "check" },
      { day: "2026-12-22", state: "open", done_by: null },
    ];
    const weeklyChore = (id: string, more: Partial<HabitToday> = {}) =>
      habit(id, {
        rhythm: "weekly",
        title: `Woche ${id}`,
        cue: "Am Wochenende",
        short_form: `Kurz ${id}`,
        week: fourWeeks,
        done_days: 1,
        counted_days: 3,
        ...more,
      });
    const monthlyChore = (id: string, more: Partial<HabitToday> = {}) =>
      habit(id, {
        rhythm: "monthly",
        title: `Monat ${id}`,
        cue: "Anfang des Monats",
        short_form: `Kurz ${id}`,
        week: fourMonths,
        done_days: 1,
        counted_days: 2,
        ...more,
      });

    it("shows at most two chores on Today with summary and expand/collapse toggle", () => {
      const chores = [
        weeklyChore("w1"),
        weeklyChore("w2"),
        weeklyChore("w3"),
        monthlyChore("m1"),
      ];
      paint(listOf([habit("d1"), ...chores]));
      expect(page.chores.hidden).toBe(false);
      expect(page.choresSummary.textContent).toBe(
        "0 von 3 diese Woche · 0 von 1 diesen Monat",
      );
      expect(buttons(page.choresList)).toHaveLength(4); // 2 chores × (tick + more)
      expect(page.choresToggle.hidden).toBe(false);
      expect(page.choresToggle.textContent).toBe("Alle 4 zeigen");
      expect(page.choresToggle.attribute("aria-expanded")).toBe("false");

      page.choresToggle.click();
      expect(calls).toEqual([["toggleShowAllChores"]]);

      paint(listOf([habit("d1"), ...chores], {}, null, { showAllChores: true }));
      expect(buttons(page.choresList)).toHaveLength(8);
      expect(page.choresToggle.textContent).toBe("Weniger zeigen");
      expect(page.choresToggle.attribute("aria-expanded")).toBe("true");
    });

    it("steps chores aside on a hard day and shows short forms when expanded", () => {
      const chores = [weeklyChore("w1"), monthlyChore("m1")];
      paint(listOf(chores, { short_day: true }));
      expect(page.choresList.hidden).toBe(true);
      expect(page.choresNote.textContent).toBe(
        "Wochen- und Monatsaufgaben warten heute.",
      );
      expect(page.choresToggle.textContent).toBe("Trotzdem zeigen");

      paint(listOf(chores, { short_day: true }, null, { showAllChores: true }));
      expect(page.choresList.hidden).toBe(false);
      expect(page.choresNote.hidden).toBe(true);
      expect(buttons(page.choresList)[0].words()).toContain("Kurz w1");
    });

    it("shows a calm completion line when all chores were finished earlier in the period", () => {
      const doneEarlier = [
        weeklyChore("w1", { done: true, checked_today: false }),
        weeklyChore("w2", { done: true, checked_today: false }),
      ];
      paint(listOf(doneEarlier));
      expect(page.choresList.hidden).toBe(true);
      expect(page.choresNote.textContent).toBe(
        "Für diese Woche ist alles erledigt.",
      );
      expect(page.choresToggle.textContent).toBe("Alle 2 zeigen");
    });

    it("shows the cleaning-plan offer below cards for daily-only learners and routes its buttons", () => {
      paint(listOf([habit("d1")], {}, null, { cleaningOffer: true }));
      expect(page.offer.hidden).toBe(false);
      expect(page.offerText.hidden).toBe(false);
      expect(page.offerCleaning.hidden).toBe(true);
      expect(page.offerHeading.textContent).toBe(t("habits_cleaning_offer_title"));
      page.offerOpen.click();
      page.offerDismiss.click();
      expect(calls).toEqual([["openCleaning"], ["dismissCleaning"]]);
    });

    it("paints the cleaning chooser with cleaning copy and rhythm prefixes", () => {
      paint(
        choose({
          kind: "cleaning",
          suggestions: [
            {
              id: "clean-bath",
              rhythm: "weekly",
              cue: "Am Wochenende",
              title: "Bad reinigen",
              shortForm: "Waschbecken",
              preselected: true,
            },
            {
              id: "clean-fridge",
              rhythm: "monthly",
              cue: "Anfang des Monats",
              title: "Kühlschrank",
              shortForm: "Boden",
              preselected: true,
            },
          ],
        }),
      );
      expect(page.chooserTitle.textContent).toBe(
        t("habits_cleaning_choose_title"),
      );
      expect(page.chooserHint.textContent).toBe(
        t("habits_cleaning_choose_hint"),
      );
      expect(page.chooserList.words()).toContain("Jede Woche · Am Wochenende");
      expect(page.chooserList.words()).toContain(
        "Jeden Monat · Anfang des Monats",
      );
    });

    it("paints 4-period weekly and monthly detail views with accessible labels", () => {
      paint(one({ habit: weeklyChore("w1"), week: fourWeeks }));
      expect(page.habitRhythm.textContent).toBe("Jede Woche");
      expect(page.weekTitle.textContent).toBe("Die letzten vier Wochen");
      expect(page.days.classList.contains("habit-days--four")).toBe(true);
      const weekButtons = buttons(page.days);
      expect(weekButtons).toHaveLength(4);
      expect(weekButtons[3].attribute("aria-label")).toBe(
        "Woche ab 21. Dezember",
      );

      paint(one({ habit: monthlyChore("m1"), week: fourMonths }));
      expect(page.habitRhythm.textContent).toBe("Jeden Monat");
      expect(page.weekTitle.textContent).toBe("Die letzten vier Monate");
      const monthButtons = buttons(page.days);
      expect(monthButtons).toHaveLength(4);
      expect(monthButtons[0].attribute("aria-label")).toContain(
        "September 2026",
      );
      expect(monthButtons[0].attribute("aria-label")).toContain(
        "vor dem Beginn",
      );
      expect(monthButtons[3].attribute("aria-label")).toBe("Dezember 2026");
    });

    it("returns focus to offerOpen on cleaning chooser cancel, to adjust on save, and toggles active aria-labelledby", () => {
      paint(listOf([habit("d1")], {}, null, { cleaningOffer: true }));
      paint(choose({ kind: "cleaning" }));
      PageElement.focused = null;
      paint(listOf([habit("d1")], {}, null, { cleaningOffer: true }));
      expect(PageElement.focused).toBe(page.offerOpen);

      paint(choose({ kind: "cleaning" }));
      PageElement.focused = null;
      paint(listOf([habit("d1"), weeklyChore("w1")]));
      expect(PageElement.focused).toBe(page.adjust);

      // Manage view toggles aria-labelledby on #habits-active when rhythm headings appear.
      paint(manage([habit("d1")]));
      expect(page.activeDailyTitle.hidden).toBe(true);
      expect(page.active.attribute("aria-labelledby")).toBe(
        "habits-manage-title",
      );
      paint(manage([habit("d1"), weeklyChore("w1"), monthlyChore("m1")]));
      expect(page.activeDailyTitle.hidden).toBe(false);
      expect(page.active.attribute("aria-labelledby")).toBe(
        "habits-active-daily-title",
      );
      expect(page.activeWeeklyGroup.hidden).toBe(false);
      expect(page.activeMonthlyGroup.hidden).toBe(false);

      // Edit mode hides the rhythm radio group, and busy create mode ignores radio change.
      paint(form({ habitId: "w1", draft: { title: "Bad", cue: "", shortForm: "" } }));
      expect(page.rhythmGroup.hidden).toBe(true);
      paint(manage([habit("d1")]));
      paint(form({ draft: { title: "", cue: "", shortForm: "", rhythm: "weekly" } }));
      paint(form({ draft: { title: "", cue: "", shortForm: "", rhythm: "weekly" }, busy: true }));
      page.rhythmMonthly.checked = true;
      page.rhythmMonthly.emit("change");
      expect(page.rhythmWeekly.checked).toBe(true);
      expect(page.rhythmMonthly.checked).toBe(false);
    });
  });
});
