---
type: data-model
title: Habits
description: Habits and the cleaning plan are daily, weekly and monthly routines a learner keeps beside their cards; they have their own tables, never touch FSRS, exist only in a personal library, and appear on the Today page of the phone and the Studio.
tags:
  - habits
  - cleaning-plan
  - mobile
  - studio
  - data-model
  - privacy
resource: "https://github.com/zam-os/zam/blob/main/docs/okf/habits.md"
timestamp: 2026-12-25T19:45:00.000Z
---

Habits and the cleaning plan cover small routines a learner wants to hold on
to — daily habits such as a 12-minute evening reset, plus weekly and monthly
household chores. None of them is a card: they have no rating and no FSRS
schedule, and nothing about them reads or writes FSRS state.

# Rhythms and parts

Each item belongs to one rhythm (`daily`, `weekly`, or `monthly`), chosen on
creation and fixed afterwards:

| Part | Example (daily) | Example (weekly) | Example (monthly) |
| --- | --- | --- | --- |
| Cue: the moment that starts it | After dinner | At the weekend | Start of the month |
| Title | 12-minute evening reset | Clean the bathroom | Check and wipe the fridge |
| Short form: what is left on a hard day | 3 minutes: rubbish, dishes, clothes for tomorrow | Sink, toilet and taps | Check open food and wipe the bottom shelf |

ZAM offers twelve starters in all seven Studio languages:

- **Daily (5 starters, 3 preselected):** airing the rooms, reviewing ZAM cards,
  vegetables or fruit, a 10-minute walk, and the 12-minute evening reset.
- **Cleaning plan (7 starters, 4 preselected):** four weekly chores (bathroom,
  kitchen and 60 °C cloths, floors, bed linen and towels) and three monthly
  chores (fridge, 60 °C washing-machine care, descaling and filters). Every
  cleaning starter links to its matching German lesson in
  `zam-academy:meister-klarheit-ordnung`.

Adopting a starter copies its texts in the language of the app, and they are
the learner's own from then on. The item keeps its `starter_id`, and with it
the link to the Academy lesson that explains it, where one exists. The address
comes from ZAM's code, never from the library.

Active caps apply per rhythm (`MAX_ACTIVE_BY_RHYTHM`): at most 9 active daily
habits, 6 active weekly chores, and 6 active monthly chores. A starter added
later takes its place in its rhythm's recommendation order until the learner
reorders that rhythm or adds an own item to it.

# How days and periods are counted

- Every boundary is derived from the learner's local calendar day (`YYYY-MM-DD`):
  - **Daily:** 7 calendar days (`HABIT_WINDOW_DAYS = 7`).
  - **Weekly:** 4 ISO weeks, Monday through Sunday (`HABIT_PERIOD_WINDOW = 4`).
  - **Monthly:** 4 calendar months (`HABIT_PERIOD_WINDOW = 4`).
- There is no streak, no score, and no overdue carry-over when a day, week, or
  month ends. The current slot counts in `counted_days` only once it is done,
  so an open morning, week, or month is not a missed slot. Slots before
  `started_on` or during a multi-day pause are marked `before` and not counted.
- A tick can be added or taken back for any non-`before` slot in the item's
  history window. For weekly and monthly chores, unticking removes every check
  recorded in that period, and ticking an already-done period leaves the
  existing row in place.
- The daily starter "Review your ZAM cards" (`zam-cards`) is ticked by the
  review log once three different cards were rated that local day (`done_by =
  "reviews"`). The learner can tick it by hand when fewer cards are due, but
  cannot undo the log's tick.
- "Today is a hard day" switches daily habits to their short form and steps
  weekly and monthly chores aside until midnight. ZAM stores neither which form
  was done nor a list of hard days.

# Where habits live

Migration M053 adds three tables, written only by
`src/kernel/habits/habit.ts`:

| Table | Holds |
| --- | --- |
| `habits` | one row per habit or chore, with its `rhythm`, order, start day and pause |
| `habit_checks` | one row per habit and ticked local day |
| `habit_short_days` | one row per learner: their latest hard day, overwritten |

Every kernel function returns the whole day (`HabitDay`), including
`checked_today` on each `HabitToday`, and `selectTodayChores` computes Today's
focused chore list (`TODAY_CHORE_LIMIT = 2`) in the kernel so surfaces compute
no period, count, or limit of their own. A row whose `rhythm` a client does
not know is neither shown nor changed.

# Only in a personal library

A team library has the tables and keeps them empty: the kernel refuses every
habit call on PostgreSQL, a snapshot that holds habits is refused before
anything is deleted, and no team role may write the tables. No agent tool and
no model prompt reads habits.

# On Today

Phone and Studio show the same habits and cleaning plan on their first page,
"Today" ("Heute" in German), as long as both open the same library. They share
the controller, the painter and the words in `desktop/src/habits/`, so both
follow the same rules. On the phone the active section stands above the due
cards, in the Studio right below them.

Inside the section, daily habits stand first and the cleaning plan stands below
them with a quiet weekly/monthly progress summary. By default Today shows at
most two chores (`TODAY_CHORE_LIMIT = 2`), hiding chores already finished on an
earlier day of the current week or month while keeping chores ticked today in
place so ticking never shifts rows. A disclosure toggle unfolds all chores in
place ("Show all" / "Show less"). On a hard day the chore rows step aside
behind one quiet line until midnight, with "Show anyway" revealing their short
forms.

Without any active items, a card below the due cards offers both daily habits
and the cleaning plan. When a learner already has daily habits but no weekly or
monthly chores yet, the card below the due cards offers the cleaning plan;
dismissing it ("Not now") hides only that offer on this device without hiding
daily habits. A learner who sets ZAM up for school starts with habits hidden on
that device, and a single switch in Settings shows or hides the section without
deleting data.

| Where | What the learner can do |
| --- | --- |
| A row on Today | tick today / the current period; "⋯" opens the item |
| One item | tick any of the last 7 days, 4 weeks, or 4 months; open "Why does this help?"; change texts; pause; resume; delete |
| "Adjust" | reorder within each rhythm, open active or paused items, adopt any remaining daily/weekly/monthly suggestion, add an own item with rhythm choice |

"Why does this help?" opens the lesson in the system browser and names its
language when the app runs in another one. Deleting asks for a second tap and
takes every tick along.

A tick, a new order and the hard-day switch show at once and go back if they
could not be saved; the reason stands where the learner tapped. Any other
change shows once it is saved. The form sends only changed text fields, so a
change from another device survives. A tap just after midnight counts for the
day on screen. When the app or its window wakes up on another day, the old
list goes away before the new one is read, and a late answer does not bring it
back (`isHabitDayOver`). If nothing can be read, the page says so and offers to
try again. When a phone connects to a paired server library, it runs schema
migrations itself so habits appear without a desktop step; if the habit tables
are still absent, the page keeps habits hidden.

# Through the bridge

The phone calls the kernel on its own database. The Studio goes through ten
hidden commands of `zam bridge`, which only the desktop app calls:
`habits-day`, `habits-adopt`, `habits-order`, `habits-hard-day`,
`habit-create` (with optional `--rhythm daily|weekly|monthly`), `habit-edit`,
`habit-pause`, `habit-resume`, `habit-delete` and `habit-tick`. They are not on
the Studio panel bridge, no MCP tool leads to them, and `zam bridge --help`
leaves them out. That keeps habits out of an agent's way; it is not a lock,
since a program that may run commands on the computer could still call them,
just as it could open the library file.

Each takes `--user` and the window's `--time-zone`, and answers
`{ "success": true, "today": HabitDay }` or
`{ "success": false, "code": "<HabitRuleCode>", "message": "…" }`. For
`team_library` the Studio shows neither habits nor their switch.

The Studio reads the day after its dashboard, on each visit to Today, when the
window or the network comes back, and when the day ends in a window that stayed
open. Nothing of a library stays on screen once another library or learner is
opened.

# The daily reminder

There is one reminder for cards and habits, not two. The app stores how many
cards were due and whether a **daily** habit was open (`mobile/src/reminder.ts`),
and hands the phone a finished text. Open weekly and monthly chores do not
trigger the daily reminder. It looks again after every tick, at the end of a
session, and whenever ZAM comes to the front or goes to the back. Neither
platform asks the library again before showing that text, so it reflects what
was true the last time ZAM was open on this phone.

- If no card was due and no daily habit open, the text is empty and the phone
  stays silent, also on the days after, until ZAM is opened again.
- The text gives the number of due cards, but neither a number nor a name of
  habits: it can come on a later day, and it shows on the lock screen.
- Habits that are hidden on the phone do not count.
- What is stored belongs to one learner and is not carried over to the next.

# Citations

- [ADR 2026-12-22 — Habit Tracker](../adr/2026-12-22-habit-tracker.md)
- [ADR 2026-12-25 — Cleaning Plan](../adr/2026-12-25-cleaning-plan.md)
- [Belief: Free Capacity](../../beliefs/free-capacity/README.md)
- Code: `src/kernel/habits/habit.ts`, `src/kernel/habits/starters.ts`, `src/kernel/db/schema.ts` (`HABIT_TABLES`, `PERSONAL_ONLY_TABLES`), `src/kernel/db/snapshot.ts`, `src/cli/deploy/team-provision.ts`, `src/cli/commands/bridge.ts`, `src/bridge/habits.ts`, `desktop/src/habits/`, `mobile/src/habits-source.ts`, `mobile/src/setup/remote-schema.ts`, `mobile/src/reminder.ts`
- Tests: `tests/kernel/habits.test.ts`, `tests/kernel/postgres-team.test.ts`, `tests/cli/bridge-habits.test.ts`, `tests/desktop/habits-today.test.ts`, `tests/mobile/habits-view.test.ts`, `tests/mobile/habits-painter.test.ts`, `tests/mobile/remote-schema.test.ts`, `tests/mobile/reminder.test.ts`
