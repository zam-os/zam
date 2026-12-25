# Cleaning plan — implementation plan

**Status:** All four phases are built; the check on a phone is open.\
**Decision:** [ADR 2026-12-25 — Cleaning Plan](../adr/2026-12-25-cleaning-plan.md). Its decisions are cited here as **D1–D6**.

All phases ship in one pull request (one commit per phase, per `AGENTS.md`).

## Rules that apply to every phase

- All period math, active limits, Today selection (`selectTodayChores`) and
  validation live in `src/kernel/habits/`. Surfaces compute no period or limit
  of their own.
- No schema change (schema stays at 53) and no new dependency.
- All privacy rules from ADR 2026-12-22 D6 hold unchanged: personal library
  only, no agent/MCP tool, no command added to `STUDIO_BRIDGE_COMMANDS`.
- Run `npm run format`, `npm run lint`, `npm run typecheck`, `npm run test`,
  `npm run build` and both frontend builds before committing.

## Phase 1 — ADR and plan

- [x] `docs/adr/2026-12-25-cleaning-plan.md` and index row in
  `docs/adr/README.md`.
- [x] `docs/plans/2026-12-25-cleaning-plan.md`.

## Phase 2 — Kernel

- [x] `src/kernel/habits/starters.ts`: add `rhythm` to every starter and add
  the 7 cleaning-plan starters (4 weekly, 3 monthly; 4 preselected) in all 7
  languages with verified `meister-klarheit-ordnung` lesson links.
- [x] `src/kernel/habits/habit.ts` and `src/kernel/index.ts`:
  - Support `daily`, `weekly` (ISO week Mon–Sun, 4-week window) and `monthly`
    (calendar month, 4-month window) while still skipping unknown rhythms.
  - Per-rhythm active limits (`9` daily, `6` weekly, `6` monthly).
  - `checked_today` on `HabitToday` and `selectTodayChores` (`TODAY_CHORE_LIMIT = 2`).
  - Period-aware `setHabitCheck`, `readDay` query window, `createHabit` with
    optional `rhythm`, and per-rhythm starter ordering in `adoptHabitStarters`.
- [x] Tests in `tests/kernel/habits.test.ts` covering starters, ISO week and
  month boundaries, leap year, DST, flight west, ticking/unticking across days
  in a period, past-period ticks, pause/resume, per-rhythm caps, `selectTodayChores`,
  unknown future rhythms, snapshots, and team-library refusal.

## Phase 3 — Bridge, Phone and Studio UI

- [x] `src/cli/commands/bridge.ts` and `desktop/src/habits/habits-bridge.ts`:
  add optional `--rhythm` to `habit-create`, keeping the 10 hidden commands off
  `STUDIO_BRIDGE_COMMANDS` and `--help`.
- [x] `desktop/src/habits/habits-texts.ts`: add cleaning-plan copy in all 7
  languages without device-specific press verbs.
- [x] `desktop/src/habits/habits-view.ts`, `habits-painter.ts`, `habits-today.ts`,
  `habits.css`:
  - Separate daily and cleaning-plan lists inside `#habits` with `TODAY_CHORE_LIMIT = 2`,
    in-place expand/collapse, hard-day stepping aside + "Show anyway" short forms.
  - Quiet cleaning-plan offer below the cards when no chores exist yet;
    independent dismissal for existing daily-habit learners.
  - Only open daily habits notify the daily reminder (D5).
  - Rhythm grouping in "Adjust", 4-period history in One Habit detail, and
    rhythm radio selector in "Add your own".
- [x] `desktop/index.html`, `mobile/index.html`, `mobile/src/ui/components.css`,
  `mobile/src/habits-source.ts`, `mobile/src/main.ts`.
- [x] Tests in `tests/cli/bridge-habits.test.ts`, `tests/mobile/habits-view.test.ts`,
  `tests/mobile/habits-painter.test.ts`, `tests/desktop/habits-today.test.ts`,
  `tests/mobile/reminder.test.ts`.

## Phase 4 — OKF, knowledge map and visual check

- [x] Update `docs/okf/habits.md` via `zam_okf_upsert` MCP tool.
- [x] Validate `docs/knowledge-map/map.json` with
  `npm run dev -- knowledge-map validate --repo . --write`.
- [x] Visual check in headless Chrome (light and dark, Phone and Studio) and
  full verification suite.
- [ ] Owner check on a real phone, with VoiceOver or TalkBack once.
