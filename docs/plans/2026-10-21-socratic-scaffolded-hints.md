# Socratic hints in recall

[Proposed decision](../adr/2026-10-21-socratic-scaffolded-hints.md) ·
[Review of PR #435](https://github.com/zam-os/zam/pull/435#issuecomment-7889459750)

The first displayed hint ends unaided recall. The learner can finish
the exercise and receive full feedback. Check in **Again** once, at
the usual rating step. Keep the implementation on one feature branch
and PR, with one commit per phase.

## Status

- [ ] 1. Enforce Again and record completed attempts in the kernel.
- [ ] 2. Resolve how pending hints survive retries and resume.
- [ ] 3. Prepare and validate the two optional cues.
- [ ] 4. Connect the bridge and Studio answer modes.
- [ ] 5. Support Mobile and offline resume.
- [ ] 6. Check the learner experience and later unaided recall.

Run the checks in [AGENTS.md](../../AGENTS.md) before each commit.
Update covering OKF articles through `zam_okf_upsert` as behaviour
ships. Keep the knowledge map in sync with changed claims. Leave
bundled Academy cells, guided work, agent skills and the FSRS
algorithm unchanged.

## 1. Completed attempts

Start with tests against [review actions](../../src/kernel/recall/actions.ts),
[attempt recording](../../src/kernel/observation/attempts.ts) and the
[rating transaction](../../src/kernel/recall/evaluator.ts). Use fixtures
for the highest displayed level until phase 2 supplies it. Keep this
phase kernel-only and use the existing schema.

- Represent a guiding question as `hint:1` and a structural cue as
  `hint:2` in `review_attempts.assistance`. Persist only the highest
  level. Preserve unrelated assistance descriptions and historical rows.
- Derive `independent: false` for a hinted recall before the normal
  independence check. Today an absent attempt and an omitted flag
  default to independent even when an assistance string is present.
  Reject a contradictory `independent: true`, a grade above 1 or a
  tap format. Do not weaken `assertAttemptAllowsRating`.
- Use `executeReviewAction` with `action: "rate"`, `rating: 1` and
  `answerFormat: "recall"`. Preserve the existing review log, attempt
  link, optional session step, sibling burial and prerequisite cascade
  in one transaction. Keep assisted work's `recordOnly` path separate.
  Export new public kernel APIs through [index.ts](../../src/kernel/index.ts).

| Case | Required result |
|---|---|
| Either level, complete or partial answer, or giving up | One Again, correct assistance marker, independent false |
| Hinted success with the independence flag absent, false or true | Reject before any write |
| Identical retry after a lost reply | Same attempt and log, no second schedule |
| Retry with conflicting grade, format or hint evidence | Reject without rewriting the attempt |
| Failure late in the transaction | No partial card, review, attempt, blocking or session changes |
| No hint, ordinary Flash, fast check, Choice and Auto | Existing grading and scheduling stay intact |

Reproduce the example in ADR Decision 3 using a fixed clock, the
default scheduler, stability 60 days and difficulty 5. Expect a
10-minute relearning step and stability near 3.09 days after Again.
Test the blocked case separately. Confirm a later independent attempt
can earn Good. Run the existing FSRS, blocker and session synthesis
tests alongside the new cases.

## 2. Pending attempts and recovery

First reproduce the [admission behaviour](../../src/kernel/scheduler/presentation.ts)
that issues a fresh ID when it finds a `review_attempts` row. Compare
reuse of existing state with a minimal pending marker on the current
presentation. Document the choice and its failure cases in the ADR.
Completed reviews already have the required fields.

Bind display to a confirmed, open attempt for this learner and card.
Distinguish preparing a cue from showing it. Advance once per displayed
level, in order, and freeze the evidence at answer capture or surrender.
Serialize display with rating under the learner lock. Reconcile a lost
display acknowledgement on resume before allowing a success. If the
state cannot be saved, keep the draft and the previous level.

Read pending evidence inside the rating transaction. A client cannot
erase it by omitting the level, changing format, claiming independence
or dropping the active attempt ID. Reject a mismatched learner, card
or stale ID. Preserve unrelated attempts. A failed check-in keeps the
pending level. A new attempt after a completed review starts clean,
including on the same day.

Test two windows, rapid repeated requests, re-admission, a crash around
display, a late reply after reveal, concurrent submit, failed save and
snapshot restore. Verify that displaying a hint alone creates no
rating, log, session step or change to the card schedule.

If those tests require a schema change, limit it to pending state.
Update [schema.ts](../../src/kernel/db/schema.ts) and add the next free
idempotent migration in [runMigrations](../../src/kernel/db/provision.ts).
Increment `CURRENT_SCHEMA_VERSION`. Verify fresh and twice-upgraded
SQLite and PostgreSQL libraries, older snapshots and learner isolation.
Do not backfill historical reviews with an assumed absence of help.

## 3. Prepared content

Support an authored guiding question and an optional structural cue.
Bind their approval to the exact wording, language and reference content.
Validate [card text](../adr/2026-10-14b-card-formulas-images-and-spoken-text.md)
and speech, and review both cues together for answer leakage. Store
approved wording separately from learner evidence. Apply the repository
schema and migration rules if content storage needs them.

Use the capacitor example from Decision 2 as a positive fixture. Test
a single fact with no useful cue, a missing first cue, an invalid
second cue, a result disclosed in speech, invalid math, changed content
and a question variation without matching approval. Offer only the
validated prefix of the sequence. No generic fallback, option set or
model generation during review. A card without a ready first cue
has no hint action and never waits.

## 4. Bridge and Studio

Connect [the study window](../../desktop/src/main.ts) to the kernel
through the JSON bridge. Extend [the protocol](../../src/bridge/protocol.ts)
additively. A preview or queue read never records assistance. Use the
existing `submit` path with the admitted attempt ID. Test the bridge
and MCP submission paths against a pending hinted attempt, including
omitted or conflicting flags. Neither transport can bypass phase 1.

Offer the action only for free responses in `answer_feedback` and
`answer_variation`. In the card editor allow optional cue entry and
review before use. Localise the action and its consequence in German
and English. Preserve the draft, focus and screen reader announcement.
Keep system shortcuts available. After a hint, show full feedback and
a single action to confirm Again. Where scores exist, verify a complete
answer still shows 4/4. Never infer a score from prose.

Test both levels, finishing after the first, revealing after a hint,
double clicks, changing mode, keyboard and voice rating shortcuts,
a second window and a failed submit. Check that Flash, Choice, Auto,
fast checks, hands-free sessions and the MCP panel offer no hint.
Verify no model call or source fetch for hint retrieval.

## 5. Mobile

Use the same kernel operations in
[MobileReviewSession](../../mobile/src/review-session.ts). Restore the
draft, current cue and highest level after suspension. Reconcile the
snapshot with the active admission. A missing or stale snapshot cannot
clear evidence. Keep pre-feature sessions readable.

Repeat the eligible and excluded Studio cases on a phone and tablet.
Close the app after each cue, after reveal and during submission.
Test offline with locally available cues and with none. Retry check-in
and compare the single saved review with Studio for the same card and
time. Verify later unaided recall on a fresh attempt.

## 6. Pilot and rollback

Use a small voluntary pilot. Check that learners understand the
consequence before requesting a hint. Compare later unaided answers
after help and after giving up without help. Separate new and mature
cards, blocked cards, repeated lapses and missing follow-ups. Record
how often a learner completes an answer after each cue.

Verify that disabling new requests preserves pending evidence, all
completed reviews and normal unaided practice. Record results and
limitations in the ADR. Any proposal to award success after help
requires a separate decision about independence and scheduling.
