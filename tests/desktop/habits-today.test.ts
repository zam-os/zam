/**
 * The habits on the Studio's Today page (ADR 2026-12-22): its markup and
 * words, and what the window, the settings and the open library do to them.
 * The rules behind it are tested in `tests/mobile/habits-view.test.ts`, the
 * bridge in `tests/cli/bridge-habits.test.ts`.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setBridgeTransport } from "../../desktop/src/bridge-transport.js";
import { habitsElements } from "../../desktop/src/habits/habits-painter.js";
import {
  HABITS_DE,
  HABITS_EN,
  HABITS_ES,
  HABITS_FR,
  HABITS_JA,
  HABITS_PT,
  HABITS_ZH,
} from "../../desktop/src/habits/habits-texts.js";
import {
  type HabitsToday,
  initHabitsToday,
} from "../../desktop/src/habits/habits-today.js";
import {
  LOCALES,
  setCurrentLocale,
  TRANSLATION_PACKS,
  t,
} from "../../desktop/src/i18n.js";
import type { HabitDay } from "../../src/kernel/habits/habit.js";
import { PageElement } from "../helpers/habits-dom.js";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const html = read("desktop/index.html");
const PACKS = {
  HABITS_DE,
  HABITS_EN,
  HABITS_ES,
  HABITS_FR,
  HABITS_JA,
  HABITS_PT,
  HABITS_ZH,
};

describe("the words of the habits", () => {
  it("fill the same gaps in every language", () => {
    const gaps = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
    for (const [name, pack] of Object.entries(PACKS)) {
      for (const [key, text] of Object.entries(pack)) {
        const german = HABITS_DE[key as keyof typeof HABITS_DE];
        expect(text.trim(), `${name} ${key}`).toBe(text);
        expect(text, `${name} ${key}`).not.toBe("");
        expect(gaps(text), `${name} ${key}`).toEqual(gaps(german));
      }
    }
  });

  it("name no way of pressing, because the phone shares them", () => {
    for (const [name, pack] of Object.entries(PACKS)) {
      for (const [key, text] of Object.entries(pack)) {
        expect(text, `${name} ${key}`).not.toMatch(
          /\btipp|klick|\bdrück|\btap\b|\bpress\b|\bclick|\bcliqu|\btouche[rz]|\bappuy|\btoca\b|\btoque\b|\bpulsa\b|\bpresion|\bpression[ea]|\bhaz clic|点击|点按|按下|タップ|クリック|押し|押す/i,
        );
      }
    }
  });
});

describe("the markup of the Today page", () => {
  const at = (id: string) => html.indexOf(` id="${id}"`);

  it("has every part the painter and the wiring look up, once (desktop and mobile)", () => {
    const ids: string[] = [];
    vi.stubGlobal("document", {
      getElementById: (id: string) => {
        ids.push(id);
        return new PageElement(id);
      },
    });
    habitsElements();
    vi.unstubAllGlobals();
    const mobileHtml = read("mobile/index.html");
    for (const id of [...ids, "habits-setting", "habits-shown"]) {
      expect(html.split(` id="${id}"`).length - 1, `desktop ${id}`).toBe(1);
    }
    for (const id of [...ids, "habits-shown"]) {
      expect(mobileHtml.split(` id="${id}"`).length - 1, `mobile ${id}`).toBe(
        1,
      );
    }
  });

  it("shows the list below the cards and the offer last", () => {
    const order = [
      "btn-start-session",
      "habits",
      "today-week",
      "onboarding-checklist",
      "habits-offer",
      "habits-failed",
      "habits-dismissed",
      "onboarding-view",
    ].map(at);
    expect(order).not.toContain(-1);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it("starts with the English words (desktop) and German words (mobile) and has each word in every language", () => {
    const marked = [
      ...html.matchAll(/data-i18n="(\w+)"[^>]*>([^<]*)</g),
      ...html.matchAll(/data-i18n-placeholder="(\w+)"()/g),
    ];
    expect(marked.length).toBeGreaterThan(25);
    for (const [, key, words] of marked) {
      const seen = LOCALES.map((locale) => {
        setCurrentLocale(locale);
        return t(key);
      });
      expect(seen, key).not.toContain(key);
      // `t` falls back to English, which would pass unnoticed.
      for (const [locale, pack] of Object.entries(TRANSLATION_PACKS)) {
        expect(pack[key], `${locale} ${key}`).toBeTruthy();
      }
      if (words) expect(words, key).toBe(seen[LOCALES.indexOf("en")]);
      if (key in HABITS_EN) {
        for (const pack of Object.values(PACKS)) {
          expect(seen, key).toContain(pack[key as keyof typeof HABITS_DE]);
        }
      }
    }
    const mobileHtml = read("mobile/index.html");
    for (const [, key, raw] of mobileHtml.matchAll(
      /data-i18n="(habits_\w+)"[^>]*>([^<]*)</g,
    )) {
      const words = raw.trim().replace(/\s+/g, " ");
      if (words && key in HABITS_DE) {
        expect(words, `mobile ${key}`).toBe(
          HABITS_DE[key as keyof typeof HABITS_DE],
        );
      }
    }
    setCurrentLocale("en");
  });

  it("offers the switch in the simple settings", () => {
    const start = at("settings-appearance-card");
    const card = html.slice(start, html.indexOf("</article>", start));
    expect(card).toContain('id="habits-shown"');
    expect(card).not.toContain("data-settings-tier");
  });
});

describe("the habits of the open library", () => {
  let byId: Map<string, PageElement>;
  let wakers: Map<string, () => void>;
  /** What the window runs every minute. */
  let everyMinute: () => void;
  let store: Map<string, string>;
  let asked: string[];
  let answer: () => unknown;
  let learner: string | null;
  let persona: string;
  let onToday: boolean;
  let hidden: boolean;
  let opened: string[];
  let habits: HabitsToday;

  const node = (id: string) => byId.get(id) as PageElement;
  const settle = () => new Promise((resolve) => setTimeout(resolve));
  const today = (more: Partial<HabitDay> = {}): HabitDay => ({
    day: new Date().toISOString().slice(0, 10),
    time_zone: "UTC",
    short_day: false,
    habits: [],
    paused: [],
    ...more,
  });
  const start = () => {
    habits = initHabitsToday({
      learner: () => learner,
      persona: () => persona,
      timeZone: () => "UTC",
      onToday: () => onToday,
      openExternal: (url) => opened.push(url),
    });
  };

  beforeEach(() => {
    byId = new Map();
    wakers = new Map();
    store = new Map();
    asked = [];
    opened = [];
    answer = () => ({ success: true, today: today() });
    learner = "me";
    persona = "private";
    onToday = true;
    hidden = false;
    const listen = (type: string, wake: () => void) => wakers.set(type, wake);
    vi.stubGlobal("window", {
      addEventListener: listen,
      setInterval: (check: () => void) => {
        everyMinute = check;
      },
    });
    vi.stubGlobal("document", {
      get hidden() {
        return hidden;
      },
      addEventListener: listen,
      activeElement: null,
      createElement: (tag: string) => new PageElement(tag),
      createElementNS: (_: string, tag: string) => new PageElement(tag),
      getElementById: (id: string) => {
        const found = byId.get(id) ?? new PageElement(id);
        if (!byId.has(id)) {
          found.hidden = new RegExp(` id="${id}"[^>]* hidden>`).test(html);
        }
        byId.set(id, found);
        return found;
      },
    });
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    });
    setCurrentLocale("de");
    setBridgeTransport(async (command, args) => {
      asked.push([command, ...args].join(" "));
      return answer();
    });
    start();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    setCurrentLocale("en");
  });

  it("asks for the learner's day in the window's time zone", async () => {
    await habits.refresh();
    expect(asked).toEqual(["habits-day --user me --time-zone UTC"]);
    expect(node("habits-offer").hidden).toBe(false);
    expect(node("habits-shown").checked).toBe(true);
  });

  it("asks nothing before a library is open", async () => {
    learner = null;
    await habits.refresh();
    expect(asked).toEqual([]);
    expect(node("habits-failed").hidden).toBe(true);
  });

  it("starts without habits for school, until the learner wants them", async () => {
    persona = "school";
    await habits.refresh();
    expect(asked).toEqual([]);
    expect(node("habits-shown").checked).toBe(false);

    node("habits-shown").checked = true;
    node("habits-shown").emit("change");
    await settle();
    expect(node("habits-offer").hidden).toBe(false);
    // The choice outlasts the next start.
    byId.clear();
    start();
    await habits.refresh();
    expect(node("habits-offer").hidden).toBe(false);
  });

  it("remembers that the learner does not want them", async () => {
    await habits.refresh();
    node("habits-offer-dismiss").emit("click");
    expect(node("habits-dismissed").hidden).toBe(false);
    expect(node("habits-shown").checked).toBe(false);
    asked = [];
    await habits.refresh();
    expect(asked).toEqual([]);
  });

  it("shows nothing on a team library, and habits again after it", async () => {
    answer = () => ({ success: false, code: "team_library", message: "no" });
    await habits.refresh();
    for (const id of ["habits", "habits-offer", "habits-failed"]) {
      expect(node(id).hidden, id).toBe(true);
    }
    habits.forget();
    answer = () => ({ success: true, today: today() });
    await habits.refresh();
    expect(node("habits-offer").hidden).toBe(false);
  });

  it("says so when the habits cannot be read", async () => {
    answer = () => {
      throw new Error("database is locked");
    };
    vi.spyOn(console, "error").mockImplementation(() => {});
    await habits.refresh();
    vi.restoreAllMocks();
    expect(node("habits-failed").hidden).toBe(false);
  });

  it("leaves nothing of the library that was open before", async () => {
    await habits.refresh();
    habits.forget();
    expect(node("habits-offer").hidden).toBe(true);
  });

  it("shows the next learner nothing of the one before", async () => {
    const habit = {
      id: "h",
      starter_id: null,
      rhythm: "daily",
      title: "Alices Tagebuch",
      cue: "",
      short_form: "",
      paused_on: null,
      done: false,
      checked_today: false,
      done_by: null,
      week: [],
      done_days: 0,
      counted_days: 0,
    } as unknown as HabitDay["habits"][number];
    answer = () => ({ success: true, today: today({ habits: [habit] }) });
    learner = "alice";
    await habits.refresh();
    // She leaves the form open, with her own text in it.
    const [, more] = node("habits-list").all("button");
    more.click();
    node("habits-texts").emit("click");
    expect(node("habits-form").hidden).toBe(false);

    learner = "bob";
    answer = () => {
      throw new Error("offline");
    };
    vi.spyOn(console, "error").mockImplementation(() => {});
    const reading = habits.refresh();
    expect(node("habits").hidden).toBe(true);
    await reading;
    vi.restoreAllMocks();
    expect(node("habits").hidden).toBe(true);
    expect(node("habits-failed").hidden).toBe(false);
    expect(asked.at(-1)).toContain("--user bob");
  });

  it("remembers dismissing the cleaning-plan offer without hiding daily habits", async () => {
    const habit = {
      id: "h",
      starter_id: "walk",
      rhythm: "daily",
      title: "10 Minuten gehen",
      cue: "",
      short_form: "",
      paused_on: null,
      done: false,
      checked_today: false,
      done_by: null,
      week: [],
      done_days: 0,
      counted_days: 0,
    } as unknown as HabitDay["habits"][number];
    answer = () => ({ success: true, today: today({ habits: [habit] }) });
    await habits.refresh();
    expect(node("habits").hidden).toBe(false);
    expect(node("habits-offer").hidden).toBe(false);
    expect(node("habits-offer-heading").textContent).toBe(
      HABITS_DE.habits_cleaning_offer_title,
    );

    node("habits-offer-dismiss").emit("click");
    expect(node("habits").hidden).toBe(false);
    expect(node("habits-offer").hidden).toBe(true);
    expect(node("habits-shown").checked).toBe(true);

    // Persists across restart.
    byId.clear();
    start();
    await habits.refresh();
    expect(node("habits").hidden).toBe(false);
    expect(node("habits-offer").hidden).toBe(true);
  });

  it("reads the new day in a window that stayed open overnight", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 23, 23, 50));
    await habits.refresh();
    asked = [];
    vi.setSystemTime(new Date(2026, 11, 23, 23, 59));
    everyMinute();
    await settle();
    expect(asked).toEqual([]);
    vi.setSystemTime(new Date(2026, 11, 24, 0, 1));
    everyMinute();
    await settle();
    everyMinute();
    await settle();
    expect(asked).toHaveLength(1);
  });

  it("puts the words of the new language on the page, including dynamic cleaning-plan headings", async () => {
    const habit = {
      id: "h",
      starter_id: "walk",
      rhythm: "daily",
      title: "10 Minuten gehen",
      cue: "",
      short_form: "",
      paused_on: null,
      done: false,
      checked_today: false,
      done_by: null,
      week: [],
      done_days: 0,
      counted_days: 0,
    } as unknown as HabitDay["habits"][number];
    answer = () => ({ success: true, today: today({ habits: [habit] }) });
    await habits.refresh();
    expect(node("habits-offer-heading").textContent).toBe(
      HABITS_DE.habits_cleaning_offer_title,
    );

    const title = Object.assign(new PageElement("h2"), {
      dataset: { i18n: "habits_title" },
    });
    document.querySelectorAll = (() => [title]) as never;
    for (const name of ["title", "cue", "short"]) {
      node(`habits-field-${name}`).dataset = {
        i18nPlaceholder: `habits_field_${name}_ph`,
      };
    }
    setCurrentLocale("fr");
    habits.translate();
    expect(title.textContent).toBe(HABITS_FR.habits_title);
    expect(
      (node("habits-field-cue") as unknown as HTMLInputElement).placeholder,
    ).toBe(HABITS_FR.habits_field_cue_ph);
    // Painter-owned cleaning-plan heading repaints synchronously in French without reverting to daily copy.
    expect(node("habits-offer-heading").textContent).toBe(
      HABITS_FR.habits_cleaning_offer_title,
    );
  });

  it("reads again when the window comes back to Today", async () => {
    for (const type of ["focus", "online", "visibilitychange"]) {
      asked = [];
      wakers.get(type)?.();
      await settle();
      expect(asked, type).toHaveLength(1);
    }
    asked = [];
    onToday = false;
    wakers.get("focus")?.();
    onToday = true;
    hidden = true;
    wakers.get("visibilitychange")?.();
    await settle();
    expect(asked).toEqual([]);
  });

  it("reads once when focus and visibility come together", async () => {
    wakers.get("focus")?.();
    wakers.get("visibilitychange")?.();
    await settle();
    expect(asked).toHaveLength(1);
  });

  it("opens a lesson in the learner's browser", () => {
    const why = node("habits-why");
    why.href = "https://academy.zam-os.org/x/#lesson=y";
    const preventDefault = vi.fn();
    why.emit("click", { preventDefault });
    expect(opened).toEqual(["https://academy.zam-os.org/x/#lesson=y"]);
    expect(preventDefault).toHaveBeenCalled();
  });
});

describe("where the Studio calls the habits", () => {
  const main = read("desktop/src/main.ts");
  const body = (name: string) => {
    const start = main.indexOf(`function ${name}(`);
    expect(start, name).toBeGreaterThan(-1);
    return main.slice(start, main.indexOf("\n}\n", start));
  };

  it("reads after the dashboard, on each visit and after a new language", () => {
    expect(body("loadDashboard")).toContain("habitsToday?.refresh()");
    expect(body("switchView")).toMatch(
      /viewId === "dashboard-view"\) void habitsToday\?\.refresh\(\)/,
    );
    expect(body("setLocale")).toContain("habitsToday?.refresh()");
    expect(body("initializeTranslations")).toContain(
      "habitsToday?.translate()",
    );
  });

  it("forgets with the library", () => {
    expect(body("handleServerDbReady")).toContain("habitsToday?.forget()");
  });

  it("asks for the learner, the day and the start persona of the Studio", () => {
    const start = main.indexOf('initPanel("habits", () => {');
    expect(start).toBeGreaterThan(main.indexOf('"DOMContentLoaded"'));
    const wiring = main.slice(start, main.indexOf("\n  });", start));
    for (const line of [
      "habitsToday = initHabitsToday({",
      "learner: () => desktopUserId,",
      "persona: () => onboardingPersonaId,",
      "timeZone: learnerTimeZone,",
      'document.getElementById("dashboard-view")!.classList.contains("active")',
      "openExternal: (url: string) => void openUrl(url),",
    ]) {
      expect(wiring).toContain(line);
    }
  });

  it("hides the switch on a team library", () => {
    expect(body("loadDatabaseStatus")).toMatch(
      /"habits-setting"\)!\.hidden =\s*result\.target\.kind === "postgres";/,
    );
  });
});
