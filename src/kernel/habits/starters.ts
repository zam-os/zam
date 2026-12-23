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
  texts: Record<SupportedLocale, HabitText>;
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
      es: {
        cue: "Al levantarte",
        title: "Ventilar a fondo de 5 a 10 minutos",
        short_form: "Una habitación",
      },
      fr: {
        cue: "Après le lever",
        title: "Aérer en grand 5 à 10 minutes",
        short_form: "Une pièce",
      },
      pt: {
        cue: "Depois de levantar",
        title: "Abrir bem as janelas por 5 a 10 minutos",
        short_form: "Um cômodo",
      },
      zh: {
        cue: "起床后",
        title: "开窗通风 5 到 10 分钟",
        short_form: "一个房间",
      },
      ja: {
        cue: "起きたあと",
        title: "窓を大きく開けて5〜10分換気する",
        short_form: "1部屋だけ",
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
      es: {
        cue: "Con el café",
        title: "Repasar las tarjetas de ZAM",
        short_form: "3 tarjetas",
      },
      fr: {
        cue: "Avec le café",
        title: "Réviser les cartes ZAM",
        short_form: "3 cartes",
      },
      pt: {
        cue: "Na hora do café",
        title: "Revisar os cartões do ZAM",
        short_form: "3 cartões",
      },
      zh: {
        cue: "喝咖啡时",
        title: "复习 ZAM 卡片",
        short_form: "3 张卡片",
      },
      ja: {
        cue: "コーヒーを飲みながら",
        title: "ZAMのカードを復習する",
        short_form: "3枚",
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
      es: {
        cue: "En la comida",
        title: "Añadir verdura o fruta",
        short_form: "Una pieza de fruta",
      },
      fr: {
        cue: "Au déjeuner",
        title: "Ajouter des légumes ou un fruit",
        short_form: "Un fruit",
      },
      pt: {
        cue: "No almoço",
        title: "Acrescentar legumes ou frutas",
        short_form: "Uma fruta",
      },
      zh: {
        cue: "午餐时",
        title: "加一份蔬菜或水果",
        short_form: "一个水果",
      },
      ja: {
        cue: "昼食のとき",
        title: "野菜か果物を一品加える",
        short_form: "果物を1つ",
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
      es: {
        cue: "Después del trabajo",
        title: "Caminar 10 minutos",
        short_form: "Salir un momento a la calle",
      },
      fr: {
        cue: "Après le travail",
        title: "Marcher 10 minutes",
        short_form: "Sortir une fois devant la porte",
      },
      pt: {
        cue: "Depois do trabalho",
        title: "Caminhar por 10 minutos",
        short_form: "Sair um pouco de casa",
      },
      zh: {
        cue: "下班后",
        title: "步行 10 分钟",
        short_form: "出门走一走",
      },
      ja: {
        cue: "仕事のあと",
        title: "10分歩く",
        short_form: "一度外に出る",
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
      es: {
        cue: "Después de cenar",
        title: "Poner orden 12 minutos",
        short_form: "3 minutos: basura, platos, ropa para mañana",
      },
      fr: {
        cue: "Après le dîner",
        title: "12 minutes pour tout remettre en ordre",
        short_form: "3 minutes : poubelle, vaisselle, vêtements pour demain",
      },
      pt: {
        cue: "Depois do jantar",
        title: "12 minutos para pôr a casa em ordem",
        short_form: "3 minutos: lixo, louça, roupa para amanhã",
      },
      zh: {
        cue: "晚饭后",
        title: "花 12 分钟收拾整理",
        short_form: "3 分钟：垃圾、碗碟、明天的衣服",
      },
      ja: {
        cue: "夕食のあと",
        title: "12分で一日の片付け",
        short_form: "3分だけ：ゴミ、食器、明日の服",
      },
    },
  },
];

export function habitStarter(id: string | null): HabitStarter | null {
  return HABIT_STARTERS.find((starter) => starter.id === id) ?? null;
}

/** A starter's texts in the learner's language. */
export function habitStarterText(
  starter: HabitStarter,
  locale: SupportedLocale,
): HabitText {
  return starter.texts[locale];
}
