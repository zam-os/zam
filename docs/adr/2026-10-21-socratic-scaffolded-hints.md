# Socratic Scaffolded Hints in Recall: Preserving Retrieval Before the Reveal

**Status:** Proposed · revised 2026-12-20 after [review of PR #435](https://github.com/zam-os/zam/pull/435#issuecomment-7889459750)\
**Date:** 2026-10-21\
**Deciders:** Thomas (project owner)\
**Implementation plan:** [Socratic hints in recall](../plans/2026-10-21-socratic-scaffolded-hints.md)

## Context

A learner remembers that the energy of a capacitor depends on its charge
but cannot see how a change in plate spacing matters. One question about
capacitance might get them moving again. They could still work out the
answer themselves, even though they needed help to get started.

The discussion after [Daniel Jung's Frankfurt Book Fair talk](https://www.youtube.com/watch?v=7lHT_dLtAcw)
prompted this proposal. Its hypothesis is that finishing a difficult
question with a cue can help the learner recall the answer unaided on
a later attempt. **The first hint ends the test of unaided recall. The
learner can still finish the exercise and get full feedback.**

This proposal amends Decision 2 of
[Checkpointed review dialogue](2026-07-06b-checkpointed-review-dialogue.md)
only to allow prepared, one-way hints between showing a question and
capturing an answer. Open discussion still follows feedback. The rating
transaction stays at the third checkpoint.

## Proposed decisions

### 1. Offer hints only where the learner enters an answer

Start with the standalone Studio and Mobile answer modes
(`answer_feedback` and `answer_variation`). A free response qualifies
only if a checked hint is ready for the exact question on screen.

Flash learners answer mentally and rate themselves after revealing the
back. That flow stays intact. [Choice and Auto](2026-09-27-choice-and-auto-learning-modes.md)
keep their own progression and grading, including Auto's recall probes.
Fast checks keep their normal behaviour. None of these presentations
offers hints. Hands-free voice sessions, the MCP panel and host
conversations also stay outside this first version.

Before the first click, explain the consequence next to **Tipp anzeigen**
/ **Show hint**. For example, „Mit Tipp zählt dieser Versuch als
‚Nochmal‘. Du kannst die Aufgabe trotzdem zu Ende lösen.“ The learner
can continue without a hint. Preserve the draft and keyboard focus,
and announce a new cue to screen readers.

```mermaid
flowchart TD
    Q["1 · Question shown"] -->|Answer unaided| A["2 · Answer captured"]
    Q -->|Show hint| H1["Guiding question"]
    H1 -->|Optional second hint| H2["Structure"]
    H1 --> B["2 · Finish with help or give up"]
    H2 --> B
    A --> F["Reveal and feedback"]
    B --> G["Reveal and feedback"]
    F --> R["3 · Usual rating"]
    G --> S["3 · Confirm Again"]
```

The first displayed cue makes **Again (1)** the only possible rating
for this attempt. A second cue has no further scheduling cost. After
either cue the learner can submit an answer or choose „Weiß ich nicht“
to reveal the reference. Stop offering hints when the learner submits
or reveals. A hint alone never checks in a rating.

### 2. Prepare at most two cues before review

**Question** · „Wie verändert sich die gespeicherte Energie eines idealen
Plattenkondensators, wenn sich bei gleichbleibender Ladung nur der
Plattenabstand verdoppelt?“

| Step | What the learner sees | What the learner still has to do |
|---|---|---|
| 1 · Leitfrage | „Welche Größe verbindet den Plattenabstand mit der gespeicherten Energie?“ | Identify capacitance and recall the two relationships. |
| 2 · Strukturgerüst | „Ergänze die Lücken in $C = \varepsilon A / \square$ und $W = Q^2 / (2 \square)$. Was ändert sich zuerst?“ | Supply the denominators and combine the relationships. |

A guiding question can stand alone. The optional second cue follows
the first. There is no switch to recognition during this attempt.
The hint level is independent of the practice item's `tier`.

Prefer authored cues. Check them together against the question,
reference concept and required answer points before making them
available. The learner must still supply the answer. Reject cues that
state the result, give away the tested term or leave only a mechanical
copying step. A single fact may have no useful hint. Hide the action
when the first cue is missing or unsuitable. If only the second fails,
keep the first.

Use [card text](2026-10-14b-card-formulas-images-and-spoken-text.md)
with plain text and allowlisted math with speech. Review the spoken
version for spoilers too. Bind approval to the item, language, question
wording and reference content. A change invalidates that approval.
A question variation needs its own matching cues.

The learner never waits for hint generation. The first release uses
locally available, reviewed content. A future model-assisted authoring
path would need the same checks before review. No live prompt, source
fetch or file read is triggered by asking for help. Treat `source_link`
as provenance under the [existing trust rules](2026-10-08b-corporate-deployment-baseline.md).
A missing cue leaves the normal review fully usable.

### 3. Score the finished answer and schedule the unaided attempt

Keep [answer points](2026-09-08-answer-points-and-score-based-rating.md)
intact. A learner who supplies four required points after a cue still
sees 4/4 on a surface that shows scores. Explain the two results together,
for example „Alle vier Punkte stimmen. Weil du einen Tipp gebraucht hast,
wiederholst du die Karte.“ Give the same substantive feedback on a
partial answer. Never deduct points for help.

| Evidence at check-in | Feedback | FSRS rating |
|---|---|---|
| No hint shown | Usual evaluation | Existing free-response rules |
| Guiding question shown | Evaluate the submitted answer in full | 1 · Again |
| Structural cue shown | Evaluate the submitted answer in full | 1 · Again |
| Learner gives up after either cue | Reveal the reference answer | 1 · Again |

Use the ordinary [rating transaction](../../src/kernel/recall/actions.ts).
The kernel must enforce the rating even if a keyboard shortcut, a
second window or an older client submits something else. Keep
[the independence check](../../src/kernel/observation/attempts.ts)
unchanged. Reject a conflicting submission before FSRS runs. Do not
silently convert a success into a lapse.

**Why a rating cap is insufficient.** For a Review card with stability
60 days and difficulty 5, answered exactly when due after 60 days, the
[default scheduler](../../src/kernel/scheduler/fsrs.ts) gives these
results. The first two rows illustrate what would happen if the help
were ignored.

| Rating | Next interval | Stored stability |
|---|---|---|
| Good | 158 days | 158.05 days |
| Hard | 119 days | 118.97 days |
| Again | 10 minutes | 3.09 days |

Even a small cue therefore has a real cost on a mature card. The normal
[prerequisite rules](../../src/kernel/scheduler/blocker.ts) also apply.
A card with blocking prerequisites may have to wait for them before it
returns. Its next independent attempt can earn the usual grades.
Any softer scheduling rule would need evidence from subsequent unaided
recall and an explicit decision about the independence guard.

### 4. Keep evidence with the attempt

For a completed hinted review, use the existing
[attempt and log fields](../../src/kernel/db/schema.ts).

| Field | Value |
|---|---|
| `review_attempts.independent` | `false` |
| `review_attempts.assistance` | `hint:1` or `hint:2` for the highest level shown |
| `review_attempts.rating` and `review_logs.rating` | `1` |
| `review_logs.answer_format` | `recall` for the free response |

Use the admitted attempt ID and the existing link to the review log.
Keep hint text and drafts out of the audit record. Earlier rows and
clients without hint support carry no explicit hint evidence. Leave
them unchanged. The completed record needs no new column or migration.

**While the question is open**, bind the highest displayed level to the
learner, card and admitted attempt. Preparing a cue, a failed request
or a stale reply cannot cost the learner a grade. Reopening the same
cue is free. Re-admission, a mode change, another window and offline
resume must preserve the evidence. A genuine new attempt starts unaided.

There is a separate storage question here.
[Presentation admission](../../src/kernel/scheduler/presentation.ts)
currently treats an existing `review_attempts` row as a consumed ID.
Writing that row on the first click could therefore lose the pending
attempt on resume. Test recovery and concurrent submission before
choosing how to persist a pending hint. The plan makes this decision
explicit before enabling the UI.

### 5. Keep the scope to recall

[Guided work](2026-11-15-guided-work-subtasks-and-review.md) retains
its three steps of help and the option to hand work over. Assisted
work observed during a session keeps its record-only path. A hinted
card in a recall session receives a real review with Again. The
[foundation offer](2026-11-21-diagnosed-foundation-gaps.md) remains
the learner's choice. No skill or work-handler change is needed.

## How to evaluate the proposal

The useful outcome is a **later unaided answer**. In a voluntary pilot,
compare subsequent unaided free recall after a hint and after giving up
without one. Separate new and mature cards. Report missing follow-ups,
blocked cards and repeated lapses. Learners choose when to ask for help,
so this comparison alone cannot establish a causal effect.

Check whether learners understand the consequence before they click.
If cues leak answers or a resumed attempt loses its evidence, disable
new requests while preserving pending attempts and saved reviews.
