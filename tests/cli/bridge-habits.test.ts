/**
 * The habits of the Studio (ADR 2026-12-22): its source, through the real
 * bridge commands, on the real kernel.
 */

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { bridgeHabitsSource } from "../../desktop/src/habits/habits-bridge.js";
import type { HabitsSource } from "../../desktop/src/habits/habits-view.js";
import type { HabitsResponse } from "../../src/bridge/habits.js";
import {
  bridgeCommand,
  executeBridgeCommandJson,
} from "../../src/cli/commands/bridge.js";
import {
  type Database,
  type HabitDay,
  HabitRuleError,
  openDatabase,
  type SupportedLocale,
} from "../../src/kernel/index.js";

describe("zam bridge habits", () => {
  let dir: string;
  let db: Database;
  /** What the source sent, without the learner and the time zone. */
  let sent: string[][];

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), "zam-bridge-habits-"));
    db = await openDatabase({
      dbPath: join(dir, "zam.db"),
      initialize: true,
      useConfiguredCloud: false,
    });
  });

  afterAll(async () => {
    await db.close();
    rmSync(dir, { recursive: true, force: true });
  });

  let learners = 0;
  beforeEach(() => {
    learners += 1;
    sent = [];
  });

  const sourceOn = (
    database: Database,
    more: {
      learner?: string | null;
      timeZone?: string;
      locale?: SupportedLocale;
    } = {},
  ): HabitsSource =>
    bridgeHabitsSource({
      run: (command, args) => {
        sent.push([command, ...args.slice(4)]);
        return executeBridgeCommandJson(command, args, {
          database,
        }) as Promise<HabitsResponse>;
      },
      learner: () =>
        more.learner === undefined ? `learner-${learners}` : more.learner,
      timeZone: () => more.timeZone ?? "Europe/Berlin",
      locale: () => more.locale ?? "de",
    });

  const titles = (day: HabitDay) => day.habits.map((habit) => habit.title);

  it("carries every action to the kernel and the day back", async () => {
    const source = sourceOn(db);
    expect((await source.read()).habits).toEqual([]);

    let day = await source.adopt(["walk", "zam-cards"]);
    expect(titles(day)).toEqual(["ZAM-Karten wiederholen", "10 Minuten gehen"]);

    // A leading dash and a comma are part of what the learner wrote.
    day = await source.create({
      title: "-5 Minuten, dann Schluss",
      cue: "--spät",
      shortForm: "",
    });
    const own = day.habits[2];
    expect(own).toMatchObject({
      title: "-5 Minuten, dann Schluss",
      cue: "--spät",
      short_form: "",
    });

    day = await source.tick(own.id, day.day, true);
    expect(day.habits[2].done).toBe(true);
    day = await source.tick(own.id, day.day, false);
    expect(day.habits[2].done).toBe(false);

    day = await source.hardDay(true);
    expect(day.short_day).toBe(true);
    day = await source.hardDay(false);
    expect(day.short_day).toBe(false);

    const [cards, walk] = day.habits;
    day = await source.order([own.id, walk.id, cards.id]);
    expect(day.habits.map((habit) => habit.id)).toEqual([
      own.id,
      walk.id,
      cards.id,
    ]);

    day = await source.pause(walk.id);
    expect(day.paused.map((habit) => habit.id)).toEqual([walk.id]);
    day = await source.resume(walk.id);
    expect(day.paused).toEqual([]);

    day = await source.remove(own.id);
    expect(day.habits.map((habit) => habit.id)).not.toContain(own.id);
    expect(await source.read()).toEqual(day);
  });

  it("ticks the day it was asked for, not today", async () => {
    const source = sourceOn(db);
    const { habits } = await source.adopt(["walk"]);
    const id = habits[0].id;
    await db
      .prepare("UPDATE habits SET started_on = '2026-01-01' WHERE id = ?")
      .run(id);
    const { week } = (await source.read()).habits[0];
    const after = (await source.tick(id, week[5].day, true)).habits[0];
    expect(after.done).toBe(false);
    expect(after.week.map((entry) => entry.state === "done")).toEqual([
      false,
      false,
      false,
      false,
      false,
      true,
      false,
    ]);
    await expect(source.tick(id, "2020-01-01", true)).rejects.toMatchObject({
      code: "day",
    });
  });

  it("sends only the texts that were changed, also an emptied one", async () => {
    const source = sourceOn(db);
    const { habits } = await source.create({
      title: "Lesen",
      cue: "Abends",
      shortForm: "Eine Seite",
    });
    const id = habits[0].id;
    sent = [];
    const day = await source.edit(id, { cue: "" });
    expect(sent).toEqual([["habit-edit", "--habit", id, "--cue", ""]]);
    expect(day.habits[0]).toMatchObject({
      title: "Lesen",
      cue: "",
      short_form: "Eine Seite",
    });
    const all = { title: "Vorlesen", cue: "Morgens", shortForm: "Ein Satz" };
    expect((await source.edit(id, all)).habits[0]).toMatchObject({
      title: "Vorlesen",
      cue: "Morgens",
      short_form: "Ein Satz",
    });
  });

  it("leaves nothing of a command behind in the running bridge", async () => {
    const source = sourceOn(db);
    const draft = { cue: "Abends", shortForm: "Kurz" };
    await source.create({ title: "Eins", ...draft });
    const { habits } = await source.create({ title: "Zwei", ...draft });
    await source.edit(habits[0].id, { cue: "Morgens", shortForm: "Lang" });
    const day = await source.edit(habits[1].id, { title: "Drei" });
    expect(day.habits[1]).toMatchObject({
      title: "Drei",
      cue: "Abends",
      short_form: "Kurz",
    });

    // A weekly rhythm on one create does not leak into the next daily create.
    await source.create({
      title: "Blumen gießen",
      cue: "Sonntags",
      shortForm: "",
      rhythm: "weekly",
    });
    const afterDaily = await source.create({
      title: "Tagebuch",
      cue: "",
      shortForm: "",
    });
    expect(
      afterDaily.habits.find((h) => h.title === "Blumen gießen")?.rhythm,
    ).toBe("weekly");
    expect(afterDaily.habits.find((h) => h.title === "Tagebuch")?.rhythm).toBe(
      "daily",
    );
  });

  it("carries weekly and monthly cleaning-plan chores through the bridge", async () => {
    const source = sourceOn(db);
    let day = await source.adopt(["clean-bath", "clean-fridge"]);
    expect(day.habits.map((h) => [h.rhythm, h.starter_id])).toEqual([
      ["weekly", "clean-bath"],
      ["monthly", "clean-fridge"],
    ]);

    day = await source.create({
      title: "Filter prüfen",
      cue: "Monatsanfang",
      shortForm: "Nur Küche",
      rhythm: "monthly",
    });
    const monthly = day.habits.find((h) => h.title === "Filter prüfen");
    expect(monthly?.rhythm).toBe("monthly");

    const bath = day.habits[0];
    day = await source.tick(bath.id, day.day, true);
    expect(day.habits[0]).toMatchObject({ done: true, checked_today: true });
    day = await source.tick(bath.id, day.day, false);
    expect(day.habits[0]).toMatchObject({ done: false, checked_today: false });

    await expect(
      source.create({
        title: "Ungültig",
        cue: "",
        shortForm: "",
        rhythm: "yearly" as never,
      }),
    ).rejects.toMatchObject({ code: "unknown_rhythm" });
    await expect(
      source.create({
        title: "Leer",
        cue: "",
        shortForm: "",
        rhythm: "" as never,
      }),
    ).rejects.toMatchObject({ code: "unknown_rhythm" });

    // A failed weekly create does not leak --rhythm into the next daily create.
    await expect(
      source.create({
        title: "   ",
        cue: "",
        shortForm: "",
        rhythm: "weekly",
      }),
    ).rejects.toMatchObject({ code: "text" });
    const afterFailedWeekly = await source.create({
      title: "Nach Fehler täglich",
      cue: "",
      shortForm: "",
    });
    expect(
      afterFailedWeekly.habits.find((h) => h.title === "Nach Fehler täglich")
        ?.rhythm,
    ).toBe("daily");
  });

  it("adopts the starters in the Studio's language", async () => {
    const day = await sourceOn(db, { locale: "ja" }).adopt(["walk"]);
    expect(titles(day)).toEqual(["10分歩く"]);
  });

  it("takes the day from the window's time zone", async () => {
    // Twenty-five hours apart, so it is never the same day in both.
    const east = await sourceOn(db, { timeZone: "Pacific/Kiritimati" }).read();
    const west = await sourceOn(db, { timeZone: "Pacific/Pago_Pago" }).read();
    expect(east.time_zone).toBe("Pacific/Kiritimati");
    expect(east.day > west.day).toBe(true);
  });

  it("keeps two learners apart", async () => {
    await sourceOn(db).adopt(["walk"]);
    const other = sourceOn(db, { learner: "someone-else" });
    expect((await other.read()).habits).toEqual([]);
    await expect(sourceOn(db, { learner: null }).read()).rejects.toThrow(
      "No learner is loaded.",
    );
  });

  it("gives a refusal its code", async () => {
    const source = sourceOn(db);
    const draft = { title: " ", cue: "", shortForm: "" };
    const refusal = await source.create(draft).catch((error) => error);
    expect(refusal).toBeInstanceOf(HabitRuleError);
    expect(refusal).toMatchObject({ code: "text" });
    await expect(source.pause("nope")).rejects.toMatchObject({
      code: "not_found",
    });
  });

  it("turns the desktop shell's bare text into an error", async () => {
    const source = bridgeHabitsSource({
      run: () => Promise.reject("no such table: habits"),
      learner: () => "me",
      timeZone: () => "UTC",
      locale: () => "en",
    });
    const failure = await source.read().catch((error) => error);
    expect(failure).toBeInstanceOf(Error);
    expect(failure.message).toBe("no such table: habits");
  });

  it("reports a failure that is no refusal as a failure", async () => {
    const broken = Object.create(db, {
      prepare: {
        value: () => {
          throw new Error("disk I/O error");
        },
      },
    }) as Database;
    const failure = await sourceOn(broken)
      .read()
      .catch((error) => error);
    expect(failure).not.toBeInstanceOf(HabitRuleError);
    expect(failure.message).toContain("disk I/O error");
  });

  it("refuses every command on a team library and writes nothing", async () => {
    const mine = await sourceOn(db).adopt(["walk"]);
    const id = mine.habits[0].id;
    // On PostgreSQL the role says who is learning. The real refusal there is
    // in tests/kernel/postgres-team.test.ts.
    const learner = `learner-${learners}`;
    const team = sourceOn(
      Object.create(db, {
        dialect: { value: "postgres" },
        prepare: {
          value: (sql: string) =>
            sql.includes("current_learner_id()")
              ? { get: async () => ({ role: learner, learner }) }
              : db.prepare(sql),
        },
      }) as Database,
    );
    const draft = { title: "Lesen", cue: "", shortForm: "" };
    sent = [];
    for (const attempt of [
      () => team.read(),
      () => team.adopt(["air-rooms"]),
      () => team.create(draft),
      () => team.create({ ...draft, rhythm: "weekly" }),
      () => team.edit(id, { title: "Laufen" }),
      () => team.order([id]),
      () => team.pause(id),
      () => team.resume(id),
      () => team.remove(id),
      () => team.tick(id, mine.day, true),
      () => team.hardDay(true),
    ]) {
      await expect(attempt()).rejects.toMatchObject({ code: "team_library" });
    }
    // Every habit command there is.
    expect([...new Set(sent.map(([command]) => command))].sort()).toEqual(
      bridgeCommand.commands
        .map((command) => command.name())
        .filter((name) => name.startsWith("habit"))
        .sort(),
    );
    expect(await sourceOn(db).read()).toEqual(mine);
  });
});
