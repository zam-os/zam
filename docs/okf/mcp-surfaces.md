---
type: architecture
title: MCP Transport and Surfaces
description: zam mcp is the preferred agent transport, and the Agent Plugins package ships it with ZAM's portable skill for compatible clients.
tags:
  - mcp
  - agents
  - surfaces
  - plugins
resource: "https://github.com/zam-os/zam/blob/main/docs/okf/mcp-surfaces.md"
timestamp: 2026-11-30T19:40:25.356Z
---

`zam mcp` starts ZAM's stdio **Model Context Protocol** server. It is the
preferred agent connection; [bridge-protocol.md](bridge-protocol.md) remains
the JSON-only fallback.

# Connect an agent

`zam agent connect <harness>` writes the MCP registration for one supported
harness:

- `claude-code`
- `claude-desktop`
- `antigravity`
- `codex`
- `vscode`
- `opencode`
- `goose`
- `copilot`
- `hermes`
- `zcode`
- `grok`

With no target, the command detects installed user-scoped harnesses — every
supported harness, Claude Code included. Detection accepts the binary on
`PATH` or the harness's data root (`~/.claude`, `~/.grok`, `~/.zcode`, …),
because the desktop app inherits a minimal `PATH` without the learner's shell
profile. The writer merges into each harness's existing configuration and owns
only the fields it sets, so a server the learner disabled in the host stays
disabled and host-managed entry keys survive. Every harness file the command
replaces is kept beside it as `<file>.zam-backup-<time>`. For Codex it writes
per-tool approval for the four pre-approved read-only tools and no blanket
approval; a configuration that still carries one is rewritten on the next
connect (see [agent-trust-model.md](agent-trust-model.md)).

Claude Code has two scopes. The default is the **user scope**:
`mcpServers.zam` in `~/.claude.json` (or `$CLAUDE_CONFIG_DIR/.claude.json`),
the file `claude mcp add --scope user` writes; the merge preserves every other
key of Claude Code's state file. Auto-detection, the bridge, and the desktop
agent page use it, so the app can connect Claude Code without a workspace. The
explicit CLI `zam agent connect claude-code` keeps the **project scope**,
`<cwd>/.mcp.json`, so a repository can share the server with its team. Status
probes report Claude Code against the user scope.

Grok Build reads `[mcp_servers.<name>]` tables from `~/.grok/config.toml`;
ZAM appends a plain `[mcp_servers.zam]` table with `command` and `args`. For
ZCode the target is the nested `mcp.servers` map in `~/.zcode/cli/config.json`,
with `~/.agents/mcp.json` consulted as that scope's fallback only while the
canonical file defines no servers. The MCP command itself is loaded lazily so
the CLI bootstrap stays light.

# Portable Agent Plugin package

The repository root and the published `zam-core` npm artifact implement Agent
Plugins v1.0.0. Compatible clients discover both portable components from fixed
locations:

- `plugin.json` declares the package identity and specification version;
- `skills/zam/SKILL.md` carries host-neutral ZAM workflow instructions using
  Agent Skills standard frontmatter, and `skills/zam-work/SKILL.md` the
  guided-work flow beside it ([guided-work.md](guided-work.md));
- `mcp.json` declares the `zam` stdio server and starts
  `node ${PLUGIN_ROOT}/dist/cli/index.js mcp` from `${PLUGIN_ROOT}`.

A source checkout needs a completed build before the MCP entrypoint exists.
Published npm artifacts include `dist/cli/index.js` and every portable
manifest/component through the package `files` allowlist. ZAM continues to use
its configured learner database location, so the plugin, CLI, and Desktop
Studio share the same profile. The existing `.claude/`, `.agent/`, and
`.agents/` skills plus `zam agent connect` remain compatibility paths for
clients that do not install the portable package directly.

# Intent routing

The server publishes MCP-wide guidance plus specific tool descriptions. The
following terms deliberately select different stored knowledge:

| User intent | Tool | Surface |
| --- | --- | --- |
| “knowledge graph”, “learning graph”, “Wissensgraph” | `zam_show_graph` | Learning tokens and their prerequisite graph |
| “knowledge atlas”, “Wissensatlas”, a map of what the learner knows | `zam_show_atlas` | The learner's atlas, read only |
| “knowledge articles”, “Wissensartikel”, “OKFs”, “ADRs” | `zam_okf_visualize` with `view: "graph"` | Repository articles and their cited decisions |
| due-card review or active recall | `zam_open_recall` | Spoiler-free recall session |
| learner and model configuration | `zam_open_settings` | Focused settings panel |

The shipped ZAM skill repeats this distinction for hosts that can display only
one inline app at a time.

# Database lifetime

`zam mcp` owns one lazy database connection for the life of its stdio server.
Native MCP tools use its Database proxy, and the app-only
`zam_studio_bridge` injects the same owner into the existing Commander bridge
actions. The first database-backed call opens it; concurrent first calls share
that attempt; later calls reuse the handle without another schema-version
round trip.

A failed open is discarded so a later tool call can retry, including the
`withOptionalDb` paths that intentionally degrade to machine-local state.
Bridge execution remains serialized because it captures process-wide console
output, while the injected database itself is held in an async-local execution
context. Shutdown closes the successful handle at most once. Direct
`zam bridge <command>` processes are outside that context and keep their
original per-command ownership.

# MCP tool surface

The authoritative tool list and annotations are pinned by
`tests/cli/mcp.test.ts`.

## Learning work

The model-visible learning tools cover:

- session start and end;
- review queues and rating submission — submissions accept an optional
  `responseTimeMs` (active learning milliseconds for that card). Studio and
  the Recall card always send a number from an idle-aware clock: one minute
  without a click or keypress pauses the clock until the next reaction, and
  each follow-up question counts at most two minutes (ADR 2026-09-15). The
  value feeds the study-time statistic (ADR 2026-08-01 Decision 5);
- presentation admission: `zam_admit_review` records that one card is being
  shown (a queue prefetch is not an exposure), refuses a second practice item
  of the same learning atom on one local learning day and any unpublished
  card, and returns the `attemptId` that `zam_submit_review` takes so a
  retried submit stays one review. A completed session still accepts ratings
  of its own work, because confirmed synthesis candidates arrive after
  `zam_session_end`; `recordOnly` with a `reason` logs assisted user work as a
  session step without an FSRS rating and needs an open session;
- source first ([ADR 2026-10-14](../adr/2026-10-14-topic-import-and-source-provenance.md),
  Decision 3): `zam_add_token`, like `bridge add-token`, needs `sourceLink`,
  the source the agent read. That is a file or folder in a trusted folder
  (an OKF article or another Markdown file, with an optional `#anchor`; the
  repository root), or an http(s) page on a public host without
  credentials. ZAM checks the path against the trusted folders and the URL
  against the `safeFetch` rules, fetches nothing, and refuses the token
  otherwise. `zam_publish_revision` checks a new `sourceLink` by the same
  rule and never clears one. A learner's own cards in the Studio need no
  source. Through the panel bridge, `zam_studio_bridge` cannot tell the
  panel from the model, so a card write without a source an agent may cite
  (`personal-card-create`, or a new source in `personal-card-update` or
  `personal-card-publish-revision`) asks the person through the host's
  elicitation form; a host without one refuses it;
- draft review: `zam_add_token` stores a token with the learner's card that
  is learnable at once. Only when the library switched on draft-first
  (`content.draft_first`, off by default, a Studio setting) is it a draft
  that stays out of every queue, due list, admission and rating until
  `zam_publish_revision`; the same setting governs topic, file, curriculum and
  foundation imports. `zam_list_drafts` lists unpublished captures;
- card text with formulas ([ADR 2026-10-14b](../adr/2026-10-14b-card-formulas-images-and-spoken-text.md),
  Decision 6): question and concept are plain text without LaTeX or
  Markdown. One that holds a formula goes as segments —
  `questionSegments` / `conceptSegments` on `zam_add_token` and on each
  `zam_okf_import` token, a string or a segment list per side on
  `zam_material_import` — every formula with its `speech`. Agents fail
  loudly: a `$…$` in a string is lifted, but a formula the tokenizer
  refuses, or one without speech, returns an error that names the field
  and the segment, and nothing is written. The card-shape rules every
  card prompt states include the segment contract with a short example
  (`CARD_TEXT_RULE`). See [card-text-segments.md](card-text-segments.md);
- material import: `zam_material_import_context` hands an agent the rules for
  turning a learner's photo or PDF into card proposals, the contract with an
  example, the learner's areas and the subject codes; with a `place` (a region
  of the knowledge atlas) it also names the levels the cards need below it and
  the learner's units there, marked `untrusted`. `zam_material_import`
  validates the agent's proposals, with that `place` and, for material that
  mixes world knowledge with protected knowledge, a `kind` per card; it
  stages them and brings the Studio forward, where the learner decides each
  card. It writes no token
  or card itself (see [material-import.md](material-import.md));
- Sinnbilder for the knowledge atlas: `zam_atlas_missing_emblems` lists the
  regions and the learner's units of a lens that have none yet, with the
  drawing rules; `zam_atlas_set_emblem` stores one for a subject
  (`atom:<id>`, `token:<id>`, `subject:<fach>` for a Fach in every lens, or
  `region:<lens>:<key>`). ZAM validates the SVG
  against an allowlist of plain shapes and text and stores its own
  re-serialisation. Titles, SVGs and glyphs in both results are marked
  `untrusted`. Setting one writes, so the host asks each time;
- the knowledge atlas for agents ([ADR 2026-10-13](../adr/2026-10-13-knowledge-atlas.md),
  Decision 10). Each acts on the connected library only, takes no library
  URL and no path, and returns one planet per call:
  - `zam_atlas_read` reads one lens: its regions, the learner's units with
    their condition and own due counts, threads, thread ends on the other
    planet and the lens's curation. It changes nothing, and its result is
    marked `untrusted`.
  - `zam_show_atlas` shows the same atlas to the learner as a read-only
    panel (below), optionally at a `lens` and a `region`.
  - `zam_atlas_place` sorts the learner's own units into a region by key,
    never by coordinates. A unit takes the region's planet; published units
    and a person's placements are skipped. It refuses a unit that does not
    exist, a variant for the Firma or Privat planet, and a move a thread or
    prerequisite holds: world knowledge never depends on a Firma or Privat
    unit.
  - `zam_atlas_connect` spins a red thread, personal by default, never from
    world knowledge to company or private units.
  - `zam_atlas_lens_edit`, for curators, edits a lens (a world lens never
    moves the published map: it takes additions and removes only regions
    the library made itself), proposes a whole new order for an own-planet
    lens (built-in or custom) from one named source, says it no longer fits
    that source, or makes (`create`) or removes (`remove`) a custom lens on
    the library's own planet; every atlas tool's `lens` then accepts that
    lens's kind. Only a curator
    in the Studio accepts a proposal; no tool does. A batch after which world
    knowledge would depend on a Firma or Privat unit is refused as a whole,
    also when a removed region or alias would move a unit there.

  The three writing tools need the right to write knowledge except a
  personal thread, and none is pre-approved;
- review progress: `zam_progress_stats` returns the activity series — cards
  reviewed per day/week/month with summed study time, aggregated in SQL over
  the immutable review log. `window` counts **periods, not days**, and each
  rating contributes at most ten minutes of study time so an abandoned card
  cannot swamp the series (ADR 2026-08-01 Decision 7). Studio and Recall
  already trim distractions on write with the idle-aware clock;
- token search, registration, and prerequisite linking. `zam_find_tokens`
  returns each hit's `card` with its `id` when the learner has one, so a
  rating goes to that card and never enrols the learner through a token id;
- guided work ([ADR 2026-11-15](../adr/2026-11-15-guided-work-subtasks-and-review.md)):
  `zam_work_plan`, `zam_work_hand_over` and `zam_work_close` record a
  session's subtasks, the learner's hand-over and each close. Every answer
  carries the whole list and the next step as an `instruction`; none writes a
  card. See [guided-work.md](guided-work.md);
- companion learner/model context;
- monitored practice and sampling: `zam_monitor` returns command lines with
  values in secret positions replaced by `[redacted]`, and synthesis
  candidates carry the same redacted texts. `zam_session_end` deletes the
  session's raw observation files on that machine once the candidates are
  prepared and keeps a value-free digest for skill discovery;
  `zam_observation_close` does the same sooner for a session still running or
  never ended (ADR 2026-10-08);
- focused Recall, Learning Graph, Settings, and Studio panels.

## OKF knowledge work

| Tool | Purpose |
| --- | --- |
| `zam_okf_catalog` | List articles and conformance problems; `include_log` optionally includes raw `log.md` |
| `zam_okf_read` | Read one complete article |
| `zam_okf_audit` | Report Git-backed freshness evidence without writing |
| `zam_okf_upsert` | Validate and write an article, update only its `index.md` row, and add a `log.md` entry in the supported existing format |
| `zam_okf_read_citation` | Read a repo-contained Markdown citation such as an ADR |
| `zam_okf_visualize` | Open the searchable reader, article graph, or log |
| `zam_okf_focused` | Resolve the article currently focused in any connected reader |
| `zam_okf_import` | Atomically record an agent's finished decomposition as tokens and cards; tokens without a question are parked as drafts (`drafts` in the result) until published |

Upserts maintain only the written article’s index row under its `## <type>`
heading. An existing row keeps its subgroup when the type is unchanged;
a changed type moves the row, and new types get a new section. The index’s
frontmatter, title, introduction, other subgroups and other articles’ wording
stay intact. Missing or empty indexes use ZAM’s generated layout.
Index list links may use nested or escaped brackets in their labels and
optional Markdown link titles. Indentation follows the surrounding list
context: nested entries remain editable, while indented and fenced code
examples stay untouched.

Logs keep either ZAM’s `## YYYY-MM-DD` groups with Creation/Update links or
dated filename bullets such as `- YYYY-MM-DD — file.md: created (note)`.
Dated bullets retain their bullet marker, date separator, filename code
quotes and chronological direction. Existing notes and line endings are
preserved; new entries say `created` or `updated` without copying old notes.
Repeated writes of the same action on the same day add no duplicate entry.
Missing or empty logs use ZAM’s date-heading format. A nonempty log without
a recognized date format receives a dated filename bullet, without adding
date headings.

## Bundle resolution and containment

Paths resolve only inside an allowed root: a folder the MCP client reports
through `roots/list`, or a folder the learner trusted (`zam trust add`,
Settings → Data). See [agent-trust-model.md](agent-trust-model.md).

- An explicit `bundle_dir` wins when it lies inside an allowed root.
- Otherwise, `zam_okf_*` tools use `docs/okf` below the first allowed root.
- There is no working-directory fallback. Without a root the tools refuse
  with `path-outside-trusted-folders`; `zam_okf_visualize` still opens its
  panel and shows the refusal as a problem.
- Writes go only into an existing ZAM bundle or `docs/okf` below a root, and
  never into an agent's instruction file (`CLAUDE.md`, `AGENTS.md`,
  `GEMINI.md`, `README.md`). An article that is a link out of its bundle is
  skipped.
- Citation reads accept only `.md` targets inside an allowed root, including
  citations outside the bundle such as `docs/adr/`.

## Repo knowledge map (alpha)

Three more tools exist only while the learner has switched on **Knowledge map
(Alpha)** in Studio Settings. The server reads that machine-local switch
(`~/.zam/config.json`, key `knowledgeMap`) when it starts, so an agent started
earlier needs a restart.

| Tool | Purpose |
| --- | --- |
| `zam_knowledge_map_guide` | Return the authoring guide for a repository knowledge map, the map's location, and the current map with its problems |
| `zam_knowledge_map_write` | Validate a whole map against the repository and write `docs/knowledge-map/map.json` only when there is no error, and remember that repository on this machine |
| `zam_knowledge_map_show` | Show a repository's map in the knowledge-map panel (`ui://zam/knowledge-map`) with all its views; without a usable map the panel shows ZAM's own map as an example and says why |

A successful write remembers that repository on the machine. The Desktop Studio shows a repository's map on the [Learning Content](learning-content.md) page, under Quellen, for the source the learner has selected; the learner switches its views on the map itself.

A map is a tree of one-sentence statements (each names its `parent`) plus
typed links (`requires`, `leads_to`, `because`, `instead_of`, `example`,
`uses`). Every statement cites at least one source path that must exist in
the repository. Every statement carries a short `label` (its concept), and
every statement below the root a `link` phrase from its parent's concept; a
relation carries its own `link` (required on `uses`, otherwise a warning when
missing) and may name a `technology`. The concept-map view reads those
phrases between labels, and the detail panel shows them under each
connection.
A statement may also carry a `c4` facet (person, system, container, database
or component) that makes it a C4 architecture element; `uses` links become
the arrows of the C4 view, labelled with their `link`. The written file
is JSON-LD: ZAM adds the `@context` and the `$schema` link
(`docs/knowledge-map/map.schema.json`).

The repository is an explicit `repo_root` (made absolute; it must lie inside
an allowed root), else the MCP client's roots: for reading the first root
that already has a map, for writing the first root. The tools never fall
back to the server's working
directory; without roots the guide asks for `repo_root` and the write
refuses. Without MCP, `zam knowledge-map guide` prints the guide and
`zam knowledge-map validate --repo <path> [--write]` checks a map, and
`zam knowledge-map view --repo <path>` fills the viewer page with the map and
opens it in the browser, a page that needs no host and can be shared. The
`zam` skill routes "knowledge map" and "Wissenskarte" requests to these tools.

The guide's last section keeps a map current the way the same-PR rule keeps
OKF articles current: a change that makes a statement untrue, or renames,
moves or deletes a cited file, updates the map in the same change and keeps
existing ids. `zam knowledge-map validate` exits with 1 on errors, so it can
gate CI; ZAM's own map is gated by `tests/cli/knowledge-map.test.ts`. After
saving a new map, the agent offers to write that rule into the repository's
agent instructions.

# MCP Apps panels

Seven self-contained HTML resources ship under `dist/ui/`:

| Opening tool | Resource | Purpose |
| --- | --- | --- |
| `zam_open_studio` | `ui://zam/studio` | Legacy all-in-one onboarding and curation |
| `zam_open_recall` | `ui://zam/recall` | Active recall |
| `zam_show_graph` | `ui://zam/graph` | Learning-token graph |
| `zam_open_settings` | `ui://zam/settings` | Learner and evaluator settings |
| `zam_okf_visualize` | `ui://zam/okf` | Repository knowledge base |
| `zam_knowledge_map_show` | `ui://zam/knowledge-map` | Repository knowledge map (alpha) |
| `zam_show_atlas` | `ui://zam/atlas` | The learner's knowledge atlas, read only |

The atlas panel mounts the Studio's own atlas view in its read-only mode
(plan Phase 10a of [ADR 2026-10-13](../adr/2026-10-13-knowledge-atlas.md)).
It reads through `zam_studio_bridge`, where only `atlas-read` and
`atlas-revision` are allowed, and it offers
nothing that writes: no thread, Sinnbild, import, move, home or *Neue Inhalte
zeigen*, and no settle. A lens switch is not stored. A region review happens
in ZAM Desktop or the app; *Nachlesen* opens through the host.

`npm run build:panel` produces these resources, and next to them
`knowledge-map-viewer.html`, which is no resource but the page
`zam knowledge-map view` fills. The VS Code / Antigravity
Companion extension hosts the same panels in a webview and routes recall
evaluation through the selected IDE evaluator. Its command **ZAM: Show
Knowledge Map** opens the map of the workspace's first folder; while the
alpha is off it says how to switch it on. Rapid replacement requests are
serialized and coalesced by recency, so the newest requested panel owns the
final iframe.

Recall's **learning mode** is separate from its **evaluator route**. The
learner-specific `flash`, `answer_feedback`, or `answer_variation` choice
and voice timeouts live in the database; the Agent pill remains the source of
truth for which evaluator can assess an answer. When no learning choice has
been saved, an active evaluator yields the answer-and-feedback fallback and
quick mode yields Flash. That fallback is read-only: changing the Agent pill
or connecting AI never overwrites an explicit learner choice.

The Recall badge switches Flash/answer interaction in-session and persists it
through the app-only `zam_studio_bridge`. The Settings panel targets the
learner shown in its context bar and uses the same
`study-learning-get`/`study-learning-set` bridge commands. Those commands
are on the panel's reviewed list, `STUDIO_BRIDGE_COMMANDS`, where each command
carries the reason a model may call it and the options it may not pass.
Arbitrary settings, secret-bearing configuration, trusted folders and model
endpoint confirmation remain excluded (see
[agent-trust-model.md](agent-trust-model.md)).

## Tool-call timeouts

A host can open a panel and omit the `serverTools` capability. Until
the panel receives its first tool result, Recall allows 10 seconds for
its review queue on such a host. Other tool calls use the MCP SDK's
default timeout, including model feedback and any write.

A timeout reports the tool, the host name and version when available,
and the advertised capability names. The panel cannot confirm the
outcome of a timed-out request. ZAM Desktop is the fallback, and
Recall's queue message also offers `zam learn`.

## Host-owned placement

- Native hosts decide where an MCP App appears.
- Recall requests standard `pip` mode only when the negotiated host context
  advertises it.
- Inline-only hosts remain inline; ZAM cannot force a host-specific right
  sidebar.
- The read-only Learning Graph and OKF surfaces hide evaluator/model controls,
  because their stored data is rendered without a model.

## Multi-window handoff

An opening tool cannot render a panel itself, so it publishes a UI intent that
a local Companion window picks up. Each editor window registers itself under
`~/.zam/hosts/<hostId>.json` — heartbeat every 5 seconds, focus state, and the
window's first workspace folder — and consumes only its own intent file under
`~/.zam/intents/`.

- `publishUiIntent` picks the window whose workspace contains the publishing
  process's working directory; focus and heartbeat recency only break ties.
- Registration continues while a window is unfocused, so a request published
  while the user's focus sits elsewhere still reaches a window.
- Entries older than 60 seconds are pruned, which cleans up after a window
  that was killed rather than closed.
- `~/.zam/vscode-host.json` and the shared `~/.zam/ui-intent.json` remain as a
  single-slot fallback for a Companion or CLI older than 0.25. A window claims
  the shared file only while focused, and records every id it sees so it never
  replays another window's request on regaining focus.

## Machine-local settings under concurrency

`~/.zam/config.json` holds every machine-local setting — install mode, model
registry, workspaces, and the Companion's learner, evaluator, and model
selections. Each window runs its own `zam mcp`, so several processes write it
at once.

- `saveInstallConfig` replaces the file through a temp file and a rename, so no
  reader ever sees a torn file.
- Every setter goes through `updateInstallConfig`, which loads, mutates, and
  saves under an exclusive `config.json.lock`. The load happens *inside* the
  lock: without it two processes interleave and one silently drops the other's
  change, which the learner sees as a setting reverting by itself.
- Whether a lock may be taken away from its holder depends on whether that
  holder is still **running**, not on how long its work has taken. A holder
  that is alive finishes on any filesystem, so waiting costs a stall while
  taking the lock from it costs a setting. The lock file records the holder's
  pid for exactly this check.
- A lock whose owner has exited is broken immediately. A live owner is waited
  out for 10 seconds, and any lock is broken after 30 — a backstop for a
  suspended process or a recycled pid, not the normal path. Elapsed-time
  thresholds this generous are what keep a slow filesystem, such as a Windows
  ARM runner with a scanner between every create and rename, from looking like
  a crashed process.
- Releasing removes a lock only when its token can still be read and matches
  the process's own token. A missing or different token leaves the path
  untouched. Otherwise a single broken lock cascades: the original holder
  deletes its successor's lock on the way out, and a run of writes lands
  unprotected.
- An acquire that fails with anything other than "already exists" is retried
  for half a second measured from the first refusal before giving up. Measuring from
  the first refusal (rather than the start of the overall acquire) ensures a
  writer queued behind a live holder still gets its retry budget when the lock
  releases. On Windows a create transiently fails
  while the previous holder's unlink is still in flight or a scanner holds the
  file, and treating that as "no lock available" writes unsynchronized — the
  exact lost update the lock exists to prevent.
- The lock stays best-effort. A lock file no owner can be read from is broken
  after half a second instead of waited on, and a location where no lock can be
  created at all writes unlocked. Failing to lock must never stop ZAM from
  saving its own settings.

# OKF visualizer

`zam_okf_visualize` accepts an optional initial `view`:

- `reader` shows the selected article;
- `graph` immediately shows OKF articles and their cited ADRs;
- `log` shows the bundle change log.

The requested view is forwarded through VS Code UI intents and Copilot canvas
adapters. A missing or invalid bundle opens the panel with visible `problems`
instead of failing the opening tool.

## Reader navigation and diagrams

- Article links stay inside the reader.
- Citation links expand inline and can open a full citation view through
  `zam_okf_read_citation`.
- External and canonical source links use MCP Apps `ui/open-link` wherever the
  negotiated host advertises the `openLinks` capability; a normal click is
  sufficient. Without that capability the panel leaves the plain HTTPS anchor
  to navigate on its own, so a click is never swallowed.
- The VS Code Companion opens a matching canonical GitHub `blob/main` source
  as a local file in an open workspace. If no safe matching file exists, it
  opens the HTTPS URL externally.
- Fenced `mermaid` blocks render locally as non-interactive SVG with strict
  security and HTML labels disabled. No diagram source leaves the panel.
- Invalid or empty Mermaid source keeps the escaped source block visible and
  adds a localized error notice; one failing diagram never stops the ones
  after it.

## Freshness radar

`zam_okf_audit` reads repo-contained path-shaped values enclosed in backticks
on `- Code:` rows under `# Citations`. For each article it compares the latest
article commit with the latest commit for every cited code path:

- `current`: cited code is at the article commit or one of its ancestors, or
  its only change since then was to version literals;
- `review-recommended`: cited code has a later descendant commit, an
  uncommitted change, or a missing path-shaped target;
- `unknown`: Git history, tracking, or ancestry is insufficient.

A change that touches nothing but version strings — the `ZAM-Content-Studio`
User-Agent every release bumps, for example — stays `current` and reports the
reason `version-only-change`, so a release never manufactures review work. The
test is strict: removed and added lines must pair up one-to-one and match once
semver literals are masked, so a behavior change riding along with a bump still
recommends review.

A valid frontmatter timestamp is only the fallback for an untracked article.
Descriptive identifiers without path syntax are ignored. The audit never
rewrites articles and never changes tokens, cards, or FSRS state.

The visualizer paints catalog and log first, then requests freshness
asynchronously. Only `review-recommended` articles receive an amber sidebar
dot; the reader labels all three states and names changed paths in its tooltip.
Audit failure degrades to `unknown` without blocking reading, importing, graph,
or log views.

# OKF link graph

The graph uses the same article and citation nodes in two layouts:

- **Overview:** articles occupy a type-clustered inner ellipse; citations occupy
  an outer ellipse.
- **Focused:** the selected node moves to the center, direct one-hop neighbors
  form an enlarged inner ring, and all remaining nodes stay visible on a faint
  outer rim. Node direction is preserved between layouts.

| Interaction | Result |
| --- | --- |
| Left-click article | Open it in the reader |
| Left-click citation | Open its full citation view |
| Right-click node | Focus or re-center that node |
| Right-click centered node or empty canvas | Return to overview |
| `Esc` or overview toolbar button | Return to overview |
| Hover node | Emphasize its edges and neighbors |

The citation view returns to the focused graph when opened from the graph, and
to the article otherwise. Edges meet node borders instead of crossing node
boxes. Center, neighbor, rim, and overview labels use progressively tighter
wrapping so the focused title remains the primary readable label.

# From repository knowledge to learning

The reader's **import as learning content** action starts an agent-guided flow:

1. The reader records its focused article through the app-only `zam_okf_focus`
   tool, in `~/.zam/focus/<hostId>.json` for its own window and in
   `~/.zam/okf-focus.json` unscoped.
2. A host advertising MCP Apps `message` receives the decomposition request via
   `ui/message`; the VS Code Companion routes it to the editor Chat view.
3. A host without chat shows the same instruction as copyable text.
4. The agent reads the full article, judges recall-worthy concepts, Bloom
   levels, domains, and prerequisite order, then writes once through
   `zam_okf_import`.

A typed request such as “import this OKF” in Claude Code, Copilot, Codex, or
another connected harness resolves the same machine-local focus through the
model-visible `zam_okf_focused` tool.

The focus is scoped per window like the UI intents above. The writing panel
learns its window from `ZAM_COMPANION_HOST_ID`, which the extension injects
into the `zam mcp` child it spawns; the reader resolves the window from its own
working directory through the host registry. A window's article wins over the
unscoped file even when the unscoped one is newer — the agent asking is working
inside one window, and that window's reader is the one it means. Surfaces
outside an editor window, such as the desktop app, write and read the unscoped
file alone.

`zam_okf_import` writes tokens, prerequisite edges, and per-user cards in one
transaction:

- `new` adds a token;
- `update` refreshes content and keeps learning state;
- `replace` refreshes content and resets learning state;
- omitted previous tokens move to maintenance instead of being deleted;
- the submitted prerequisite list replaces the previous desired set;
- cycle rejection restores the previous content and graph.

The same operation is available through `zam bridge okf-import`.

# From a learner's notes to learning

An agent connected through MCP is the stronger of the two ways a learner's
class notes or handouts become cards (ADR 2026-10-05): it reads the photo or
PDF itself and can ask back about what it cannot read before it proposes. The
server instructions and the `zam` skill tell it to fetch
`zam_material_import_context` first and to submit through
`zam_material_import` — never through `zam_add_token`, which would skip the
learner's decision. The submission names each file the agent read; with a
readable path inside an allowed root ZAM fingerprints the file and links the
cards to it, otherwise it records `photo:<name>@<date>`. The batch is
labelled with the host's own
name from the MCP client info, for example opencode.

`zam_material_import` brings the Studio forward through the same launcher as
`zam ui` (the installed app first, else a developer build). The launcher
prints nothing, because the server speaks JSON-RPC on stdout, and a failed
start never takes the server down: the batch waits in
`~/.zam/pending-imports/` for up to seven days, and the Studio's banner offers
it. The review list is not an MCP Apps panel; hosts such as opencode render
none.

# Learning Graph

`zam_show_graph` opens **ZAM Learning Graph**, never the OKF/ADR graph.

- With a focus token it centers direct prerequisites and dependents.
- Without a focus it shows scope selectors, grouped domains, and a clickable
  token list instead of an empty state.
- Its default scope uses tokens anchored to the workspace OKF bundle's article
  source-link bases.
- When the workspace has no imported repository knowledge it falls back to all
  tokens.
- The scoped listing is also available through repeatable
  `zam bridge list-tokens --source-link-base` arguments.
- A node is filled with its subject's hue and outlined in its condition, the
  knowledge atlas's colour language. The stroke repeats the condition's
  texture (dotted, broken or dashed), and the tooltip names the condition in
  words beside the Bloom level, so colour never carries it alone.

# Central learning field-test tools and Recall

MCP mirrors the bounded, commit-controlled learner workflow through
`zam_bundled_cells_list`, `zam_bundled_cell_enrol`,
`zam_preconditions_get`, `zam_precondition_assess`,
`zam_pull_forward_candidates`, `zam_pull_forward_execute`,
`zam_bonus_candidates_list`, and `zam_bonus_atom_enrol`. Content selection
is available in Studio; no arbitrary package, URL, or manifest crosses the
pilot publication boundary.

The Recall panel calls `zam_get_reviews` with `respectWorkload: true`, so
its snapshot observes the learner's total-card limit, new-card limit, sibling
settings, and `tier1-first` ordering. A learner who explicitly chooses “keep
going” supplies only the selected batch's additional-new count as a temporary
override. Immediately before a card is shown the panel calls
`zam_admit_review` and forwards the returned `attemptId` with the rating; a
card refused at that moment leaves the session instead of being counted as
shown. Every review surface — Recall panel, Mobile, `zam learn`, `zam review`,
`zam session` — treats all three refusals the same way: a sibling already
shown today, a card that stopped being due, and a token unpublished between
queue build and display each cost that one card, never the session around it.
Tier-1 binary checks render as one-tap choices and are compared locally rather
than sent to a model. Precondition, keep-going, and bonus choices use the
dedicated tools; none manufactures an FSRS rating.

In Flash mode the answer field stays hidden, tapping the question reveals the
stored answer, and the learner self-rates directly; no sampling or host message
is requested. Answer modes keep the typed-answer path and use the active
evaluator when it is routable, degrading to local comparison where necessary.
A context-bar learner change reloads the persisted mode before the next queue
is painted, so one learner's preference cannot bleed into another's session.

# Citations

- [ADR 2026-11-15 — Guided Work with Subtasks and Review](../adr/2026-11-15-guided-work-subtasks-and-review.md)
- Tests: `tests/cli/work-tools.test.ts`, `tests/cli/work-skill.test.ts`, `tests/cli/bridge-relevant-tokens.test.ts`
- Code: `src/cli/work-handlers.ts`, `skills/zam-work/SKILL.md`

- Code: `src/cli/okf/bundle.ts`, `src/cli/okf/io.ts`
- Tests: `tests/cli/okf-bundle.test.ts`, `tests/cli/okf-conformance.test.ts`, `tests/cli/okf-confinement.test.ts`

- [ADR 2026-10-14b — Formulas, Images and Spoken Text in Cards](../adr/2026-10-14b-card-formulas-images-and-spoken-text.md)
- [ADR 2026-10-08b — Corporate Deployment Baseline](../adr/2026-10-08b-corporate-deployment-baseline.md)
- [ADR 2026-08-14 — Central Learning Atoms and Identity](../adr/2026-08-14-central-learning-atoms-and-identity.md)
- [Field-test slice plan](../plans/2026-08-15-central-learning-field-test-slice.md)
- [Flashcard quality contract — PR #321](https://github.com/zam-os/zam/pull/321)
- Tests: `tests/cli/mcp.test.ts`, `tests/cli/shared-db.test.ts`, `tests/integration/bridge-serve-mode.test.ts`, `tests/cli/bridge-handlers.test.ts`, `tests/desktop/study-offers.test.ts`, `tests/desktop/learning-mode-wiring.test.ts`
- Code: `src/cli/commands/mcp.ts`, `src/kernel/scheduler/study-settings.ts`, `desktop/src/panel/recall.ts`, `desktop/src/panel/settings.ts`, `desktop/src/learning-content.ts`

- [ADR 2026-10-05 — Learning Cards from Photos and Files](../adr/2026-10-05-learning-cards-from-photos-and-files.md)
- Tests: `tests/cli/mcp-material-import.test.ts`, `tests/cli/desktop-launch.test.ts`
- Code: `src/cli/commands/mcp.ts`, `src/cli/material-import.ts`, `src/cli/material-staging.ts`, `src/cli/llm/material-prompt.ts`, `src/cli/desktop-launch.ts`, `skills/zam/SKILL.md`

- [ADR 2026-10-08 — Observation Without Content](../adr/2026-10-08-skill-learner-observation.md)
- Tests: `tests/cli/monitor-redaction.test.ts`
- Code: `src/kernel/observation/redact.ts`, `src/kernel/observation/retention.ts`, `src/kernel/observation/monitor-io.ts`

- [ADR 2026-07-06a — MCP as the Canonical Agent Transport](../adr/2026-07-06a-mcp-agent-transport-and-surfaces.md)
- [ADR 2026-07-11 — Codex and VS Code Companion Surfaces](../adr/2026-07-11-codex-and-vscode-companion-surfaces.md)
- [ADR 2026-07-16 — Companion Context Bar and Harness Affinity](../adr/2026-07-16-companion-context-and-harness-affinity.md)
- [ADR 2026-07-17 — OKF Knowledge Base](../adr/2026-07-17-okf-knowledge-base.md)
- [ADR 2026-07-17b — OKF Visualizer Panel](../adr/2026-07-17b-okf-visualizer-panel.md)
- [ADR 2026-07-18 — Knowledge-to-Learning Import](../adr/2026-07-18-okf-learning-import.md)
- [ADR 2026-07-18b — Learning Graph Scope Selectors and the Repo Scope](../adr/2026-07-18b-graph-repo-scope.md)
- [ADR 2026-10-13 — Knowledge Atlas](../adr/2026-10-13-knowledge-atlas.md) (Decision 4: hue and condition in every knowledge view)
- [ADR 2026-07-18c — OKF Import Handoff](../adr/2026-07-18c-okf-import-handoff.md)
- [ADR 2026-07-29b — OKF Freshness Radar](../adr/2026-07-29b-okf-freshness-radar.md)
- [ADR 2026-07-30 — OKF Reader Navigation and Mermaid Rendering](../adr/2026-07-30-okf-reader-navigation-and-mermaid.md)
- [ADR 2026-08-01 — Learning Progress Statistics](../adr/2026-08-01-learning-progress-stats.md)
- [ADR 2026-09-15 — Idle-Aware Study Time](../adr/2026-09-15-idle-aware-study-time.md)
- [ADR 2026-08-09b — Portable Agent Plugin Package](../adr/2026-08-09b-agent-plugin-package.md)
- [ADR 2026-10-03 — Repo Knowledge Map](../adr/2026-10-03-repo-knowledge-map.md)
- Knowledge map code: `src/cli/knowledge-map/model.ts`, `src/cli/knowledge-map/load.ts`, `src/cli/knowledge-map/guide.ts`, `src/cli/commands/knowledge-map.ts`, `docs/knowledge-map/map.schema.json`, `tests/cli/knowledge-map.test.ts`; viewer page and panel: `src/cli/knowledge-map/viewer-page.ts`, `desktop/src/panel/knowledge-map-viewer.html`, `desktop/src/panel/knowledge-map.ts`, `src/vscode-extension/protocol.ts`
- Code: `src/cli/commands/mcp.ts`, `src/cli/commands/bridge.ts`, `src/cli/commands/shared/db.ts`, `src/cli/commands/agent.ts`, `src/cli/agent-connect.ts`, `src/cli/agent-harness.ts`, `src/cli/agent-approval.ts`, `src/kernel/system/trusted-paths.ts`, `src/cli/okf/io.ts`, `src/cli/okf/freshness.ts`, `src/cli/okf-focus.ts`, `src/cli/ui-intent.ts`, `src/kernel/system/install-config.ts`, `src/kernel/analytics/progress.ts`, `src/kernel/analytics/learning-clock.ts`, `src/cli/bridge-handlers.ts` (`importOkfTokens`), `src/vscode-extension/extension.ts`, `src/vscode-extension/host.ts`, `src/vscode-extension/protocol.ts`, `src/vscode-extension/latest-task-queue.ts`, `src/copilot-extension/extension.mjs`, `desktop/src/panel/context-bar.ts`, `desktop/src/panel/display-mode.ts`, `desktop/src/panel/recall.ts`, `desktop/src/panel/graph.ts`, `desktop/src/panel/graph-layout.ts`, `src/kernel/atlas/palette.ts`, `desktop/src/panel/okf.ts`, `desktop/src/panel/okf-render.ts`, `desktop/src/panel/okf-mermaid.ts`, `desktop/src/panel/okf-panel.html`, `vite.config.panel.mts`, `plugin.json`, `mcp.json`, `skills/zam/SKILL.md`, `package.json`, `tests/cli/agent-plugin.test.ts`, `docs/AGENT_PLUGIN.md`
