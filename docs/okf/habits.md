---
type: data-model
title: Habits
description: Habits are a few daily routines a learner keeps beside their cards; they have their own tables, never touch FSRS, exist only in a personal library, and appear on the Today page of the phone and the Studio.
tags:
  - habits
  - mobile
  - studio
  - data-model
  - privacy
resource: "https://github.com/zam-os/zam/blob/main/docs/okf/habits.md"
timestamp: 2026-12-25T10:18:00.000Z
---

A habit is something a learner wants to hold on to every day, such as a short
evening reset. It is not a card: it has no rating and no schedule, and nothing
about it reads or writes FSRS state. ZAM keeps habits because learning needs
free time and strength, and an easy day leaves more of both.

# The parts of a habit

| Part | Example |
| --- | --- |
| Cue: the moment that starts it | After dinner |
| Title | 12-minute evening reset |
| Short form: what is left of it on a hard day | 3 minutes: rubbish, dishes, clothes for tomorrow |

ZAM suggests five starters in the order of a day. For a learner who has never
chosen, three of them are preselected.
Adopting one copies its texts in the language of the app, and they are the
learner's own from then on. The
habit keeps the starter's id, and with it the link to the Academy lesson that
explains it, where one exists. The address comes from ZAM's code, never from
the library. At most nine habits are active at once.

A starter added later takes its place in the day. Once the learner has arranged
the list or added a habit of their own, it goes to the end.

# How a day is counted

- A day is the learner's local calendar day.
- A surface shows the last seven days as done, open or not started yet. There
  is no streak and no score.
- Today counts once it is done, so an open morning is not a missed day. Days
  before the start or during a pause do not count.
- A tick can be added or taken back for the last seven days.
- The habit "Review your ZAM cards" is done when three different cards were
  rated that day. The review log ticks it. The learner can tick it by hand,
  but not take the log's tick back. Each day of the week says who ticked it
  (`done_by`).
- "Today is a hard day" shows the short forms until midnight. A tick counts the
  same. ZAM stores neither which form was done nor a list of hard days.

# Where habits live

Migration M053 adds three tables, written only by
`src/kernel/habits/habit.ts`:

| Table | Holds |
| --- | --- |
| `habits` | one row per habit, with its order, start day and pause |
| `habit_checks` | one row per habit and ticked day |
| `habit_short_days` | one row per learner: their latest hard day, overwritten |

Every kernel function returns the whole day (`HabitDay`), so a surface works
out no count or limit of its own. A habit whose `rhythm` a client does not know
is neither shown nor changed.

# Only in a personal library

A team library has the tables and keeps them empty: the kernel refuses every
habit call on PostgreSQL, a snapshot that holds habits is refused before
anything is deleted, and no team role may write the tables. No agent tool and
no model prompt reads habits.

# On Today

Phone and Studio show the same habits on their first page, "Heute" ("Today" in
English), as long as both open the same library. They share the controller, the
painter and the words in `desktop/src/habits/`, so both follow the same rules.
On the phone active habits stand above the due cards, in the Studio right below
them. Without any, a card further down offers the starters. "Nicht jetzt" hides
the offer on that device, and a switch in the settings brings it back. A
learner who sets ZAM up for school does not get the offer, because the starters
describe a grown-up's day.

| Where | What the learner can do |
| --- | --- |
| A row of the list | tick today; "⋯" opens the habit |
| One habit | tick any of the last seven days, open "Warum hilft das?", change the texts, pause, resume, delete |
| "Anpassen" | change the order, open an active or paused habit, take over a suggestion, add a habit of their own |

"Warum hilft das?" opens the lesson in the system browser and names its
language when the app runs in another one. Deleting asks for a second tap and
takes every tick of the habit along. Someone who has set every habit aside gets
to their paused ones from the offer, not to the recommendation.

A tick, a new order and the hard-day switch show at once and go back if they
could not be saved; the reason stands where the learner tapped. Any other
change shows once it is saved. The form sends only the texts that were changed,
so a change from another device survives. A tap just after midnight counts for
the day on screen. When the app or its window wakes up on another day, the old list goes away
before the new one is read, and a late answer does not bring it back
(`isHabitDayOver`), so yesterday's ticks cannot pass for today's. If nothing
can be read, the page says so and offers to try again. When a phone connects to
a paired server library, it runs the schema migrations itself so habits appear
without a desktop step; if the habit tables are still absent (for instance after
an interrupted upgrade), the page keeps habits hidden.

# Through the bridge

The phone calls the kernel on its own database. The Studio goes through ten
commands of `zam bridge`, which only the desktop app calls: `habits-day`,
`habits-adopt`, `habits-order`, `habits-hard-day`, `habit-create`,
`habit-edit`, `habit-pause`, `habit-resume`, `habit-delete` and `habit-tick`.
They are not on the Studio panel bridge, no MCP tool leads to them, and
`zam bridge --help` leaves them out. That keeps habits out of an agent's way; it
is no lock. A program that may run commands on the computer could call them,
just as it could open the library file.

Each takes `--user` and the window's `--time-zone`, and answers
`{ "success": true, "today": HabitDay }`. A refusal by one of the habit rules
is an answer too, `{ "success": false, "code": "too_many", "message": "…" }`,
because an error loses its code on the way through the running bridge. For
`team_library` the Studio shows neither habits nor their switch.

The Studio reads the day after its dashboard, on each visit to Today, when the
window or the network comes back, and when the day ends in a window that stayed
open. Nothing of a library stays on screen once another library or learner is
opened.

# The daily reminder

There is one reminder for cards and habits, not two. The app stores how many
cards were due and whether a habit was open (`mobile/src/reminder.ts`), and
hands the phone a finished text. It looks again after every tick, at the end of
a session, and whenever ZAM comes to the front or goes to the back. Neither
platform asks the library before it shows that text, so it says what was true
the last time ZAM was open on this phone.

- If no card was due and no habit open, the text is empty and the phone stays
  silent, also on the days after, until ZAM is opened again.
- The text gives the number of due cards, but neither a number nor a name of
  habits: it can come on a later day, and it shows on the lock screen.
- Habits that are hidden on the phone do not count.
- What is stored belongs to one learner and is not carried over to the next.

# Citations

- [ADR 2026-12-22 — Habit Tracker](../adr/2026-12-22-habit-tracker.md)
- [Belief: Free Capacity](../../beliefs/free-capacity/README.md)
- Code: `src/kernel/habits/habit.ts`, `src/kernel/habits/starters.ts`, `src/kernel/db/schema.ts` (`HABIT_TABLES`, `PERSONAL_ONLY_TABLES`), `src/kernel/db/snapshot.ts`, `src/cli/deploy/team-provision.ts`, `src/cli/commands/bridge.ts`, `src/bridge/habits.ts`, `desktop/src/habits/`, `mobile/src/habits-source.ts`, `mobile/src/setup/remote-schema.ts`, `mobile/src/reminder.ts`
- Tests: `tests/kernel/habits.test.ts`, `tests/kernel/postgres-team.test.ts`, `tests/cli/bridge-habits.test.ts`, `tests/desktop/habits-today.test.ts`, `tests/mobile/habits-view.test.ts`, `tests/mobile/habits-painter.test.ts`, `tests/mobile/remote-schema.test.ts`, `tests/mobile/reminder.test.ts`
