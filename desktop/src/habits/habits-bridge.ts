/**
 * The habits of the Studio: the same kernel, behind the bridge. Every command
 * answers with the learner's day, or with a refusal and its code.
 */

import type { HabitsResponse } from "../../../src/bridge/habits.js";
import {
  type HabitDay,
  HabitRuleError,
} from "../../../src/kernel/habits/habit.js";
import type { SupportedLocale } from "../../../src/kernel/system/locale.js";
import type { HabitsSource } from "./habits-view.js";

export interface BridgeHabitsDeps {
  run(command: string, args: string[]): Promise<HabitsResponse>;
  /** Null until a library is open. */
  learner(): string | null;
  timeZone(): string;
  locale(): SupportedLocale;
}

export function bridgeHabitsSource(deps: BridgeHabitsDeps): HabitsSource {
  async function ask(
    command: string,
    ...args: Array<string | false>
  ): Promise<HabitDay> {
    const learner = deps.learner();
    if (!learner) throw new Error("No learner is loaded.");
    let answer: HabitsResponse;
    try {
      answer = await deps.run(command, [
        "--user",
        learner,
        "--time-zone",
        deps.timeZone(),
        ...args.filter((arg) => arg !== false),
      ]);
    } catch (cause) {
      // The desktop shell rejects with the bare text of the error.
      throw cause instanceof Error ? cause : new Error(String(cause));
    }
    if (!answer.success) throw new HabitRuleError(answer.code, answer.message);
    return answer.today;
  }

  return {
    read: () => ask("habits-day"),
    adopt: (starterIds) =>
      ask(
        "habits-adopt",
        "--starters",
        starterIds.join(","),
        "--locale",
        deps.locale(),
      ),
    create: ({ title, cue, shortForm, rhythm }) =>
      ask(
        "habit-create",
        "--title",
        title,
        "--cue",
        cue,
        "--short-form",
        shortForm,
        ...(rhythm !== undefined && rhythm !== "daily"
          ? ["--rhythm", rhythm]
          : []),
      ),
    edit: (habitId, { title, cue, shortForm }) =>
      ask(
        "habit-edit",
        "--habit",
        habitId,
        ...(title === undefined ? [] : ["--title", title]),
        ...(cue === undefined ? [] : ["--cue", cue]),
        ...(shortForm === undefined ? [] : ["--short-form", shortForm]),
      ),
    order: (habitIds) => ask("habits-order", "--habits", habitIds.join(",")),
    pause: (habitId) => ask("habit-pause", "--habit", habitId),
    resume: (habitId) => ask("habit-resume", "--habit", habitId),
    remove: (habitId) => ask("habit-delete", "--habit", habitId),
    tick: (habitId, day, done) =>
      ask("habit-tick", "--habit", habitId, "--day", day, !done && "--undo"),
    hardDay: (short) => ask("habits-hard-day", !short && "--off"),
  };
}
