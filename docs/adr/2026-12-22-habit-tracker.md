# Habit Tracker: A Few Daily Habits Beside the Cards

**Status:** Accepted — implemented; the check on a phone is open\
**Date:** 2026-12-22\
**Decider:** Thomas (project owner)\
**Plan:** [docs/plans/2026-12-22-habit-tracker.md](../plans/2026-12-22-habit-tracker.md)\
**Review:** Codex (GPT-6) and Antigravity (Gemini 4 Neon) on 2026-12-22 (zam-os/zam#508); Sonnet 5.6, Grok 4.7, MiMo-V2.6-Pro and a further review the same day (zam-os/zam#509); two reviews by Sonnet 5.6 the same day (zam-os/zam#510) and two more each on 2026-12-23 (zam-os/zam#511, zam-os/zam#512); see *Review record*\
**Amends:** [2026-08-08b](2026-08-08b-ios-information-architecture.md) Decision 1, the name of the first tab; [2026-07-21](2026-07-21-android-companion-tauri-shell.md) and [2026-07-26](2026-07-26-ipados-companion-target.md), what the daily reminder covers and where it is worded\
**Belief:** [Free Capacity](../../beliefs/free-capacity/README.md)\
**Related:**
[2026-07-21](2026-07-21-android-companion-tauri-shell.md) (daily reminder, no streaks) ·
[2026-07-04](2026-07-04-multi-learner-shared-knowledge.md) (a device is bound to one library, Decision 9) ·
[2026-07-23](2026-07-23-online-only-server-db-and-mobile-gating.md) (devices share a library only through a server database) ·
[2026-09-04](2026-09-04-team-library-postgres-entra-pilot.md) (team library) ·
[adult learning paths](https://github.com/zam-os/zam-academy/blob/main/docs/erwachsenen-lernpfade.md) in zam-os/zam-academy

---

## Context

Knowledge grows through regular use, and regular use needs time. A day has
time to spare only when its basic tasks are easy. ZAM Academy has begun to
teach those tasks to adults (`meister-klarheit-ordnung`, `gesunde-ernaehrung`),
but knowing how an evening reset works does not make it happen on a Tuesday.

The owner asked on 2026-12-22 for a habit tracker in ZAM: a daily reminder of
what one wants to hold on to, starting from a recommendation that fits many
people and is easy to change. A cleaning plan and a meal suggestion come
later. The common idea is that ZAM gives more good reasons to open it every
day. He chose the phone as the first surface.

Two existing rules shape the design:

- The adult learning paths say that cards never ask daily to-dos (section 3,
  item 4). A habit therefore cannot be a card.
- The daily reminder was built without streaks or gamification (ADR
  2026-07-21).

The risk is that ZAM turns into one more list of duties.

## Decisions

### 1. Habits live in ZAM, on the first screen, beside the cards

An Academy app keeps its progress in one browser. ZAM is what a learner opens
daily, so the habits go on the phone's Learn tab and later on Today in the
Studio. There is no new tab, but the phone's tab gets the name that fits:
"Heute" instead of "Lernen".

### 2. A habit is not a card

Habits have their own tables. They have no rating and no schedule, and
nothing about them reads or writes FSRS state. One connection exists, in the
other direction: the habit "Review your ZAM cards" is ticked by the review log
once three different cards were rated that day. Someone with fewer cards due
can tick it by hand.

### 3. No streak, no score, no guilt

ZAM shows the last seven days as they were, for example "5 of 7 days". Today
counts once it is done, so an open morning is not a missed day. Days before a
habit began, or during a pause, are not counted. A forgotten tick can be added
for the last seven days.

A day is the learner's local calendar day. After a flight west the start of a
new habit can lie in the future; it then counts from today, for the list, the
week and a tick alike.

This is what the lesson
[`tagesreset-notfall`](https://academy.zam-os.org/meister-klarheit-ordnung/#lesson=tagesreset-notfall)
teaches: a missed day does little harm, so pick the habit up again at the next
cue.

### 4. A habit has a cue, a full form and a short form

The same lesson teaches when-then plans and a three-minute minimum. A habit
stores both: "After dinner" · "12-minute evening reset" · "3 minutes: rubbish,
dishes, clothes for tomorrow".

The starter recommendation has five habits, in the order of a day. Three are
preselected (\*):

| Cue | Habit | Short form |
| --- | --- | --- |
| After getting up | Open the windows wide for 5 to 10 minutes | One room |
| With your coffee | Review your ZAM cards \* | 3 cards |
| At lunch | Add vegetables or fruit | One piece of fruit |
| After work | Walk for 10 minutes \* | Step outside once |
| After dinner | 12-minute evening reset \* | 3 minutes: rubbish, dishes, clothes for tomorrow |

Taking a starter copies its texts. From then on they are the learner's own.
Every habit can be changed, paused, reordered or deleted, and own habits can
be added. Nine can be active at once: more is a to-do list.

### 5. "Today is a hard day" switches to the short forms

One tap shows every habit in its short form until midnight. A tick counts the
same. ZAM stores neither which form was done nor a list of past hard days: one
row per learner holds the latest such day and is overwritten.

### 6. Habits are private

- They exist only in a personal library. An employer's database is no place
  for someone's evenings. This follows from ADR 2026-07-04 Decision 9: the
  phone at home is private, the work computer belongs to the company library.
  Surfaces do not show the feature there.
- The tables exist in a team library, because all libraries share one schema,
  and stay empty. The kernel refuses every habit call. A snapshot with habits
  is refused before anything is deleted. No team role has a write privilege on
  the tables. Row-level policies would still keep members apart, but they hide
  nothing from the owner of the database, so they are not the protection.
- No agent tool or model prompt reads habits, and no command an agent can
  reach. The Studio's bridge commands stay out of `STUDIO_BRIDGE_COMMANDS`,
  which is the list for the MCP panel (ADR 2026-10-08b D3). An agent that may
  read the learner's files can still open the database or a backup, as it can
  for cards.
- Deleting a habit deletes its days.

### 7. Each habit can lead to a lesson

Where the Academy has a lesson that explains a habit, "Why does this help?"
opens it, only on a tap. The link comes from the starter list in ZAM's code,
never from the database. This is the path from ticking to learning. The walk
has no lesson until the package `gesunder-koerper` exists.

### 8. The phone comes first

A habit is rarely ticked at a desk. The kernel is shared, so the Studio
follows without a second implementation. A phone and a computer show the same
habits only when they share a library through a server database; two local
libraries stay separate, as with cards.

The learner gets one daily reminder, not a second one: the existing reminder
will also mention habits. It keeps the rule of ADR 2026-07-21 and knows only
the state of the last app start: if no card was due and no habit was open
then, it stays silent. So no reminder follows a day on which everything was
done, until ZAM is opened again. That is accepted. Someone who has just
finished everything needs a reminder least, and the rule stays simple.

### 9. Room for the cleaning plan, nothing more

A habit has a `rhythm`, and `daily` is the only one now. The column has no
`CHECK`, because SQLite cannot change one without rebuilding the table. A
client neither shows nor changes a habit whose rhythm it does not know. How
weekly and monthly tasks behave is decided with the cleaning plan.

## What may come next

Cleaning plan, meal suggestion, a two-minute look back on Sundays, rare
maintenance (backup, smoke alarm, deadlines) and sharing chores in a family
are ideas, not decisions. Each gets its own ADR and has to pass the test in
[Free Capacity](../../beliefs/free-capacity/README.md): less than a minute a
day, a load off the day, and a way to a skill.

## Decided by the owner

Thomas answered the open points of the proposal on 2026-12-22 in chat:

1. **The phone's first tab is called "Heute"** ("Today"). ADR 2026-08-08b named
   it "Lernen" when it held only cards. With habits on top it answers what
   today holds, and the Studio already calls the same place Today. The rename
   ships with phase 2.
2. **The thesis behind this ADR is a belief:**
   [Free Capacity](../../beliefs/free-capacity/README.md). It holds the test
   that later features have to pass.
3. **The reminder may stay silent** after a day on which everything was done
   (Decision 8).

## Alternatives considered

- **Habits as cards.** Rejected: FSRS would space them out, which is the
  opposite of daily, and ratings would pollute the learning statistics.
- **A tracker inside the Academy package.** Rejected: it would sit in one
  browser's `localStorage`, away from the app that is opened daily.
- **Streaks.** Rejected: they reward an unbroken chain and make one missed day
  look like the end of it.
- **A setting for the hard day.** Rejected: settings of a personal library are
  shared by everyone who learns in it.

## Consequences

- Schema version 53 adds three small tables (M053). Team library
  administrators run `zam team provision` once before members update, as with
  every schema change.
- Snapshots carry habits, so a backup or a move to another device keeps them.
- Starter ids and lesson links become contracts: ids are never renamed, and a
  lesson that moves in the Academy needs a change here.
- The starter texts exist in German and English. Other languages fall back to
  English until the Studio needs them.

## Review record

### Phase 1 (zam-os/zam#508)

Both reviews on 2026-12-22 looked at `7045d775`. Every finding was checked
against the code and was right:

- **Snapshots bypassed Decision 6** (Codex, P1). A curator could restore
  personal habits into a team library, and row-level security let them in as
  the curator's own. Refused now, and the write privileges are gone
  (Antigravity).
- **The plan broke Decision 6 in phase 5** (Antigravity, P1). It put the
  Studio's commands on the list for the MCP panel.
- **Today and the week disagreed after a time zone change** (Codex). There is
  one rule now. Codex suggested leaving a habit out until it starts; it counts
  from today instead, so a habit just added does not vanish.
- **Habits with an unknown rhythm could be changed** (Codex). Left alone now.
- **A resumed habit could jump ahead of a new order** (Antigravity). Ordering
  now places paused habits behind the active ones, so a habit still returns to
  its old place when nothing was reordered.
- **The reminder would fall silent after a perfect day** (Antigravity). True,
  and accepted by the owner. See Decision 8.

### Phase 2 (zam-os/zam#509)

Four reviews on 2026-12-22 looked at `40e4cd5a`. What they changed:

- **An answer of the old library could be painted after another one had
  opened** (three of them). Every request now belongs to the library it was made
  for and is dropped with it, also one that has not started yet.
- **A changed selection was saved in several steps** (all four). A failure in
  between left habits paused that the learner had not lost on screen. It is one
  kernel step now. It also carries only what the learner changed, so a habit
  another device added meanwhile is not paused, nor one whose starter only a
  newer ZAM knows (MiMo).
- **After a night, a tap could change yesterday** (Sonnet). The phone woke up
  with yesterday's list while the network was still missing. The list now goes
  away when its day is over.
- **A list that could not be read vanished without a word** (Grok). The tab
  says so and offers to try again. Missing tables stay silent.
- **Smaller ones** (Sonnet): the message of a failed tick outlived the next
  successful read, the form could be cancelled or sent twice while saving, two
  announcements were likely lost on a screen reader, refusals came in English,
  and a paused starter lost its place in the day.
- **The form showed what was not the learner's** (MiMo). Someone who had set
  every habit aside got the recommendation preselected again, and an emptied
  short form left its label behind.

Not taken over: rewriting Decision 1 of ADR 2026-08-08b (Grok). An accepted ADR
is not rewritten; its status line names the amendment.

### Phase 3 (zam-os/zam#510)

Two reviews by Sonnet 5.6 on 2026-12-22 looked at `0f28d18a`, one at behaviour
and data, one at the interface, texts and docs. What they changed:

- **Yesterday's list could come back as today's.** An answer that was still on
  its way when the phone fell asleep restored it, if the network was missing in
  the morning. A tap then changed yesterday. An answer for a day that is over
  no longer reaches the screen.
- **Saving the texts overwrote what another device had changed.** Only the
  changed fields are sent now.
- **Messages were wrong or in the wrong place.** A failed tick was told in the
  form for a new habit, a saved order was called lost, and a tap during a pause
  was blamed on another device.
- **A saved change could look unsaved** while a read was waiting behind it.
- **A day that ZAM ticked did not say why it cannot be tapped.** The view and
  the names of the days say so now, also for days before the habit began.
- **Long words ran off the screen** in the cue and the short form.
- **Smaller ones:** an arrow that was 38 px wide, a form that could be filled in
  for a tenth habit, a message that did not fit its field, and faults that no
  test noticed.

### Phase 4 (zam-os/zam#511)

Two reviews by Sonnet 5.6 on 2026-12-23 looked at `b7bb6f7f`, one at what the
app knows and when, one at the native code, the texts and the docs. What they
changed:

- **The number of due cards was stored too rarely.** Not when the app came back
  after a night, so the reminder could stay silent although ZAM had been open
  and cards were due. Not in the middle of a session, and not when a session
  ended on the practice offer of an Academy card. The app now looks again
  whenever it comes to the front or goes to the back, and at each end of a
  session.
- **The stored state belonged to nobody.** After a change of learner the open
  habits of the old one could be told to the new one.
- **A new time was ignored on iOS** right after an update, until the app had
  read the library once.
- **The setting promised more silence than a phone can keep** that does not know
  what was done on another device. It now says what counts.
- **The tests missed most faults in the native files** and in the count that the
  dashboard hands over.

### Phase 5 (zam-os/zam#512)

Two reviews by Sonnet 5.6 on 2026-12-23 looked at `3377c1cb`, one at behaviour
and data, one at the interface, texts and docs. What they changed:

- **After a change of the learning profile the old learner's habits stayed**
  until the new ones were read, and an open form with their text even longer. A
  save was refused, so nothing was changed for the wrong person. The Studio now
  clears the screen before it reads for someone else.
- **A window left open overnight kept yesterday's list,** so the first tick of
  the morning could count for the day before. It now notices the new day.
- **The switch in the settings was shown on a team library** when habits were
  switched off, and vanished when it was used. It follows the kind of library
  now.
- **The focus was lost** after a successful "try again".
- **Texts:** a wrong plural in French and three unidiomatic phrases in French
  and Portuguese.
- **The tests missed faults in the wiring**, such as a wrong time zone, and an
  own short form that was saved as the cue.

Two sentences above no longer fit what was built. Decision 6 says "no command an agent can reach". No agent tool leads to the
Studio's commands and the help does not list them, but a program that may run
commands on the computer could call them, just as it could open the database.
And the starter texts exist in all seven languages of the Studio now, not only
in German and English.
