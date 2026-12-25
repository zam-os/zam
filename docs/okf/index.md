---
okf_version: "0.1"
---

# ZAM Knowledge Base

Living reference knowledge for this repository in
[Open Knowledge Format](https://github.com/GoogleCloudPlatform/knowledge-catalog).
Current truth only — the *why* behind it lives in [../adr/](../adr/)
(ADR 2026-07-17). Do not edit by hand: write through the
`zam_okf_upsert` MCP tool.

## algorithm

- [FSRS-6 Scheduling](fsrs-scheduling.md) — ZAM schedules reviews with a deterministic FSRS-6 kernel, persisted same-day learning steps, a 20-day ceiling for tapped answers, per-learner workload controls, and sibling-aware queues and burial.

## architecture

- [Agent and Library Trust Model](agent-trust-model.md) — Agents and library content are untrusted, so every ZAM tool must be safe to auto-approve; files, network, the agent surface and keys each have one rule that enforces this.
- [Kernel and CLI Architecture](kernel-architecture.md) — ZAM is split into an AI-agnostic learning kernel and a thin CLI orchestration layer; all learning logic lives in the kernel, all LLM/HTTP code in the CLI.
- [Learning Content](learning-content.md) — The Learning Content page opens on Lern-Karten, three lists of tokens and cards with ZAM Academy and private-provider browsing, and Quellen shows one workspace or folder at a time.
- [Local AI Runtimes](local-ai-runtimes.md) — Local text and image generation is offered only on accelerated hardware - Foundry Local for text, Ollama for images - because CPU generation is too slow to review with; embeddings are the exception and run on any machine.
- [MCP Transport and Surfaces](mcp-surfaces.md) — zam mcp is the preferred agent transport, and the Agent Plugins package ships it with ZAM's portable skill for compatible clients.
- [Standalone Mobile Libraries](mobile-standalone-libraries.md) — ZAM Mobile runs standalone libraries, per-learner Flash or answer review, and index-backed ZAM Academy browsing on Android and iOS; pairing remains an optional multi-device upgrade.
- [Observer Privacy Model and Policy Enforcement](observer-privacy-model.md) — The machine-local screen observation switch, two-layer consent and the ObserverPolicy contract for screen capture, and how shell observation is redacted and retained.
- [Hands-Free Voice Mode](voice-mode.md) — Voice review shares one controller across device and cloud speech tiers, while Free mode on Desktop hides voice and mode switchers until With AI is enabled.

## data-model

- [Card Text Segments](card-text-segments.md) — A card's question, answer and fast-check options may be a sequence of text, formula and image segments; the plain string stays as their derived projection, formulas are allowlisted LaTeX rendered to MathML on the device and read aloud by their speech, and one write path keeps both in step.
- [Prerequisite Graph and Blocking](prerequisite-blocking.md) — Tokens form a directed prerequisite graph; blocking and unblocking of dependent cards is separate from FSRS math and coordinated atomically by the review-action kernel API.
- [Token and Card Model](token-card-model.md) — ZAM separates learning objectives, alignments, curriculum bindings, shared practice items, and each learner's personal FSRS card state.
- [Habits](habits.md) — Habits and the cleaning plan are daily, weekly and monthly routines a learner keeps beside their cards; they have their own tables, never touch FSRS, exist only in a personal library, and appear on the Today page of the phone and the Studio.

## protocol

- [Bridge CLI Protocol](bridge-protocol.md) — zam bridge is the machine-facing JSON fallback transport for agents; responses are always JSON, and the protocol types are the stable contract.
- [Local Card File Import](local-card-file-import.md) — ZAM imports basic, Cloze, image-occlusion, image, and audio cards from local APKG files, plus text cards from CSV and TSV, through a deterministic preview and atomic model-free commit.
- [Learning Cards from Photos and Files](material-import.md) — A model reads a learner's photos, PDF or typed notes itself and proposes cards; the learner decides each one as Yes, No or Bonus in one review list, and only a source link and file fingerprints are kept. An import can start at a place on the knowledge atlas.
- [Curated Open-Content Library](open-content-library.md) — ZAM exposes a Studio-first catalog of reviewed open-licensed decks whose pinned artifacts are downloaded, integrity-checked, previewed, and imported through the normal safe card-import contract.
- [Guided Work](guided-work.md) — In guided work the agent and the learner split a real task into at most nine subtasks with an owner; the learner takes the hardest ones and does them by hand, each ends with a colleague's review, and cards are recorded only at the end.
