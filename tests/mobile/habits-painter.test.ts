/**
 * What the habits put on the page: words, roles, focus, and which part is
 * shown. The rules behind it are tested in `habits-view.test.ts`.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createHabitsPainter,
  habitsElements,
} from "../../mobile/src/habits-painter.js";
import type {
  HabitSuggestion,
  HabitsController,
  HabitsState,
} from "../../mobile/src/habits-view.js";
import { getLocale, setLocale, t, tf } from "../../mobile/src/i18n.js";
import {
  HABIT_TEXT_MAX,
  type HabitDay,
  type HabitToday,
  type HabitWeekDay,
} from "../../src/kernel/habits/habit.js";
import { AcademyElement } from "../helpers/academy-dom.js";

/** What the painter needs of a browser, and no more. */
class PageElement extends AcademyElement {
  static focused: PageElement | null = null;
  hidden = false;
  checked = false;
  href = "";
  hreflang = "";
  maxLength = 0;
  scrolled = 0;
  override focus(): void {
    PageElement.focused = this;
  }
  /** As in a browser, what leaves the page loses the focus. */
  override remove(): void {
    if (this.contains(PageElement.focused)) PageElement.focused = null;
    super.remove();
  }
  scrollIntoView(): void {
    this.scrolled++;
  }
  contains(other: AcademyElement | null): boolean {
    for (let node = other; node; node = node.parentElement) {
      if (node === this) return true;
    }
    return false;
  }
  querySelectorAll(): PageElement[] {
    return (this.all("input") as PageElement[]).filter((box) => box.checked);
  }
  attribute(name: string): string | undefined {
    return this.attributes.get(name);
  }
  /** The text a learner sees. */
  words(): string {
    if (this.hidden) return "";
    return [
      this.textContent,
      ...this.children.map((c) => (c as PageElement).words()),
    ]
      .filter(Boolean)
      .join(" | ");
  }
}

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
  ): HabitsState => ({ view: "list", day: dayOf(habits, more), error });
  const suggestions: HabitSuggestion[] = ["a", "b"].map((id) => ({
    id,
    cue: "Abends",
    title: `Vorschlag ${id}`,
    shortForm: "Kurz",
    preselected: id === "a",
  }));
  const choose = (more = {}): HabitsState => ({
    view: "choose",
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
  });

  describe("the whole list", () => {
    it("tells of a failure, and of a move only while it is news", () => {
      const moved = { title: "Habit a", place: 1 };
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
          moved: { title: "Habit a", place: 2 },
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
      paint(form());
      expect(page.formTitle.textContent).toBe("Eigene Gewohnheit");
      expect(page.fieldTitle.value).toBe("");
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
});
