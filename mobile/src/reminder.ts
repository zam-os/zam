/**
 * The daily reminder: when it comes, what it says, and when it stays silent.
 *
 * FR-5: one configurable daily notification, no streaks or gamification. It
 * covers due cards and open habits (ADR 2026-12-22 Decision 8); there is no
 * second one. Everything that can be decided is decided here and unit-tested.
 * The native side (`ReminderPlugin.kt` with `DueReminderWorker.kt`, and
 * `ReminderPlugin.swift`) gets a finished text and shows it at the set time,
 * or nothing when the text is empty.
 *
 * Neither platform asks the library again, so the text is as fresh as the last
 * time the app was open — a deliberate simplicity tradeoff recorded in the ADR.
 */

export interface ReminderConfig {
  enabled: boolean;
  hour: number;
  minute: number;
}

export const REMINDER_STORAGE_KEY = "zam.mobile-reminder.v1";

export const DEFAULT_REMINDER: ReminderConfig = {
  enabled: false,
  hour: 17,
  minute: 0,
};

function clampInt(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  const parsed = typeof value === "number" ? Math.trunc(value) : Number.NaN;
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) return fallback;
  return parsed;
}

export function parseReminderConfig(raw: string | null): ReminderConfig {
  if (!raw) return { ...DEFAULT_REMINDER };
  try {
    const value = JSON.parse(raw) as Partial<ReminderConfig>;
    return {
      enabled: value.enabled === true,
      hour: clampInt(value.hour, 0, 23, DEFAULT_REMINDER.hour),
      minute: clampInt(value.minute, 0, 59, DEFAULT_REMINDER.minute),
    };
  } catch {
    return { ...DEFAULT_REMINDER };
  }
}

/** Parse an `<input type="time">` "HH:MM" value, or null when malformed. */
export function parseTimeInput(
  value: string,
): { hour: number; minute: number } | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}

export function formatTimeInput(config: ReminderConfig): string {
  const hh = String(config.hour).padStart(2, "0");
  const mm = String(config.minute).padStart(2, "0");
  return `${hh}:${mm}`;
}

/**
 * Milliseconds from `now` until the next local occurrence of `hour:minute`.
 * When the target is now or already past today, schedule for tomorrow so the
 * first notification never fires immediately on enable.
 */
export function millisUntilNext(
  hour: number,
  minute: number,
  now: Date = new Date(),
): number {
  const target = new Date(now);
  target.setHours(hour, minute, 0, 0);
  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  return target.getTime() - now.getTime();
}

/** What the app knew when it was last open. */
export interface ReminderState {
  /** Whose cards and habits these are. */
  learner: string;
  /** Cards that were due. */
  cards: number;
  /** Whether a habit of that day was still open. */
  habitOpen: boolean;
}

export const REMINDER_STATE_STORAGE_KEY = "zam.mobile-reminder-state.v1";

/** Null until the app has looked at the library once. */
export function parseReminderState(raw: string | null): ReminderState | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<ReminderState> | null;
    if (!value || typeof value.learner !== "string") return null;
    return {
      learner: value.learner,
      cards: clampInt(value.cards, 0, Number.MAX_SAFE_INTEGER, 0),
      habitOpen: value.habitOpen === true,
    };
  } catch {
    return null;
  }
}

/** New cards are an offer, not something that is due. */
export function dueCards(queue: {
  reviewCount: number;
  relearnCount: number;
}): number {
  return queue.reviewCount + queue.relearnCount;
}

/** What the phone shows. An empty text means no notification at all. */
export interface ReminderMessage {
  text: string;
  /** The number on the app icon (iOS): cards only, a habit is not a debt. */
  badge: number;
}

export interface ReminderWords {
  t(key: string): string;
  tf(key: string, params: Record<string, string | number>): string;
}

/**
 * The habits have no number and no name here. The text can come on a later day,
 * iOS repeats it word for word until ZAM is opened again, and a lock screen is
 * no place for someone's evenings.
 */
export function reminderMessage(
  { cards, habitOpen }: ReminderState,
  { t, tf }: ReminderWords,
): ReminderMessage {
  const parts: string[] = [];
  if (cards === 1) parts.push(t("reminder_cards_one"));
  if (cards > 1) parts.push(tf("reminder_cards", { count: cards }));
  if (habitOpen) parts.push(t("reminder_habits"));
  return { text: parts.join(" · "), badge: cards };
}

export interface ReminderNotes {
  /** Part of the state was read. */
  note(change: Partial<Omit<ReminderState, "learner">>): Promise<void>;
  /** Count the due cards again: time has passed, or the app is being left. */
  recount(): Promise<void>;
  /** The learner's language changed. */
  translate(): Promise<void>;
}

/**
 * Keeps the state between two starts and hands the phone the text for it. Due
 * cards and habits are read at different moments, so each brings its own part.
 * Best effort: it never fails, because it must not break the page that calls it.
 */
export function createReminderNotes(deps: {
  storage: Pick<Storage, "getItem" | "setItem">;
  words: ReminderWords;
  /** Who is learning; null until a library is open. */
  learner(): string | null;
  dueCards(learner: string): Promise<number>;
  send(message: ReminderMessage): Promise<unknown>;
}): ReminderNotes {
  let state = parseReminderState(
    deps.storage.getItem(REMINDER_STATE_STORAGE_KEY),
  );
  /** What the phone has, as far as this start of the app knows. */
  let sent: string | null = null;
  /** The latest count that was asked for; an earlier answer is stale. */
  let latest = 0;

  async function translate(): Promise<void> {
    // Before a library is open, the language is only that of the device.
    if (!state || state.learner !== deps.learner()) return;
    const message = reminderMessage(state, deps.words);
    const next = JSON.stringify(message);
    if (next === sent) return;
    sent = next;
    try {
      await deps.send(message);
    } catch {
      if (sent === next) sent = null;
    }
  }

  const note: ReminderNotes["note"] = async (change) => {
    const learner = deps.learner();
    if (learner === null) return;
    if (change.cards !== undefined) latest += 1;
    // The other half is kept, but never that of another learner.
    const known = state?.learner === learner ? state : null;
    state = { cards: 0, habitOpen: false, ...known, ...change, learner };
    try {
      deps.storage.setItem(REMINDER_STATE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // The phone still gets its text.
    }
    await translate();
  };

  return {
    note,
    translate,
    async recount() {
      const learner = deps.learner();
      if (learner === null) return;
      latest += 1;
      const mine = latest;
      try {
        const cards = await deps.dueCards(learner);
        if (mine === latest && learner === deps.learner()) {
          await note({ cards });
        }
      } catch {
        // The library cannot be asked right now: what is known stays.
      }
    },
  };
}
