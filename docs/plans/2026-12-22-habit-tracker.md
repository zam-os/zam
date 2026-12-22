# Habit tracker — implementation plan

**Status:** Phase 1 is built. Phase 2 is next.\
**Decision:** [ADR 2026-12-22 — Habit Tracker](../adr/2026-12-22-habit-tracker.md). Its decisions are cited here as **D1–D9**.

Each phase is one pull request and can be the last one for a while. This is a
deliberate exception to "one branch, one PR" in `AGENTS.md`: every phase ships
on its own, as in the [learning paths plan](2026-12-19-learning-paths.md). Any
agent or person can pick up the next unchecked phase. An item is done when its
exit evidence exists.

## Rules that apply to every phase

- The rules live in `src/kernel/habits/`. A surface renders `HabitDay` and
  calls one kernel function per tap; it computes no day, count or limit of its
  own.
- A surface hides the feature on the team library (D6).
- No habit command joins `STUDIO_BRIDGE_COMMANDS` or an MCP tool (D6).
- No streak, score, confetti or red marker for a missed day (D3).
- No new dependency. No request to the network except a lesson the learner
  taps (D7).
- Run the checks in `AGENTS.md` before every commit.

## Phase 1 — Kernel

- [x] Tables `habits`, `habit_checks` and `habit_short_days` in `schema.ts` and
  as migration M053, in the snapshot list and under row-level policies.
- [x] `src/kernel/habits/starters.ts`: five starters in German and English.
- [x] `src/kernel/habits/habit.ts`: read the day, adopt starters, create,
  change, order, pause, resume, delete, tick, hard day.
- [x] Tests in `tests/kernel/habits.test.ts`.
- [x] The team library stays free of habits: kernel, snapshot restore and role
  privileges (`tests/kernel/postgres-team.test.ts`).

## Phase 2 — Phone: see and tick

Before it starts, the owner answers the open question on the tab name.

- [ ] The section has a file of its own. ADR 2026-08-08b wants `main.ts` split
  before the next screen, and it has grown to about 6100 lines since; this
  phase adds only the wiring there.
- [ ] A section "Heute" at the top of the Learn tab (`dashboard-view`), above
  the due cards. Without habits it is one calm card that offers the starters,
  three preselected, and "Nicht jetzt", which hides the offer on this device.
- [ ] One row per habit: cue, title or short form, seven small dots and a tick
  target of at least 44 pt. The cards habit shows that ZAM ticked it.
- [ ] "Heute ist ein schwerer Tag" switches to the short forms and back.
- [ ] After the last open habit is ticked: one quiet sentence and, if cards are
  due, the existing button to start reviewing. No automatic jump.
- [ ] German and English texts. `tests/mobile/dom-contract.test.ts` stays green.
- [ ] Exit: tests for the view model, and screenshots of the offer, an open
  day, a hard day and a finished day in light, dark and large text.
- [ ] A new OKF article on habits, through `zam_okf_upsert`, in the same PR.

## Phase 3 — Phone: make it yours

- [ ] An edit view: change texts, add, reorder, pause, resume, delete with a
  confirmation.
- [ ] Add a forgotten tick by tapping one of the seven days.
- [ ] "Warum hilft das?" opens the lesson in the system browser. When the app
  runs in another language than the lesson (`HabitLesson.language`), the link
  says so, for example "in German".
- [ ] Exit: tests for every action, screenshots of the edit view.

## Phase 4 — One reminder

The native reminder knows only what the app last stored. For cards that is
enough: the count only grows while the app is closed. Habits open again every
midnight, so the app stores three values besides the due count: the open
habits, the active habits, and the local day they were read on.

- [ ] Android: `DueReminderWorker` compares that day with today. On a later
  day all active habits count as open.
- [ ] iOS: the text is fixed when the notification is scheduled, and the
  trigger repeats daily with the same text. When everything is done today but habits are active, the
  next notification is scheduled from tomorrow on instead of being cancelled.
  When something is open today, tomorrow's text must not repeat today's count.
- [ ] Both: silent on a day with no due card and no open habit.
- [ ] Exit: tests for the text, the finished day, the day after it and the
  silent case, and a check on one device per platform.

## Phase 5 — Studio

- [ ] Bridge commands that the desktop app calls directly, like
  `academy-list`. They stay out of `STUDIO_BRIDGE_COMMANDS`, which is what the
  MCP panel may run, and `tests/cli/studio-bridge-review.test.ts` asserts
  their absence.
- [ ] The same section on Today, and the starter texts in the Studio's other
  languages.
- [ ] Exit: bridge tests including the refusal on the team library,
  screenshots.

## Later, each with its own ADR

Cleaning plan (weekly and monthly rhythms), meal suggestion, Sunday look back,
maintenance and deadlines, sharing chores.
