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
          /\btipp|klick|\btap\b|\bclick|\bcliqu|\btouche[rz]|\btoca\b|\btoque\b|\bpulsa\b|\bhaz clic|点击|点按|タップ|クリック/i,
        );
      }
    }
  });
});

describe("the markup of the Today page", () => {
  const at = (id: string) => html.indexOf(` id="${id}"`);

  it("has every part the painter and the wiring look up, once", () => {
    const ids: string[] = ["habits-setting", "habits-shown"];
    vi.stubGlobal("document", {
      getElementById: (id: string) => {
        ids.push(id);
        return new PageElement(id);
      },
    });
    habitsElements();
    vi.unstubAllGlobals();
    for (const id of ids) {
      expect(html.split(` id="${id}"`).length - 1, id).toBe(1);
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

  it("starts with the English words and has each word in every language", () => {
    const marked = [
      ...html.matchAll(/data-i18n="(\w+)"[^>]*>([^<]*)</g),
      ...html.matchAll(/data-i18n-placeholder="(\w+)"()/g),
    ];
    expect(marked.length).toBeGreaterThan(30);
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
    vi.stubGlobal("window", { addEventListener: listen });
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
    expect(node("habits-setting").hidden).toBe(false);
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

  it("shows neither habits nor the switch on a team library", async () => {
    answer = () => ({ success: false, code: "team_library", message: "no" });
    await habits.refresh();
    for (const id of ["habits", "habits-offer", "habits-failed"]) {
      expect(node(id).hidden, id).toBe(true);
    }
    expect(node("habits-setting").hidden).toBe(true);
    // The learner goes back to a library of their own.
    habits.forget();
    answer = () => ({ success: true, today: today() });
    await habits.refresh();
    expect(node("habits-setting").hidden).toBe(false);
  });

  it("keeps the switch when the habits could only not be read", async () => {
    answer = () => {
      throw new Error("database is locked");
    };
    vi.spyOn(console, "error").mockImplementation(() => {});
    await habits.refresh();
    vi.restoreAllMocks();
    expect(node("habits-failed").hidden).toBe(false);
    expect(node("habits-setting").hidden).toBe(false);
  });

  it("leaves nothing of the library that was open before", async () => {
    await habits.refresh();
    habits.forget();
    expect(node("habits-offer").hidden).toBe(true);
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

  it("forgets with the library and with the learner", () => {
    expect(body("handleServerDbReady")).toContain("habitsToday?.forget()");
    expect(body("loadDashboard")).toMatch(
      /previousDesktopUserId !== desktopUserId\) habitsToday\?\.forget\(\)/,
    );
  });
});
