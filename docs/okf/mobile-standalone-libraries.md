---
type: architecture
title: Standalone Mobile Libraries
description: ZAM Mobile runs standalone libraries, per-learner Flash or answer review, and index-backed ZAM Academy browsing on Android and iOS; pairing remains an optional multi-device upgrade.
tags:
  - mobile
  - android
  - ios
  - recall
  - offline
  - academy
resource: "https://github.com/zam-os/zam/blob/main/docs/okf/mobile-standalone-libraries.md"
timestamp: 2026-12-25T15:19:14.000Z
---

ZAM Mobile is a standalone learning app on Android and iOS. An unpaired first
launch opens the device-local `zam-local.db`, provisions it through the
kernel's async `Database` contract, and shows a three-step setup when the
database has no learner identity. No desktop, account, model, network
connection, camera permission, or server database is required.

The setup records the interface locale and the fixed local learner id `me`,
seeds the selected persona's knowledge context, and creates three localized
starter cards. Those cards are ordinary tokens plus personal cards: they enter
the normal review queue and can later be edited, paused, or deleted. Repeating
setup is idempotent and preserves an existing learner identity.

A local library and a server-backed library are two explicit modes. Local mode
has no upstream, hides synchronization controls, and rejects `db_sync` rather
than claiming to be synchronized. QR pairing remains available as an explicit
takeover for a learner who already has a server-backed ZAM library.

When a learner pairs by QR code or enters the connection details manually,
Mobile checks the new library and loads its dashboard before saving the
pairing. If either check or the save fails, Mobile tries to reopen the
previous library. Once the save succeeds, the new library stays selected
even if loading the review session fails. Mobile retries that session on
the saved library when connectivity returns or the learner taps **Sync now**.
Rejected credentials prompt the learner to pair again.

Moving a local library to a server database is a learner-chosen multi-device
upgrade. ZAM exports a portable snapshot before opening the remote, provisions
the remote schema, refuses a non-empty target unless replacement was confirmed,
imports the snapshot, and only then persists the pairing. On failure it reopens
the local library, and the local database file is never deleted. Once attached,
the remote mode remains online-only and does not pretend to provide an offline
replica.

The Rust shell owns the local or remote libSQL connection. The WebView uses the
same TypeScript kernel and node-free provisioning path on both mobile
platforms, so scheduling, migrations, snapshots, and token/card behavior do not
fork into Android or iOS implementations. On every remote connect (and on retry
after an interrupted pass), Mobile checks `zam_schema_version` and runs
idempotent schema migrations itself whenever the server database trails the
app's schema — never downgrading a newer schema — so mobile-only learners on a
server database receive schema upgrades without a desktop client.

# ZAM Academy browsing and active learning paths

The ordinary Library screen shows active learning paths and one **Aus der ZAM
Academy** action; it does not render the whole bundled catalog up front, and
the legacy curriculum wizard has been removed. Tapping **Aus der ZAM Academy**
fetches only `/catalog.json` and the lightweight `/academy.json` index from
`https://academy.zam-os.org` in parallel (falling back cleanly to bundled tiles
offline) and never downloads individual `cell.json` payloads while browsing.

Mobile uses the shared kernel browsing logic (`src/kernel/library/academy-browse.ts`)
to offer multi-stage selection (grade → subject → packages), a school filter,
and live search. Tapping **Aufnehmen** or **Aktualisieren** lazily fetches only
that one package's `cell.json` when the bundled copy is older, verifies its
SHA-256, and installs and enrols it through `enrolBundledCell`. Bundled Academy
cells install and enrol offline with no model or network connection.

Both actions include atoms added by the selected version. If a held public
package is already up to date but some published items have no card,
**Neue Karten holen** collects them from the installed library without
fetching the package again. The result shows the number added for the
current learner. Existing cards, including detached ones, are reused.
When more items remain after a pass, the button shows the new outstanding
count and stays enabled for another tap. A release adding atoms keeps the
package visible for learners who cover its original atoms.

# Photos and PDFs as learning cards

The Library's add view takes several photos — camera or photo library — or one
PDF of the learner's notes or a handout, and runs the same
[material import](material-import.md) as the desktop's built-in path, entirely
on the device:

- **Reading.** Photos are scaled to a 1568 px long edge on a WebView canvas;
  HEIC goes through the WebView's own decoding where it has one, and
  otherwise the learner is asked to export JPEG. Photos go to the model
  registry's `image` rows, then to the older `llm.vision.*` endpoint on the
  library; a PDF goes only to a row whose `file` capability the desktop's
  probe detected. The request is the shared one from
  `src/cli/llm/material-prompt.ts`, sent through the native `vision_request`
  command (HTTPS only, at most 8 MB per body): photos travel in batches under
  that limit and the replies are merged.
- **Review.** The kernel matches the proposals against the library on the
  device — by meaning too when an embedding model is connected — and the
  learner decides each card as Yes, No or Bonus in the same review list the
  Studio shows, with its rules from `material-review-state.ts`. There is no
  staging file: nothing crosses a process boundary.
- **Commit.** One transaction writes the choices. Files have no path on the
  phone, so a card links its file as `photo:<name>@<date>`, and the file's
  SHA-256 (computed with the WebView's `crypto.subtle`) lets a later review
  say the file was imported before.

Bonus items kept from the learner's imports are offered after a session and on
the dashboard, before the atom bonus, and taking them creates their cards.

# Bundled learning paths and field-test review

The Mobile Library uses the same commit-controlled bundled learning-cell
catalog as Desktop. One learner action installs the tile and then enrols the
current user, but the kernel operations remain separate: installation writes
shared atoms, bindings, edges, and practice items with zero cards; enrolment
materializes only the cell's scoped personal cards. Status checks require every
atom **and** every practice-item id, so overlapping cells cannot produce a
false installed badge.

Taking or updating a ZAM Academy cell shows the same accessible progress bar
on Android and iOS as on Desktop. It starts indeterminate during preparation,
then counts the kernel's installation and enrolment passes. Only successful
completion fills the bar; a failure removes it and makes the action retryable.
The callbacks work with both local and server-backed libraries. Enrolment
labels its counts as checked cards, including siblings that the budget leaves
without a card. Completion removes the bar and reports the result. A successful
update keeps its saved version in both the row metadata and update button,
without fetching the catalog again.

A mobile review session persists a bounded kernel queue snapshot. It renders
the item tier, turns valid Tier-1 binary checks into one-tap choices, offers
finite hard-precondition self-assessment when the prerequisite reaches the
queue, and exposes keep-going only after the snapshot ends. Accepted unseen
cards use an explicit temporary `maxNew` budget; future reviews and active
precondition deferrals may be pulled to the present. A prepared out-of-scope
bonus atom is offered, never scheduled automatically. All of these paths work
against either the local or server-backed database through the same async
kernel contract.

Each learner also has a persisted learning interaction and voice timeout
object. Without a stored choice, a reachable cloud text evaluator defaults to
`answer_feedback`; otherwise Mobile starts in `flash`. Connecting or
disconnecting a model recomputes only that fallback and never overwrites an
explicit preference. Settings offers Flash, answer-and-feedback, and the
currently scaffolded answer-variation choice. The review header offers an
immediate Flash/AI switch, pauses active voice capture before saving, and rolls
the UI back with an error if persistence fails.

Flash hides the keyboard path and Tier-1 choice buttons, lets a tap reveal the
stored answer, skips evaluation and discussion, and exposes the same four FSRS
self-ratings. In hands-free Flash review, speech supplies reveal, stop, and
rating commands rather than a learner answer. Prompts become progressively
shorter, then earcon-only; reveal timeout auto-reveals, while rating timeout
pauses without manufacturing a lapse.

After a typed answer in an answer mode is revealed and an AI evaluation
succeeds, the same review screen opens an ephemeral follow-up discussion on
both Android and iOS. Every turn resends the stable card frame, the learner's original answer,
the evaluation feedback, and the complete prior thread through the configured
`recall` tier. Android follows the learner's device/cloud preference and can
answer with Gemini Nano; iOS uses a reachable cloud text model because the
supported iPad and iPhone range has no on-device evaluator.

The discussion has no turn cap, but it never becomes review evidence. Rating
a card, moving to another card, correcting the card, or ending the session
discards the thread and invalidates any reply still in flight. Follow-up turns
never call the scheduler or write FSRS state. If the initial evaluation did
not succeed, the follow-up control stays hidden and ordinary self-rating
continues to work without AI.

# Formulas and spoken formulas

The review renders a card's question, Tier-1 options and revealed answer
from its segments with the Studio's renderer
([card-text-segments.md](card-text-segments.md)); Temml (pinned to 0.13.5)
loads as a lazy chunk. Voice reads the spoken projections. A card the phone
generates is stored as the plain projection: Unicode formulas, never raw LaTeX.
A formula card cannot be edited as plain text on the phone; the kernel's
refusal points to the Studio's card editor. The app's content-security policy
allows its own `blob:`/`data:` images, `blob:` audio and local fonts, which the
attachment strip and the renderer need; an image that is part of the card text
is not repeated in the strip.

# Knowledge atlas

The Fortschritt tab shows the knowledge atlas under the statistics, as the
Studio's outline of one lens: each region with its condition in words and the
learner's own due counts, and the library's lenses as a segmented control.
Mobile reads it with the kernel's `readLearnerAtlas` on its own database, the
read behind the Studio's `atlas-read`, so both open the same lens and count the
same due cards. It writes nothing: no settle, no stored lens, no thread.
*Wiederholen* on a region starts the usual review session with that region's
due cards and no new card. The map itself is not on Mobile yet.

# Citations
- Code: `mobile/src/academy-import-view.ts`
- Tests: `tests/mobile/academy-import-view.test.ts`
- Code: `desktop/src/cell-import-progress.ts`, `desktop/src/academy-list.ts`, `src/kernel/library/kvt-attach.ts`
- Tests: `tests/desktop/cell-import-progress.test.ts`
- [ADR 2026-10-19 — ZAM Academy Cells](../adr/2026-10-19-zam-academy-cells.md)
- [ADR 2026-10-14b — Formulas, Images and Spoken Text in Cards](../adr/2026-10-14b-card-formulas-images-and-spoken-text.md)
- [Flashcard quality contract — PR #321](https://github.com/zam-os/zam/pull/321)
- [ADR 2026-07-06b — Checkpointed Review Dialogue](../adr/2026-07-06b-checkpointed-review-dialogue.md)
- Tests: `tests/mobile/discuss.test.ts`, `tests/mobile/discussion-wiring.test.ts`, `tests/mobile/learning-mode-wiring.test.ts`, `tests/mobile/review-session.test.ts`, `tests/mobile/voice.test.ts`, `tests/desktop/discussion.test.ts`
- Code: `mobile/src/discuss.ts`, `mobile/src/evaluate.ts`, `mobile/src/main.ts`, `mobile/src/review-session.ts`, `mobile/src/voice.ts`, `mobile/index.html`, `src/kernel/scheduler/study-settings.ts`, `src/kernel/recall/voice-review.ts`, `desktop/src/discussion.ts`
- [ADR 2026-08-14 — Central Learning Atoms and Identity](../adr/2026-08-14-central-learning-atoms-and-identity.md)
- [ADR 2026-08-14b — Published Atom Identity and Alignment](../adr/2026-08-14b-published-atom-identity-and-alignment.md)
- Tests: `tests/mobile/academy.test.ts`, `tests/mobile/curriculum-wiring.test.ts`, `tests/mobile/review-session.test.ts`, `tests/kernel/bundled-cells.test.ts`, `tests/kernel/precondition-assessment.test.ts`
- Code: `mobile/index.html`, `mobile/src/main.ts`, `mobile/src/academy.ts`, `mobile/src/import.ts`, `mobile/src-tauri/src/vision.rs`, `src/kernel/library/academy-browse.ts`, `src/kernel/library/academy-catalog.ts`, `src/kernel/library/bundled-cells.ts`
- [ADR 2026-10-05 — Learning Cards from Photos and Files](../adr/2026-10-05-learning-cards-from-photos-and-files.md)
- Tests: `tests/mobile/material-import.test.ts`, `tests/mobile/material-import-wiring.test.ts`, `tests/mobile/vl-import.test.ts`
- Code: `mobile/src/material-import.ts`, `mobile/src/material-review-view.ts`, `mobile/src/vl-import.ts`, `mobile/src/image-import.ts`, `mobile/src/study-offers.ts`
- [ADR 2026-10-13 — Knowledge Atlas](../adr/2026-10-13-knowledge-atlas.md) (Decision 10; plan Phase 10b)
- Tests: `tests/mobile/atlas-wiring.test.ts`, `tests/mobile/review-session.test.ts`, `tests/kernel/atlas-learner.test.ts`
- Code: `mobile/src/atlas.ts`, `mobile/src/review-session.ts`, `src/kernel/atlas/learner.ts`, `desktop/src/atlas/outline.ts`

- [ADR 2026-08-08 — ZAM on iPadOS Is a Standalone App, Not a Companion](../adr/2026-08-08-ios-standalone-app.md)
- [ADR 2026-08-09 — Free Offline Learning and Anki Interoperability](../adr/2026-08-09-free-offline-learning-and-anki-interoperability.md)
- Code: `mobile/src/main.ts`, `mobile/src/provider.ts`, `mobile/src/setup/first-run.ts`, `mobile/src/setup/remote-schema.ts`, `mobile/src/setup/upgrade.ts`, `mobile/src-tauri/src/db.rs`, `src/kernel/db/provision.ts`, `tests/mobile/first-run.test.ts`, `tests/mobile/remote-schema.test.ts`, `tests/mobile/upgrade.test.ts`
