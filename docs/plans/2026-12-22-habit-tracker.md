# Habit tracker — implementation plan

**Status:** All five phases are built; the check on a phone is open.\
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

- [x] The section has a file of its own, `mobile/src/habits-view.ts` (since
  phase 5 in `desktop/src/habits/`, shared with the Studio). ADR
  2026-08-08b wants `main.ts` split before the next screen, and it has grown to
  about 6100 lines since; this phase adds only the wiring there.
- [x] The first tab is called "Heute" / "Today" instead of "Lernen" / "Learn"
  (amends ADR 2026-08-08b).
- [x] Habits stand above the due cards. The offer stands **below** them: nobody
  has to pass an offer to reach their review. It opens the five starters, three
  preselected. "Nicht jetzt" hides it on this device, and a switch in the
  settings brings it back.
- [x] A learner who sets ZAM up for school does not get the offer: the starters
  describe a grown-up's day. The switch in the settings still works.
- [x] One row per habit: cue, title or short form, seven small dots with the
  count in words, and the whole row as the tick target. The cards habit shows
  that ZAM ticked it.
- [x] "Heute ist ein schwerer Tag" switches to the short forms and back.
- [x] "Anpassen" changes which starters are active, so this phase can ship
  without phase 3. A starter added later takes its place in the day.
- [x] When the app wakes up on another day, yesterday's list goes away before
  the new one is read. A list that cannot be read says so and can be retried.
- [x] After the last open habit is ticked: one quiet sentence. The button to
  start reviewing stands right below it. No automatic jump.
- [x] Tests in `tests/mobile/habits-view.test.ts`, and a new OKF article,
  `docs/okf/habits.md`.
- [x] Looked at in Chrome on the Vite dev server: the offer, an open day, a hard
  day and a finished day, light, dark and in large text. What was looked at is
  listed in zam-os/zam#509; no screenshots are kept.
- [ ] Owner check on a real phone, with VoiceOver or TalkBack once.

## Phase 3 — Phone: make it yours

- [x] "Anpassen" opens the whole list: change the order with two arrows, take
  over a suggestion, add a habit of one's own, open a paused one. It replaces
  the form with marks from phase 2, which stays for the first choice.
- [x] One habit has a view of its own, one tap from the list: change the texts,
  pause, resume, delete with a second tap.
- [x] Add a forgotten tick there by tapping one of the seven days. The dots in
  the list are too small to hit.
- [x] "Warum hilft das?" opens the lesson in the system browser. When the app
  runs in another language than the lesson (`HabitLesson.language`), the link
  says so, for example "in German".
- [x] Tests for every action in `tests/mobile/habits-view.test.ts` and
  `tests/mobile/habits-painter.test.ts`.
- [x] Looked at in Chrome on the Vite dev server; the pull request lists what
  was looked at.
- [ ] Owner check on a real phone, with VoiceOver or TalkBack once.

## Phase 4 — One reminder

The native reminder knows only what the app last stored (D8). Besides the due
count the app stores whether a habit was open.

- [x] Android and iOS: the reminder comes when a card was due or a habit was
  open, and is silent otherwise, also on the day after a finished one.
- [x] The text names no number of habits. It may come on a later day, and iOS
  repeats it word for word until ZAM is opened again. It names no habit
  either: a lock screen is no place for that.
- [x] The app words the text (`mobile/src/reminder.ts`), in the learner's
  language. Kotlin and Swift show it, or nothing when it is empty.
- [x] The state is stored after every tick, at the end of a session, and when
  the app comes to the front or goes to the back, also in the middle of a
  session. It belongs to one learner.
- [x] A habit that is hidden on this phone is no reason for a reminder.
- [x] The setting says when the reminder stays silent.
- [x] Tests for the text, for the silent case and for the names between the
  app, Rust, Kotlin and Swift.
- [ ] Owner check on one device per platform. No CI job compiles the Kotlin
  part; only a release does.

## Phase 5 — Studio

- [x] Bridge commands that the desktop app calls directly, like
  `academy-list`. They stay out of `STUDIO_BRIDGE_COMMANDS`, which is what the
  MCP panel may run, and `tests/cli/studio-bridge-review.test.ts` asserts
  their absence. A refusal is an answer with a code, because an error loses its
  code on the way through the running bridge.
- [x] The same section on Today, and the starter texts in the Studio's other
  languages. Controller, painter and words are shared with the phone and moved
  to `desktop/src/habits/`; each surface has its own markup and styles.
- [x] Today reads the habits after the dashboard, on each visit, when the
  window or the network comes back, and when the day ends in an open window.
  Nothing of the old library or learner stays.
- [x] A switch in the settings, for this computer. A learner who set ZAM up for
  school starts with it off. On a team library neither habits nor the switch
  are shown.
- [x] Exit: `tests/cli/bridge-habits.test.ts` with every command and the
  refusal on the team library, on PostgreSQL also in
  `tests/kernel/postgres-team.test.ts`; `tests/desktop/habits-today.test.ts` for
  markup, words and wiring. Looked at in Chrome with the real bridge behind the
  page; what was looked at is listed in the pull request, no screenshots are
  kept.

## Later, each with its own ADR

Cleaning plan (weekly and monthly rhythms,
[#513](https://github.com/zam-os/zam/issues/513)), meal suggestion
([#514](https://github.com/zam-os/zam/issues/514)), Sunday look back
([#515](https://github.com/zam-os/zam/issues/515)), maintenance and deadlines
([#516](https://github.com/zam-os/zam/issues/516)), sharing chores
([#517](https://github.com/zam-os/zam/issues/517)).
