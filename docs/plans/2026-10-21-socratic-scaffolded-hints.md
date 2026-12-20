# Socratic hints in recall

[Proposed decision](../adr/2026-10-21-socratic-scaffolded-hints.md) ·
[First review](https://github.com/zam-os/zam/pull/435#issuecomment-7889459750) ·
[Second review](https://github.com/zam-os/zam/pull/435#issuecomment-7889805870)

Start with one updated Academy package. If a checked cue fits the
stored question, the learner can ask for it and still finish the
exercise. With no cue, everything works as before.

## Status

- [ ] 1. Read optional hints from Academy practice items.
- [ ] 2. Show hints and submit the result in Studio.
- [ ] 3. Use the same flow on Mobile.
- [ ] 4. Try one reviewed Academy package with learners.

Keep the ZAM implementation on one branch and PR with one commit per
phase. Run the checks in [AGENTS.md](../../AGENTS.md) before each
commit. Update covering OKF articles through `zam_okf_upsert` as
behaviour ships and keep the knowledge map in sync with changed claims.

## 1. Optional Academy content

Use a small test fixture in ZAM. Extend the
[practice item](../../src/kernel/library/kvt-attach.ts) with an optional
`hints` list of one or two [card texts](../adr/2026-10-14b-card-formulas-images-and-spoken-text.md).
The first is a guiding question. The second, if present, supplies
structure. Use plain text and approved math with speech. Expose only
the usable sequence. An unusable first cue leaves the card unchanged.
An unusable second cue leaves the first available.

Install cues as presentation data alongside the item. Use the existing
card text path and return ready cues with the stored question. Drop
stale cues when the wording, language or answer changes. If storing
the optional content needs a schema change, follow the normal schema
and migration rules. No schema work is needed for the learner's use
of a hint.

In [the install tests](../../tests/kernel/kvt-attach.test.ts), enrol
from a package without hints. Update the same item to add, edit and
remove cues. Verify unchanged item and card IDs, `content_version`,
schedule and review history. Test the capacitor formulas and an item
without a useful cue. Leave bundled Academy files untouched.

## 2. Studio

In [the study window](../../desktop/src/main.ts), show the action only
for a free response in `answer_feedback` with the stored question and
a ready first cue. Keep the draft and keyboard focus. Announce each
hint to screen readers. Explain the consequence before the first
click in German and English. Offer the second cue only after the first.

Keep the highest level shown beside `activeAttemptId` in memory.
Reopening a cue or redrawing the same attempt preserves the level.
A new attempt starts without help. Displaying a cue makes no database
write and calls no model.

After a hint, keep full feedback and offer one action to confirm
**Again**. Extend [the submit command](../../desktop/src/study-card-actions.ts)
and [bridge](../../src/cli/commands/bridge.ts) to pass
`--assistance hint:1` or `--assistance hint:2` and an explicit
`--no-independent`. The bridge currently only has a positive flag.
Forward false on a rated submit. Omitting the flag keeps the existing
default. Use the current attempt ID, `rating: 1` and
`answerFormat: "recall"`. Leave the ordinary submission unchanged.

Verify one linked review and attempt with the highest level and
`independent: false`. Use the existing
[independence check](../../src/kernel/observation/attempts.ts) and
[rating transaction](../../src/kernel/recall/actions.ts). A hinted
review skips the automatic Academy lesson offer. An ordinary Again
still offers the lesson when available.

## 3. Mobile

Keep the optional level beside the attempt ID in the existing
[review session snapshot](../../mobile/src/review-session.ts).
Pass the same fields as Studio to `executeReviewAction`. In
[the review screen](../../mobile/src/main.ts), use the completed
attempt's level to skip the automatic lesson offer before moving on.
No separate recovery or cross-device tracking is needed.

Check these cases on both surfaces with the same starting card.

| Case | Expected behaviour |
|---|---|
| No ready cue, or learner ignores it | Usual answer, feedback, rating and lesson offer |
| First cue, then a complete answer | Full feedback, 4/4 where scored, Again and `hint:1` |
| Second cue, then a partial answer or giving up | Again and `hint:2` |
| Next attempt without help | Normal grades available |
| Flash, Choice, Auto, `answer_variation` or fast check | No hint action, unchanged review |

## 4. One package in use

Prepare the next version of one cell in
[zam-os/zam-academy](https://github.com/zam-os/zam-academy). Choose
a few free-response questions where a learner can still reason out
the answer. Review both hints together, including spoken math. Leave
other items alone. Deliver the cues through the normal Academy update.

Try the updated package in Studio and Mobile. Ask learners whether they
understood the effect of the first hint and which cue helped them take
the next step. Check later unaided recall using existing review evidence.
Revise or remove unhelpful cues in the next package version.
