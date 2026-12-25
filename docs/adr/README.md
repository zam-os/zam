# Architecture Decision Records

Each ADR captures one significant decision: its context, the options weighed, and
the consequences. ADRs are immutable once **Accepted** — supersede with a new ADR
rather than rewriting history.

Naming: `YYYY-MM-DD-kebab-title.md`, using the **decision date**. If two decisions
land on the same day, disambiguate with a chronological letter suffix
(`YYYY-MM-DDa-…`, `YYYY-MM-DDb-…`). The filename date is canonical and never
changes; git history records edits.
Status: `Draft` → `Proposed` → `Accepted` → `Implemented` (or `Partially implemented`) → (`Deprecated` | `Superseded by a later ADR`).

| Date | Title | Status |
|------|-------|--------|
| [2026-03-23](2026-03-23-kernel-and-shell-observation.md) | Kernel and Shell Observation | Implemented |
| [2026-03-26](2026-03-26-personal-workflow-foundations.md) | Personal Workflow Foundations | Implemented |
| [2026-03-27](2026-03-27-stabilization-and-workflow-integrity.md) | Stabilization and Workflow Integrity | Implemented |
| [2026-05-30a](2026-05-30a-standalone-learning-session.md) | Standalone Learning Session | Implemented |
| [2026-05-30b](2026-05-30b-hardware-setup-and-agent-distribution.md) | Hardware Setup and Agent Distribution | Implemented |
| [2026-05-31a](2026-05-31a-locale-aware-active-recall.md) | Locale-Aware Active Recall | Implemented |
| [2026-05-31b](2026-05-31b-tauri-active-recall-studio.md) | Tauri Active-Recall Studio | Implemented |
| [2026-06-07](2026-06-07-release-hardening.md) | Release Hardening | Implemented |
| [2026-06-09](2026-06-09-async-database-providers.md) | Async Database Providers | Implemented |
| [2026-06-13a](2026-06-13a-automatic-session-synthesis.md) | Automatic Session Synthesis | Implemented |
| [2026-06-13b](2026-06-13b-approachable-setup-and-self-update.md) | Approachable Setup and Self-Update | Partially implemented |
| [2026-06-15](2026-06-15-kernel-polish-and-performance.md) | Kernel Polish and Performance | Implemented |
| [2026-06-20](2026-06-20-observer-permission-model.md) | Configurable Observer permission model (`ObserverPolicy`) and two-layer consent | Accepted |
| [2026-06-21](2026-06-21-code-signing-and-trusted-installers.md) | Code Signing and Trusted Installers | Partially implemented — macOS done, Windows open |
| [2026-06-22](2026-06-22-screen-recording-observer.md) | Screen Recording Observer and Local/Cloud Vision Fallbacks | Proposed |
| [2026-06-23](2026-06-23-pluggable-providers-and-agent-harnesses.md) | Pluggable AI Providers, Agent Harnesses, and Approachable UI Setup | Proposed |
| [2026-06-25a](2026-06-25a-machine-local-llm-role-configuration.md) | Machine-local LLM Role Configuration | Superseded by 2026-07-12 |
| [2026-06-25b](2026-06-25b-visible-ai-status-in-studio.md) | Visible AI Status in the Studio | Proposed |
| [2026-06-25c](2026-06-25c-flexible-zam-workspaces-and-skill-wiring.md) | Flexible ZAM Workspaces and Skill Wiring | Proposed |
| [2026-06-27](2026-06-27-recall-session-llm-pipeline.md) | Recall-Session LLM Pipeline (Prompt Cache & Prefetch) | Proposed |
| [2026-06-30](2026-06-30-learning-content-studio.md) | Learning Content Studio | Implemented |
| [2026-07-02](2026-07-02-lehrplanplus-import-wizard.md) | LehrplanPLUS Curriculum Import Wizard | Superseded by 2026-11-22 |
| [2026-07-03](2026-07-03-rag-semantic-token-search.md) | RAG / Semantic Token Search on a Self-Hosted, No-License-Cost Store | Partially implemented |
| [2026-07-04](2026-07-04-hierarchical-domain-ontology-and-token-identity.md) | Hierarchical Domain Ontology and Composite Token Identity | Draft |
| [2026-07-04](2026-07-04-human-friendly-titles-and-prefixed-domains.md) | Human-friendly Titles and Prefixed Domains for the Knowledge Graph | Implemented |
| [2026-07-04](2026-07-04-knowledge-contexts.md) | Knowledge Contexts: Work, School, Private | Implemented |
| [2026-07-04](2026-07-04-multi-learner-shared-knowledge.md) | Closed-Group Learning Library: Curation, Privacy and Deployment | Accepted — Phase E scope and ordering amended by 2026-07-26b; Deployment B amended by 2026-09-04 |
| [2026-07-06a](2026-07-06a-mcp-agent-transport-and-surfaces.md) | MCP as the Canonical Agent Transport (and the Surface Topology Around It) | Partially implemented |
| [2026-07-06b](2026-07-06b-checkpointed-review-dialogue.md) | Checkpointed Review Dialogue | Implemented — [2026-10-21](2026-10-21-socratic-scaffolded-hints.md) proposes prepared hints as an exception to Decision 2 |
| [2026-07-07](2026-07-07-resilient-self-update-and-dependency-isolation.md) | Resilient Self-Update and Dependency-Failure Isolation | Implemented |
| [2026-07-08](2026-07-08-multilingual-windows-installer.md) | Multilingual Windows Installer | Implemented |
| [2026-07-10](2026-07-10-recall-card-ux.md) | Recall Card UX — Adaptive Button, Finish/Summary, Domain Focus | Implemented |
| [2026-07-11](2026-07-11-codex-and-vscode-companion-surfaces.md) | Codex and VS Code Companion Surfaces | Accepted |
| [2026-07-12](2026-07-12-unified-capability-model-registry.md) | Unified Capability-Based Model Registry | Implemented |
| [2026-07-12a](2026-07-12a-agent-backed-ai-provider.md) | Agent-Backed AI Provider (Third Path Beside Local and Cloud) | Accepted |
| [2026-07-16](2026-07-16-companion-context-and-harness-affinity.md) | Companion Context Bar and Harness Affinity | Implemented |
| [2026-07-16b](2026-07-16b-in-recall-card-management.md) | In-Recall Card Management: Stop, Fix, and Remove | Implemented |
| [2026-07-17](2026-07-17-okf-knowledge-base.md) | OKF Knowledge Base — Living Repo Knowledge as Learning Sources | Implemented |
| [2026-07-17b](2026-07-17b-okf-visualizer-panel.md) | OKF Visualizer Panel (MCP App) | Implemented |
| [2026-07-18](2026-07-18-okf-learning-import.md) | Knowledge-to-Learning Import (OKF Articles → Learning Tokens) | Implemented |
| [2026-07-18b](2026-07-18b-graph-repo-scope.md) | Learning Graph Scope Selectors and the Repo Scope | Implemented |
| [2026-07-18c](2026-07-18c-okf-import-handoff.md) | OKF Import Handoff — Chat Delivery and the Focused-Article State | Implemented |
| [2026-07-21](2026-07-21-android-companion-tauri-shell.md) | Android Companion: Tauri 2 Shell with Kernel-in-WebView | Accepted — offline-sync product goal superseded by 2026-07-23, daily reminder amended by 2026-12-22 |
| [2026-07-23](2026-07-23-online-only-server-db-and-mobile-gating.md) | Online-Only Server Database, Mobile Gating, and Cloud Config in the DB | Accepted |
| [2026-07-24](2026-07-24-first-run-onboarding.md) | First-Run Onboarding: Personas, Goal-Driven Import, Cloud LLM Connect, and Agent Choice | Accepted — §3 superseded by 2026-10-14; §5 and §7 amended by 2026-10-12 |
| [2026-07-25](2026-07-25-shared-curated-learning-content.md) | Shared Curated Learning Content — Create Once, Improve Continuously, Serve Many | Accepted; clarified |
| [2026-07-26](2026-07-26-ipados-companion-target.md) | iPadOS Companion: Second Mobile Target on the Existing Tauri Shell | Accepted — installs on hardware; pairing not yet proven on a device; reminder text amended by 2026-12-22 |
| [2026-07-26b](2026-07-26b-central-curriculum-content-service.md) | Central Curriculum Content Service: Content Only, Pulled Forward | Accepted |
| [2026-07-27](2026-07-27-macos-notarization.md) | macOS Distribution: Developer ID Notarization, Not the Mac App Store | Accepted — verified on a local notarized build |
| [2026-07-29](2026-07-29-native-host-answering-route.md) | Name and Show the Surrounding Host as an Answering Route | Proposed |
| [2026-07-29b](2026-07-29b-okf-freshness-radar.md) | OKF Freshness Radar | Implemented |
| [2026-07-30](2026-07-30-okf-reader-navigation-and-mermaid.md) | OKF Reader Navigation and Mermaid Rendering | Implemented |
| [2026-07-30b](2026-07-30b-credential-secret-backends.md) | Credential Secret Backends — Vault References, Bitwarden First | Implemented |
| [2026-07-31](2026-07-31-cross-platform-voice-mode.md) | Cross-Platform Voice Mode: Device-First Speech with a Costed Cloud Tier | Accepted — macOS engine validated; Windows and iOS await device verification |
| [2026-08-01](2026-08-01-learning-progress-stats.md) | Learning Progress Statistics | Accepted |
| [2026-08-02](2026-08-02-foundry-local-and-hardware-classification.md) | Local Generation Only on Accelerated Hardware: Foundry for Text, Ollama for Images | Accepted — NPU and discrete-GPU paths await hardware verification |
| [2026-08-08](2026-08-08-ios-standalone-app.md) | ZAM on iPadOS Is a Standalone App, Not a Companion | Accepted — first run, library and AI connect verified on simulator; server-database upgrade awaits a live Turso test |
| [2026-08-08b](2026-08-08b-ios-information-architecture.md) | iOS Information Architecture and Design System | Accepted — name of the first tab amended by 2026-12-22 |
| [2026-08-09](2026-08-09-free-offline-learning-and-anki-interoperability.md) | Free Offline Learning and Anki Interoperability | Accepted |
| [2026-08-09b](2026-08-09b-agent-plugin-package.md) | Portable Agent Plugin Package | Implemented |
| [2026-08-09c](2026-08-09c-on-device-ai-preference.md) | On-Device AI Across Capabilities: One Preference, Honest Tiers | Accepted |
| [2026-08-14](2026-08-14-central-learning-atoms-and-identity.md) | Five-Object Learning Model and Reactive Scheduling | Accepted — finalised for field-test architecture; Decision 10 fallback superseded by 2026-11-22 |
| [2026-08-14b](2026-08-14b-published-atom-identity-and-alignment.md) | Published Atom Identity and Alignment Semantics | Accepted — staged pilot and publication boundaries |
| [2026-09-04](2026-09-04-team-library-postgres-entra-pilot.md) | Team Learning Library on Managed PostgreSQL: Entra Identity, Per-Learner Roles, and a ZAM-Only Server | Proposed |
| [2026-09-08](2026-09-08-answer-points-and-score-based-rating.md) | Answer Points and Score-Based Rating | Implemented |
| [2026-09-13](2026-09-13-model-capabilities-are-detected.md) | Model Capabilities Are Detected, Not Chosen — video splits from image | Accepted |
| [2026-09-15](2026-09-15-idle-aware-study-time.md) | Idle-Aware Study Time and Immediate Busy After Rating | Accepted |
| [2026-09-27](2026-09-27-choice-and-auto-learning-modes.md) | Choice and Auto Learning Modes | Implemented |
| [2026-10-02](2026-10-02-library-topics.md) | Library Topics: Starting on the Content a Library Already Holds | Accepted — phase 1 implemented |
| [2026-10-03](2026-10-03-repo-knowledge-map.md) | Repo Knowledge Map: An Alpha Feature with Swappable Views | Accepted — alpha implemented; JSON-LD and C4 added; viewer page and panel added |
| [2026-10-05](2026-10-05-learning-cards-from-photos-and-files.md) | Learning Cards from Photos and Files: The Model Reads the Page | Partially implemented — both paths, review list, Bonus and Mobile shipped; MCP Apps panel and per-import bonus line open |
| [2026-10-08](2026-10-08-skill-learner-observation.md) | Observation Without Content: Skill-Learner Evidence Replaces the In-House Screen Observer | Proposed |
| [2026-10-08b](2026-10-08b-corporate-deployment-baseline.md) | Corporate Deployment Baseline: Agents and Shared Content Are Untrusted | Proposed |
| [2026-10-10](2026-10-10-learning-content-sources.md) | Learning Content: Cards and Sources | Implemented |
| [2026-10-12](2026-10-12-learning-without-ai-and-parked-free-trial.md) | Learning Without AI as a Chosen Path, and a Free Trial Path Parked Until a Model Qualifies | Partially implemented — Part A shipped in #483; Part B parked |
| [2026-10-13](2026-10-13-knowledge-atlas.md) | Knowledge Atlas: A Zoomable Map of What You Know | Proposed |
| [2026-10-14](2026-10-14-topic-import-and-source-provenance.md) | Topic Import, and Where a Unit's Knowledge Comes From | Proposed |
| [2026-10-14b](2026-10-14b-card-formulas-images-and-spoken-text.md) | Card Text Beyond Plain Strings: Formulas, Images and Spoken Text | Partially implemented — built; owner checks, the math font and SVG rasterising open |
| [2026-10-19](2026-10-19-zam-academy-cells.md) | ZAM Academy: Cells from academy.zam-os.org, One-Click Enrolment, Links Back to the Lesson | Implemented — PR #419; Decisions 4–5 amended by 2026-11-22 |
| [2026-10-21](2026-10-21-socratic-scaffolded-hints.md) | Socratic Scaffolded Hints in Recall: Preserving Retrieval Before the Reveal | Proposed |
| [2026-11-15](2026-11-15-guided-work-subtasks-and-review.md) | Guided Work: Subtasks with an Owner, Evidence from the Result, and a Colleague's Review | Accepted |
| [2026-11-21](2026-11-21-diagnosed-foundation-gaps.md) | Diagnosed Foundation Gaps: The Evaluator Names a Missing Prerequisite, the Learner Pulls It Forward | Accepted — Decision 7 implemented in #495 |
| [2026-11-22](2026-11-22-academy-index-browser-and-wizard-removal.md) | ZAM Academy Index Browser and Removal of the Curriculum Wizard | Implemented — PR #496 |
| [2026-11-25](2026-11-25-private-academy-providers.md) | Private Academy Providers: Packages Behind a Login, Enrolled Like the ZAM Academy | Implemented — PR #500; live check run, lesson sign-in and „Fehler melden“ open |
| [2026-12-03](2026-12-03-learning-paths-and-shared-knowledge.md) | Learning Paths from Onboarded Packages, Shared Knowledge Elements and Curriculum Versions | Proposed |
| [2026-12-22](2026-12-22-habit-tracker.md) | Habit Tracker: A Few Daily Habits Beside the Cards | Accepted — implemented; the check on a phone is open |
| [2026-12-25](2026-12-25-cleaning-plan.md) | Cleaning Plan: Weekly and Monthly Chores Beside the Daily Habits | Accepted — implemented; the check on a phone is open |
