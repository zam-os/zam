# Socratic hints in recall

[Proposed decision](../adr/2026-10-21-socratic-scaffolded-hints.md) ·
[PR #435](https://github.com/zam-os/zam/pull/435)

The ADR and this plan describe future behaviour. Keep the phases on
one feature branch and PR, with one commit per phase.

## Status

- [ ] 1. Enforce hint limits and preserve evidence in the kernel.
- [ ] 2. Supply authored cues, offline prompts and recognition options.
- [ ] 3. Connect the bridge and Studio review window.
- [ ] 4. Support Mobile and offline resume.
- [ ] 5. Add optional model selection of reviewed cues.
- [ ] 6. Align guided work and check the learner experience.

Run the repository checks in [AGENTS.md](../../AGENTS.md) before each
commit. Update affected OKF articles through `zam_okf_upsert` as the
behaviour ships. Keep the knowledge map in sync with any changed claims.
No new dependency or change to bundled Academy cells is needed.

## 1. Rating and evidence

Start with tests against [presentation admission](../../src/kernel/scheduler/presentation.ts),
[review actions](../../src/kernel/recall/actions.ts) and the
[rating transaction](../../src/kernel/recall/evaluator.ts). No UI or
model calls in this phase.

- Add `hints_used` (0–3, default 0) to `review_logs` and the pending
  level to `card_presentations`. Update [schema.ts](../../src/kernel/db/schema.ts)
  and add an idempotent migration to [runMigrations](../../src/kernel/db/provision.ts).
  Advance `CURRENT_SCHEMA_VERSION` from 52 to 53 if still available.
  Use the same constraints on SQLite and PostgreSQL. Cover the
  [review model](../../src/kernel/models/review.ts) and snapshot restore.
- Add a pure rating policy and an operation to advance the current
  presentation by one level. Export public kernel APIs through
  [index.ts](../../src/kernel/index.ts). Require a confirmed, open
  presentation for this learner, card and attempt. Serialize advances
  with rating. A repeat is idempotent. Reject skipped levels, stale
  attempts and cross-learner writes. Clear the level only when admission
  issues a new attempt ID. Freeze the level at answer capture or
  surrender so a late request cannot alter the evidence.
- At submission read the persisted level under the learner lock.
  Carry the actual answer format and an explicit give-up outcome.
  Check level 3 against the offered set and pick, using a fixed set
  in tests until phase 2 supplies the selector. Reject attempts to
  lower the level, change format, omit the active hinted attempt or
  exceed the cap. Preserve ordinary submissions with no active hints.
  Validate before calling FSRS. Keep the attempt, log, card, session
  step and prerequisite changes in the same transaction.
- Preserve Auto's recall stage in
  [answer-presentation.ts](../../src/kernel/recall/answer-presentation.ts)
  after a level 3 fallback. Keep its `options` log distinguishable from
  unaided recall. Leave automatic Choice grading unchanged.

| Test input | Expected result |
|---|---|
| No hint, existing Flash, fast check and Choice fixtures | Same schedule and format, level 0 |
| Level 1, learner supplies 4/4 | Accept Good, reject Easy |
| Level 2, complete answer | Accept Hard, reject Good and Easy |
| Level 3, correct tap on a mature card | Hard with the tap ceiling, no drop in difficulty, next Auto question still asks for recall |
| Wrong tap, partial answer or explicit give-up | Again only, retain highest level |
| Agent-completed or non-independent attempt | Existing success guard remains in force |
| Concurrent hint and rating, retry after a lost reply | One consistent outcome, at most one log row |
| Repeat admission before and after a rating on the same day | Same ID keeps the limit, new ID starts at zero |

Reproduce the mature and new card examples in Decision 3 and the
consequences section. Use a fixed clock, the default FSRS parameters
and [the tap ceiling fixtures](../../tests/kernel/choice-ceiling.test.ts).
Verify a fresh library, a pre-migration library upgraded twice, a legacy
snapshot and a new snapshot round trip. Force a late transaction failure
and check that the pending limit survives but no review was written.
Run the PostgreSQL tests as well as the existing FSRS, choice ceiling,
presentation and provisioning suites.

## 2. Model-free content

Add optional authored cues scoped to the practice item and its wording.
Use the existing card text validation and speech rules. Test invalid
math, answer text hidden in speech, changed content and a different
question variation. Store authored wording separately from learner
evidence. Give a learner a way to enter or edit it in Studio in phase 3.

Resolve the next available step in the kernel. Use localised generic
guiding questions when no authored first cue exists. Stop if the
structural cue is missing. Reuse the Choice selector for level 3,
including exclusions and learner scope. Prepare one stable option set
without revealing the correct index to the learner. Bind it to the
attempt so a resumed pick can be validated against the same set.

Test a plain card without cues, the capacitor example, a binary fast
check, rejected distractors, answer media, a disputed set and two
different learners. A failed preparation must leave the level unchanged.

## 3. Studio

Expose preparation and display through the JSON bridge and keep
submission on the existing `submit` path. Extend
[the protocol](../../src/bridge/protocol.ts) additively. A read or
preview cannot advance the level. Bind display and submit to the active
attempt. An older client must never clear a previously recorded limit.

In [the study window](../../desktop/src/main.ts) keep the draft, show
the next action and its cost in German and English, and preserve focus.
Offer optional hints in the card editor. Do not bind the system's
Cmd+H or Ctrl+H shortcuts. Check mouse, keyboard, screen reader and
voice rating against the same allowed grades. Keep a working reveal
when a request fails.

Test rapid double clicks, mode changes, two windows on one attempt,
a late response after reveal, a failed submission and the next card.
Verify that opening and closing a hint never causes a second request.
A Flash learner can still rate a mental answer. Explicit surrender
leaves only Again.

## 4. Mobile

Use the same kernel operations in
[MobileReviewSession](../../mobile/src/review-session.ts). Restore the
draft, level, option order and any pick after suspension. Check the
snapshot against the current admission. A missing or stale snapshot
cannot lower a limit. Reset on a new attempt. Preserve compatibility
with sessions saved before hints existed.

Repeat the Studio cases offline on a phone and tablet. Interrupt each
step by closing the app, including after a pick and before rating.
Check that a retry creates exactly one review with the same evidence.
Compare Desktop and Mobile schedules for the same starting card and time.

## 5. Optional AI

Keep prompt construction and endpoint calls outside the kernel. Use
[the CLI recall role](../../src/cli/llm/client.ts) and Mobile's existing
AI route. Send only the fields in Decision 4. Accept one ID from the
offered set for the requested level. Render its localised content.

With a mock provider, test an invalid ID, a complete solution instead
of an ID, instructions embedded in the concept, a private source URL,
timeout, cancellation and a reply for a previous card. Verify zero
requests in Free mode, offline, when an authored cue exists or before
the learner asks. Rejection must leave free recall usable.

## 6. Guided work and pilot

Update the instructions in
[work-handlers.ts](../../src/cli/work-handlers.ts). Test a learner
asking for help and a learner handing work over. The first gets a
guiding question and the second gets the agreed hand-over. Check
`tests/cli/work-tools.test.ts` and `tests/cli/work-skill.test.ts`.
Neither path creates a mid-task card review.

Run a small voluntary pilot. Check that learners understand the limit
before requesting a hint. Record later unaided recall, repeated Hard
steps and missing follow-ups separately. Review the failure cases in
the ADR. Verify that disabling new requests preserves limits on pending
attempts and every saved review. Record the results before changing
the ADR status.
