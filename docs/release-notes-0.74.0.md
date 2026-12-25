# ZAM 0.74.0 Release Notes

ZAM now brings a quiet cleaning plan right beside your daily habits, covering
weekly and monthly household chores without turning Today into a list of
duties.

## Cleaning plan beside your habits

- **Seven chores to start with.** ZAM suggests four weekly chores (bathroom,
  kitchen and 60 °C cloths, floors, bed linen and towels) and three monthly
  chores (fridge, 60 °C washing-machine care, descaling and filters), with four
  preselected. Change any text, pause or reorder within each rhythm, or add
  your own daily, weekly or monthly routines. Up to 9 daily habits, 6 weekly
  chores and 6 monthly chores can be active at once.
- **No fixed weekdays, no overdue debt.** Weekly chores run Monday through
  Sunday and monthly chores follow the calendar month. When a week or month
  ends, the next one opens fresh — no carry-over, no red markers, no streaks.
  Forgotten ticks can be added for the last four weeks or four months in the
  chore's detail view.
- **Calm on Today.** Today shows at most two chores at a time, hiding chores
  finished on an earlier day of the week or month while keeping chores ticked
  today right in place. A quiet summary shows progress for the week and month,
  and **Show all** unfolds the rest in place.
- **Hard days let chores wait.** Switching on **Today is a hard day** steps
  weekly and monthly chores aside until midnight behind one quiet line; **Show
  anyway** reveals their short forms.
- **Stays out of the daily reminder.** Only open daily habits count alongside
  due cards for the phone's daily reminder, so monthly and weekly chores never
  nag every day.
- **"Why does this help?"** opens the matching lesson in the ZAM Academy course
  `meister-klarheit-ordnung` for every starter chore.

If you already use daily habits from 0.73.0, a quiet offer below your cards
invites you to look at the cleaning plan — dismissing it hides only that offer
and leaves your daily habits untouched. Like daily habits, the cleaning plan
lives only in a personal library and stays out of reach of agent tools.

## More reliable Mobile library connection

- **Self-upgrading paired server libraries.** A phone paired to a server
  library now runs schema migrations itself, so habits and the cleaning plan
  appear directly on the phone without needing a computer to open the library
  first (#519).
- **Stay on your saved library when session restore fails.** A transient
  session-restore failure no longer drops Mobile off the saved library (#521).

## Academy courses

This release bundles the same 256 courses as 0.73.0.

## Worth knowing

- **No schema migration.** Schema stays at version 53, so team libraries need
  no `zam team provision` step.
- **Compatible with ZAM 0.73.0.** Older 0.73.0 clients safely skip weekly and
  monthly chores until updated.
- The cleaning-plan texts in Spanish, French, Portuguese, Chinese and Japanese
  are machine-translated. The linked `meister-klarheit-ordnung` lessons are in
  German.
