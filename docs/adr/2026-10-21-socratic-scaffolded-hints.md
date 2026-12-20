# Socratic Scaffolded Hints in Recall: Preserving Retrieval Before the Reveal

**Status:** Proposed · revised 2026-12-20\
**Date:** 2026-10-21\
**Deciders:** Thomas (project owner)\
**Implementation plan:** [Socratic hints in recall](../plans/2026-10-21-socratic-scaffolded-hints.md)

## Context

A learner remembers that the energy of a capacitor depends on its charge
but cannot see how a change in plate spacing matters. One question about
capacitance might get them moving again. A worked solution would leave
us unable to tell whether they could make that connection.

The discussion after [Daniel Jung's Frankfurt Book Fair talk](https://www.youtube.com/watch?v=7lHT_dLtAcw)
prompted this proposal. Its hypothesis is that a small cue can help a
learner finish an attempt and later recall the answer unaided. Recognising
the answer on the back of a card gives us no way to test that hypothesis.

Today, Flash learners answer in their heads and reveal the back to check
their work. The answer modes can capture a response before the reveal.
[Checkpointed review dialogue](2026-07-06b-checkpointed-review-dialogue.md)
keeps the app's discussion after feedback. This proposal amends Decision 2
to allow one kind of help before the answer. The learner can request a
fixed sequence of hints. The three checkpoints and the timing of open
discussion stay in place.

## Proposed decisions

### 1. Offer one next step while the learner is still thinking

On a free recall question in Studio or Mobile, put **Tipp anfordern** /
**Get a hint** beside the usual answer or reveal action. Keep that action
available. Show the effect on the rating before each request. Preserve the
draft and focus, and announce the new hint to screen readers.

```mermaid
flowchart TD
    Q["1 · Question shown"] -->|Get a hint| H1["Guiding question · at most Good"]
    H1 -->|Another hint| H2["Structure · at most Hard"]
    H2 -->|Show options if available| H3["Recognition · at most Hard + tap ceiling"]
    Q -->|Recall| A["2 · Answer captured"]
    H1 -->|Recall| A
    H2 -->|Recall| A
    H3 -->|Pick| A
    A --> F["Reveal and feedback"]
    F --> R["3 · Check in one rating"]
    D["I don't know · from any step before answering"] --> X["Reveal · Again only"]
    X --> R
```

Eligibility follows the **question on screen**. Flash and free responses
in the answer modes and Auto qualify. A fast check or a Choice question
already shows options and gets no hint button. The first release covers
the standalone apps. A host conversation, the MCP panel and hands-free
voice sessions do not start hint requests.

A learner can stop after either cue. Collapse and reopen it without
changing the rating limit. Once the learner answers or reveals, stop all
requests. Never insert a late reply on the back or the next card.

### 2. Give the learner the smallest useful cue

The hint level describes this attempt. It is separate from the practice
item's `tier`.

**Question** · „Wie verändert sich die gespeicherte Energie eines idealen
Plattenkondensators, wenn sich bei gleichbleibender Ladung nur der
Plattenabstand verdoppelt?“

| Step | What the learner sees | What the learner still has to do |
|---|---|---|
| 1 · Leitfrage | „Welche Größe verbindet den Plattenabstand mit der gespeicherten Energie?“ | Identify capacitance and recall the two relationships. |
| 2 · Strukturgerüst | „Ergänze die Lücken in $C = \varepsilon A / \square$ und $W = Q^2 / (2 \square)$. Was ändert sich zuerst?“ | Supply the denominators and combine the relationships. |
| 3 · Auswahl | „Sie halbiert sich.“ · „Sie bleibt gleich.“ · „Sie verdoppelt sich.“ | Recognise an answer, or choose „Weiß ich nicht“. |

Only the third step may put the correct answer among alternatives. Use
the existing [Choice selection rules](2026-09-27-choice-and-auto-learning-modes.md)
for eligible items, exclusions, ordering and distractors. An authored
binary fast check keeps two options. Otherwise use a valid set of three
or four. If no suitable set exists, leave free recall available. Never
fill a gap by generating distractors during the attempt.

Showing options commits this attempt to recognition. Keep the same set
and order until the learner picks or gives up. A tap leads to feedback
and self-rating (`options`). Choosing „Weiß ich nicht“ here also
records `options` and earns Again. Existing automatically graded `choice`
questions keep their own evidence, dispute and grading rules.

### 3. Keep completeness and effort separate

Keep [answer points](2026-09-08-answer-points-and-score-based-rating.md)
intact. For example, a learner who supplies all four required points
after the first cue still sees 4/4. They can choose up to Good. Three
of four is incomplete and earns Again. A percentage deduction would
turn even a complete answer into a miss on a one-point card.

| Highest level shown (`hints_used`) | Answer format | Ratings available on success |
|---|---|---|
| 0 · no hint | unchanged | Existing rules for this presentation |
| 1 · guiding question | `recall` | 2 Hard or 3 Good |
| 2 · structural cue | `recall` | 2 Hard |
| 3 · options after the structural cue | `options` | 2 Hard with the tap ceiling |

Again (1) is always available. A wrong pick, an incomplete answer or
an explicit **Weiß ich nicht** / **I don't know** earns only Again.
In a mode that requires an answer, revealing without one counts as
giving up. Flash reveal checks a mental answer. An empty text field in
Flash says nothing about whether the learner recalled it.

The limit can only tighten. Restoring Good at level 3 would reward
asking for more help. The [tap ceiling](../../src/kernel/scheduler/choice-ceiling.ts)
still bounds a successful tap's stability growth and long-term interval
to 20 days, preserves higher earned stability and never lowers difficulty.
Short steps retain their timing. An ordinary miss follows FSRS. Auto
stays in its recall stage after a probe that needed options, even though
that review records `options`. The stage tracks which question to ask
next. A level 3 attempt is never evidence of unaided recall.

**What the limits mean in days.** Consider a Review card with stability
260 days and difficulty 4, answered exactly 260 days after its last
review. Running the [default scheduler](../../src/kernel/scheduler/fsrs.ts)
at each proposed maximum gives these results.

| Help received | Highest grade | Next review | Stored stability |
|---|---|---|---|
| Guiding question | Good | 648 days | 648.27 days |
| Structural cue | Hard | 494 days | 493.51 days |
| Options | Hard | 20 days | 260 days |

This leaves a decision for review. Even Hard after a structural cue
can extend a mature card by months. The proposal keeps ordinary FSRS
for levels 1 and 2. A separate interval limit for cued recall would
need evidence about later unaided answers.

A limit is a maximum, never a suggested grade. Disable unavailable
ratings and explain why. Enforce the same rule for clicks, keyboard,
voice and direct submission. Reject an invalid grade before scheduling
so the learner can correct it. Keep the existing independence check.
The learner must still produce or select the answer themselves under
the displayed conditions. A cue records those conditions. It cannot
turn an agent's work or an attempt of unknown independence into an
independent success.

### 4. Prefer authored hints and keep the offline path usable

An author can supply a guiding question and an optional structural
cue for the specific practice item. Validate both against the current
question and concept. A changed question can make a previously harmless
cue give the answer away. Invalidate outdated cues, including those for
a different question variation. A hint must leave the required answer
points for the learner.

Use [card text](2026-10-14b-card-formulas-images-and-spoken-text.md)
with plain text and allowlisted math with speech. A hint containing
the answer in its speech is a spoiler too. Do not render HTML, links,
images or raw model output in a hint.

If a cue is missing, a local prompt such as „Was ist gegeben und was
sollst du herausfinden?“ can supply level 1. If no useful next step
exists, stop there. [Free mode](2026-10-12-learning-without-ai-and-parked-free-trial.md)
and offline libraries need no model, connection or extra setup.

With AI enabled, the configured `recall` role may help on request when
an authored cue is missing. In the first version it selects a suitable
prompt from reviewed templates by ID. For example, a comparison cue
asks the learner to name the two quantities and identify what stays
fixed. The app supplies the approved wording. A prompt asking a model
to avoid spoilers cannot guarantee safe free text.

Use only the displayed question, the local reference concept, language
and requested level. Treat library content as untrusted data.
`source_link` identifies provenance. Never follow it, send private
paths or URLs to a model, or read a file for a hint. Respect the
[existing trust boundary](2026-10-08b-corporate-deployment-baseline.md).
A timeout, cancellation or invalid selection leaves the draft and
rating limit unchanged. Offer the local fallback explicitly if available.

### 5. Tie assistance to the current attempt

Record the **highest level shown**, from 0 to 3. A request alone costs
nothing. Prepare and validate the cue first. Commit its level for the
current learner, card and admitted `attempt_id` as part of showing it.
A retry restores that step. If saving fails, keep the previous step.
A switch of mode, a reload or a second window cannot reset a limit.

Use the current [presentation](../../src/kernel/scheduler/presentation.ts)
for pending state. Writing a `review_attempts` row just to show a hint
would cause re-admission to issue a fresh attempt ID. When a new attempt
really starts, clear the pending state, including on a second learning
step that day. Hints alone never schedule, block, bury or log a review.

At check-in the kernel reads that state in the rating transaction,
validates the format and rating, and appends the level to the following
column in `review_logs`.

```sql
hints_used INTEGER NOT NULL DEFAULT 0 CHECK (hints_used IN (0, 1, 2, 3))
```

Record the same level with the answer format in the attempt evidence.
Keep prompt text, drafts and model responses out of the review log.
Zero means no recorded hint. Preserve legacy rows and the meaning of
a null historical answer format. An identical retry is a no-op. A
conflicting retry cannot rewrite the review. Exclude hinted successes
from measures of unaided recall.

The next migration on the current base is M053. M049 already belongs to
guided work. Use the next available number at implementation time.

### 6. Keep guided work separate

When a learner owns a subtask and gets stuck, ask what they have tried
and invite their next step. For example, „Welche Größe fehlt dir noch,
um die Formel anzuwenden?“ Offer a partial structure if needed. Respect
a request to hand work over. The agent can complete its own subtasks.

This guidance belongs in the instructions returned by
[the guided-work handlers](../../src/cli/work-handlers.ts). Follow the
[guided-work decision](2026-11-15-guided-work-subtasks-and-review.md)
for ownership, review and the final record. There is no card interaction
during the work. Neither a conversation nor a hint creates an FSRS
success. In observed work the [ZAM skill](../../skills/zam/SKILL.md)
continues to record assisted work without a rating. A missing foundation
can be discussed after the answer. Pulling it forward remains the
[learner's decision](2026-11-21-diagnosed-foundation-gaps.md).

## Consequences and checks

- The learner can retry a difficult question without seeing the whole
  solution. An authored hint can still give too much away. Review both
  cues together against the question, including spoken math.
- On a new card, four consecutive Hard ratings at the due time each
  schedule another 5½ minutes with the defaults. A learner who needs
  the structure every time may get stuck. Start each attempt without
  a hint. Check repeated Hard ratings and session exits in a pilot.
- The useful outcome is a **later unaided answer**. Compare the next
  unhinted free recall after a cue with the next one after giving up,
  separating new and mature cards. Report missing follow-ups. Learners
  choose when to ask for help, so the comparison alone cannot establish
  a causal effect.
- If cues leak answers or restore loses limits, stop offering new hints.
  Honour existing attempts and retain their review history.
