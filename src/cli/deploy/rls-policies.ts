/**
 * Row-level security for the shared PostgreSQL deployment
 * (ADR 2026-07-04 Decisions 6 and 7, "Deployment B").
 *
 * These are the **load-bearing privacy boundary**: in Deployment B a learner's
 * cards, review logs and sessions sit in the same database as everyone else's,
 * and only RLS keeps them apart. They therefore live in shipped code and are
 * applied by an admin step — not in a test fixture, where a policy nobody
 * deploys proves nothing.
 *
 * Deliberately in the CLI layer, not the kernel: ADR Decision 8 keeps the
 * kernel free of RLS, auth and HTTP, and the mapping table below is
 * deployment-scoped — it has no meaning for local SQLite or Turso.
 *
 * ## The identity is the connection (project owner, 2026-07-25)
 *
 * Policies resolve the learner from **`current_user`**, the PostgreSQL role,
 * rather than from a session variable the application must remember to set.
 *
 * That is exactly what Entra already gives this deployment: an administrator
 * maps Entra identities to database roles, and each colleague connects *as
 * themselves* with their own token. The connection is the person. Nothing has
 * to be set per request, so nothing can be forgotten per request — and the
 * pooling hazard disappears, because a pooled connection cannot carry the
 * wrong learner when the learner *is* the connection.
 *
 * The alternative — `current_setting('app.current_user_id')` set per
 * transaction — is the right pattern when one service account multiplexes many
 * users, which is a web-server architecture ZAM does not have. It was
 * considered and rejected: it makes correctness depend on every call site
 * remembering a `SET LOCAL`, and a forgotten one fails *open* if the
 * connection happens to carry a previous learner's value.
 *
 * ## Two properties that are easy to lose and invisible when lost
 *
 * - **`FORCE ROW LEVEL SECURITY`**, not merely `ENABLE`. Without FORCE the
 *   table *owner* silently bypasses its own policies, and the schema owner is
 *   exactly who the application connects as if nobody separated the roles.
 * - **A non-superuser role.** Superusers and `BYPASSRLS` roles ignore policies
 *   entirely; granting the application a superuser is indistinguishable from
 *   having no policies at all.
 *
 * Neither is detectable from application behaviour — everything keeps working,
 * it just stops isolating. That is why `tests/kernel/postgres-rls.test.ts`
 * asserts against a real database and checks its own premise first.
 */

/**
 * Maps a ZAM learner (ULID) to the database role they connect as.
 *
 * ADR Decision 7: Entra identifiers never become keys in ZAM's data. The
 * object id and UPN are recorded here for administration and nowhere else;
 * every other table references the ULID only. A tenant change, an account
 * recreation or a move to self-hosting rewrites this one table.
 *
 * Deployment-scoped: created by this module, never by the kernel schema.
 */
export const LEARNER_PRINCIPALS_DDL = `
CREATE TABLE IF NOT EXISTS learner_principals (
  zam_user_id      TEXT PRIMARY KEY,
  db_role          TEXT NOT NULL UNIQUE,
  entra_object_id  TEXT,
  entra_upn        TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
`;

/**
 * Resolve the connected role to a ZAM learner id.
 *
 * `STABLE` so the planner may fold it once per query instead of per row.
 * Returns NULL for a role with no mapping, and `user_id = NULL` is never
 * true — an unmapped connection therefore sees nothing rather than
 * everything. Failing closed is the whole point.
 *
 * SECURITY INVOKER (the default) plus a SELECT grant, rather than SECURITY
 * DEFINER: the mapping is not secret — it says which colleague is which id,
 * not what anyone has learned — and avoiding DEFINER avoids its search_path
 * sharp edges entirely.
 */
export const CURRENT_LEARNER_FN_SQL = `
CREATE OR REPLACE FUNCTION current_learner_id() RETURNS TEXT
  LANGUAGE sql
  STABLE
AS $$
  SELECT zam_user_id FROM learner_principals WHERE db_role = current_user
$$;
`;

/**
 * Policies for every learning-state table. Idempotent, so this is usable as a
 * repeatable deployment step rather than a one-shot.
 *
 * Knowledge tables (tokens, prerequisites, sources, embeddings) deliberately
 * carry no policy — the library is shared by design; only *learning state* is
 * private (ADR data-class table).
 */
export const RLS_POLICIES_SQL = `
ALTER TABLE cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE cards FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS learner_cards_policy ON cards;
CREATE POLICY learner_cards_policy ON cards FOR ALL
  USING (user_id = current_learner_id())
  WITH CHECK (user_id = current_learner_id());

ALTER TABLE review_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_logs FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS learner_review_logs_policy ON review_logs;
CREATE POLICY learner_review_logs_policy ON review_logs FOR ALL
  USING (user_id = current_learner_id())
  WITH CHECK (user_id = current_learner_id());

ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS learner_sessions_policy ON sessions;
CREATE POLICY learner_sessions_policy ON sessions FOR ALL
  USING (user_id = current_learner_id())
  WITH CHECK (user_id = current_learner_id());

-- session_steps carries no user_id of its own; it inherits its owner's
-- identity through the session it belongs to.
ALTER TABLE session_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_steps FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS learner_session_steps_policy ON session_steps;
CREATE POLICY learner_session_steps_policy ON session_steps FOR ALL
  USING (session_id IN (
    SELECT id FROM sessions WHERE user_id = current_learner_id()))
  WITH CHECK (session_id IN (
    SELECT id FROM sessions WHERE user_id = current_learner_id()));

-- session_subtasks (ADR 2026-11-15) belongs to its session in the same way.
ALTER TABLE session_subtasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_subtasks FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS learner_session_subtasks_policy ON session_subtasks;
CREATE POLICY learner_session_subtasks_policy ON session_subtasks FOR ALL
  USING (session_id IN (
    SELECT id FROM sessions WHERE user_id = current_learner_id()))
  WITH CHECK (session_id IN (
    SELECT id FROM sessions WHERE user_id = current_learner_id()));

ALTER TABLE card_presentations ENABLE ROW LEVEL SECURITY;
ALTER TABLE card_presentations FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS learner_card_presentations_policy ON card_presentations;
CREATE POLICY learner_card_presentations_policy ON card_presentations FOR ALL
  USING (user_id = current_learner_id())
  WITH CHECK (user_id = current_learner_id());

ALTER TABLE review_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_attempts FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS learner_review_attempts_policy ON review_attempts;
CREATE POLICY learner_review_attempts_policy ON review_attempts FOR ALL
  USING (user_id = current_learner_id())
  WITH CHECK (user_id = current_learner_id());

-- session_syntheses carries no user_id; it inherits through the session.
ALTER TABLE session_syntheses ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_syntheses FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS learner_session_syntheses_policy ON session_syntheses;
CREATE POLICY learner_session_syntheses_policy ON session_syntheses FOR ALL
  USING (session_id IN (
    SELECT id FROM sessions WHERE user_id = current_learner_id()))
  WITH CHECK (session_id IN (
    SELECT id FROM sessions WHERE user_id = current_learner_id()));

-- user_settings is a person's and their machines' configuration (ADR
-- 2026-09-04 Decision 4) — learning-adjacent personal data, same policy as
-- cards. user_config stays library-wide and is a curator's to write.
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS learner_user_settings_policy ON user_settings;
CREATE POLICY learner_user_settings_policy ON user_settings FOR ALL
  USING (user_id = current_learner_id())
  WITH CHECK (user_id = current_learner_id());

-- learner_variants are a learner's own choice of method (ADR 2026-10-13
-- Decision 12), with the cards it detached — personal, same policy as cards.
ALTER TABLE learner_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE learner_variants FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS learner_variants_policy ON learner_variants;
CREATE POLICY learner_variants_policy ON learner_variants FOR ALL
  USING (user_id = current_learner_id())
  WITH CHECK (user_id = current_learner_id());

-- learner_emblems are a learner's own Sinnbilder (ADR 2026-10-13 Decision 6),
-- seen only by them — personal, same policy as user_settings.
ALTER TABLE learner_emblems ENABLE ROW LEVEL SECURITY;
ALTER TABLE learner_emblems FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS learner_emblems_policy ON learner_emblems;
CREATE POLICY learner_emblems_policy ON learner_emblems FOR ALL
  USING (user_id = current_learner_id())
  WITH CHECK (user_id = current_learner_id());

-- learner_connections are a learner's own red threads (ADR 2026-10-13
-- Decision 7), seen only by them — personal, same policy as learner_emblems.
ALTER TABLE learner_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE learner_connections FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS learner_connections_policy ON learner_connections;
CREATE POLICY learner_connections_policy ON learner_connections FOR ALL
  USING (user_id = current_learner_id())
  WITH CHECK (user_id = current_learner_id());

-- Habits (ADR 2026-12-22 Decision 6) are never written on the team library:
-- the kernel refuses, and team-provision.ts grants no role a write. Row
-- policies keep members apart from each other should both ever fail; they
-- hide nothing from the database owner, which is why the first two exist.
-- habit_checks belongs to its habit's learner, like session_steps.
ALTER TABLE habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE habits FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS learner_habits_policy ON habits;
CREATE POLICY learner_habits_policy ON habits FOR ALL
  USING (user_id = current_learner_id())
  WITH CHECK (user_id = current_learner_id());

ALTER TABLE habit_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE habit_checks FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS learner_habit_checks_policy ON habit_checks;
CREATE POLICY learner_habit_checks_policy ON habit_checks FOR ALL
  USING (habit_id IN (
    SELECT id FROM habits WHERE user_id = current_learner_id()))
  WITH CHECK (habit_id IN (
    SELECT id FROM habits WHERE user_id = current_learner_id()));

ALTER TABLE habit_short_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE habit_short_days FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS learner_habit_short_days_policy ON habit_short_days;
CREATE POLICY learner_habit_short_days_policy ON habit_short_days FOR ALL
  USING (user_id = current_learner_id())
  WITH CHECK (user_id = current_learner_id());

-- choice_exclusions are a learner's disputes of choice options (ADR
-- 2026-09-27 Decision 7) — personal, same policy as cards.
ALTER TABLE choice_exclusions ENABLE ROW LEVEL SECURITY;
ALTER TABLE choice_exclusions FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS learner_choice_exclusions_policy ON choice_exclusions;
CREATE POLICY learner_choice_exclusions_policy ON choice_exclusions FOR ALL
  USING (user_id = current_learner_id())
  WITH CHECK (user_id = current_learner_id());

-- assignments are visible to the assigner and the assignee (ADR 2026-07-04
-- Decision 10); only the assigner may create, change or withdraw one. The
-- read and write halves are separate policies on purpose: one FOR ALL policy
-- with the wider USING would let the assignee DELETE the row (DELETE checks
-- USING only) or UPDATE assigner_id to themselves and then withdraw it.
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS learner_assignments_policy ON assignments;
DROP POLICY IF EXISTS assignments_read_policy ON assignments;
DROP POLICY IF EXISTS assignments_insert_policy ON assignments;
DROP POLICY IF EXISTS assignments_update_policy ON assignments;
DROP POLICY IF EXISTS assignments_delete_policy ON assignments;
CREATE POLICY assignments_read_policy ON assignments FOR SELECT
  USING (assigner_id = current_learner_id()
         OR assignee_id = current_learner_id());
CREATE POLICY assignments_insert_policy ON assignments FOR INSERT
  WITH CHECK (assigner_id = current_learner_id());
CREATE POLICY assignments_update_policy ON assignments FOR UPDATE
  USING (assigner_id = current_learner_id())
  WITH CHECK (assigner_id = current_learner_id());
CREATE POLICY assignments_delete_policy ON assignments FOR DELETE
  USING (assigner_id = current_learner_id());
`;

/**
 * Everything a deployment must apply, in order, after the kernel schema.
 * Idempotent end to end.
 */
export const DEPLOYMENT_RLS_SQL = [
  LEARNER_PRINCIPALS_DDL,
  CURRENT_LEARNER_FN_SQL,
  RLS_POLICIES_SQL,
].join("\n");

/** Tables the policies above cover — asserted by the test, listed in the runbook. */
export const RLS_PROTECTED_TABLES = [
  "cards",
  "review_logs",
  "sessions",
  "session_steps",
  "session_subtasks",
  "card_presentations",
  "review_attempts",
  "session_syntheses",
  "assignments",
  "user_settings",
  "choice_exclusions",
  "learner_variants",
  "learner_emblems",
  "learner_connections",
  "habits",
  "habit_checks",
  "habit_short_days",
] as const;

/**
 * Grants a learner role needs. Read on the mapping table so
 * `current_learner_id()` resolves; RLS then decides which rows they see.
 */
export function grantsForLearnerRoleSql(
  role: string,
  schema = "public",
): string {
  return `
GRANT USAGE ON SCHEMA ${schema} TO ${role};
GRANT SELECT ON learner_principals TO ${role};
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA ${schema} TO ${role};
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA ${schema} TO ${role};
GRANT EXECUTE ON FUNCTION current_learner_id() TO ${role};
`;
}
