# Socratic Scaffolded Hints in Recall: Preserving Retrieval Before the Reveal

**Status:** Proposed · revised 2026-12-20 after [review](https://github.com/zam-os/zam/pull/435#issuecomment-7889459750) and [second review](https://github.com/zam-os/zam/pull/435#issuecomment-7889805870)\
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

Like Flash, this feature assumes that learners report their own recall
honestly. ZAM helps them make an informed choice. A card without a
useful hint works exactly as it does today.

This proposal would amend Decision 2 of
[Checkpointed review dialogue](2026-07-06b-checkpointed-review-dialogue.md)
only to allow prepared, one-way hints between showing a question and
capturing an answer. Open discussion still follows feedback. The rating
transaction stays at the third checkpoint.

## Proposed decisions

### 1. Start with the stored question in answer feedback

In Studio and Mobile, offer a hint only for a free response in
`answer_feedback` when the stored question is on screen and a reviewed
cue is available for it. Otherwise leave the screen and grading alone.
In particular, `answer_variation` can generate fresh wording for each
review and stays outside the pilot.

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

### 2. Ship reviewed cues with a new version of one Academy package

Start with a few suitable practice items in one
[ZAM Academy](2026-10-19-zam-academy-cells.md) cell. The authors in
[zam-os/zam-academy](https://github.com/zam-os/zam-academy) supply a
guiding question and, where useful, a structural cue. The learner gets
them with the usual package install or update. Existing packages need
no backfill. Further versions can add cues wherever they help.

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

Check both cues together against the question,
reference concept and required answer points before making them
available. The learner must still supply the answer. Reject cues that
state the result, give away the tested term or leave only a mechanical
copying step. A single fact may have no useful hint. Hide the action
when the first cue is missing or unsuitable. If only the second fails,
keep the first.

Use [card text](2026-10-14b-card-formulas-images-and-spoken-text.md)
with plain text and allowlisted math with speech. Review the spoken
version for spoilers too. Review cues again when the item's language,
question or reference answer changes. Omit them until they fit.

Like [curated distractors](../../src/kernel/library/kvt-attach.ts),
cues are **presentation data**. Adding, revising or removing only a
cue leaves `content_version`, due dates, FSRS state and review history
unchanged. A substantive edit to the question or answer still follows
the normal revision rules.

The app uses locally available cues. Showing one needs no model call,
source fetch or learner setup. A package without cues, a single fact
without a useful prompt and a card whose wording has changed all
continue through the usual review.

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

After a hinted attempt, skip the automatic Academy lesson offer
„Noch nicht gewusst?“. It can contradict the feedback on a complete
answer. The ordinary lesson link stays available. An unhinted Again
keeps today's offer.

Use the ordinary [rating transaction](../../src/kernel/recall/actions.ts).
For a submission marked `independent: false`, the existing
[independence check](../../src/kernel/observation/attempts.ts)
already rejects ratings 2–4.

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

### 4. Let the app report the highest hint shown

Follow the existing pattern for `answerFormat`. Keep one optional
level beside the current attempt ID in
[Studio's in-memory state](../../desktop/src/main.ts) and
[Mobile's session snapshot](../../mobile/src/review-session.ts).
Set it when the cue is displayed. Collapsing or reopening a cue and
redrawing the same attempt leave the highest level intact. Clear it
when the app moves to a new attempt.

For a completed hinted review, use the existing
[attempt and log fields](../../src/kernel/db/schema.ts).

| Field | Value |
|---|---|
| `review_attempts.independent` | `false` |
| `review_attempts.assistance` | `hint:1` or `hint:2` for the highest level shown |
| `review_attempts.rating` and `review_logs.rating` | `1` |
| `review_logs.answer_format` | `recall` for the free response |

Send the level and independence flag only at check-in, using the
admitted attempt ID. Keep hint text and drafts out of the audit
record. An unhinted attempt uses the existing submission unchanged.
There is no new database write on display and no migration for
attempt evidence.

We accept that a crash, another window or a device switch can lose
the level before submission. Each client reports what it showed.
Older clients continue their usual reviews. There is no need to
reconstruct, synchronise or police the learner's use of hints.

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
If a cue gives away the answer, revise or remove it in the next package
version. The card and its history stay in place.
