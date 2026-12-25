/**
 * The habits of the phone: the kernel on Mobile's own database, and whether
 * this phone shows them. What is on screen is shared with the Studio
 * (`desktop/src/habits/`).
 */

import type { HabitsSource } from "../../desktop/src/habits/habits-view.js";
import type { Database } from "../../src/kernel/db/types.js";
import {
  adoptHabitStarters,
  createHabit,
  deleteHabit,
  getHabitDay,
  orderHabits,
  pauseHabit,
  resumeHabit,
  setHabitCheck,
  setShortDay,
  updateHabit,
} from "../../src/kernel/habits/habit.js";
import type { Locale } from "./i18n.js";

/** Whether this device shows habits; on until the learner says "Nicht jetzt". */
const SHOWN_STORAGE_KEY = "zam.mobile-habits-shown.v1";

/** Whether the cleaning-plan offer below the cards is still shown here. */
const CLEANING_OFFER_STORAGE_KEY = "zam.mobile-cleaning-offer.v1";

export function readHabitsShown(storage: Pick<Storage, "getItem">): boolean {
  return storage.getItem(SHOWN_STORAGE_KEY) !== "no";
}

export function writeHabitsShown(
  storage: Pick<Storage, "setItem">,
  on: boolean,
): void {
  storage.setItem(SHOWN_STORAGE_KEY, on ? "yes" : "no");
}

export function readCleaningOfferShown(
  storage: Pick<Storage, "getItem">,
): boolean {
  return storage.getItem(CLEANING_OFFER_STORAGE_KEY) !== "no";
}

export function writeCleaningOfferShown(
  storage: Pick<Storage, "setItem">,
  on: boolean,
): void {
  storage.setItem(CLEANING_OFFER_STORAGE_KEY, on ? "yes" : "no");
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
