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
  habitError,
} from "./habits-view.js";

/** Whether this computer shows habits; unset until the learner says so. */
const SHOWN_STORAGE_KEY = "zam:habits-today";

/** Whether the cleaning-plan offer below the cards is still shown here. */
const CLEANING_OFFER_STORAGE_KEY = "zam:cleaning-offer";

/** How often a window that stays open looks whether the day is over. */
const DAY_CHECK_MS = 60_000;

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
  /**
   * Another library is open: nothing of this one may stay. Another learner of
   * the same library is noticed with the next read.
   */
  forget(): void;
  /** The words of the page, after the language changed. */
  translate(): void;
}

export function initHabitsToday(deps: HabitsTodayDeps): HabitsToday {
  const page = habitsElements();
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

  const cleaningOffer = {
    get: () => localStorage.getItem(CLEANING_OFFER_STORAGE_KEY) !== "no",
    set: (on: boolean) =>
      localStorage.setItem(CLEANING_OFFER_STORAGE_KEY, on ? "yes" : "no"),
  };

  const paint = createHabitsPainter(page, words, () => controller);
  const controller: HabitsController = createHabitsController({
    source: bridgeHabitsSource({
      run: runBridge,
      learner: deps.learner,
      timeZone: deps.timeZone,
      locale,
    }),
    locale,
    errorMessage: (error, rhythm) => habitError(error, words, rhythm),
    shown,
    cleaningOffer,
    paint: (state) => {
      toggle.checked = shown.get();
      paint(state);
    },
  });

  const calendarDay = () => new Date().toDateString();
  let reading = 0;
  /** Whose habits are on screen, and the day they were read on. */
  let of: string | null = null;
  let readOn = calendarDay();
  async function read(request: () => Promise<void>): Promise<void> {
    const learner = deps.learner();
    if (learner === null) return;
    if (learner !== of) controller.forget();
    of = learner;
    readOn = calendarDay();
    reading += 1;
    try {
      await request();
    } finally {
      reading -= 1;
    }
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
  // Left open overnight it gets no event, and yesterday's list must not wait
  // for the first tick of the morning.
  window.setInterval(() => {
    if (calendarDay() !== readOn) wake();
  }, DAY_CHECK_MS);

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
      controller.repaint();
    },
  };
}
