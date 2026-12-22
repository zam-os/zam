/**
 * The starter recommendation of the habit tracker (ADR 2026-12-22,
 * Decision 4).
 *
 * Five habits that fit many people, in the order of a day. Three are
 * preselected: a short list is easier to keep than a long one. Adopting a
 * starter copies its texts into the learner's own habit, which is theirs to
 * change; the starter id stays, so the habit keeps its lesson.
 */

import type { SupportedLocale } from "../system/locale.js";

/** The ZAM Academy lesson that explains why a habit helps. */
export interface HabitLesson {
  tileId: string;
  url: string;
  /** Language of the lesson; not every lesson is translated. */
  language: SupportedLocale;
}

export interface HabitText {
  /** The moment in the day that starts the habit ("After dinner"). */
  cue: string;
  title: string;
  /** What is left of it on a hard day ("3 minutes: …"). */
  short_form: string;
}

export interface HabitStarter {
  id: string;
  /** Preselected in the first offer. */
  preselected: boolean;
  lesson: HabitLesson | null;
  texts: { de: HabitText; en: HabitText };
}

/**
 * The starter whose days fill in from the review log. A learner ticks nothing
 * for work ZAM has already seen.
 */
export const REVIEWS_STARTER_ID = "zam-cards";

function academyLesson(app: string, lesson: string): HabitLesson {
  return {
    tileId: `zam-academy:${app}`,
    url: `https://academy.zam-os.org/${app}/#lesson=${lesson}`,
    language: "de",
  };
}

/**
 * Starter ids are stored on the learner's habits: never rename or reuse one.
 */
export const HABIT_STARTERS: readonly HabitStarter[] = [
  {
    id: "air-rooms",
    preselected: false,
    lesson: academyLesson("meister-klarheit-ordnung", "raumklima-schimmel"),
    texts: {
      de: {
        cue: "Nach dem Aufstehen",
        title: "5 bis 10 Minuten stoßlüften",
        short_form: "Ein Raum",
      },
      en: {
        cue: "After getting up",
        title: "Open the windows wide for 5 to 10 minutes",
        short_form: "One room",
      },
    },
  },
  {
    id: REVIEWS_STARTER_ID,
    preselected: true,
    lesson: null,
    texts: {
      de: {
        cue: "Beim Kaffee",
        title: "ZAM-Karten wiederholen",
        short_form: "3 Karten",
      },
      en: {
        cue: "With your coffee",
        title: "Review your ZAM cards",
        short_form: "3 cards",
      },
    },
  },
  {
    id: "vegetables",
    preselected: false,
    lesson: academyLesson("gesunde-ernaehrung", "alltagsteller-makros"),
    texts: {
      de: {
        cue: "Beim Mittagessen",
        title: "Gemüse oder Obst dazu",
        short_form: "Ein Stück Obst",
      },
      en: {
        cue: "At lunch",
        title: "Add vegetables or fruit",
        short_form: "One piece of fruit",
      },
    },
  },
  {
    id: "walk",
    preselected: true,
    // The lesson follows with the planned Academy package `gesunder-koerper`.
    lesson: null,
    texts: {
      de: {
        cue: "Nach der Arbeit",
        title: "10 Minuten gehen",
        short_form: "Einmal vor die Tür",
      },
      en: {
        cue: "After work",
        title: "Walk for 10 minutes",
        short_form: "Step outside once",
      },
    },
  },
  {
    id: "evening-reset",
    preselected: true,
    lesson: academyLesson("meister-klarheit-ordnung", "tagesreset-notfall"),
    texts: {
      de: {
        cue: "Nach dem Abendessen",
        title: "12 Minuten Tagesreset",
        short_form: "3 Minuten: Müll, Geschirr, Kleidung für morgen",
      },
      en: {
        cue: "After dinner",
        title: "12-minute evening reset",
        short_form: "3 minutes: rubbish, dishes, clothes for tomorrow",
      },
    },
  },
];

export function habitStarter(id: string | null): HabitStarter | null {
  return HABIT_STARTERS.find((starter) => starter.id === id) ?? null;
}

/** A starter's texts in the learner's language, English where none exists. */
export function habitStarterText(
  starter: HabitStarter,
  locale: SupportedLocale,
): HabitText {
  return locale === "de" ? starter.texts.de : starter.texts.en;
}
