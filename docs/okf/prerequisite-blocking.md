---
type: data-model
title: Prerequisite Graph and Blocking
description: Tokens form a directed prerequisite graph; blocking and unblocking of dependent cards is separate from FSRS math and coordinated atomically by the review-action kernel API.
tags:
  - kernel
  - scheduling
  - prerequisites
resource: "https://github.com/zam-os/zam/blob/main/docs/okf/prerequisite-blocking.md"
timestamp: 2026-12-26T17:00:00.000Z
---

Tokens are connected by a **directed prerequisite graph** (table
`prerequisites`): an edge means "learn this first". The graph powers two
behaviors:

**Blocking.** When a learner rates a token `1` and that token has
prerequisites, `cascadeBlock()` in `src/kernel/scheduler/blocker.ts` blocks
the *failed token's own card* (`blocked = 1`, so it drops out of the queue)
and ensures that each of its *direct* prerequisites has a card, so those
foundations surface in the next session: a missing prerequisite card is
created unblocked and due now; an existing one keeps its state, except
that a blocked prerequisite card with no prerequisites of its own is
unblocked and made due now. Only direct prerequisites are materialized,
never the transitive hull, and the failed token's dependents are not
touched. Calling `cascadeBlock()` for a token without prerequisites
throws.

**Release.** `unblockReady()` releases a blocked card (unblocked, due now)
once every direct prerequisite has a card with `reps ≥ 1` that is itself not
blocked; a blocked card with no prerequisites is released immediately.
Releases cascade within the same call, so a freed prerequisite can free the
card that waited on it. Every successful rating (`2`–`4`) runs it for that
learner, so the review that completes the foundations brings the blocked card
back on every surface (Studio, Mobile, the MCP panel, the CLI). A rating of
`1` releases nothing and resets the rated card's `reps` to `0`: a foundation
that was itself failed counts again only after its next successful review, so
a chain blocked through reviews is released one level per successful review.
Because "met" is only `reps ≥ 1`, a card blocked while its foundations were
already practised is released by the learner's next successful review of any
card. `zam card unblock` runs the same release by hand.

**Only foundations the queue can show block.** Blocking counts the direct
prerequisites whose token is `published` and not deprecated —
`getBlockingPrerequisites()` in `src/kernel/models/prerequisite.ts`, the same
predicate `queue.ts` applies. A draft or retired foundation never reaches a
review, so a card waiting on one could never collect the `reps ≥ 1` that
releases it. An Again on a token whose only prerequisites are unpublished
therefore does not block at all, `cascadeBlock()` reports that token as having
no prerequisites, and `unblockReady()` releases cards blocked while their
foundation was still published. The edge itself is kept: it stays in
`prerequisites`, and `getPrerequisites()` still reports it for display and
reconciliation.

**Separation from FSRS math.** Blocking is deliberately *not* part of
`evaluateRating()` (see [fsrs-scheduling.md](fsrs-scheduling.md)). The
kernel's higher-level `executeReviewAction()` coordinates the interactive
policy: for a rating of `1`, it checks whether the token has prerequisites
and then invokes `cascadeBlock()`; for a rating of `2`–`4`, it invokes
`unblockReady()` and reports the released cards as `unblocked`. The card
update, immutable review log, blocking and release changes, and an optional
session step share one transaction, so a failure cannot leave a partially
applied review. A confirmed observation rating (`applySessionSynthesis()` in
`src/kernel/observation/session-synthesis.ts`) follows the same policy in its
own transaction, and so does `zam card update` through `applyDirectRating()`.

**Concurrent ratings.** Each of these paths first takes a per-learner
transaction lock on PostgreSQL (`lockLearnerRatings()`, a
`pg_advisory_xact_lock`). Without it, two ratings of different foundations of
the same blocked card could run at once, each transaction would see only its
own success, and both would commit with the card still blocked. The lock is
held until the outermost commit, also when the rating runs inside a caller's
transaction, so the later rating scans after the earlier one has committed.
SQLite needs no lock, because `BEGIN IMMEDIATE` admits one writer at a time.
The release therefore always commits with its rating, and no later step can
miss it.

Blocked cards are excluded when `src/kernel/scheduler/queue.ts` builds the
review queue; unblocking re-admits them.

Prerequisite edges can be suggested semantically: the kernel ranks
candidate foundations from stored embeddings (`suggestFoundations`), and
agents link them explicitly (`zam_link_prereq` over MCP, or
`zam bridge`'s prerequisite commands). Kernel callers add and remove
individual edges through `addPrerequisite()` and `removePrerequisite()`.
Operations that reconcile several edges perform those calls inside one
database transaction.

An OKF learning re-import treats each confirmed token's submitted
prerequisite list as its complete desired direct-neighbor set. It removes
obsolete edges before adding declared edges inside the import transaction.
If an addition would create a cycle, the transaction restores the prior
content and graph rather than leaving a partial reconciliation. A token the
import parks as a draft (no question yet) still receives its declared edges,
which is why the blocking policy, not the graph, is where unpublished
foundations are excluded.

# Atom prerequisites and entry assessment

Curated central-learning content also has an atom graph in
`atom_prerequisites`. An edge connects a learning objective to the objective
it requires and is explicitly `hard` or `soft`. Soft atom edges inform
ordering but never gate. Hard edges identify the direct foundations that may be
offered for precondition self-assessment. The assessment endpoint additionally
requires that the edge gate one of the learner's live, published cards:
globally installed content is not personal work and cannot be self-certified.

Installing a cell projects each hard atom edge onto `prerequisites`: every
live item of the dependent atom requires the one item that represents the
foundation. A soft edge projects nothing. When a later release declares a
stored hard edge `soft`, the install removes the projected token edges between
the two atoms, so an Again no longer blocks behind them, and a card
blocked only by them returns with the learner's next successful review. This
happens only in the install that softens the edge; a link someone adds by hand afterwards
stays. An edge a release merely stops naming remains stored and hard, so a
cell takes a hard edge back by declaring it `soft`, not by leaving it out.

This graph does **not** create a proactive admission gate. Enrolling in a cell
materializes its scoped practice-item cards, and a dependent card remains
accessible. If a direct hard foundation reaches the queue, the learner may
either learn it now or defer its unretrieved cards to a finite date. Deferral is
burial only, never evidence that the atom is held. Explicitly pulling such a
card forward replaces its future date with `precondition_ready` intent until
a genuine review clears the marker, so a restart cannot cause the same
self-assessment prompt again. An actual Again (rating 1) on an item whose atom
has direct hard prerequisites cancels only those prerequisites' active
`precondition` deferrals for the same learner; it does not lift
`precondition_ready`, other burial reasons, or FSRS state, and it does not put
a foundation sibling into relearning. Token-level `cascadeBlock` still runs for
token prerequisites. Only observed retrieval satisfies the held-atom predicate
used by bonus offers.

# Citations
- [ADR 2026-08-14 — Central Learning Atoms and Identity](../adr/2026-08-14-central-learning-atoms-and-identity.md)
- Tests: `tests/kernel/kvt-attach.test.ts`, `tests/kernel/precondition-assessment.test.ts`, `tests/kernel/tier-interaction-bonus.test.ts`, `tests/kernel/presentation.test.ts`
- Code: `src/kernel/library/precondition-assessment.ts`, `src/kernel/library/bonus.ts`, `src/kernel/library/kvt-attach.ts`, `src/kernel/db/schema.ts`

- [ADR 2026-03-27 — Stabilization and Workflow Integrity](../adr/2026-03-27-stabilization-and-workflow-integrity.md)
- [ADR 2026-07-03 — RAG Semantic Token Search](../adr/2026-07-03-rag-semantic-token-search.md)
- [ADR 2026-07-18 — Knowledge-to-Learning Import](../adr/2026-07-18-okf-learning-import.md)
- [ADR 2026-07-21 — Android Companion Tauri Shell](../adr/2026-07-21-android-companion-tauri-shell.md)
- ADR 2026-11-21 — Diagnosed Foundation Gaps, Decision 7 (zam-os/zam#494)
- Tests: `tests/kernel/blocker.test.ts`, `tests/kernel/blocker-concurrency.test.ts`, `tests/integration/token-card-review.test.ts`, `tests/kernel/session-synthesis.test.ts`
- Code: `src/kernel/models/prerequisite.ts`, `src/kernel/scheduler/blocker.ts`, `src/kernel/scheduler/queue.ts`, `src/kernel/recall/actions.ts`, `src/kernel/observation/session-synthesis.ts`
