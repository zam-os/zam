# Learning Paths from Onboarded Packages, Shared Knowledge Elements and Curriculum Versions

**Status:** Proposed · revised 2026-12-20\
**Date:** 2026-12-03\
**Deciders:** Thomas (project owner)\
**Academy side:** `docs/2026-12-03-shared-knowledge-learning-paths.md` in
[zam-os/zam-academy PR 258](https://github.com/zam-os/zam-academy/pull/258)
covers authoring and checking bindings and the yearly curriculum check.\
**Related:**
[2026-10-19](2026-10-19-zam-academy-cells.md) (Academy cells, links back to
the lesson, open question 7, leaving a cell) ·
[2026-08-14](2026-08-14-central-learning-atoms-and-identity.md) (five
objects, installation and bonus content) ·
[2026-08-14b](2026-08-14b-published-atom-identity-and-alignment.md) (no
automatic atom equality) ·
[2026-10-02](2026-10-02-library-topics.md) (library topics keyed by
`source_link`) ·
[2026-10-13](2026-10-13-knowledge-atlas.md) (the atlas, home region) ·
[2026-10-26](2026-10-26-curriculum-binding-withdrawals.md) (bindings merge,
omission is no withdrawal) ·
[2026-11-21](2026-11-21-diagnosed-foundation-gaps.md) (foundation offer) ·
[2026-11-22](2026-11-22-academy-index-browser-and-wizard-removal.md)
(`academy.json` index, wizard removed) ·
[2026-11-25](2026-11-25-private-academy-providers.md) (private academies,
Decision 5, namespace and prerequisites)

---

## Context

### The question

Every Academy package has its own cell, so the same knowledge exists as
separate atoms in several school-type packages. On 2026-12-03, while merging
zam-os/zam-academy PR 256 (Natur und Technik 9 Mittelschule), Thomas
confirmed that the Realschule and Gymnasium cells on the same topics stay
with their school type. He asked for a concept that serves different
learning paths and still uses shared knowledge elements, with a mapping that
lets ZAM link the learner's own path, or else the first matching one, when
knowledge should be trained anew in the Academy.

A first draft went up as zam-os/zam-academy PR 258. Thomas reviewed it and
set the direction below. He then asked for the ZAM decisions to move here,
because most of them are ZAM's to make.

### The overlap

In zam-os/zam-academy at `8d908541` (2026-12-03), counted with a script over
every `*/cell.json`, there are 147 cells with 5,389 atoms and 13,814
practice items. No atom id appears in two cells, and no prerequisite points
into another cell. The same knowledge still recurs across school types: the
theorem of Pythagoras in Realschule 9, Gymnasium 9 and Mittelschule 9, and
half-life in four packages. Some items are the same retrieval. For example,
both Realschule 9 and Gymnasium 9 ask which side of a right triangle is the
hypotenuse. Many similar questions differ in detail. Gymnasium 9 puts
the right angle at C and Mittelschule 9 puts it at A, so the hypotenuse is c
in one and a in the other. Reuse therefore stays an editorial act with a
named reviewer, as ADR 2026-08-14b requires.

### Thomas's direction (2026-12-03)

- The legacy `de-by:` school atoms leave ZAM within a few weeks. Afterwards
  every atom comes from either the ZAM Academy, which is always
  connected, or a private academy (ADR 2026-11-25).
- New identifiers are English.
- Onboarding happens through the Academy import, or on the knowledge map,
  which can show the territories of every connected academy.
- "The learning path is the history of onboarded packages." A package the
  learner onboarded is the first link source for every knowledge element it
  binds.
- Several packages can bind the same knowledge. Thomas tends towards the
  last onboarded package, because the learner may have changed school.
  Knowledge from the earlier school should still be remembered.
- Removing a package keeps learned cards that the remaining packages do not
  bind. They pause and can come back when a later package binds them, and
  the earlier learning is then picked up faster.
- The curriculum can change every school year: topics drop out and new ones
  come in. The Academy always offers the current curriculum and carries the
  updated version at the start of every school year. A learner may switch
  the curriculum year for special reasons. „Falls für eine neue
  Lehrplanversion noch kein angepasstes Lernpaket existiert, muss das
  deutlich ersichtlich sein.“

### What still needs to work

ZAM 0.72.0 (`319bfa93`) ships a snapshot of the Academy. Its 256 Academy
cells have no atom IDs in common. A learner bringing a Realschule card
to a Gymnasium therefore gets no new destination from matching IDs alone.
There are also 17 items in six UML atoms whose lesson differs from their
atom's lesson. Keep that specificity.

- Installation is library-wide. `installed_tiles` and `tile_atoms` say
  nothing about a particular learner's choice. Card counts and
  `userHoldsAcademyAppCards` are useful UI hints. A single bonus card
  can look like membership. There is no reliable historical order.
- Public tiles can currently overwrite scalar content on shared IDs.
  Private providers have stricter ownership checks. Library topics group
  by the token's `source_link` without its fragment. A learner's lesson
  choice must never rewrite that global field.
- `readAtlasPrefs` reads a manually chosen home. `learnerScope` also feeds
  material import and `installScopeCells`. An old wizard selection may
  still exist. Mobile has its own library and cannot rely on desktop files.
- Variants already detach cards. The scheduler, prerequisites and assignments
  depend on which cards are available. No package removal action may
  silently assume ownership of an existing pause.
- Curriculum bindings currently have no version. The atlas persists one
  placement per land. Selecting the first binding in `deriveSchule` or
  `TOPIC_TITLE_SQL` cannot represent two learners on different plans.

### Curriculum facts

- The school year in Bavaria begins on 1 August and ends on 31 July
  (Art. 5 (1) BayEUG, read on gesetze-bayern.de on 2026-12-03).
- A LehrplanPLUS Fachlehrplan page names no version and no validity date.
  The page for Mathematik 8 Realschule, Zweig I, fetched on 2026-12-03,
  contains none of "gültig", "Stand", "Schuljahr", "Änderung" or "Fassung".
  The Academy therefore records versions itself (Academy side, Part B).

## Proposed decisions

The [delivery plan](../plans/2026-12-19-learning-paths.md) gives each
stage a separate acceptance test and a way to stop. Stages 1–4 work
without shared atoms. Only stage 1 changes existing enrolment behaviour.

### 1. Make each explicit package action reliable

Resolve the tile once. Installation and enrolment must use the same
version and its in-scope items, including any pilot restrictions.
If a newer version is already installed, preserve it. A learner who
already has that version in the library can explicitly collect missing
items without reinstalling. Never treat a detached card as missing.
Keep install separate from enrolment, including in team libraries.

For example, the bundled Mathematik 9 Realschule tile has 108 items.
The [December update](https://github.com/zam-os/zam-academy/pull/391)
has 117. Using the compiled atom list after installing the downloaded
tile makes the nine new items unreachable. A successful retry must
also work after an earlier client already recorded the new version.
When a release subsequently bundles the 117-item tile, show the held
package with nine outstanding cards. Treat collecting them as a repair.
Recount after each action because an already active atom admits only
one new sibling per pass.

### 2. Record a learner's explicit choices alongside existing reads

Record the learner, pinned academy origin, stable tile ID, activation ID
(ULID), activation time and optional end time. Keep closed activations.
Enforce at most one open activation per learner, origin and tile. Order
by activation time, breaking ties by activation ID. Use the same ID for
a retried request. A deliberate rejoin after leaving creates a new one.
Do not use the installed version or last sync time to rank packages.

- On Desktop and Mobile offer „Mit diesem Paket weiterlernen“ on a held
  package. A deliberate switch back to an earlier package closes its
  previous activation and opens a new one atomically. Other packages
  remain active. Selecting the current package again does nothing.
  Offer „Lernpfad verlassen“ to close just that activation. Neither
  action installs content, adds cards, pauses them or resets reviews.
  Both actions must be available before the viewer uses the ranking.
- Write in the same learner transaction as a successful explicit full
  enrolment, even if it adds zero cards. Cover Academy, an explicit whole
  territory on the atlas, mobile, cached agent actions and team members.
  Installation by a curator, updates, repairs, repeated taps, partial
  `takeUnits`, a library topic and a bonus card do not change the order.
  A stale replay must not reopen an ended activation.
- Add a protected, learner-scoped table with team row-level security,
  snapshot and restore support. Persist just the verified package facts
  and lesson mappings needed offline in each library. Respect provider
  access on every read. Agents only see available, authorised data.
- Before the resolver reads ownership, repair missing `tile_atoms`
  rows for public Academy installations predating M050. Match the
  installed ID and exact version against a trusted bundle or verified
  cached tile. Check that the atoms and items exist locally and insert
  only missing associations, idempotently and with curator privileges
  in teams. Do not reinstall, replay replacements or create activations.
  If the version cannot be verified, keep the original item link and
  report the missing metadata. A newer bundle alone is insufficient.
- Keep existing reads during the trial. Offer confirmation of legacy
  candidates without inventing timestamps or inferring enrolment from
  cards. Compare results with today's UI before switching any consumer.
  Disabling the new reads leaves current cards and selectors usable.
- Preserve explicit atlas home and any chosen class. Only an unambiguous
  school scope can suggest a placement when none was chosen. A multi-grade
  package, UML or missing metadata supplies no automatic choice. Test
  atlas, material import and „Neue Inhalte zeigen“ separately.

### 3. Resolve one lesson for one item

A reviewed `lesson_links` entry in the destination package maps an
owner tile and an existing item to one local lesson. This is a navigation
hint. It never grants access, adds membership, enrols a sibling, changes
prerequisites, merges cards or moves review history.

For an authorised learner and item, use one read-only kernel resolver.

1. Collect verified candidates from the owner's actual item link, explicit
   item mappings and, once supported, whole-atom bindings. Require a known
   item, an available package, the pinned origin and a valid local lesson.
   Reject ambiguous duplicate targets within a package.
2. Pick the latest active activation across all candidates. For a given
   package prefer an item-specific link over an atom default. Returning
   to the owning package restores the item's own lesson.
3. Without an active match keep the item's original safe `source_link`.
   If absent, use a verified owner lesson, then a verified candidate in
   stable catalog order (tile ID breaks ties), otherwise show no link.
   No guessed URL, network lookup or cross-provider fallback.

Pilot the action on the card viewer. Leave topic grouping, shared land,
reports, scheduling and stored token URLs untouched. Compare two learners
in one library, offline desktop and mobile, and a missing cache. Turning
the pilot off restores the current item action immediately.

**Fixture.** For Realschule 9 atom `01K8MATH9RS000000000000A01`, a switch
to Gymnasium 9 can point item `…K001` to `py-1-beweis`. Its sibling
`…K005` asks for a leg calculation and keeps `rd-1-pythagoras` pending
separate review. One valid match cannot justify sharing all five items.

### 4. Show curriculum validity independently of enrolment

Default the view to the Bavarian school year beginning on 1 August.
Changing the displayed year never changes activations, cards or a
peer's atlas. A package can cover several scopes. Key a scope by
provider, school type, grade, subject and canonical track. Use the
[Academy proposal](https://github.com/zam-os/zam-academy/pull/258)
for inclusive validity ranges, track expansion and evidence.
Keep combined subject IDs such as `nt` and `gpg` intact. Scope track
codes by school and subject. Read current ranges from `academy.json`
and check results from a separate file for the selected year, such as
`curriculum/2027-28.json`. Cache it by origin and year.

For each selected scope distinguish verified coverage, an older or
future version, a verified change without an adapted package, and an
unverified year. A non-school package has no status. Show a mixed result
per track or grade. A previous year or an omitted field cannot confirm
the new year. Offer existing material with its actual status.

In the first trial read a fixture only. Before enabling filters, derive
learner-specific atlas placement and topic titles in the view. Keep the
shared land stable. Test two users and two plans for the same topic code.
For a genuine change prefer a separately reviewed successor package (C3).
Keep the predecessor available. No implicit switch or new cards.

### 5. Restrict whole-atom reuse to a compatible, installed owner

A future `uses_atoms` entry identifies `owner_tile_id`, `min_owner_version`,
`atom_id`, `atom_sha256`, a local lesson and the consumer's curriculum
contributions. Verify the owner file against its catalog digest when
installing it. Store the SHA-256 of each complete published atom in
canonical JSON (RFC 8785), including its items and prerequisites, with
that installed version. An owner at or above the minimum is compatible
only while the referenced digest matches. An edit elsewhere in the owner
can pass. A changed item, missing digest or incomparable version blocks
use until verified. Never downgrade an owner to satisfy a consumer.
All practice items must fit. Require the same trusted Academy origin.
Reject missing, stale, cyclic or inaccessible dependencies before mutation.
The pilot never fetches or installs the owner as a side effect. A team
curator manages installation. Agents remain cache-only.

Installing a whole owner can execute unrelated `replaces` mappings.
For example, requesting A01 could move a legacy A02 card from
`01K4T9M0000000000000000VV1` to `01K8MATH9RS00000000000K006`.
A mapping approved for a direct install does not authorise a hidden
dependency install. Exercise this with existing reviews and an archived
legacy tile. Any future automatic dependency flow needs a separate
decision and an explicit preview of the full effect.

- Store references separately from `tile_atoms` ownership. References
  cannot change text, original source, provider permissions, reporting
  destinations or the owner's edges. Only an owned atom may add edges.
  Resolve the transitive graph and reject dangling prerequisites and cycles.
- Record each contributing tile separately. Key the effective curriculum
  binding by atom ID, provider, school type, subject, grade, canonical
  track, topic code and `curriculum_version`. Normalise absent values
  consistently in indexes and lookups. A version identifies the start
  year of that plan. Backfill 2026/27 only for established Bavarian legacy
  scopes. Unversioned non-school bindings stay unversioned.
- An explicit, version-scoped `retired_curricula` or reference withdrawal
  with a reason removes only that contributor. Omission withdraws nothing.
  Keep a binding while any contributor remains. Test reinstall, both
  withdrawal orders, rollbacks and reconciliation after owner changes.
- A legacy reader may accept `atoms: []` plus references and enrol zero
  cards. Keep the existing feed and bundle self-contained. Require a
  separate capability-gated distribution path before any dependent
  package enters a catalog, cache or `academy:sync`. An incompatible
  client must never see a partially usable package.

### 6. Keep leaving separate from pausing

Ending an activation changes link priority only. A later proposal can
offer to pause cards after a preview of the affected counts. Require
proof of exclusive package provenance and exclude personal, bonus,
assigned and still-needed prerequisite cards. Unknown provenance keeps
a card active. Handle blocked dependants and unblocking explicitly.

A pause would need its own learner-scoped reasons alongside
`detached_at`. Respect variant choices made during the pause. Restore
only when the last reason clears for that learner. Preserve card IDs,
review logs and FSRS state. Keep future `due_at` values and offer only
overdue cards immediately. Never uninstall a library tile on leave.
Automatic pausing and cross-academy references are outside the pilot.

## Alternatives and remaining decisions

- Ranking by class alone loses deliberate changes of school. First-ever
  enrolment has the same problem. The latest explicit active choice wins
  in the pilot. Review fallback behaviour before wider use.
- Copying atoms under shared IDs makes installation order decide global
  text and lesson links. Similarity alone cannot establish equivalence.
  Existing duplicates stay separate. A history transfer needs Thomas's
  explicit approval.
- A provider ID per year confuses the publisher with the plan. Versioning
  every lesson inside a single app complicates history and switching.
  Measure C3 on one changed scope before adopting it.
- Decide who signs off on lesson equivalence, how to present mixed
  curriculum status, and which clients support the gated catalog before
  broadening the trial. Removal policy needs its own review.

## Status history

- 2026-12-03 — Proposed at Thomas's request. The Academy side stays in
  [PR 258](https://github.com/zam-os/zam-academy/pull/258).
- 2026-12-19 — Separated reliable enrolment, explicit choices, lesson
  links and curriculum display from whole-atom reuse and card pausing.
- 2026-12-20 — Thomas confirmed that pausing cards on package removal stays deferred, departing from the direction of 2026-12-03.
