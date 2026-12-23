/**
 * The habits on the Studio's Today page: the parts they share with the phone,
 * put together with the bridge, the settings and the window.
 */

import { runBridge } from "../bridge-transport.js";
import { currentLocale, LOCALES, t, tf } from "../i18n.js";
import { bridgeHabitsSource } from "./habits-bridge.js";
import { createHabitsPainter, habitsElements } from "./habits-painter.js";
import {
  createHabitsController,
  type HabitsController,
  type HabitsState,
  habitError,
} from "./habits-view.js";

/** Whether this computer shows habits; unset until the learner says so. */
const SHOWN_STORAGE_KEY = "zam:habits-today";

export interface HabitsTodayDeps {
  /** Null until a library is open. */
  learner(): string | null;
  /** Someone who set ZAM up for school starts without habits. */
  persona(): string;
  timeZone(): string;
  /** Whether the Today page is on screen. */
  onToday(): boolean;
  openExternal(url: string): void;
}

export interface HabitsToday {
  /** Read again. Does nothing until a library is open. */
  refresh(): Promise<void>;
  /** Another library or learner: nothing of this one may stay. */
  forget(): void;
  /** The words of the page, after the language changed. */
  translate(): void;
}

export function initHabitsToday(deps: HabitsTodayDeps): HabitsToday {
  const page = habitsElements();
  const setting = document.getElementById("habits-setting") as HTMLElement;
  const toggle = document.getElementById("habits-shown") as HTMLInputElement;
  const locale = () => LOCALES.find((id) => id === currentLocale) ?? "en";
  const words = { t, tf, locale };

  const shown = {
    get: () => {
      const choice = localStorage.getItem(SHOWN_STORAGE_KEY);
      return choice === null ? deps.persona() !== "school" : choice === "yes";
    },
    set: (on: boolean) =>
      localStorage.setItem(SHOWN_STORAGE_KEY, on ? "yes" : "no"),
  };

  let view: HabitsState["view"] = "hidden";
  const paint = createHabitsPainter(page, words, () => controller);
  const controller: HabitsController = createHabitsController({
    source: bridgeHabitsSource({
      run: runBridge,
      learner: deps.learner,
      timeZone: deps.timeZone,
      locale,
    }),
    locale,
    errorMessage: (error) => habitError(error, words),
    shown,
    paint: (state) => {
      view = state.view;
      toggle.checked = shown.get();
      paint(state);
    },
  });

  let reading = 0;
  async function read(request: () => Promise<void>): Promise<void> {
    if (deps.learner() === null) return;
    reading += 1;
    try {
      await request();
    } finally {
      reading -= 1;
    }
    // Switched on, read, and still nothing: a team library has no habits, so
    // there is nothing to switch either.
    setting.hidden = shown.get() && view === "hidden";
  }
  const refresh = () => read(() => controller.refresh());

  toggle.addEventListener(
    "change",
    () => void read(() => controller.setShown(toggle.checked)),
  );
  page.why.addEventListener("click", (event) => {
    event.preventDefault();
    deps.openExternal(page.why.href);
  });

  // The window comes back: another day may have begun, or the phone was used.
  const wake = () => {
    if (reading === 0 && !document.hidden && deps.onToday()) void refresh();
  };
  window.addEventListener("focus", wake);
  window.addEventListener("online", wake);
  document.addEventListener("visibilitychange", wake);

  return {
    refresh,
    forget: () => controller.forget(),
    translate() {
      // Only the habits are marked up this way, as on the phone.
      for (const node of document.querySelectorAll<HTMLElement>(
        "[data-i18n]",
      )) {
        node.textContent = t(node.dataset.i18n as string);
      }
      for (const field of [page.fieldTitle, page.fieldCue, page.fieldShort]) {
        field.placeholder = t(field.dataset.i18nPlaceholder as string);
      }
    },
  };
}
