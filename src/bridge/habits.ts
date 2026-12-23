/**
 * What the habit commands of `zam bridge` answer (ADR 2026-12-22). They are
 * for the Studio alone, so this is not part of the protocol for agents in
 * `protocol.ts`.
 */

import type { HabitDay, HabitRuleCode } from "../kernel/habits/habit.js";

/** The learner's day after the change, or a refusal explained by its code. */
export type HabitsResponse =
  | { success: true; today: HabitDay }
  | { success: false; code: HabitRuleCode; message: string };
