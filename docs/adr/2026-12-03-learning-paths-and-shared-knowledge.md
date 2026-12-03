# Learning Paths from Onboarded Packages, Shared Knowledge Elements and Curriculum Versions

**Status:** Proposed — open questions below\
**Date:** 2026-12-03\
**Deciders:** Thomas (project owner)\
**Academy side:** `docs/2026-12-03-shared-knowledge-learning-paths.md` in
[zam-os/zam-academy PR 258](https://github.com/zam-os/zam-academy/pull/258)
covers what the Academy repository does: authoring and checking bindings,
and the yearly curriculum check.\
**Related:**
[2026-10-19](2026-10-19-zam-academy-cells.md) (Academy cells, links back to
the lesson; open question 7, leaving a cell) ·
[2026-08-14](2026-08-14-central-learning-atoms-and-identity.md) (five
objects; Decision 3, install never enrols; Decision 6, bonus content) ·
[2026-08-14b](2026-08-14b-published-atom-identity-and-alignment.md) (no
automatic atom equality) ·
[2026-10-02](2026-10-02-library-topics.md) (library topics keyed by
`source_link`) ·
[2026-10-13](2026-10-13-knowledge-atlas.md) (the atlas, home region) ·
[2026-10-26](2026-10-26-curriculum-binding-withdrawals.md) (bindings merge;
omission is no withdrawal) ·
[2026-11-21](2026-11-21-diagnosed-foundation-gaps.md) (foundation offer) ·
[2026-11-22](2026-11-22-academy-index-browser-and-wizard-removal.md)
(`academy.json` index, wizard removed) ·
[2026-11-25](2026-11-25-private-academy-providers.md) (private academies;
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
half-life in four packages. Some items are the same retrieval; for example,
both Realschule 9 and Gymnasium 9 ask which side of a right triangle is the
hypotenuse. Many look alike but are not interchangeable: Gymnasium 9 puts
the right angle at C and Mittelschule 9 puts it at A, so the hypotenuse is c
in one and a in the other. Reuse therefore stays an editorial act with a
named reviewer, as ADR 2026-08-14b requires.

### Thomas's direction (2026-12-03)

- The legacy `de-by:` school atoms leave ZAM within a few weeks. Afterwards
  every atom comes from an academy: the ZAM Academy, which is always
  connected, or a private academy (ADR 2026-11-25).
- New identifiers are English.
- Onboarding happens through the Academy import, or on the knowledge map,
  which can show the territories of every connected academy.
- "The learning path is the history of onboarded packages." A package the
  learner onboarded is the first link source for every knowledge element it
  binds.
- Several packages can bind the same knowledge. Thomas tends towards the
  last onboarded package, because the learner may have changed school;
  knowledge from the earlier school is still not to be forgotten.
- Removing a package keeps learned cards that the remaining packages do not
  bind. They pause and can come back when a later package binds them, and
  the earlier learning is then picked up faster.
- The curriculum can change every school year: topics drop out and new ones
  come in. The Academy always offers the current curriculum and carries the
  updated version at the start of every school year. A learner may switch
  the curriculum year for special reasons. „Falls für eine neue
  Lehrplanversion noch kein angepasstes Lernpaket existiert, muss das
  deutlich ersichtlich sein.“

### What ZAM does today

On main at `d1fcaaa1`:

- **No per-learner record of packages.** `installed_tiles` and `tile_atoms`
  describe the library. Installing never enrols (ADR 2026-08-14,
  Decision 3). Whether a learner holds a package is derived from cards that
  point at its app URL (`userHoldsAcademyAppCards`,
  `src/kernel/library/academy-catalog.ts`).
- **An atom may come from several tiles.** `tile_atoms` is many to many. A
  public Academy tile that ships an atom another tile brought simply updates
  it; only provider tiles get an ownership check
  (`installTileInTransaction` in `src/kernel/library/kvt-attach.ts`).
  Curriculum bindings merge. Scalars, including card texts and each token's
  `source_link`, are last writer wins.
- **Library topics follow the token's `source_link`** without its fragment
  (ADR 2026-10-02).
- **Leaving a package is open.** ADR 2026-10-19, open question 7, asks
  whether one-click enrolment needs a one-click way out.
- **Cards can be set aside and brought back.** `cards.detached_at` takes a
  card out of the queue without touching its FSRS state, and
  `learner_variants` records which cards it detached so that exactly those
  can be reattached (`src/kernel/atlas/variants.ts`).
- **The learner's class came from the removed wizard.** The atlas home
  region and „Neue Inhalte zeigen“ read the last curriculum selection
  (`learnerScope` in `src/cli/material-import.ts`, `installScopeCells` in
  `src/cli/atlas.ts`), which nothing has written since 2026-11-22.
- **Curriculum bindings carry no version.** A `lehrplanplus-bayern` binding
  has school type, grade, subject, track and `topic_code`.

### Curriculum facts

- The school year in Bavaria begins on 1 August and ends on 31 July
  (Art. 5 (1) BayEUG, read on gesetze-bayern.de on 2026-12-03).
- A LehrplanPLUS Fachlehrplan page names no version and no validity date.
  The page for Mathematik 8 Realschule, Zweig I, fetched on 2026-12-03,
  contains none of "gültig", "Stand", "Schuljahr", "Änderung" or "Fassung".
  The Academy therefore records versions itself (Academy side, Part B).

## Decisions

### 1. The learning path is the history of onboarded packages

- **A per-learner record.** ZAM stores one row per onboarding: learner,
  package tile id, onboarded date and removed date (for example a table
  `learner_packages`, added with an M-series migration). In a team library
  each member writes only their own rows, as with `learner_variants`.
- **Every enrolment of a package is an onboarding:** „Aufnehmen“ in the
  Academy list, a territory on the knowledge map, a team member's enrolment
  from the library (`enrolInstalledTile`), and an agent's
  `zam_bundled_cell_enrol` that the learner asked for. All of them write the
  same row.
- **The map shows the territories of every connected academy.** The ZAM
  Academy is always connected; private academies once the learner has
  confirmed them (ADR 2026-11-25).
- **An update** of a package (a new cell version) changes nothing in the
  order. **Onboarding a removed package again** adds a new row, so it counts
  as the latest.
- **"Aufgenommen"** means an active row. Today's check, cards that point at
  the app URL, stops being correct once a package binds atoms whose cards
  cite another package (Decision 4).
- **The latest package places the learner.** Its school type and grade, read
  from the cached `academy.json`, give the atlas its home region and „Neue
  Inhalte zeigen“ its year. The wizard's last selection used to provide
  both.
- **Existing learners** get rows from the migration: one per Academy tile
  they hold active cards from, dated by their earliest card of that tile and
  ordered by that date.

### 2. The link source is the latest onboarded package that binds the atom

ZAM keeps, per package tile and atom, the package's lesson for it: for an
atom the tile owns, the atom's `source_link`; for an atom it binds, the
binding's `source_link` (Decision 4). For a card, the link is the first of
these that exists:

1. **The learner's active onboarded packages that bind the atom, latest
   onboarded first.**
2. **The known package closest to the latest onboarded one,** if no
   onboarded package binds the atom. "Known" means a tile the library holds
   or the release bundles; the atom's owning tile is always among them.
   "Closest" means the same school type, then the same subject, then the
   nearest grade not above, then the nearest grade above. Ties go to the
   owning package, then to catalog order.
3. **The token's own `source_link`,** where ZAM has no package data, for
   example for personal cards or content from outside any package.

- **Why the latest.** A learner who moves from the Realschule to the
  Gymnasium learns in the Gymnasium package now. The first-onboarded rule
  would keep sending them back to the school they left. The earlier package
  keeps its own cards in review for as long as it stays in the path; only
  its link precedence goes.
- **One kernel function** resolves the link (for example
  `resolveLessonLink(db, userId, tokenId)`). Every surface uses it: Studio's
  review and card editor, the MCP Apps panel, Mobile, the foundation offer
  (ADR 2026-11-21), the atlas and bonus offers (ADR 2026-08-14, Decision 6).
- **The label** follows ADR 2026-10-19, Decision 6, and also names the
  package when it is not one the learner onboarded, for example „Lektion
  öffnen ↗ · Mathematik 7 Realschule“.
- **Library topics.** For Academy content a topic is the link-source
  package, not the app in the token's `source_link`. Otherwise cards of a
  bound atom would appear under a package the learner never onboarded.

### 3. Removing a package pauses what no remaining package binds

- **Removing** marks the row as removed. No card is deleted and no review
  history changes.
- **Atoms another active package binds** stay as they are; their link moves
  to the next package in the history.
- **Atoms no active package binds** pause: their cards get `detached_at`,
  and FSRS state and review logs stay untouched. ZAM records which cards the
  removal paused, as `learner_variants` does, so that a later binding brings
  back exactly those, never cards the learner set aside for another reason.
- **They come back** when a package the learner onboards later binds them.
  FSRS accounts for the time in between. Returning cards are due at once,
  and the queue's daily limits spread a large return.
- **The foundation offer** (ADR 2026-11-21, Decision 4) may bring a paused
  foundation back on the learner's click. As specified, it returns nothing
  for detached cards, so that decision is amended.
- **The removal dialog** names both counts, for example „38 Karten bleiben
  über Mathematik 7 Gymnasium aktiv, 52 pausieren. Dein Lernstand bleibt
  erhalten.“
- **Personal cards** belong to no package and never pause through this.

This answers ADR 2026-10-19, open question 7.

### 4. A package binds atoms of other tiles by reference: `uses_atoms`

A KVT tile gains an optional field:

```json
"uses_atoms": [
  {
    "atom_id": "01K8MATH9RS000000000000A01",
    "source_link": "https://academy.zam-os.org/mathematik-gymnasium-9/#lesson=py-1-beweis",
    "curricula": [
      { "provider": "lehrplanplus-bayern", "school_type": "gymnasium", "grade": 9, "subject": "mathematik", "exam_relevant": false, "topic_code": "lb6", "topic_title": "Satz des Pythagoras" }
    ]
  }
]
```

The example shows the format only. It binds the hypotenuse atom of
`mathematik-realschule-9` with the binding `mathematik-gymnasium-9` uses for
its Lernbereich 6; today that package has its own Pythagoras atoms.

- **Validation.** Each entry names an atom the tile does not own, at most
  once. Its `source_link` is an http(s) lesson of the tile's own app on the
  tile's academy origin. Its `curricula` follow the binding rules.
- **Onboarding** downloads and installs the owning tiles as well, on the
  same learner action, from the same pinned origin, with the catalog hash
  check (ADR 2026-10-19, Decision 4; ADR 2026-11-22). It creates cards only
  for the atoms the package owns or binds; installing the owner enrols
  nobody (ADR 2026-08-14, Decision 3). Agents still never fetch: if an
  owning tile is not cached, the agent asks the learner to use „Aufnehmen“.
- **A reference is not ownership.** It never counts for the namespace and
  ownership checks of ADR 2026-11-25, Decision 5, and it writes no atom or
  item content. It adds the binding's `curricula` to the atom, which merge as
  bindings already do.
- **Prerequisites** may point at atoms the tile binds, because those are
  installed with it. Prerequisites on atoms a tile neither owns nor binds
  stay refused.
- **Withdrawal is explicit.** A published package that stops binding an
  atom declares it, with a reason; omission never withdraws (ADR
  2026-10-26). A withdrawal can pause learners' cards (Decision 3).
- **The unit is the atom.** A lesson can teach one atom of another package's
  chapter and not the rest.
- **Items keep their `source_link`.** It names the owning package's lesson
  and stays the fallback for releases without this decision.

### 5. Curriculum versions per school year

- **A binding names its curriculum version.** A `lehrplanplus-bayern`
  binding gains `curriculum_version`, the school year the version starts
  (for example `"2027/28"`), as part of the binding's identity. A binding
  without it refers to the version the Academy recorded first (2026/27).
  Without the field, an atom bound by an old and an adapted package would
  hold two bindings with the same school type, grade and subject, and the
  atlas could not tell a renumbered Lernbereich apart.
- **ZAM reads the curriculum status from the cached `academy.json`:** the
  school year the Academy's latest check covers (`school_year`), each
  package's `curriculum` (`from`, and `until` once its version ended), and
  `curriculum_changes` (what changed per field, and the adapted package once
  one exists). The Academy side defines these fields.
- **A school-year selector** in the Academy list and on the map defaults to
  the current school year, which changes on 1 August. Onboarding therefore
  offers the package for the current curriculum by default. For special
  reasons the learner switches the year; both views say when the selected
  year is not the current one. The selector is a view setting: the package
  a learner onboards already fixes its curriculum version, so nothing per
  package is stored.
- **Clear markers.**
  - A package names its version („Lehrplan ab 2026/27“, „Lehrplan bis
    2026/27“).
  - A field whose curriculum changed without an adapted package says „Für
    den Lehrplan 2027/28 gibt es noch kein angepasstes Lernpaket“, with what
    changed and a link to the official Fachlehrplan. The old package stays
    usable under that marker.
  - Until the Academy's check covers the current school year, the views say
    „Lehrplan 2027/28 noch nicht geprüft“ instead of presenting packages as
    current.
- **Learners of an outdated package** see the marker on its Lern-Karten row,
  and ZAM offers the adapted package once it is published. Onboarding it
  moves the links (Decision 2); removing the old package afterwards pauses
  only the atoms of dropped topics (Decision 3).
- **An adapted package is a new package** that binds the unchanged atoms of
  its predecessor (Decision 4). ZAM therefore needs no year dimension in
  bindings, onboarding or scheduling beyond `curriculum_version`.

## Consequences

**Easier**

- The link follows what the learner chose. A school change moves it without
  a setting, and the class no longer depends on the removed wizard.
- A learner can leave a package without losing what they learned there, and
  that knowledge comes back with its history when a later package binds it.
- New packages reuse reviewed cards instead of writing duplicates, and a
  topic that moves to another grade keeps its cards and every learner's
  history.
- The current curriculum is explicit for every school year, and a missing
  adapted package is visible instead of silent.

**Harder**

- A schema change with a backfill for existing learners, a pause record,
  and a link resolver that every surface must use.
- Onboarding a package can download several cells, all on one learner
  action.
- Library topics for Academy content follow the learner, not the library.
- zam-core gains `uses_atoms`, its withdrawal and `curriculum_version`.
  zam-academy's CI must pin that release before the Academy can share an
  atom.

**Unchanged**

- Card texts, ids, `replaces` and the explicit mapping rule.
- Installing never enrols; agents never fetch.
- The token's `source_link`, which stays the fallback.

## Alternatives considered

- **A route index ranked by school type, grade and track** (the first draft
  in PR 258). It needed a learner scope that nothing writes since the wizard
  was removed. It ignored what the learner had chosen, and added a separate
  file. Replaced by the onboarding history.
- **The first onboarded package as the link source.** It keeps a school
  changer in the school they left.
- **Keeping unbound cards active on removal.** Removing a package would then
  change only links, and nothing the learner can see.
- **Identical copies of shared atoms in every binding package.** zam-core
  installs them today. But each token's `source_link` is last writer wins,
  every edit touches every copy, and an older copy installed after a newer
  one (a bundled cell after a catalog update) puts old wording back and
  re-tests learners.
- **Knowledge cells without an app,** holding only shared atoms. Possible
  once links come from packages, but it needs a new layout, owners for
  cells without lessons, and a rule for their size. `uses_atoms` can grow
  into it without changing an id.
- **Adapting a package in place to a new curriculum version.** Learners who
  onboarded it under the old version would get atoms of topics they were
  never taught: an updated package's new items reach them through
  „Aktualisieren“, or „Neue Karten holen“ in a team library (ADR
  2026-11-25, status history). Their atoms of dropped topics would pause,
  and nobody could return to the old version.
- **Bindings per curriculum version inside one package.** It puts a year
  dimension into cells, onboarding and every app.
- **A provider id per curriculum version** (`lehrplanplus-bayern-2027`).
  Works with today's zam-core, but it misuses the provider field.
- **Storing the curriculum year per learner.** The onboarded package already
  fixes the version; a stored year could contradict it.

## Open questions

1. **Latest or first.** Is the latest onboarded package the link source, as
   Thomas tends to?
2. **Pause on removal.** Automatic, or does the removal dialog ask whether
   to keep unbound cards active?
3. **Fallback.** The known package closest to the latest one (proposed), or
   plain catalog order?
4. **Binding mechanism.** References with `uses_atoms` (proposed), or
   identical copies?
5. **Binding unit.** Single atoms (proposed), or whole cells?
6. **Across academies.** May a private academy's package bind ZAM Academy
   atoms? Decision 5 of ADR 2026-11-25 forbids reusing public ids; a
   reference would not rewrite them.
7. **New curriculum version.** A new package per version (proposed), or
   bindings per version inside one package?
8. **Year switch.** A view setting (proposed), or a choice stored for the
   learner?
9. **A binding's curriculum version.** A new zam-core field (proposed), or a
   provider id per version?

## Delivery

Each step ships on its own; steps 4 and 5 need a zam-core release that
zam-academy's CI then pins.

1. **The learning path record:** schema and M-series migration with the
   backfill; every enrolment path writes it; „Aufgenommen“ reads it.
2. **Removal:** the dialog, pause and its record, return on a later
   binding; the amendment of ADR 2026-11-21.
3. **The link resolver** and its use on every surface; library topics for
   Academy content.
4. **`uses_atoms`** in zam-core: validation, owning tiles installed on
   onboarding, scoped card creation, prerequisites on bound atoms, explicit
   withdrawal; the amendment of ADR 2026-11-25, Decision 5.
5. **Curriculum versions:** `curriculum_version` on bindings, reading the
   `academy.json` fields, the school-year selector, the markers, and the
   offer of an adapted package.

Each step updates the OKF articles and the knowledge map statements it
changes, in its own PR.

## Status history

- 2026-12-03 — Proposed. Moved here from zam-os/zam-academy PR 258 on
  Thomas's request; the Academy side stays there.
