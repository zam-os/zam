/**
 * The starter recommendations of the habit tracker (ADR 2026-12-22, Decision 4)
 * and the cleaning plan (ADR 2026-12-25, Decision 1).
 *
 * Five daily habits in the order of a day (three preselected), plus seven
 * cleaning-plan chores — four weekly and three monthly (four preselected).
 * Adopting a starter copies its texts into the learner's own row, which is
 * theirs to change; the starter id stays, so it keeps its Academy lesson.
 */

import type { SupportedLocale } from "../system/locale.js";

/** Rhythms this version of ZAM knows. Newer ones are left alone. */
export type HabitRhythm = "daily" | "weekly" | "monthly";

export const HABIT_RHYTHMS: readonly HabitRhythm[] = [
  "daily",
  "weekly",
  "monthly",
];

/** The ZAM Academy lesson that explains why a habit or chore helps. */
export interface HabitLesson {
  tileId: string;
  url: string;
  /** Language of the lesson; not every lesson is translated. */
  language: SupportedLocale;
}

export interface HabitText {
  /** The moment that starts it ("After dinner", "At the weekend"). */
  cue: string;
  title: string;
  /** What is left of it on a hard day ("3 minutes: …", "Sink, toilet and taps"). */
  short_form: string;
}

export interface HabitStarter {
  id: string;
  rhythm: HabitRhythm;
  /** Preselected in the first offer for its group. */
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
  // ── Daily habits (ADR 2026-12-22) ──────────────────────────────────────────
  {
    id: "air-rooms",
    rhythm: "daily",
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
    rhythm: "daily",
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
    rhythm: "daily",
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
    rhythm: "daily",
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
    rhythm: "daily",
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

  // ── Cleaning plan: weekly chores (ADR 2026-12-25) ──────────────────────────
  {
    id: "clean-bath",
    rhythm: "weekly",
    preselected: true,
    lesson: academyLesson("meister-klarheit-ordnung", "sinner-ph-reiniger"),
    texts: {
      de: {
        cue: "Am Wochenende",
        title: "Bad reinigen",
        short_form: "Waschbecken, WC und Armaturen",
      },
      en: {
        cue: "At the weekend",
        title: "Clean the bathroom",
        short_form: "Sink, toilet and taps",
      },
      es: {
        cue: "El fin de semana",
        title: "Limpiar el baño",
        short_form: "Lavabo, inodoro y grifos",
      },
      fr: {
        cue: "Le week-end",
        title: "Nettoyer la salle de bain",
        short_form: "Lavabo, toilettes et robinets",
      },
      pt: {
        cue: "No fim de semana",
        title: "Limpar o banheiro",
        short_form: "Pia, vaso sanitário e torneiras",
      },
      zh: {
        cue: "周末时",
        title: "清洁卫生间",
        short_form: "洗手池、马桶和水龙头",
      },
      ja: {
        cue: "週末に",
        title: "浴室とトイレを掃除する",
        short_form: "洗面台・便器・蛇口だけ",
      },
    },
  },
  {
    id: "clean-kitchen",
    rhythm: "weekly",
    preselected: true,
    lesson: academyLesson("meister-klarheit-ordnung", "gezielte-hygiene"),
    texts: {
      de: {
        cue: "Einmal pro Woche",
        title: "Küche reinigen und Lappen bei 60 °C waschen",
        short_form: "Spüle, Arbeitsfläche und frischer Lappen",
      },
      en: {
        cue: "Once a week",
        title: "Clean the kitchen and wash cloths at 60 °C",
        short_form: "Sink, worktop and a fresh cloth",
      },
      es: {
        cue: "Una vez por semana",
        title: "Limpiar la cocina y lavar paños a 60 °C",
        short_form: "Fregadero, encimera y paño limpio",
      },
      fr: {
        cue: "Une fois par semaine",
        title: "Nettoyer la cuisine et laver les torchons à 60 °C",
        short_form: "Évier, plan de travail et torchon propre",
      },
      pt: {
        cue: "Uma vez por semana",
        title: "Limpar a cozinha e lavar panos a 60 °C",
        short_form: "Pia, bancada e pano limpo",
      },
      zh: {
        cue: "每周一次",
        title: "清洁厨房并用 60 °C 清洗抹布",
        short_form: "水槽、台面并换一条干净抹布",
      },
      ja: {
        cue: "週に一度",
        title: "キッチンを拭きふきんを60 °Cで洗う",
        short_form: "シンク・調理台と新しいふきん",
      },
    },
  },
  {
    id: "clean-floors",
    rhythm: "weekly",
    preselected: true,
    lesson: academyLesson(
      "meister-klarheit-ordnung",
      "wochen-quartals-rhythmus",
    ),
    texts: {
      de: {
        cue: "Am Wochenende",
        title: "Böden saugen oder wischen",
        short_form: "Küche und Flur saugen",
      },
      en: {
        cue: "At the weekend",
        title: "Vacuum or mop the floors",
        short_form: "Vacuum kitchen and hallway",
      },
      es: {
        cue: "El fin de semana",
        title: "Aspirar o fregar los suelos",
        short_form: "Aspirar cocina y pasillo",
      },
      fr: {
        cue: "Le week-end",
        title: "Passer l'aspirateur ou la serpillière",
        short_form: "Aspirer la cuisine et l'entrée",
      },
      pt: {
        cue: "No fim de semana",
        title: "Aspirar ou passar pano no chão",
        short_form: "Aspirar a cozinha e o corredor",
      },
      zh: {
        cue: "周末时",
        title: "吸尘或拖地",
        short_form: "只吸厨房和走廊",
      },
      ja: {
        cue: "週末に",
        title: "床に掃除機をかけるか拭く",
        short_form: "キッチンと廊下だけ掃除機",
      },
    },
  },
  {
    id: "change-linen",
    rhythm: "weekly",
    preselected: false,
    lesson: academyLesson(
      "meister-klarheit-ordnung",
      "sortieren-temperatur-maschine",
    ),
    texts: {
      de: {
        cue: "Am Wochenende",
        title: "Bettwäsche und Handtücher wechseln",
        short_form: "Nur Handtücher wechseln",
      },
      en: {
        cue: "At the weekend",
        title: "Change bed linen and towels",
        short_form: "Fresh towels only",
      },
      es: {
        cue: "El fin de semana",
        title: "Cambiar sábanas y toallas",
        short_form: "Solo cambiar toallas",
      },
      fr: {
        cue: "Le week-end",
        title: "Changer les draps et les serviettes",
        short_form: "Seulement les serviettes",
      },
      pt: {
        cue: "No fim de semana",
        title: "Trocar roupa de cama e toalhas",
        short_form: "Apenas trocar as toalhas",
      },
      zh: {
        cue: "周末时",
        title: "更换床单和毛巾",
        short_form: "只换毛巾",
      },
      ja: {
        cue: "週末に",
        title: "シーツとタオルを替える",
        short_form: "タオルだけ替える",
      },
    },
  },

  // ── Cleaning plan: monthly chores (ADR 2026-12-25) ─────────────────────────
  {
    id: "clean-fridge",
    rhythm: "monthly",
    preselected: true,
    lesson: academyLesson("meister-klarheit-ordnung", "zonen-kueche-familie"),
    texts: {
      de: {
        cue: "Anfang des Monats",
        title: "Kühlschrank prüfen und auswischen",
        short_form: "Offenes prüfen und Boden abwischen",
      },
      en: {
        cue: "Start of the month",
        title: "Check and wipe the fridge",
        short_form: "Check open food and wipe the bottom shelf",
      },
      es: {
        cue: "A principio de mes",
        title: "Revisar y limpiar la nevera",
        short_form: "Revisar lo abierto y limpiar la balda inferior",
      },
      fr: {
        cue: "En début de mois",
        title: "Vérifier et nettoyer le réfrigérateur",
        short_form:
          "Vérifier les produits ouverts et essuyer la clayette du bas",
      },
      pt: {
        cue: "No início do mês",
        title: "Conferir e limpar a geladeira",
        short_form: "Ver itens abertos e limpar a parte de baixo",
      },
      zh: {
        cue: "每月初",
        title: "检查并擦拭冰箱",
        short_form: "检查已开封食物并擦拭底层",
      },
      ja: {
        cue: "月の初めに",
        title: "冷蔵庫を確認して拭き掃除する",
        short_form: "開封済みの確認と下段だけ拭く",
      },
    },
  },
  {
    id: "machine-care",
    rhythm: "monthly",
    preselected: false,
    lesson: academyLesson(
      "meister-klarheit-ordnung",
      "sortieren-temperatur-maschine",
    ),
    texts: {
      de: {
        cue: "Einmal im Monat",
        title: "Waschmaschine bei 60 °C pflegen",
        short_form: "60-°C-Wäsche mit Vollwaschpulver starten",
      },
      en: {
        cue: "Once a month",
        title: "Run a 60 °C wash for machine care",
        short_form: "One 60 °C load with powder detergent",
      },
      es: {
        cue: "Una vez al mes",
        title: "Lavado a 60 °C para cuidar la lavadora",
        short_form: "Una colada a 60 °C con detergente en polvo",
      },
      fr: {
        cue: "Une fois par mois",
        title: "Lavage à 60 °C pour entretenir la machine",
        short_form: "Un cycle à 60 °C avec de la lessive en poudre",
      },
      pt: {
        cue: "Uma vez por mês",
        title: "Lavagem a 60 °C para cuidar da máquina",
        short_form: "Uma lavagem a 60 °C com sabão em pó",
      },
      zh: {
        cue: "每月一次",
        title: "用 60 °C 洗涤保养洗衣机",
        short_form: "用洗衣粉跑一次 60 °C 洗涤",
      },
      ja: {
        cue: "月に一度",
        title: "洗濯機を60 °C洗濯でお手入れする",
        short_form: "粉末洗剤で60 °Cの洗濯を1回",
      },
    },
  },
  {
    id: "descale-filters",
    rhythm: "monthly",
    preselected: false,
    lesson: academyLesson("meister-klarheit-ordnung", "sinner-ph-reiniger"),
    texts: {
      de: {
        cue: "Einmal im Monat",
        title: "Geräte entkalken und Siebe reinigen",
        short_form: "Wasserkocher entkalken",
      },
      en: {
        cue: "Once a month",
        title: "Descale appliances and clean filters",
        short_form: "Descale the kettle",
      },
      es: {
        cue: "Una vez al mes",
        title: "Descalcificar aparatos y limpiar filtros",
        short_form: "Descalcificar el hervidor",
      },
      fr: {
        cue: "Une fois par mois",
        title: "Détartrer les appareils et nettoyer les filtres",
        short_form: "Détartrer la bouilloire",
      },
      pt: {
        cue: "Uma vez por mês",
        title: "Descalcificar aparelhos e limpar filtros",
        short_form: "Descalcificar a chaleira",
      },
      zh: {
        cue: "每月一次",
        title: "电器除垢并清理滤网",
        short_form: "给热水壶除垢",
      },
      ja: {
        cue: "月に一度",
        title: "家電の水垢を取りフィルターを掃除する",
        short_form: "電気ケトルだけ水垢取り",
      },
    },
  },
];

/** The five daily habit starters (ADR 2026-12-22). */
export const DAILY_HABIT_STARTERS: readonly HabitStarter[] =
  HABIT_STARTERS.filter((starter) => starter.rhythm === "daily");

/** The seven weekly and monthly cleaning-plan starters (ADR 2026-12-25). */
export const CLEANING_STARTERS: readonly HabitStarter[] = HABIT_STARTERS.filter(
  (starter) => starter.rhythm !== "daily",
);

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
