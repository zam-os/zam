# Learning paths in six small stages

[ZAM proposal](../adr/2026-12-03-learning-paths-and-shared-knowledge.md) ·
[Academy proposal](https://github.com/zam-os/zam-academy/pull/258)

Budget about one week per stage. Stop after any stage. Run the existing
repository checks and the stage's acceptance test before moving on.
Keep new reads opt-in until they agree with the expected learner view.
No stage authorises a history transfer or a production content migration.

## Status

- [x] 1. [Enrol and update from the selected version](https://github.com/zam-os/zam/pull/507).
- [ ] 2. Record explicit package activations alongside current reads.
- [ ] 3. Pilot one reviewed item link in the card viewer.
- [ ] 4. Display curriculum validity for one school scope.
- [ ] 5. Exercise same-Academy references in isolated fixtures.
- [ ] 6. Run a small, reversible pilot with compatible clients.

## 1. Package actions

Use the selected tile for install and enrolment. Offer an explicit way
to collect missing items when a library already has the newer version.
Keep the existing pilot filters and never downgrade a newer install.

Exercise Mathematik 9 Realschule from the 0.72.0 bundle (108 items)
against [the updated cell](https://github.com/zam-os/zam-academy/pull/391)
(117). Fresh enrolment gets 117. Updating adds nine. Simulate an older
client that installed all 117 but created only 108 cards. A learner
action repairs those nine, repeating it adds zero. Compare previous
cards and reviews, including a detached card and another learner.
Offline fallback and cache-only agents must still work. No schema change.
If this fails, keep enrolment on the prior release and retain user data.

**Before stage 2**, repeat the upgrade with the 117-item tile in the
release bundle itself. Reconcile without creating cards. The previous
learner still sees a held package in Academy and Lern-Karten and can
collect nine cards. Check a later text-only release too. A learner with
one topic or no cards stays outside the package. When three missing
items share an active atom, show three outstanding, then two, then one
and finally none over three explicit actions. Never record a repair as
a new package choice.

## 2. Explicit choices

Write activations only for intentional full-package actions. Test
retries, repair, install-only, bonus, team roles, leave and rejoin,
offline mobile and snapshot restore. A legacy learner has no invented
ordering. On Desktop and Mobile test „Mit diesem Paket weiterlernen“
for Realschule → Gymnasium → Realschule while both packages stay held.
Test „Lernpfad verlassen“ separately. Compare the new read with the
old one before consuming it.
Stop by disabling the new read. No card or atlas changes.

**Before stage 3**, restore missing `tile_atoms` ownership for a pre-M050
library with an unchanged verified tile. Repeat the repair and test a
version mismatch. No guessed owner, new activation or history change.

## 3. One lesson

Use the reviewed Realschule 9 K001 → Gymnasium 9 candidate as a
fixture. K005 and UML retain their original item links. Exercise both
school orders, leaving, two learners and a cold cache. Check that the
viewer alone changes. Disable the resolver to return to item URLs.

## 4. One curriculum comparison

Try Mathematik 8 Realschule in a fixture with a change for track I
only. Exercise 31 July, 1 August, an unchecked year, a missing successor
and a non-school package. Both learners keep their own view. Turning
off status display leaves the catalog and package choices unchanged.

## 5. A reference in isolation

Require an installed owner at or above the minimum version with the
reviewed atom digest. An unrelated update passes. An edited item or
an older owner fails without a downgrade. Test the full graph, withdrawal
by each contributor, stale caches, legacy migrations and old readers.
No writes on rejection. No owner auto-install. Keep all reference
fixtures out of the public feed, bundle and sync jobs. Discard the
fixture library to stop.

## 6. Limited rollout

Use one approved pair and a separate capability-gated catalog.
Verify old and new clients, team permissions, mobile offline behaviour,
unique item counts, original URLs and unchanged review histories before
expanding. Practise disabling the pilot and returning to the existing
self-contained catalog while keeping cards and reviews intact. Stop on
any unexpected card, review, permission or destination change.

A wider rollout, cross-provider references, automatic dependency installs
and automatic card pauses each require a further decision.
