# Cleaning Plan: Weekly and Monthly Chores Beside the Daily Habits

**Status:** Accepted — implemented; the check on a phone is open\
**Date:** 2026-12-25\
**Decider:** Thomas (project owner)\
**Plan:** [docs/plans/2026-12-25-cleaning-plan.md](../plans/2026-12-25-cleaning-plan.md)\
**Review:** Two independent reviews by Antigravity (Gemini Helium XHigh) on 2026-12-25 (zam-os/zam#522); see *Review record*\
**Belief:** [Free Capacity](../../beliefs/free-capacity/README.md)\
**Related:**
[2026-12-22](2026-12-22-habit-tracker.md) (habit tracker, Decisions 3, 5, 6, 7, 8, 9) ·
[zam-os/zam#513](https://github.com/zam-os/zam/issues/513) (cleaning plan) ·
[zam-os/zam#517](https://github.com/zam-os/zam/issues/517) (sharing chores in a family, separate) ·
[adult learning paths](https://github.com/zam-os/zam-academy/blob/main/docs/erwachsenen-lernpfade.md) in zam-os/zam-academy

---

## Context

When Thomas asked for the habit tracker on 2026-12-22, a cleaning plan came
right behind it (issue #513). Daily routines cover what repeats every day, like
airing the rooms or the 12-minute evening reset. What quietly slips in most
households are the slower basics: cleaning the bathroom, washing kitchen cloths
at 60 °C, vacuuming, checking the fridge, or running a hot wash for the
washing machine.

The Academy course `meister-klarheit-ordnung` already teaches what is behind
those chores: Sinner's circle and the four UBA base cleaners, targeted hygiene
in kitchen and bathroom, washing-machine biofilm prevention, fridge FIFO zones,
and a three-level rhythm (daily reset, weekly anchor, monthly checks). Knowing
the rules does not remind anyone that the bathroom has not been done this week.

Before any feature joins the habit tracker it has to pass the test in
[Free Capacity](../../beliefs/free-capacity/README.md):

1. **Less than a minute a day.** Today shows at most two open chores by
   default; ticking takes one tap, and there are no weekdays or schedules to
   maintain.
2. **A load off the day.** The recurring basics live in ZAM instead of in one's
   head, nothing piles up as overdue debt, and on a hard day they step aside.
3. **A way to a skill.** Every starter chore links to its matching lesson in
   `meister-klarheit-ordnung` through "Why does this help?".

ADR 2026-12-22 Decision 9 already reserved `habits.rhythm` without a `CHECK`
constraint so weekly and monthly tasks can live in the same table without
breaking older ZAM clients or requiring a schema migration.

## Decisions

### 1. Seven starter chores — four weekly, three monthly; four preselected

A household plan works only when it stays small. The recommendation starts with
seven chores that cover hygiene, order and appliance care without turning into
a cleaning checklist. Four are preselected (\*) — the four almost every adult
household has regardless of living situation:

| Rhythm | Cue | Chore | Short form | Lesson (`meister-klarheit-ordnung`) |
| --- | --- | --- | --- | --- |
| Weekly | At the weekend | Clean the bathroom \* | Sink, toilet and taps | `sinner-ph-reiniger` |
| Weekly | Once a week | Clean the kitchen and wash cloths at 60 °C \* | Sink, worktop and a fresh cloth | `gezielte-hygiene` |
| Weekly | At the weekend | Vacuum or mop the floors \* | Vacuum kitchen and hallway | `wochen-quartals-rhythmus` |
| Weekly | At the weekend | Change bed linen and towels | Fresh towels only | `sortieren-temperatur-maschine` |
| Monthly | Start of the month | Check and wipe the fridge \* | Check open food and wipe the bottom shelf | `zonen-kueche-familie` |
| Monthly | Once a month | Run a 60 °C wash for machine care | One 60 °C load with powder detergent | `sortieren-temperatur-maschine` |
| Monthly | Once a month | Descale appliances and clean filters | Descale the kettle | `sinner-ph-reiniger` |

Taking a starter copies its texts in the learner's language, and the learner
can change, pause, reorder, or delete any chore or add their own. Active limits
apply per rhythm so daily habits and the cleaning plan do not crowd each other
out: at most **9** active daily habits, **6** active weekly chores, and **6**
active monthly chores.

A chore's rhythm (`daily`, `weekly`, or `monthly`) is chosen when it is created
and stays fixed afterwards. Changing a rhythm in place would muddle past check
history and break the daily review-log link of `zam-cards`.

### 2. Due "some time this week" or "this month", never tied to a weekday

Weekly chores are due any time during the current ISO week (Monday to Sunday),
and monthly chores any time during the current calendar month (`YYYY-MM`), both
determined from the learner's local calendar day. Using ISO weeks and calendar
months keeps the period boundaries identical across devices and UI languages.

The optional `cue` text still lets a learner write an implementation intention
("At the weekend", "Wednesday evening", "Start of the month") without turning
it into a rigid deadline.

When a week or month ends, the new period starts open. Nothing carries over as
overdue debt, nothing turns red, and no chore doubles up. Just as with daily
habits (ADR 2026-12-22 Decision 3):

- The history window shows the last **4 weeks** for a weekly chore and the last
  **4 months** for a monthly chore, oldest first.
- The current period counts in the denominator only once it is done, so Monday
  morning or the first of the month is never a missed period.
- A forgotten tick can be added or undone in the chore's detail view for any of
  the last 4 weeks or 4 months since the chore started.
- Unticking a period removes all checks recorded in that period, so ticking on
  Tuesday and unticking on Thursday works cleanly. Ticking a period that is
  already ticked is a no-op so at most one row is stored per period.

### 3. At most two chores on Today, with an in-place expand

Showing every weekly and monthly chore every morning would turn Today into a
wall of duties. The kernel therefore exposes a calm Today selection
(`selectTodayChores`, limit `TODAY_CHORE_LIMIT = 2`):

- Chores already finished on an earlier day of the current week or month step
  off Today's default list.
- Today shows at most **2** chores by default, keeping weekly chores before
  monthly chores in the learner's chosen order.
- Any chore ticked **today** (`checked_today`) stays visible for the rest of
  today in its existing position, so ticking never makes a row jump or vanish
  under a finger or keyboard focus and an accidental tap can be undone at once.
- A quiet summary line shows how the week and month stand (for example
  "1 of 3 this week · 0 of 1 this month"), and a single toggle button unfolds
  all chores in place ("Show all") or folds them back ("Show less").
- When every chore for the current week and month is already done (and none was
  ticked today), Today shows one quiet line instead of rows, still offering
  "Show all" to inspect or undo.

### 4. On a hard day, weekly and monthly chores wait

A daily habit shrinks to its 3-minute short form on a hard day because today
is the only day it can happen. A weekly or monthly chore does not need to
happen today.

When the learner switches on **"Today is a hard day"**, weekly and monthly
chores step aside completely behind one quiet line ("Weekly and monthly chores
wait today.") until midnight. If the learner still chooses "Show anyway", the
chores appear in their short form (where one exists) and a tick counts the
same.

### 5. Weekly and monthly chores stay out of the daily reminder

Only open **daily** habits count alongside due cards for the phone's daily
reminder (ADR 2026-12-22 Decision 8). A monthly chore that is still open on the
third of the month is no reason to notify someone every day. Whoever opens ZAM
for cards or daily habits already sees the cleaning plan calmly on Today.

### 6. One section on Today, clearly separated — and a quiet offer below the cards

Phone and Studio keep one Habits section on Today, with no new tab and no
second switch in Settings:

- Active daily habits stand first; the cleaning plan stands quietly below them
  inside the same section with its own heading and summary.
- When a learner has no chores yet (neither active nor paused) — including
  learners who already adopted daily habits in ZAM 0.73.0 — a quiet offer below
  the due cards invites them to look at the cleaning plan. Nobody has to pass
  an offer to reach their review.
- Dismissing the cleaning-plan offer ("Not now") hides only that offer on this
  device; it never hides active daily habits. Fresh learners with neither daily
  habits nor chores can open either the daily starters or the cleaning plan
  from the offer card, or hide the whole feature with "Not now".
- Inside "Adjust", active items are grouped by rhythm (Daily, Weekly, Monthly),
  each group reorders within itself, all remaining starters are available under
  "Suggestions", and "Add your own" lets the learner choose the rhythm.

All privacy and trust rules from ADR 2026-12-22 Decision 6 hold unchanged:
personal libraries only, refused on team libraries, no agent tool or MCP
access, and no hidden command on `STUDIO_BRIDGE_COMMANDS`.

## Alternatives considered

- **Tying weekly chores to fixed weekdays.** Rejected: creates guilt when a day
  is full, needs carry-over rules and a schema column, and duplicates what the
  optional `cue` text already handles calmly.
- **A separate tab or top-level card on Today.** Rejected: adds navigation
  weight and competes with cards for space on small phone screens.
- **Counting open chores in the daily reminder.** Rejected: would nag every day
  of the month whenever a monthly chore is open.
- **One shared active limit of 9 across all rhythms.** Rejected: adopting the
  starter daily habits and starter cleaning plan together would immediately hit
  the cap.

## Consequences

- **No schema migration.** Schema stays at version 53. Existing personal and
  team libraries need no migration, and ZAM 0.73.0 clients safely skip
  `'weekly'` and `'monthly'` rows because they only show `'daily'`
  (ADR 2026-12-22 Decision 9). Unknown future rhythms (such as `'quarterly'`)
  continue to be skipped and refused on write.
- **No new bridge commands.** `habit-create` gains an optional `--rhythm` flag;
  the ten hidden Studio bridge commands stay unchanged and stay off
  `STUDIO_BRIDGE_COMMANDS` and `zam bridge --help`.
- **No native reminder changes.** Kotlin, Swift and Rust reminder code stay
  untouched.
- **Starter texts** are maintained in all seven Studio languages (German and
  English written by hand; Spanish, French, Portuguese, Chinese and Japanese
  machine-translated, as in `desktop/src/habits/habits-texts.ts`). The linked
  Academy lessons in `meister-klarheit-ordnung` are currently in German
  (`language: "de"`); non-German UI shows a language hint on the link.

## Review record

Two independent reviews by Antigravity (Gemini Helium XHigh) on 2026-12-25
looked at `c798bf1b` in zam-os/zam#522 — one at kernel, data model, state
machine, bridge, reminder and privacy; one at painter, accessibility, 7-language
copy, Academy links and docs. Neither found a P0 or P1 blocker. What they
changed:

- **Locale switches overwrote dynamic cleaning-plan headings** (both reviews,
  P2). Removed `data-i18n` from painter-owned headings/hints and added a
  synchronous `repaint()` on locale change so cleaning offers, cleaning chooser
  and weekly/monthly detail views stay translated even offline.
- **Midnight rollover during a tick left `showAllChores` expanded, and
  `hardDay` did not roll back `showAllChores` on failure or guard `busy`**
  (Review 1, P2). Both are fixed and tested, and turning hard day off also
  folds chores back to the calm two-item view.
- **Cancelling the cleaning chooser returned focus to `#habits-adjust` instead
  of `#habits-offer-open`, and `#habits-active` kept the outer heading label
  when rhythm subheadings were shown** (Review 2, P2). Both focus return and
  `aria-labelledby` now match the visible structure.
- **Flex layout directly on `<fieldset>`** risked WebKit legend/overflow bugs
  on narrow screens (Review 2, P2). Moved the flex row to a wrapper div inside
  `<fieldset>` with `min-inline-size: 0`, cleared double focus rings on radio
  inputs, guarded busy radio changes, and centered `.habit-day` labels.
- **Copy, OKF and stale state** (Reviews 1 & 2, P2/P3): fixed Spanish and
  Portuguese feminine-plural pronoun references in `habits_cleaning_choose_hint`,
  polished phrasing in DE/ES/FR/PT/ZH, cleared stale `adopted` focus targets
  on leave/`forget()`, updated hidden bridge command descriptions, restored
  bridge/reminder caveats in `docs/okf/habits.md`, and clarified German-only
  Academy lesson language here.

Not taken over: computing `done_days`/`counted_days` optimistically in
`withTick` (Review 1, P3). By design (ADR 2026-12-22), counts come only from
the kernel so the surface never computes counts of its own.

