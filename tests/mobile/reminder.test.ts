import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { messageKeys, setLocale, t, tf } from "../../mobile/src/i18n.js";
import {
  createReminderNotes,
  DEFAULT_REMINDER,
  dueCards,
  formatTimeInput,
  millisUntilNext,
  parseReminderConfig,
  parseReminderState,
  parseTimeInput,
  REMINDER_STATE_STORAGE_KEY,
  type ReminderMessage,
  reminderMessage,
} from "../../mobile/src/reminder.js";

const HOUR = 60 * 60 * 1000;

describe("parseReminderConfig", () => {
  it("returns the default when storage is empty or malformed", () => {
    expect(parseReminderConfig(null)).toEqual(DEFAULT_REMINDER);
    expect(parseReminderConfig("not json")).toEqual(DEFAULT_REMINDER);
  });

  it("keeps valid values and treats enabled strictly as a boolean", () => {
    expect(
      parseReminderConfig(
        JSON.stringify({ enabled: true, hour: 8, minute: 30 }),
      ),
    ).toEqual({ enabled: true, hour: 8, minute: 30 });
    expect(
      parseReminderConfig(
        JSON.stringify({ enabled: "yes", hour: 8, minute: 0 }),
      ).enabled,
    ).toBe(false);
  });

  it("clamps out-of-range hour/minute back to the default", () => {
    expect(
      parseReminderConfig(
        JSON.stringify({ enabled: true, hour: 40, minute: 90 }),
      ),
    ).toEqual({
      enabled: true,
      hour: DEFAULT_REMINDER.hour,
      minute: DEFAULT_REMINDER.minute,
    });
  });
});

describe("parseTimeInput", () => {
  it("parses valid HH:MM", () => {
    expect(parseTimeInput("17:30")).toEqual({ hour: 17, minute: 30 });
    expect(parseTimeInput("7:05")).toEqual({ hour: 7, minute: 5 });
  });

  it("rejects malformed or out-of-range values", () => {
    for (const value of ["", "bad", "24:00", "12:60", "1730", "12:5"]) {
      expect(parseTimeInput(value)).toBeNull();
    }
  });
});

describe("formatTimeInput", () => {
  it("zero-pads hour and minute", () => {
    expect(formatTimeInput({ enabled: true, hour: 7, minute: 5 })).toBe(
      "07:05",
    );
  });
});

describe("millisUntilNext", () => {
  it("returns the delay to later the same day", () => {
    const now = new Date(2026, 6, 22, 10, 0, 0, 0);
    expect(millisUntilNext(17, 0, now)).toBe(7 * HOUR);
  });

  it("rolls over to tomorrow when the time already passed today", () => {
    const now = new Date(2026, 6, 22, 18, 0, 0, 0);
    expect(millisUntilNext(17, 0, now)).toBe(23 * HOUR);
  });

  it("never fires immediately when the target equals now", () => {
    const now = new Date(2026, 6, 22, 17, 0, 0, 0);
    expect(millisUntilNext(17, 0, now)).toBe(24 * HOUR);
  });
});

describe("what the reminder says", () => {
  afterEach(() => setLocale("de"));
  const say = (cards: number, habitOpen: boolean) =>
    reminderMessage({ learner: "me", cards, habitOpen }, { t, tf });

  it("counts what is due, also a card to relearn, but no new one", () => {
    const queue = { reviewCount: 2, relearnCount: 1, newCount: 5 };
    expect(dueCards(queue)).toBe(3);
  });

  it("stays silent when no card was due and no habit open", () => {
    expect(say(0, false)).toEqual({ text: "", badge: 0 });
  });

  it("speaks of cards, of habits, or of both", () => {
    expect(say(1, false).text).toBe("1 Karte ist fällig");
    expect(say(3, false).text).toBe("3 Karten sind fällig");
    expect(say(0, true).text).toBe("Zeit für deine Gewohnheiten");
    expect(say(3, true).text).toBe(
      "3 Karten sind fällig · Zeit für deine Gewohnheiten",
    );
    setLocale("en");
    expect(say(1, true).text).toBe("1 card is due · Time for your habits");
    expect(say(2, false).text).toBe("2 cards are due");
  });

  it("counts only cards on the app icon", () => {
    expect(say(3, true).badge).toBe(3);
    expect(say(0, true).badge).toBe(0);
  });

  it("names no number of habits, for the text can come on a later day", () => {
    for (const locale of ["de", "en"] as const) {
      setLocale(locale);
      expect(t("reminder_habits")).not.toMatch(/\d|\{/);
    }
    const keys = (locale: "de" | "en") =>
      messageKeys(locale).filter((key) => key.startsWith("reminder_"));
    expect(keys("en")).toEqual(keys("de"));
  });
});

describe("what the app remembers for the reminder", () => {
  let stored: Map<string, string>;
  let sent: ReminderMessage[];
  let online: boolean;
  let learner: string | null;
  /** What the library would answer now. */
  let due: (userId: string) => Promise<number>;
  const storage = {
    getItem: (key: string) => stored.get(key) ?? null,
    setItem: (key: string, value: string) => void stored.set(key, value),
  };
  const open = (
    more: Partial<Parameters<typeof createReminderNotes>[0]> = {},
  ) =>
    createReminderNotes({
      storage,
      words: { t, tf },
      learner: () => learner,
      dueCards: (userId) => due(userId),
      send: async (message) => {
        if (!online) throw new Error("no native side");
        sent.push(message);
      },
      ...more,
    });
  const texts = () => sent.map((message) => message.text);

  beforeEach(() => {
    setLocale("de");
    stored = new Map();
    sent = [];
    online = true;
    learner = "me";
    due = async () => 0;
  });
  afterEach(() => setLocale("de"));

  it("puts cards and habits together, whichever is read first", async () => {
    const notes = open();
    await notes.note({ habitOpen: true });
    await notes.note({ cards: 2 });
    await notes.note({ habitOpen: false });
    await notes.note({ cards: 0 });
    expect(texts()).toEqual([
      "Zeit für deine Gewohnheiten",
      "2 Karten sind fällig · Zeit für deine Gewohnheiten",
      "2 Karten sind fällig",
      "",
    ]);
  });

  it("keeps the other half from the last time the app was open", async () => {
    await open().note({ cards: 2, habitOpen: true });
    sent = [];
    await open().note({ cards: 1 });
    expect(texts()).toEqual([
      "1 Karte ist fällig · Zeit für deine Gewohnheiten",
    ]);
  });

  it("hands nothing of one learner to the next", async () => {
    const notes = open();
    await notes.note({ cards: 2, habitOpen: true });
    learner = "someone else";
    await notes.translate();
    await notes.note({ cards: 1 });
    expect(texts().at(-1)).toBe("1 Karte ist fällig");
    expect(sent).toHaveLength(2);
  });

  it("waits for a learner: before that the language is only the device's", async () => {
    await open().note({ cards: 2 });
    sent = [];
    learner = null;
    const notes = open();
    setLocale("en");
    await notes.translate();
    await notes.note({ habitOpen: false });
    await notes.recount();
    expect(sent).toEqual([]);
    learner = "me";
    setLocale("de");
    await notes.translate();
    expect(texts()).toEqual(["2 Karten sind fällig"]);
  });

  it("counts again when the app comes back or is left", async () => {
    const notes = open();
    await notes.note({ cards: 0, habitOpen: false });
    due = async (userId) => (userId === "me" ? 4 : 0);
    await notes.recount();
    expect(sent.at(-1)).toEqual({ text: "4 Karten sind fällig", badge: 4 });
  });

  it("keeps what it knew when the library cannot be asked", async () => {
    const notes = open();
    await notes.note({ cards: 2 });
    due = async () => {
      throw new Error("offline");
    };
    await notes.recount();
    expect(texts()).toEqual(["2 Karten sind fällig"]);
  });

  it("lets a slow count overwrite neither a newer one nor another learner", async () => {
    const notes = open();
    const answers: Array<(cards: number) => void> = [];
    due = () => new Promise((resolve) => answers.push(resolve));
    const slow = notes.recount();
    const quick = notes.recount();
    answers[1](1);
    await quick;
    answers[0](9);
    await slow;
    expect(texts()).toEqual(["1 Karte ist fällig"]);

    const overtaken = notes.recount();
    await notes.note({ cards: 3 });
    answers[2](9);
    await overtaken;
    expect(texts().at(-1)).toBe("3 Karten sind fällig");

    const left = notes.recount();
    learner = "someone else";
    answers[3](9);
    await left;
    expect(texts().at(-1)).toBe("3 Karten sind fällig");
  });

  it("does not let a habit note cancel a count that is under way", async () => {
    const notes = open();
    let answer = (_: number) => {};
    due = () => new Promise((resolve) => (answer = resolve));
    const count = notes.recount();
    await notes.note({ habitOpen: true });
    answer(2);
    await count;
    expect(texts().at(-1)).toBe(
      "2 Karten sind fällig · Zeit für deine Gewohnheiten",
    );
  });

  it("does not schedule the same text twice, but again after a failure", async () => {
    const notes = open();
    online = false;
    await notes.note({ cards: 2 });
    online = true;
    await notes.note({ cards: 2 });
    await notes.note({ cards: 2 });
    expect(texts()).toEqual(["2 Karten sind fällig"]);
  });

  it("follows the learner's language, and says nothing before it knows anything", async () => {
    const notes = open();
    await notes.translate();
    expect(sent).toEqual([]);
    await notes.note({ cards: 2 });
    setLocale("en");
    await notes.translate();
    expect(texts()).toEqual(["2 Karten sind fällig", "2 cards are due"]);
  });

  it("does not fail when the browser's storage is full", async () => {
    const notes = open({
      storage: {
        getItem: () => null,
        setItem: () => {
          throw new Error("quota");
        },
      },
    });
    await notes.note({ cards: 1 });
    expect(texts()).toEqual(["1 Karte ist fällig"]);
  });

  it("reads back only what makes sense", () => {
    expect(parseReminderState(null)).toBeNull();
    expect(parseReminderState("not json")).toBeNull();
    expect(parseReminderState("null")).toBeNull();
    expect(parseReminderState('{"cards":3,"habitOpen":true}')).toBeNull();
    const state = '{"learner":"me","cards":-3,"habitOpen":"yes"}';
    expect(parseReminderState(state)).toEqual({
      learner: "me",
      cards: 0,
      habitOpen: false,
    });
    stored.set(REMINDER_STATE_STORAGE_KEY, "{");
    expect(() => open()).not.toThrow();
  });
});

describe("when the app looks again", () => {
  const main = readFileSync(
    join(import.meta.dirname, "..", "..", "mobile", "src", "main.ts"),
    "utf-8",
  );
  /** The source from one marker to the next. */
  const part = (from: string, to: string): string => {
    const start = main.indexOf(from);
    expect(start, from).toBeGreaterThan(-1);
    return main.slice(start, main.indexOf(to, start + from.length));
  };

  it("asks for both halves", () => {
    const look = part("function lookAgain(", "\n}\n");
    expect(look).toContain("habits.refresh()");
    expect(look).toContain("reminderNotes.recount()");
  });

  it("does so when the app comes back, is left, or gets its network back", () => {
    const visibility = part(
      'document.addEventListener("visibilitychange"',
      "\n});\n",
    );
    // Before the branch, so for coming back and for leaving alike.
    expect(visibility.indexOf("lookAgain()")).toBeGreaterThan(-1);
    expect(visibility.indexOf("lookAgain()")).toBeLessThan(
      visibility.indexOf("visibilityState"),
    );
    expect(part('window.addEventListener("online"', "});")).toContain(
      "lookAgain",
    );
  });

  it("does so at each end of a session", () => {
    expect(
      part("async function offerAfterQueueFromReview", "pendingSession"),
    ).toContain("lookAgain()");
    // The practice offer after the last card comes before those offers.
    expect(part("if (practice) {", "showAcademyPracticeOffer(")).toContain(
      "lookAgain()",
    );
    expect(part("await reviewSession.finish()", "catch")).toContain(
      "lookAgain()",
    );
  });

  it("takes the count of the queue that Heute shows", () => {
    const refresh = part("async function refresh(", "\n}\n");
    expect(refresh).toContain("reminderNotes.note({ cards: 0 })");
    const noted = refresh.indexOf(
      "reminderNotes.note({ cards: dueCards(queue)",
    );
    expect(noted).toBeGreaterThan(-1);
    expect(noted).toBeLessThan(refresh.indexOf("queue.items.length === 0"));
  });

  it("words the reminder again when the language changes", () => {
    expect(part("function applyLocale(", "\n}\n")).toContain(
      "reminderNotes.translate()",
    );
  });
});

/**
 * The names between the WebView, Rust, Kotlin and Swift. A wrong one is caught
 * by no compiler, and because the reminder is best effort it would only show
 * as a phone that stays silent.
 */
describe("the way to the native side", () => {
  const read = (path: string) =>
    readFileSync(
      join(import.meta.dirname, "..", "..", "mobile", path),
      "utf-8",
    );
  const android = "src-tauri/gen/android/app/src/main/java/org/zamos/zam";
  const main = read("src/main.ts");
  const rust = read("src-tauri/src/reminder.rs");
  const kotlin = read(`${android}/ReminderPlugin.kt`);
  const worker = read(`${android}/DueReminderWorker.kt`);
  const swift = read("src-tauri/ios/Sources/ReminderPlugin.swift");

  it("uses the same names on every step", () => {
    expect(main).toContain('invoke("reminder_update", { text, badge })');
    expect(read("src-tauri/src/lib.rs")).toContain(
      "reminder::reminder_update,",
    );
    expect(rust.match(/pub fn reminder_update\b/g)).toHaveLength(2);
    expect(rust).toContain('"updateMessage"');
    expect(rust).toMatch(
      /struct MessagePayload \{\s*text: String,\s*badge: i64,\s*\}/,
    );
    expect(rust).toMatch(
      /MessagePayload \{\s*text,\s*badge: badge\.max\(0\),?\s*\}/,
    );
    expect(kotlin).toMatch(
      /@InvokeArg\s+class ReminderMessageArgs \{\s*var text: String/,
    );
    expect(kotlin).toMatch(/@Command\s+fun updateMessage\(invoke: Invoke\)/);
    expect(swift).toMatch(
      /struct MessagePayloadArgs: Decodable \{\s*let text: String\s*let badge: Int64/,
    );
    expect(swift).toContain(
      "@objc public func updateMessage(_ invoke: Invoke)",
    );
  });

  it("shows on Android what the app has handed over", () => {
    const update = kotlin.slice(kotlin.indexOf("fun updateMessage"));
    expect(update).toMatch(
      /putString\(ReminderStore\.KEY_TEXT, args\.text\)\s*\.remove\(ReminderStore\.KEY_OLD_DUE_COUNT\)\s*\.commit\(\)/,
    );
    const sameFile = /getSharedPreferences\(\s*ReminderStore\.PREFS\b/;
    expect(kotlin).toMatch(sameFile);
    expect(worker).toMatch(sameFile);
    expect(worker).toContain("getString(ReminderStore.KEY_TEXT, null)");
    expect(worker).toContain("if (text.isEmpty()) return Result.success()");
    expect(worker).toContain(".setContentText(text)");
    // The name that versions before this one wrote.
    expect(kotlin).toContain('KEY_OLD_DUE_COUNT = "due_count"');
    expect(worker).toContain('0 -> ""');
  });

  it("shows on iOS what the app has handed over", () => {
    expect(swift).toContain("defaults.set(args.text, forKey: textKey)");
    expect(swift).toContain("string(forKey: textKey)");
    expect(swift).toMatch(
      /defaults\.set\(Int\(max\(args\.badge, 0\)\), forKey: badgeKey\)/,
    );
    expect(swift).toContain("integer(forKey: badgeKey)");
    expect(swift).toContain("content.body = text");
    // The old one goes first, so an empty text leaves nothing behind.
    const reschedule = swift.slice(swift.indexOf("private func reschedule("));
    const removed = reschedule.indexOf("removePendingNotificationRequests(");
    const silent = reschedule.indexOf("guard !text.isEmpty else");
    expect(removed).toBeGreaterThan(-1);
    expect(silent).toBeGreaterThan(removed);
    // Without a text yet, what an older version scheduled moves to the new time.
    const kept = reschedule.indexOf("getPendingNotificationRequests");
    expect(kept).toBeGreaterThan(-1);
    expect(kept).toBeLessThan(removed);
    expect(swift).not.toMatch(/fällig|Gewohnheit/);
  });

  it("gives the switch a name and an explanation", () => {
    const html = read("index.html");
    expect(html).toMatch(
      /id="reminder-enabled"[^>]*aria-labelledby="reminder-toggle"[^>]*aria-describedby="reminder-hint"/,
    );
    expect(html).toContain('id="reminder-toggle"');
    expect(html).toContain('id="reminder-hint"');
  });
});
