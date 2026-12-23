import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { HABITS_DE, HABITS_EN } from "../../desktop/src/habits/habits-texts.js";
import { TRANSLATION_PACKS } from "../../desktop/src/i18n.js";
import {
  CONTENT_PATHS,
  FREE_CONTENT_PATHS,
  ONBOARDING_CHECKLIST_ITEMS,
} from "../../desktop/src/onboarding.js";
import { AGENT_OFFERS } from "../../src/cli/agent-offers.js";
import { PERSONA_DESCRIPTORS } from "../../src/kernel/index.js";

const ISSUE_97_KEYS = [
  "lbl_delete",
  "lbl_proposal_number",
  "lbl_foundational_proposal_number",
  "lbl_foundation_existing_badge",
  "lbl_foundation_new_badge",
  "lbl_include",
  "lbl_err_analyze_source_first",
  "lbl_err_min_split_proposals",
  "lbl_err_select_foundation",
  "lbl_err_enter_path_or_url",
  "lbl_analyzing_source",
  "lbl_err_analysis_failed",
  "lbl_err_analysis_prefix",
  "lbl_err_concept_required",
  "lbl_err_category_required",
  "lbl_err_import_context_required",
  "lbl_err_original_context_required",
] as const;

const WIZARD_KEYS = [
  "btn_curriculum_wizard",
  "lbl_curriculum_wizard_title",
  "wizard_step_country",
  "wizard_step_region",
  "wizard_step_schoolType",
  "wizard_step_grade",
  "wizard_step_subject",
  "wizard_step_track",
  "wizard_step_topic",
  "wizard_btn_back",
  "wizard_btn_next",
  "wizard_no_options",
  "wizard_err_select_option",
  "wizard_err_no_topics",
  "wizard_topic_scope_note",
  "wizard_resume_prompt",
  "wizard_btn_resume",
  "wizard_btn_restart",
  "lbl_curriculum_wizard_loading",
  "wizard_hours",
  "lbl_curriculum_wizard_progress_status",
  "lbl_curriculum_wizard_progress_detail",
  "lbl_curriculum_wizard_progress_detail_local",
  "wizard_import_extracting",
  "wizard_import_generating",
  "wizard_import_step",
  "wizard_import_saving",
  "wizard_import_saving_count",
  "wizard_import_saving_topic",
  "wizard_import_fallback",
  "wizard_import_partial_success",
  "wizard_import_timeout",
  "wizard_import_llm_timeout_local",
  "wizard_import_cloud_hint",
  "wizard_import_checking_status",
  "wizard_import_skipping",
  "wizard_import_all_skipped",
  "wizard_import_skipped_summary",
  "wizard_btn_select_all_cards",
  "wizard_btn_deselect_all_cards",
  "wizard_card_selection_count",
  "wizard_import_elapsed",
] as const;

const DATABASE_SETTINGS_KEYS = [
  "settings_database",
  "settings_learning_profile",
  "database_checking",
  "database_status_local",
  "database_status_turso",
  "database_status_error",
  "database_detail",
  "database_no_profile",
  "database_profile_option",
  "database_profile_switch_confirm",
  "database_profile_switched",
  "database_refresh",
  "server_db_title",
  "server_db_help",
  "server_db_url",
  "server_db_token",
  "server_db_url_ph",
  "server_db_token_ph",
  "server_db_connect",
  "server_db_checking",
  "server_db_local_only",
  "server_db_active",
  "server_db_connecting",
  "server_db_connected",
  "server_db_fields_required",
  "server_db_error",
  "server_db_pair_blocked",
] as const;

const QUESTION_WAIT_KEYS = [
  "lbl_question_wait_warn",
  "btn_question_use_saved",
] as const;

const KNOWLEDGE_CONTEXT_KEYS = [
  "settings_context_title",
  "settings_context_help",
  "settings_context_label",
  "wizard_context_label",
  "lbl_all_contexts",
  "lbl_no_context_default",
  "lbl_no_context_assignment",
] as const;

const STUDIO_LAYOUT_KEYS = ["content_subtitle"] as const;

const DRAFT_PUBLISH_KEYS = [
  "lbl_card_status_draft",
  "btn_publish_card",
  "lbl_publish_ready",
  "lbl_publish_blocked",
  "lbl_published_toast",
  "lbl_err_question_required",
] as const;

const DISCUSSION_KEYS = [
  "placeholder_discussion",
  "btn_discussion_send",
  "discussion_error",
] as const;

const STUDY_BUSY_KEYS = [
  "lbl_study_busy_saving",
  "lbl_study_busy_next",
] as const;

const AGENT_CONNECT_KEYS = [
  "settings_agents_title",
  "settings_agents_help",
  "btn_agents_connect_all",
  "btn_agent_connect",
  "agent_status_loading",
  "agent_status_not_installed",
  "agent_status_installed",
  "agent_status_connected",
  "agent_connect_running",
  "agent_connect_done",
  "agent_connect_none",
  "agent_connect_error",
  "agent_connect_status",
  "agent_connect_not_run",
  "agent_connect_success",
  "agent_connect_failed",
] as const;

// Companion context bar (ADR 2026-07-16, 0.11.0 Phase 4): shared component
// mounted by recall.ts/graph.ts/settings.ts/panel.ts (desktop/src/panel/
// context-bar.ts). "Agent"/"User" pill labels, confirm-dialog copy, and the
// evaluator/learner status strings all route through t()/tf() as of this
// audit — this group guards them the same way ISSUE_97_KEYS guards the
// Learning Content Studio strings above.
const CONTEXTBAR_KEYS = [
  "lbl_contextbar_agent",
  "lbl_contextbar_user",
  "contextbar_user_session_suffix",
  "contextbar_user_unresolved",
  "contextbar_user_title_session",
  "contextbar_user_title_manual",
  "contextbar_user_title_persisted",
  "contextbar_user_title_default",
  "contextbar_agent_unavailable_fmt",
  "contextbar_quick_mode",
  "contextbar_select_profile_placeholder",
  "contextbar_no_learner",
  "contextbar_evaluator_unavailable_fmt",
  "contextbar_refresh_title",
  "contextbar_expand",
  "contextbar_collapse",
  "btn_contextbar_discard_switch",
  "contextbar_confirm_switch_user",
  "contextbar_confirm_switch_agent",
  "panel_host_unknown",
  "panel_host_none",
  "panel_host_no_server_tools",
  "panel_tool_call_timeout",
  "panel_tool_call_fallback",
  "panel_recall_call_fallback",
] as const;

// OKF visualizer panel + 2D graph panel chrome (issue #191): okf.ts shipped
// 0.13.0–0.16.0 with every user-facing string hard-coded in German and
// graph.ts kept a few stragglers; both route through t()/tf() now. This
// group guards them across all packs the same way CONTEXTBAR_KEYS guards
// the shared bar. (The agent-facing importInstruction() text is deliberately
// English for the model and stays out of the i18n layer.)
const OKF_PANEL_KEYS = [
  "okf_view_reader",
  "okf_view_graph",
  "okf_view_log",
  "okf_search_placeholder",
  "okf_article_count_one",
  "okf_article_count_many",
  "okf_load_failed_title",
  "okf_no_matches",
  "okf_no_articles",
  "okf_untyped_group",
  "okf_bundle_not_found_title",
  "okf_bundle_empty_at_dir",
  "okf_bundle_prompt",
  "okf_bundle_path_placeholder",
  "okf_bundle_open",
  "okf_bundle_valid_but_empty",
  "okf_resource_link",
  "okf_link_open_failed",
  "okf_mermaid_diagram",
  "okf_mermaid_failed",
  "okf_copy",
  "okf_copied",
  "okf_copy_failed",
  "okf_import_button",
  "okf_import_handed_off",
  "okf_import_no_chat",
  "okf_reader_empty_title",
  "okf_reader_empty_sub",
  "okf_article_load_failed",
  "okf_loading",
  "okf_back_to_article",
  "okf_citation_loading",
  "okf_citation_unavailable",
  "okf_citation_open_full",
  "okf_graph_loading",
  "okf_graph_empty_title",
  "okf_graph_empty_sub",
  "okf_legend_article",
  "okf_legend_citation",
  "okf_graph_aria",
  "okf_log_empty_title",
  "okf_log_empty_sub",
] as const;

const GRAPH_PANEL_KEYS = [
  "graph_no_focus_title",
  "graph_no_focus_sub",
  "graph_load_failed",
  "graph_scope_empty_title",
  "graph_scope_empty_sub",
  "graph_scope_repo_pill_title",
  "graph_scope_all",
  "graph_scope_all_title",
  "graph_token_count_one",
  "graph_token_count_many",
  "graph_domain_all",
  "graph_domain_all_title",
  "graph_domain_group_title",
  "graph_domain_pill_title",
  "graph_scope_empty_list",
  "graph_aria_centered",
] as const;

const SETTINGS_PANEL_KEYS = [
  "settings_section_recall",
  "settings_recall_loading",
  "learning_mode_label",
  "learning_mode_flash",
  "learning_mode_answer_feedback",
  "learning_mode_answer_variation",
  "learning_mode_hint",
  "study_voice_timeout",
  "recall_quick_setting",
  "recall_quick_setting_hint",
  "settings_workspace_title",
  "settings_context_title",
  "settings_database",
  "settings_section_backup",
  "settings_section_update",
] as const;

const NATIVE_SETTINGS_KEYS = [
  "settings_mode_label",
  "settings_mode_simple",
  "settings_mode_advanced",
  "settings_mode_simple_help",
  "settings_mode_advanced_help",
  "settings_learning_title",
  "settings_learning_help",
  "study_learning_saved",
  "study_learning_load_failed",
] as const;

const LEARNING_MODE_SHARED_KEYS = [
  "study_learning_failed",
  "learning_mode_switch_flash",
  "learning_mode_switch_feedback",
  "learning_mode_switch_to_feedback",
  "learning_mode_switch_to_flash",
] as const;

const REQUIRED_KEYS = [
  ...ISSUE_97_KEYS,
  ...WIZARD_KEYS,
  ...DATABASE_SETTINGS_KEYS,
  ...QUESTION_WAIT_KEYS,
  ...KNOWLEDGE_CONTEXT_KEYS,
  ...STUDIO_LAYOUT_KEYS,
  ...DRAFT_PUBLISH_KEYS,
  ...DISCUSSION_KEYS,
  ...STUDY_BUSY_KEYS,
  ...AGENT_CONNECT_KEYS,
  ...CONTEXTBAR_KEYS,
  ...OKF_PANEL_KEYS,
  ...GRAPH_PANEL_KEYS,
  ...SETTINGS_PANEL_KEYS,
  ...NATIVE_SETTINGS_KEYS,
  ...LEARNING_MODE_SHARED_KEYS,
];

// Keys used somewhere under desktop/src via t()/tf() that predate this
// audit and are still missing from the es/fr/pt/zh/ja packs (they fall back
// to English at render time — main.ts's "repair" self-heal notices and one
// update-check status line). Pre-existing gaps out of scope for the
// context-bar i18n audit; tracked here explicitly rather than silently
// passed over, so the exhaustive scan below doesn't mask *new* regressions
// while still not churning unrelated strings.
const PRE_EXISTING_FALLBACK_KEYS = new Set([
  // Clickable web sources and the Academy list (ADR 2026-10-19 D5, D6). en/de shipped; es/fr/pt/zh/ja
  // await native pack review (see i18n pack backlog).
  "source_open_lesson",
  "source_open",
  // The Academy lesson after a missed card (zam-os/zam#438).
  "academy_practice_title",
  "academy_practice_body",
  "academy_practice_open",
  "academy_practice_next",
  "academy_menu",
  "academy_title",
  "academy_intro",
  "academy_loading",
  "academy_offline",
  "academy_offline_short",
  "academy_empty",
  "academy_error",
  "academy_close",
  "academy_row_meta",
  "academy_preview",
  "academy_practise",
  "academy_take",
  "academy_taken",
  "academy_taking",
  "academy_taken_result",
  "academy_taken_other_version",
  "academy_check_update",
  "academy_update_to",
  "academy_updating",
  "academy_updated",
  "academy_up_to_date",
  "academy_search_label",
  "academy_search_placeholder",
  "academy_view_label",
  "academy_view_stages",
  "academy_view_list",
  "academy_lens_label",
  "academy_lens_school",
  "academy_lens_world",
  "academy_school_filter_label",
  "academy_grade_filter_label",
  "academy_subject_filter_label",
  "academy_all_schools",
  "academy_all_grades",
  "academy_all_subjects",
  "academy_all_areas",
  "academy_school_independent",
  "academy_grade_single",
  "academy_grade_range",
  "academy_grade_cross",
  "academy_other_bucket",
  "academy_back",
  "academy_breadcrumb_label",
  "academy_stage_grade_hint",
  "academy_stage_area_hint",
  "academy_stage_subject_hint",
  "academy_stage_packages_hint",
  "academy_pkg_count_one",
  "academy_pkg_count_many",
  "academy_taken_count",
  "academy_lessons_count",
  "academy_no_matches",
  "academy_reset_filters",
  "academy_search_all_schools",
  "academy_search_without_filters",
  "academy_results_count_one",
  "academy_results_count_many",
  "academy_summary_total",
  "academy_summary_held",
  "academy_combination_note",
  // Knowledge atlas alpha (ADR 2026-10-13). en/de shipped; es/fr/pt/zh/ja
  // await native pack review (see i18n pack backlog).
  "nav_atlas",
  "btn_open_atlas",
  "graph3d_settings_title",
  "graph3d_settings_help",
  "graph3d_settings_toggle",
  "graph3d_settings_toggle_help",
  "graph3d_settings_on",
  "graph3d_settings_off",
  "graph3d_settings_failed",
  "atlas_lens_label",
  "atlas_lens_weltwissen",
  "atlas_lens_schule",
  "atlas_lens_leben",
  "atlas_lens_produkte",
  "atlas_lens_unternehmen",
  "atlas_planet_welt",
  "atlas_planet_firma",
  "atlas_planet_privat",
  "atlas_thread_voraussetzung",
  "atlas_thread_nutzt",
  "atlas_thread_schnittstelle",
  "atlas_thread_ist-ein",
  "atlas_thread_verbindung",
  "atlas_threads_nutzt_out",
  "atlas_threads_nutzt_in",
  "atlas_threads_schnittstelle_out",
  "atlas_threads_schnittstelle_in",
  "atlas_threads_ist-ein_out",
  "atlas_threads_ist-ein_in",
  "atlas_threads_verbindung_out",
  "atlas_thread_add",
  "atlas_thread_pick",
  "atlas_thread_new",
  "atlas_thread_kind_label",
  "atlas_thread_sentence_voraussetzung",
  "atlas_thread_sentence_nutzt",
  "atlas_thread_sentence_schnittstelle",
  "atlas_thread_sentence_ist-ein",
  "atlas_thread_sentence_verbindung",
  "atlas_thread_swap",
  "atlas_thread_note_label",
  "atlas_thread_save",
  "atlas_thread_saved",
  "atlas_thread_failed",
  "atlas_thread_yours",
  "atlas_thread_note",
  "atlas_thread_remove",
  "atlas_thread_remove_named",
  "atlas_thread_removed",
  "atlas_thread_remove_failed",
  "atlas_portal_entry",
  "atlas_portal_hint",
  "atlas_portal_missing",
  "atlas_move_to_welt",
  "atlas_move_to_privat",
  "atlas_move_to_firma",
  "atlas_move_hint_welt",
  "atlas_move_hint_own",
  "atlas_busy_moving",
  "atlas_moved",
  "atlas_move_failed",
  "read_up",
  "read_up_source_hint",
  "read_up_search_hint",
  "atlas_curation_stale",
  "atlas_curation_stale_source",
  "atlas_curation_proposal",
  "atlas_curation_accept",
  "atlas_curation_accept_hint",
  "atlas_curation_reject",
  "atlas_curation_failed",
  "material_kind_label",
  "material_kind_hint",
  "material_kind_welt",
  "material_kind_firma",
  "material_kind_privat",
  "topic_protected",
  "atlas_breadcrumb",
  "atlas_home",
  "atlas_home_hint",
  "atlas_threads_all",
  "atlas_threads_selection",
  "atlas_threads_off",
  "atlas_threads_hint",
  "atlas_show_outline",
  "atlas_show_map",
  "atlas_search_placeholder",
  "atlas_search_label",
  "atlas_search_none",
  "atlas_panel_label",
  "atlas_panel_close",
  "atlas_loading",
  "atlas_busy_lens",
  "atlas_busy_reading",
  "atlas_busy_settling",
  "atlas_busy_drawing",
  "atlas_busy_installing",
  "atlas_emblem_label",
  "atlas_emblem_none",
  "atlas_emblem_source_personal",
  "atlas_emblem_source_shared",
  "atlas_emblem_source_seed",
  "atlas_emblem_source_borrowed",
  "atlas_emblem_draw",
  "atlas_emblem_redraw",
  "atlas_emblem_drawing",
  "atlas_emblem_glyph",
  "atlas_emblem_glyph_label",
  "atlas_emblem_glyph_save",
  "atlas_emblem_clear",
  "atlas_emblem_failed",
  "atlas_emblem_draw_failed",
  "atlas_emblem_no_model",
  "atlas_load_failed",
  "atlas_empty",
  "atlas_provisional",
  "atlas_canvas_label",
  "atlas_focus_level",
  "atlas_units",
  "atlas_due_count",
  "atlas_no_cards",
  "atlas_unit_count",
  "atlas_card_count",
  "atlas_own_unit",
  "atlas_own_unit_note",
  "atlas_unit_kicker",
  "atlas_builds_on",
  "atlas_foundation_for",
  "atlas_none",
  "atlas_review",
  "atlas_review_none",
  "atlas_review_new_today",
  "atlas_review_elsewhere",
  "atlas_review_practice_hint",
  "atlas_review_too_big",
  "atlas_review_nothing_title",
  "atlas_review_nothing_body",
  "atlas_practice_offer_body",
  "atlas_practice_start",
  "atlas_set_home",
  "atlas_is_home",
  "atlas_home_failed",
  "atlas_drift",
  "atlas_more",
  "atlas_back_to_map",
  "atlas_show_new",
  "atlas_show_new_hint",
  "atlas_import_here",
  "atlas_take",
  "atlas_take_region_hint",
  "atlas_in_reach_note",
  "atlas_variant_instead_of",
  "atlas_variant_undo",
  "atlas_variant_offer",
  "atlas_variant_take",
  "atlas_taken",
  "atlas_take_failed",
  "atlas_variant_failed",
  "atlas_import_title",
  "atlas_import_at",
  "atlas_import_curriculum",
  "atlas_import_topic",
  "atlas_import_topic_help",
  "atlas_import_topic_open",
  "topic_place_line",
  "topic_place_failed",
  "atlas_move_held",
  "atlas_thread_also_shared",
  "atlas_import_material",
  "atlas_import_material_help",
  "atlas_import_material_open",
  "atlas_import_enrolled",
  "atlas_import_enrol",
  "atlas_import_no_cells",
  "atlas_import_wizard",
  "atlas_import_enrolling",
  "atlas_import_enrolled_cards",
  "atlas_import_failed",
  "material_review_place",
  "material_review_instead_of",
  "material_start_request_place",
  "material_start_place",
  "material_notes_title",
  "material_notes_placeholder",
  "material_notes_analyze",
  "material_notes_sent_to",
  "material_notes_no_model",
  "material_notes_running",
  "material_busy_status",
  // Today view, sidebar, Learning Content import menu and the Quellen
  // reader dialog of the Studio redesign. en/de shipped;
  // es/fr/pt/zh/ja await native pack review (see i18n pack backlog).
  "nav_graph",
  "dashboard_due_headline",
  "dashboard_due_headline_one",
  "dashboard_new_headline",
  "dashboard_new_headline_one",
  "dashboard_mixed_headline",
  "reveal_answer",
  "reveal_topic",
  "dashboard_due_none",
  "dashboard_due_minutes",
  "dashboard_week_title",
  "dashboard_week_empty",
  "dashboard_week_chart_label",
  "content_import_menu",
  "topic_import_close",
  "content_source_reader_close",
  // Observation retention row in Settings → Data (ADR 2026-10-08 R6). en/de
  // shipped; es/fr/pt/zh/ja await native pack review (see i18n pack backlog).
  "settings_observation_logs",
  "observation_logs_status",
  "btn_observation_logs_delete",
  "observation_logs_delete_confirm",
  "observation_logs_deleted",
  "observation_logs_delete_failed",
  // Trusted folders in Settings → Data (ADR 2026-10-08b D1); same status.
  "settings_trusted_folders",
  "trusted_folders_help",
  "trusted_folders_none",
  "trusted_folders_suggestion",
  "btn_trusted_folders_add_suggested",
  "btn_trusted_folder_add",
  "btn_trusted_folder_remove",
  "trusted_folder_pick",
  "trusted_folder_failed",
  // Keys follow endpoints and key sync in Settings → AI (ADR 2026-10-08b
  // D5); same status.
  "model_status_endpoint_changed",
  "model_endpoint_changed_note",
  "model_btn_confirm_endpoint",
  "model_key_sync",
  "model_key_moves_with_url",
  "boot_fix_db",
  // Central learning path field-test surface (cell selection, precondition
  // self-assessment, keep-going, bonus offer). English and German are the
  // reference pair; the other packs fall back until native review. These
  // strings were machine-filled into es/fr/pt/zh/ja on the first pass and
  // removed again — a learner-facing offer that has to be read exactly right
  // ("not homework, just an offer") is the wrong place for a machine draft.
  "lbl_bundled_cells_title",
  "lbl_bundled_cells_desc",
  "btn_bundled_cells",
  "btn_enrol_cell",
  "lbl_cell_atom_count",
  "lbl_cell_enrolled",
  "lbl_precondition_title",
  "lbl_precondition_body",
  "btn_precondition_known",
  "btn_precondition_learn",
  "lbl_keep_going_title",
  "lbl_keep_going_body",
  "btn_keep_going",
  "btn_session_done",
  "lbl_bonus_title",
  "lbl_bonus_body",
  "btn_bonus_accept",
  "btn_bonus_skip",
  // Cell precedence offer inside the curriculum wizard (ADR 2026-08-14
  // Decision 10). Same reason: en/de are the reference pair.
  "wizard_cell_offer_title",
  "wizard_cell_offer_body",
  // Foundry Local setup ships English/German in this change; the remaining
  // locale packs deliberately fall back to English until native review.
  "foundry_local_title",
  "foundry_local_help",
  "foundry_local_text",
  "foundry_local_setup_text",
  "foundry_local_setup_working",
  "foundry_local_setup_done",
  "foundry_local_setup_failed",
  "local_ai_no_accelerator",
  "foundry_local_checking",
  "foundry_local_not_installed",
  "foundry_local_installed",
  "foundry_local_ready",
  "foundry_local_status_error",
  "foundry_local_model_unavailable",
  "local_vision_title",
  "local_vision_help",
  "local_vision_enable",
  "local_vision_get_ollama",
  "local_vision_checking",
  "local_vision_ready",
  "local_vision_needs_ollama",
  "local_vision_start_ollama",
  "local_vision_model_missing",
  "local_vision_not_enabled",
  "local_vision_working",
  "local_vision_enabled",
  "local_vision_error",
  "local_embedding_title",
  "local_embedding_help",
  "local_embedding_enable",
  "local_embedding_get_ollama",
  "local_embedding_checking",
  "local_embedding_ready",
  "local_embedding_needs_ollama",
  "local_embedding_start_ollama",
  "local_embedding_model_missing",
  "local_embedding_not_enabled",
  "local_embedding_working",
  "local_embedding_enabled",
  "local_embedding_error",
  // Dynamic-question toggle — en/de shipped; es/fr/pt/zh/ja await native pack
  // review before translation (see i18n pack backlog).
  "lbl_dynamic_questions",
  "lbl_dynamic_questions_help",
  "dynamic_questions_on",
  "dynamic_questions_off",
  "dynamic_questions_error",
  "lbl_draft_first",
  "lbl_draft_first_help",
  "draft_first_on",
  "draft_first_off",
  "draft_first_error",
  "lbl_atlas_firma",
  "lbl_atlas_firma_help",
  "atlas_firma_on",
  "atlas_firma_off",
  "atlas_firma_error",
  "atlas_firma_locked",
  // 0.26.0 companion cloud speech tier — the pairing summary now says which
  // speech capabilities the code carries. en/de shipped; es/fr/pt/zh/ja await
  // native pack review before translation (see i18n pack backlog).
  "pairing_speech_yes",
  "pairing_speech_stt_only",
  "pairing_speech_no",
  // 0.24.0 desktop voice mode (ADR 2026-07-31) — en/de shipped; es/fr/pt/zh/ja
  // await native pack review before translation (see i18n pack backlog).
  "settings_voice_title",
  "settings_voice_help",
  "settings_voice_preference",
  "voice_pref_device_only",
  "voice_pref_device_first",
  "voice_pref_quality_first",
  "voice_detail_on_device",
  "voice_detail_uses_cloud",
  "voice_start",
  "voice_pause",
  "voice_paused_msg",
  "voice_unavailable",
  "voice_unavailable_device_only",
  // 0.15.6 track-step explainer — en/de shipped; es/fr/pt/zh/ja await
  // native pack review before translation (see i18n pack backlog).
  "wizard_track_note",
  "repair_agents_error",
  "repair_agents_ok",
  "repair_cli_error",
  "repair_cli_fixed",
  "repair_cli_new_terminal",
  "repair_cli_ok",
  "repair_companion_updated",
  "repair_done",
  "repair_failed",
  "repair_skills_error",
  "repair_skills_fixed",
  "repair_skills_ok",
  "update_none_verifying",
  // First-run onboarding (ADR 2026-07-24) — en/de shipped per the plan's
  // "German-first, leave further locale packs to native review" rule;
  // es/fr/pt/zh/ja await the same pack backlog. Later onboarding phases
  // append their en/de-only keys to this block.
  "btn_run_onboarding",
  "onboarding_welcome_title",
  "onboarding_welcome_body",
  "onboarding_welcome_hint",
  "onboarding_done_title",
  "onboarding_done_body",
  // Settings multi-machine vault (one unlock + one sync)
  "secrets_vault_title",
  "secrets_vault_alpha",
  "secrets_vault_toggle",
  "secrets_vault_toggle_help",
  "secrets_vault_alpha_note",
  "secrets_vault_password_note",
  "bw_assure_password_label",
  "bw_assure_password_note",
  "secrets_vault_help",
  "secrets_vault_region_badge_eu",
  "secrets_vault_region_badge_us",
  "secrets_vault_checking",
  "secrets_vault_status_connected",
  "secrets_vault_status_unlocked",
  "secrets_vault_status_locked",
  "secrets_vault_status_logged_out",
  "secrets_vault_status_missing",
  "secrets_vault_detail_synced",
  "secrets_vault_detail_pending",
  "secrets_vault_detail_ready",
  "secrets_vault_detail_locked",
  "secrets_vault_detail_login",
  "secrets_vault_detail_optional",
  "secrets_vault_unlock_label",
  "secrets_vault_password_ph",
  "secrets_vault_password_required",
  "secrets_vault_unlock",
  "secrets_vault_unlocking",
  "secrets_vault_sync",
  "secrets_vault_sync_again",
  "secrets_vault_syncing",
  "secrets_vault_sync_ok",
  "secrets_vault_sync_ok_none",
  "secrets_vault_open",
  "secrets_vault_disconnect",
  "secrets_vault_disconnect_confirm",
  "secrets_vault_disconnecting",
  "secrets_vault_disconnect_need_unlock",
  "secrets_vault_disconnect_ok",
  "bw_assure_title",
  "bw_assure_body_login",
  "bw_assure_body_unlock",
  "bw_assure_email_ph",
  "bw_assure_password_ph",
  "bw_assure_code_ph",
  "bw_assure_email_required",
  "bw_assure_password_required",
  "bw_assure_login",
  "bw_assure_unlock",
  "bw_assure_cancel",
  "bw_assure_open_vault",
  "bw_assure_logging_in",
  "bw_assure_unlocking",
  "bw_assure_needs_2fa",
  "bw_assure_login_failed",
  "bw_assure_cancelled",
  "server_db_err_bitwarden",
  "server_db_unlock_bitwarden",
  "server_db_unlocking_bw",
  "onboarding_progress",
  "onboarding_back",
  "onboarding_skip",
  "onboarding_finish_later",
  "onboarding_finish",
  "onboarding_next",
  "onboarding_persona_title",
  "onboarding_persona_body",
  "onboarding_persona_hint",
  "onboarding_model_title",
  "onboarding_model_body",
  "onboarding_model_cloud_badge",
  "onboarding_model_cloud_privacy",
  "onboarding_model_cloud_cost",
  "onboarding_model_cloud_how",
  "onboarding_model_link_key",
  "onboarding_model_link_credits",
  "onboarding_model_link_privacy",
  "onboarding_model_key_placeholder",
  "onboarding_model_connect",
  "onboarding_model_connecting",
  "onboarding_model_connected",
  "onboarding_model_error",
  "onboarding_model_key_missing",
  "onboarding_model_already",
  "onboarding_model_local_title",
  "onboarding_model_local_capable",
  "onboarding_model_local_body",
  "onboarding_embedding_title",
  "onboarding_embedding_body",
  "onboarding_embedding_on",
  "onboarding_embedding_ready_hint",
  "onboarding_embedding_need_ollama",
  "onboarding_embedding_not_running",
  "onboarding_embedding_enable",
  "onboarding_embedding_get_ollama",
  "onboarding_embedding_working",
  "onboarding_embedding_error",
  "onboarding_agent_title",
  "onboarding_agent_body",
  "onboarding_agent_detecting",
  "onboarding_agent_detect_failed",
  "onboarding_agent_existing_title",
  "onboarding_agent_existing_body",
  "onboarding_agent_connected_badge",
  "onboarding_agent_not_connected_badge",
  "onboarding_agent_connect",
  "onboarding_agent_connecting",
  "onboarding_agent_connect_done",
  "onboarding_agent_connect_failed",
  "onboarding_agent_offers_title",
  "onboarding_agent_offers_caveat",
  "onboarding_agent_install",
  "onboarding_agent_check_again",
  "onboarding_workspace_title",
  "onboarding_workspace_body",
  "onboarding_workspace_complete",
  "onboarding_workspace_incomplete",
  "onboarding_workspace_repair",
  "onboarding_workspace_repairing",
  "onboarding_workspace_repaired",
  "onboarding_workspace_error",
  "workspace_structure_missing",
  "workspace_structure_incomplete",
  "workspace_repair_structure",
  "topic_title",
  "topic_body",
  "topic_name_label",
  "topic_name_placeholder",
  "topic_context_label",
  "topic_context_placeholder",
  "topic_suggest",
  "topic_name_missing",
  "topic_name_too_long",
  "topic_checking_llm",
  "topic_llm_missing",
  "topic_to_model_page",
  "topic_generating",
  "topic_level_hint",
  "topic_deeper",
  "topic_up",
  "topic_edit",
  "topic_import_selection",
  "topic_no_selection",
  "topic_generating_cards",
  "topic_subtopics_failed",
  "topic_subtopic_empty",
  "topic_subtopic_stopped",
  "topic_retry_subtopics",
  "topic_cards_hint",
  "topic_back_to_subtopics",
  "topic_import_cards",
  "topic_importing",
  "topic_imported",
  "topic_error",
  "onboarding_content_title",
  "onboarding_content_body",
  "onboarding_content_recommended",
  "onboarding_model_agent_title",
  "onboarding_model_agent_badge",
  "onboarding_model_agent_body",
  "onboarding_model_agent_connect",
  "onboarding_model_agent_detected_badge",
  "onboarding_model_agent_none_detected",
  "onboarding_model_agent_connecting",
  "onboarding_model_agent_connected",
  "onboarding_dont_show_again",
  "btn_content_topic_import",
  "onboarding_checklist_title",
  "onboarding_checklist_note",
  "dashboard_empty_no_cards",
  "wizard_connect_model_link",
  // 0.20.0 agent-model effort selector — en/de shipped; es/fr/pt/zh/ja await
  // native pack review (the model_effort_* option labels themselves already
  // ship in every pack; only this tooltip is new).
  "model_effort_thinking_hint",
  // 0.20.1 server-DB create guidance + actionable connect errors (issue #218)
  // — en/de shipped; es/fr/pt/zh/ja await native pack review.
  "server_db_create_hint",
  "server_db_link_signup",
  "server_db_link_dashboard",
  "server_db_link_selfhost",
  "server_db_migrate_hint",
  "server_db_err_network",
  "server_db_err_token",
  "server_db_err_quota",
  // Closed-group library Phase 1 re-test notice strings (en/de shipped)
  "recall_retest_notice_date",
  "recall_retest_notice_author_date",
  // Agent-transport explainer card under the AI model list (replaces the
  // section subtitle that read as a claim about the listed models) — en/de
  // shipped; es/fr/pt/zh/ja await native pack review.
  "model_agent_card_title",
  "model_agent_card_body",
  "model_agent_card_no_key",
  "model_agent_card_active",
  "model_agent_card_available",
  // OKF graph focus mode (right-click centers a node) — en/de shipped;
  // es/fr/pt/zh/ja await native pack review.
  "okf_back_to_graph",
  "okf_graph_aria_focused",
  "okf_graph_hint_overview",
  "okf_graph_hint_focused",
  "okf_graph_focus_exit",
  "okf_graph_focus_on",
  // OKF Freshness Radar (0.23.0) — en/de shipped; es/fr/pt/zh/ja await
  // native pack review.
  "okf_freshness_current",
  "okf_freshness_review",
  "okf_freshness_unknown",
  "okf_freshness_current_title",
  "okf_freshness_review_title",
  "okf_freshness_review_paths",
  "okf_freshness_unknown_title",
  // Closed-group library Phase 2 Studio release step strings (en/de shipped)
  "btn_release_revision",
  "lbl_release_modal_title",
  "lbl_release_modal_desc",
  "lbl_release_impact_affected",
  "lbl_release_cosmetic_desc",
  "lbl_release_material_desc",
  "lbl_release_author",
  "lbl_release_published_toast",
  // Startup overlay (desktop/src/boot-progress.ts) — the Studio used to paint
  // placeholder numbers while the bridge was still starting. en/de shipped;
  // es/fr/pt/zh/ja await native pack review.
  "boot_title",
  "boot_step_settings",
  "boot_step_vault",
  "boot_step_cards",
  "boot_slow_note",
  "boot_failed_at",
  "boot_retry",
  "boot_continue",
  "boot_continue_note",
  "boot_panel_failed",
  // Agents page "Use as model" control (installed CLI → agent-transport
  // model). en/de reference pair only; the other packs fall back until
  // native review.
  "agent_model_use_as",
  "agent_model_option_text",
  "agent_model_option_text_image",
  "agent_model_in_use",
  // Choice and Auto modes (ADR 2026-09-27). English and German are the
  // reference pair; the other packs fall back until native review.
  "learning_mode_choice",
  "learning_mode_auto",
  "learning_mode_switch_choice",
  "learning_mode_switch_auto",
  "learning_mode_auto_recall_flash",
  "learning_mode_derived_choice_options",
  "choice_dont_know",
  "choice_next",
  "choice_ask",
  "choice_ask_starter",
  "choice_dispute",
  "choice_correct",
  "choice_wrong",
  "choice_dont_know_result",
  "choice_disputed",
  "choice_answers_other",
  "choice_now_without_options",
  "choice_notice_unsuitable",
  "choice_options_by",
  "choice_reference_hide",
  "choice_reference_show",
  "choice_notice_unsuitable_answer_media",
  "choice_notice_no_options",
  "choice_notice_curated_disputed",
  "choice_discussion_frame",
  "summary_choice_ready",
  // Material import review (ADR 2026-10-05). English and German are the
  // reference pair; the other packs fall back until native review.
  "material_review_loading",
  "material_review_error",
  "material_review_intro",
  "material_review_from",
  "material_review_read_by",
  "material_review_sent_to",
  "material_choice_group",
  "material_choice_yes",
  "material_choice_no",
  "material_choice_bonus",
  "material_origin_page",
  "material_origin_completed",
  "material_origin_extra",
  "material_hard_to_read",
  // Card text (ADR 2026-10-14b): what stayed text in a proposal.
  "material_text_notes",
  // The Studio's formula editor (ADR 2026-10-14b, Decision 9).
  "cte_fix_placeholder",
  "cte_fix_button",
  "cte_insert_formula",
  "cte_source_summary",
  "cte_reads",
  "cte_no_speech",
  "cte_text_label",
  "cte_tex_label",
  "cte_speech_label",
  "cte_remove",
  "cte_fix_working",
  "cte_fix_failed",
  "cte_proposal",
  "cte_accept",
  "cte_discard",
  "cte_invalid_formula",
  "material_existing",
  "material_existing_held",
  "material_continuation_heading",
  "material_area_label",
  "material_review_confirm",
  "material_review_confirm_bonus",
  "material_review_confirm_not_saved",
  "material_review_later",
  "material_review_discard",
  "material_review_discard_confirm",
  "material_review_saving",
  "material_review_done",
  "material_review_close",
  "material_review_reimport",
  "material_review_show_answer",
  "material_preview_missing",
  "material_preview_not_viewable",
  "material_preview_too_large",
  "material_pending_one",
  "material_pending_many",
  "material_pending_open",
  "btn_material_import",
  "material_start_title",
  "material_start_one_subject",
  "material_start_choose",
  "material_start_none_selected",
  "material_start_harness",
  "material_start_request_one",
  "material_start_request_files",
  "material_start_request_drop",
  "material_start_copy",
  "material_start_copied",
  "material_start_copy_failed",
  "material_start_no_harness",
  "material_start_setup",
  "material_start_after",
  "material_start_close",
  "material_start_drop_hint",
  "material_builtin_title",
  "material_builtin_photos_to",
  "material_builtin_sent_to",
  "material_builtin_pages",
  "material_builtin_pages_placeholder",
  "material_builtin_analyze",
  "material_builtin_running",
  "material_builtin_setup",
  "material_builtin_no_image_model",
  "material_builtin_no_file_model",
  "material_builtin_heic",
  "material_builtin_mixed",
  "material_builtin_one_pdf",
  "material_builtin_too_many",
  "material_builtin_unsupported",
  "material_builtin_too_large",
  "material_builtin_missing",
  "material_builtin_failed",
  "material_builtin_invalid",
  "model_cap_file",
  // New agent-input copy is maintained in English and German first.
  "model_cap_agent_file",
  "model_agent_probe_hint",
  "btn_material_bonus",
  "material_bonus_title",
  "material_bonus_intro",
  "material_bonus_from",
  "material_bonus_untitled",
  "material_bonus_learn",
  "material_bonus_taken",
  "material_bonus_empty",
  "material_bonus_loading",
  "material_bonus_error",
  "material_bonus_close",
  "lbl_import_bonus_title",
  "lbl_import_bonus_body_one",
  "lbl_import_bonus_body_many",
  // Knowledge map alpha (ADR 2026-10-03) — en/de shipped; es/fr/pt/zh/ja
  // await native pack review before translation (see i18n pack backlog).
  "km_author_shared",
  "km_author_claude",
  "km_author_gemini",
  "km_author_grok",
  "km_view_g_radial",
  "km_view_g_radial_desc",
  "km_view_g_causal",
  "km_view_g_causal_desc",
  "km_view_g_facets",
  "km_view_g_facets_desc",
  "km_g_focus",
  "km_g_synthesis",
  "km_g_synthesis_empty",
  "km_g_anchors",
  "km_g_upstream",
  "km_g_downstream",
  "km_g_tree_hint",
  "km_g_no_upstream",
  "km_g_no_downstream",
  "km_g_purpose",
  "km_g_connections",
  "km_g_rules",
  "km_g_places",
  "km_g_empty",
  "km_view_c4",
  "km_view_c4_desc",
  "km_rel_uses_out",
  "km_rel_uses_in",
  "km_c4_level_context",
  "km_c4_level_container",
  "km_c4_level_component",
  "km_c4_kind_person",
  "km_c4_kind_system",
  "km_c4_kind_container",
  "km_c4_kind_database",
  "km_c4_kind_component",
  "km_c4_external",
  "km_c4_inside",
  "km_c4_relationships",
  "km_c4_no_relationships",
  "km_c4_empty",
  "km_c4_outside",
  "km_nav",
  "km_view_focus",
  "km_view_focus_desc",
  "km_view_outline",
  "km_view_outline_desc",
  "km_view_levels",
  "km_view_levels_desc",
  "km_view_concept",
  "km_view_concept_desc",
  "km_concept_reading",
  "km_concept_more",
  "km_concept_around",
  "km_concept_empty",
  "km_view_label",
  "km_view_switch_hint",
  "km_focus_question",
  "km_path",
  "km_in_focus",
  "km_sources",
  "km_context",
  "km_back",
  "km_more",
  "km_less",
  "km_minimap",
  "km_minimap_hint",
  "km_level_up",
  "km_details_count",
  "km_links_count",
  "km_rel_elaborates_out",
  "km_rel_elaborates_in",
  "km_rel_requires_out",
  "km_rel_requires_in",
  "km_rel_leads_to_out",
  "km_rel_leads_to_in",
  "km_rel_because_out",
  "km_rel_because_in",
  "km_rel_instead_of_out",
  "km_rel_instead_of_in",
  "km_rel_example_out",
  "km_rel_example_in",
  "km_feedback_title",
  "km_feedback_rating_label",
  "km_feedback_found",
  "km_found_yes",
  "km_found_partly",
  "km_found_no",
  "km_feedback_comment_placeholder",
  "km_feedback_send",
  "km_feedback_need_rating",
  "km_feedback_saved",
  "km_feedback_count",
  "km_feedback_copy",
  "km_feedback_copied",
  "km_loading",
  "km_sample_note",
  "km_invalid",
  "km_load_failed",
  "km_repo_label",
  "km_no_repo",
  "km_pick_repo",
  "km_reload",
  "km_ask_agent",
  "km_agent_request",
  "km_copy",
]);

/**
 * Walk every non-test .ts file under desktop/src and collect the literal
 * string keys passed to t("...")/tf("...") — the exhaustive counterpart to
 * the curated REQUIRED_KEYS lists above. Literal-only by construction (a
 * dynamic `t(someVar)` call can't be extracted statically and isn't used
 * anywhere in this codebase).
 */
function collectUsedKeys(
  dir: string,
  keys: Set<string> = new Set(),
): Set<string> {
  const keyPattern = /\bt(?:f)?\(\s*"([^"]+)"/g;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist") continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      collectUsedKeys(full, keys);
      continue;
    }
    if (!entry.name.endsWith(".ts") || entry.name.endsWith(".test.ts"))
      continue;
    const source = readFileSync(full, "utf8");
    for (const match of source.matchAll(keyPattern)) {
      keys.add(match[1]);
    }
  }
  return keys;
}

describe("desktop locale completeness", () => {
  it.each(["es", "fr", "pt", "zh", "ja"])(
    "contains the Studio and curriculum-wizard keys in %s",
    (locale) => {
      expect(Object.keys(TRANSLATION_PACKS[locale])).toEqual(
        expect.arrayContaining(REQUIRED_KEYS),
      );
    },
  );

  it.each(["en", "de"])(
    "contains the Studio and curriculum-wizard keys in reference locale %s",
    (locale) => {
      // TRANSLATIONS (en/de reference locales) lives in i18n.ts alongside
      // TRANSLATION_PACKS as of the MCP-Apps Studio panel refactor (previously
      // it was inline in main.ts).
      const i18nSource = readFileSync(
        join(process.cwd(), "desktop", "src", "i18n.ts"),
        "utf8",
      );
      const start = i18nSource.indexOf(`  ${locale}: {`);
      const endMarker = locale === "en" ? "\n  de: {" : "\n  // es, fr";
      const localeSource = i18nSource.slice(
        start,
        i18nSource.indexOf(endMarker, start),
      );

      for (const key of REQUIRED_KEYS) {
        expect(localeSource).toContain(`    ${key}:`);
      }
    },
  );

  it.each(["en", "de"] as const)(
    "reference locale %s has every t()/tf() key used under desktop/src",
    (locale) => {
      const i18nSource = readFileSync(
        join(process.cwd(), "desktop", "src", "i18n.ts"),
        "utf8",
      );
      const start = i18nSource.indexOf(`  ${locale}: {`);
      const endMarker = locale === "en" ? "\n  de: {" : "\n  // es, fr";
      const localeSource = i18nSource.slice(
        start,
        i18nSource.indexOf(endMarker, start),
      );

      const usedKeys = collectUsedKeys(join(process.cwd(), "desktop", "src"));
      // The habits' words are shared with the phone, in a file of their own.
      expect(localeSource).toContain(`...HABITS_${locale.toUpperCase()},`);
      const habits = locale === "en" ? HABITS_EN : HABITS_DE;
      const missing = [...usedKeys].filter(
        (key) => !localeSource.includes(`    ${key}:`) && !(key in habits),
      );
      expect(missing).toEqual([]);
    },
  );

  // The persona step resolves its card copy through descriptor fields
  // (t(persona.labelKey)), which the literal-only scan below cannot see —
  // so the kernel descriptor list is checked against the reference locales
  // explicitly. Step kickers are dynamic too (t(step.titleKey)).
  it.each(["en", "de"] as const)(
    "reference locale %s has every persona-descriptor key",
    (locale) => {
      const i18nSource = readFileSync(
        join(process.cwd(), "desktop", "src", "i18n.ts"),
        "utf8",
      );
      const start = i18nSource.indexOf(`  ${locale}: {`);
      const endMarker = locale === "en" ? "\n  de: {" : "\n  // es, fr";
      const localeSource = i18nSource.slice(
        start,
        i18nSource.indexOf(endMarker, start),
      );

      const keys = [
        // Step kickers resolve dynamically via t(step.titleKey).
        "onboarding_welcome_kicker",
        "onboarding_persona_kicker",
        "onboarding_model_kicker",
        "onboarding_agentic_intro_kicker",
        "onboarding_agent_kicker",
        "onboarding_workspace_kicker",
        "onboarding_content_kicker",
        "topic_kicker",
        "onboarding_done_kicker",
        ...PERSONA_DESCRIPTORS.flatMap((persona) => [
          persona.labelKey,
          persona.descriptionKey,
          persona.contextLabelKey,
        ]),
        ...AGENT_OFFERS.flatMap((offer) => [
          offer.strengthKey,
          offer.consequenceKey,
        ]),
        ...CONTENT_PATHS.flatMap((path) => [
          path.labelKey,
          path.bodyKey,
          path.actionLabelKey,
        ]),
        ...FREE_CONTENT_PATHS.flatMap((path) => [
          path.labelKey,
          path.bodyKey,
          path.actionLabelKey,
        ]),
        ...ONBOARDING_CHECKLIST_ITEMS.flatMap((item) => [
          item.titleKey,
          item.noteKey,
        ]),
      ];
      for (const key of keys) {
        expect(localeSource).toContain(`    ${key}:`);
      }
    },
  );

  it.each(["es", "fr", "pt", "zh", "ja"] as const)(
    "pack %s has every t()/tf() key used under desktop/src, or the fallback is allowlisted",
    (locale) => {
      const pack = TRANSLATION_PACKS[locale];
      const usedKeys = collectUsedKeys(join(process.cwd(), "desktop", "src"));
      const missing = [...usedKeys].filter(
        (key) => !(key in pack) && !PRE_EXISTING_FALLBACK_KEYS.has(key),
      );
      expect(missing).toEqual([]);
    },
  );

  it("does not retain the English literals reported in issue #97", () => {
    const studioSource = readFileSync(
      join(process.cwd(), "desktop", "src", "learning-content.ts"),
      "utf8",
    );
    for (const literal of [
      "Existing card will be linked",
      "New card suggestion",
      "At least 2 complete card proposals are required to split a card.",
      "Please select at least one prerequisite proposal card to import.",
      "Please enter a file path or URL to analyze.",
      "Please analyze a source file, web link, or OCR scan first.",
      "Analysis error:",
    ]) {
      expect(studioSource).not.toContain(literal);
    }
  });

  // Issue #191: the OKF panel shipped with every user-facing string
  // hard-coded in German; graph.ts kept a few stragglers. The shared
  // NO_HOST_NOTICE / "failed to start" strings are identical across all
  // panel entries (including the keyed ones) and deliberately not covered.
  it("does not retain the hard-coded German literals reported in issue #191", () => {
    const panelDir = join(process.cwd(), "desktop", "src", "panel");
    const okfSource = readFileSync(join(panelDir, "okf.ts"), "utf8");
    for (const literal of [
      "Als Lerninhalt importieren",
      "Dieser Host hat keinen Chat",
      "Kopieren fehlgeschlagen",
      "Kein Artikel ausgewählt",
      "Artikel konnte nicht geladen werden",
      "Wissensbasis nicht gefunden",
      "Der Ordner ist ein gültiges Bundle",
    ]) {
      expect(okfSource).not.toContain(literal);
    }
    const graphSource = readFileSync(join(panelDir, "graph.ts"), "utf8");
    for (const literal of [
      "Keine Tokens in diesem Umfang",
      "Graph konnte nicht geladen werden",
      "Alle Wissensbereiche",
    ]) {
      expect(graphSource).not.toContain(literal);
    }
  });

  it("localizes the screenshot settings chrome and refreshes dynamic state", () => {
    const source = readFileSync(
      join(process.cwd(), "desktop", "src", "main.ts"),
      "utf8",
    );
    const initializerStart = source.indexOf(
      "function initializeTranslations()",
    );
    const initializer = source.slice(
      initializerStart,
      source.indexOf("function isSupportedLocale", initializerStart),
    );
    for (const [id, key] of [
      ["lbl-settings-server-db-title", "server_db_title"],
      ["lbl-settings-server-db-help", "server_db_help"],
      ["lbl-settings-secrets-title-text", "secrets_vault_title"],
      ["lbl-settings-secrets-help", "secrets_vault_help"],
      ["lbl-settings-mobile-title", "settings_mobile_title"],
      ["lbl-settings-mobile-help", "settings_mobile_help"],
      ["btn-pair-mobile", "pairing_open"],
      ["lbl-local-vision-title", "local_vision_title"],
      ["lbl-local-vision-help", "local_vision_help"],
      ["btn-local-vision-enable", "local_vision_enable"],
      ["btn-local-vision-get-ollama", "local_vision_get_ollama"],
    ] as const) {
      expect(initializer).toContain(`document.getElementById("${id}")`);
      expect(initializer).toContain(`t("${key}")`);
    }

    const localeStart = source.indexOf("async function setLocale");
    const localeSection = source.slice(
      localeStart,
      source.indexOf("function isActiveWorkspace", localeStart),
    );
    expect(localeSection).toContain("void refreshSettingsData();");
    const i18nSource = readFileSync(
      join(process.cwd(), "desktop", "src", "i18n.ts"),
      "utf8",
    );
    const german = i18nSource.slice(i18nSource.indexOf("  de: {"));
    expect(german).toContain('database_status_turso: "Turso · verbunden"');
  });
  it("routes static settings section titles through the i18n layer", () => {
    const panelDir = join(process.cwd(), "desktop", "src", "panel");
    const settingsHtml = readFileSync(
      join(panelDir, "settings-panel.html"),
      "utf8",
    );
    expect(settingsHtml).not.toContain(">Wissenskontext<");
    expect(settingsHtml).not.toContain(">Datenbank<");

    const settingsSource = readFileSync(join(panelDir, "settings.ts"), "utf8");
    for (const key of SETTINGS_PANEL_KEYS) {
      expect(settingsSource).toContain(`t("${key}")`);
    }
  });

  it("lets localized editor actions wrap inside narrow panels", () => {
    const styles = readFileSync(
      join(process.cwd(), "desktop", "src", "styles.css"),
      "utf8",
    );
    const actionsRule = styles.match(
      /\.editor-actions-right\s*\{([^}]*)\}/,
    )?.[1];

    expect(actionsRule).toContain("flex-wrap: wrap");
    expect(actionsRule).toContain("min-width: 0");
  });
});
