import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { messageKeys, setLocale, t, tf } from "../../mobile/src/i18n.js";
import {
  createReminderNotes,
  DEFAULT_REMINDER,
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
    reminderMessage({ cards, habitOpen }, { t, tf });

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
  const open = () =>
    createReminderNotes({
      storage: {
        getItem: (key) => stored.get(key) ?? null,
        setItem: (key, value) => void stored.set(key, value),
      },
      words: { t, tf },
      send: async (message) => {
        if (!online) throw new Error("no native side");
        sent.push(message);
      },
    });
  const texts = () => sent.map((message) => message.text);

  beforeEach(() => {
    setLocale("de");
    stored = new Map();
    sent = [];
    online = true;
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
    const notes = createReminderNotes({
      storage: {
        getItem: () => null,
        setItem: () => {
          throw new Error("quota");
        },
      },
      words: { t, tf },
      send: async (message) => void sent.push(message),
    });
    await notes.note({ cards: 1 });
    expect(texts()).toEqual(["1 Karte ist fällig"]);
  });

  it("reads back only what makes sense", () => {
    expect(parseReminderState(null)).toBeNull();
    expect(parseReminderState("not json")).toBeNull();
    expect(parseReminderState("null")).toBeNull();
    expect(parseReminderState('{"cards":-3,"habitOpen":"yes"}')).toEqual({
      cards: 0,
      habitOpen: false,
    });
    stored.set(REMINDER_STATE_STORAGE_KEY, '{"cards":4,"habitOpen":true}');
    expect(parseReminderState([...stored.values()][0])).toEqual({
      cards: 4,
      habitOpen: true,
    });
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
      /struct MessagePayload \{\s*text: String,\s*badge: i64,/,
    );
    expect(kotlin).toMatch(/class ReminderMessageArgs \{\s*var text: String/);
    expect(kotlin).toContain("fun updateMessage(invoke: Invoke)");
    expect(swift).toMatch(
      /struct MessagePayloadArgs: Decodable \{\s*let text: String\s*let badge: Int64/,
    );
    expect(swift).toContain("func updateMessage(_ invoke: Invoke)");
    // What the plugin writes is what the worker reads.
    expect(kotlin).toContain("putString(ReminderStore.KEY_TEXT, args.text)");
    expect(worker).toContain("getString(ReminderStore.KEY_TEXT, null)");
  });

  it("words the notification in one place only", () => {
    expect(swift).not.toMatch(/fällig|Gewohnheit/);
    expect(swift).toContain("guard !text.isEmpty else");
    expect(worker).toContain("if (text.isEmpty()) return Result.success()");
  });
});
