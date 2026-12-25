/**
 * Schema upgrades, connection serialization, and recovery for a paired server
 * database on Mobile.
 *
 * A learner who uses ZAM only on Android or iOS — for instance after moving a
 * device-local library onto Turso (`upgradeToServerDatabase`) — has no desktop
 * client to run migrations for them. Every normal launch pays one version read;
 * when the server database trails `CURRENT_SCHEMA_VERSION`, Mobile runs the
 * same idempotent node-free migration path (`src/kernel/db/provision.ts`) that
 * local libraries and the desktop use. Newer server schemas are never
 * downgraded.
 */

import {
  applySchemaAndMigrations,
  CURRENT_SCHEMA_VERSION,
  getSchemaVersion,
} from "../../../src/kernel/db/provision.js";
import type { Database } from "../../../src/kernel/db/types.js";
import { classifySyncError, SyncError } from "../sync.js";

export type RemoteSchemaOutcome =
  | { status: "current"; version: number }
  | { status: "migrated"; from: number | null; to: number }
  | { status: "cancelled" };

export interface RemoteSchemaUpgrader {
  /** Whether the currently open remote connection has been verified at >= current schema. */
  isReady(): boolean;
  /**
   * Ensure the connected remote database is at least `CURRENT_SCHEMA_VERSION`.
   * Concurrent calls on the same connection share one in-flight upgrade; once
   * confirmed ready, later calls return immediately without another round trip
   * until `reset()` is called.
   *
   * Returns `{ status: "cancelled" }` if `cancel()` or `reset()` invalidates
   * the connection before completion so stale SQL never reaches a newly opened
   * library. Other failures are thrown as `SyncError` (`"auth"` vs
   * `"transient"`) and leave `isReady()` false so a later retry can complete
   * the idempotent upgrade.
   */
  ensure(onMigrating?: () => void): Promise<RemoteSchemaOutcome>;
  /** Record that another step (e.g. `upgradeToServerDatabase`) already provisioned this connection. */
  markReady(version?: number): void;
  /**
   * Non-blocking invalidation: aborts any in-flight migration before its next
   * SQL statement so a superseded connection turn can exit promptly.
   */
  cancel(): void;
  /**
   * Invalidate readiness, abort any in-flight migration before its next SQL
   * statement, and wait for the currently executing IPC call (if any) to settle
   * before the caller closes or replaces the underlying Tauri connection.
   */
  reset(): Promise<void>;
}

class StaleConnectionError extends Error {
  constructor() {
    super("remote database connection changed during schema upgrade");
    this.name = "StaleConnectionError";
  }
}

function toSyncError(error: unknown): SyncError {
  if (error instanceof SyncError) return error;
  const message = error instanceof Error ? error.message : String(error);
  return new SyncError(classifySyncError(message), message);
}

/**
 * Create a per-connection schema upgrader for Mobile's remote database.
 */
export function createRemoteSchemaUpgrader(db: Database): RemoteSchemaUpgrader {
  let generation = 0;
  let readyVersion: number | null = null;
  let inFlight: Promise<RemoteSchemaOutcome> | null = null;
  let draining: Promise<void> = Promise.resolve();

  const assertCurrent = (mine: number): void => {
    if (mine !== generation) throw new StaleConnectionError();
  };

  /**
   * Guard every SQL boundary on the shared Tauri `Database` handle so an
   * invalidated upgrade stops before issuing another statement.
   */
  const scopeDatabase = (target: Database, mine: number): Database => {
    const scoped: Database = {
      ...(target.dialect ? { dialect: target.dialect } : {}),
      prepare(sql: string) {
        assertCurrent(mine);
        const stmt = target.prepare(sql);
        return {
          async run(...params: unknown[]) {
            assertCurrent(mine);
            return stmt.run(...params);
          },
          async get(...params: unknown[]) {
            assertCurrent(mine);
            return stmt.get(...params);
          },
          async all(...params: unknown[]) {
            assertCurrent(mine);
            return stmt.all(...params);
          },
        };
      },
      async exec(sql: string) {
        assertCurrent(mine);
        return target.exec(sql);
      },
      async pragma(source: string) {
        assertCurrent(mine);
        return target.pragma(source);
      },
      transaction<T>(fn: (tx: Database) => Promise<T>): Promise<T> {
        assertCurrent(mine);
        return target.transaction((tx) => {
          assertCurrent(mine);
          return fn(tx === target ? scoped : scopeDatabase(tx, mine));
        });
      },
      ...(target.sync
        ? {
            async sync() {
              assertCurrent(mine);
              return target.sync?.();
            },
          }
        : {}),
      async close() {
        assertCurrent(mine);
        return target.close();
      },
    };
    return scoped;
  };

  const invalidate = (): void => {
    const pending = inFlight;
    generation += 1;
    readyVersion = null;
    inFlight = null;
    if (pending) {
      const settled = pending.then(
        () => undefined,
        () => undefined,
      );
      draining = draining.then(() => settled);
    }
  };

  return {
    isReady(): boolean {
      return readyVersion !== null;
    },

    async ensure(onMigrating?: () => void): Promise<RemoteSchemaOutcome> {
      if (readyVersion !== null) {
        return { status: "current", version: readyVersion };
      }
      if (inFlight) return inFlight;

      const mine = generation;
      const scoped = scopeDatabase(db, mine);
      const run = (async (): Promise<RemoteSchemaOutcome> => {
        try {
          await draining;
          assertCurrent(mine);
          const version = await getSchemaVersion(scoped);
          assertCurrent(mine);
          if (version !== null && version >= CURRENT_SCHEMA_VERSION) {
            readyVersion = version;
            return { status: "current", version };
          }
          onMigrating?.();
          await applySchemaAndMigrations(scoped);
          assertCurrent(mine);
          readyVersion = CURRENT_SCHEMA_VERSION;
          return {
            status: "migrated",
            from: version,
            to: CURRENT_SCHEMA_VERSION,
          };
        } catch (error) {
          if (error instanceof StaleConnectionError || mine !== generation) {
            return { status: "cancelled" };
          }
          throw toSyncError(error);
        } finally {
          if (mine === generation) inFlight = null;
        }
      })();

      inFlight = run;
      return run;
    },

    markReady(version = CURRENT_SCHEMA_VERSION): void {
      readyVersion = version;
    },

    cancel(): void {
      invalidate();
    },

    async reset(): Promise<void> {
      invalidate();
      await draining;
    },
  };
}

export interface ConnectionTurn {
  /** True once a newer connection switch has been queued behind this turn. */
  readonly isSuperseded: () => boolean;
}

export type SwitchKind = "auto" | "manual";

export type ConnectionRunResult<T> =
  | { status: "completed"; value: T }
  | { status: "skipped"; reason: "busy" | "superseded" };

export interface ConnectionCoordinator {
  /** True while any connection switch (auto or manual) is active. */
  isBusy(): boolean;
  /** True while a user-initiated manual switch is active. */
  isManualBusy(): boolean;
  /**
   * Run a connection switch exclusively from close/open through migration,
   * pairing persistence, and session restoration.
   *
   * - `"auto"` switches run only when idle (never queue behind or supersede an
   *   active switch).
   * - `"manual"` switches skip with `{ status: "skipped", reason: "busy" }`
   *   while another `"manual"` switch is active, and supersede an active
   *   `"auto"` switch (firing `onSupersede` so any active auto migration aborts
   *   promptly) before taking over exclusively once the auto turn exits.
   */
  run<T>(
    kind: SwitchKind,
    task: (turn: ConnectionTurn) => Promise<T>,
  ): Promise<ConnectionRunResult<T>>;
}

export function createConnectionCoordinator(options?: {
  onSupersede?: () => void;
}): ConnectionCoordinator {
  let latestTicket = 0;
  let active = 0;
  let manualActive = 0;
  let tail: Promise<void> = Promise.resolve();

  return {
    isBusy(): boolean {
      return active > 0;
    },

    isManualBusy(): boolean {
      return manualActive > 0;
    },

    run<T>(
      kind: SwitchKind,
      task: (turn: ConnectionTurn) => Promise<T>,
    ): Promise<ConnectionRunResult<T>> {
      if (kind === "auto" && active > 0) {
        return Promise.resolve({ status: "skipped", reason: "busy" });
      }
      if (kind === "manual" && manualActive > 0) {
        return Promise.resolve({ status: "skipped", reason: "busy" });
      }
      const ticket = ++latestTicket;
      if (active > 0) {
        options?.onSupersede?.();
      }
      active += 1;
      if (kind === "manual") manualActive += 1;
      const turn: ConnectionTurn = {
        isSuperseded: () => ticket !== latestTicket,
      };

      const prev = tail;
      let releaseTurn = () => {};
      tail = new Promise<void>((resolve) => {
        releaseTurn = resolve;
      });

      return (async (): Promise<ConnectionRunResult<T>> => {
        try {
          await prev;
          if (turn.isSuperseded()) {
            return { status: "skipped", reason: "superseded" };
          }
          return { status: "completed", value: await task(turn) };
        } finally {
          active -= 1;
          if (kind === "manual") manualActive -= 1;
          releaseTurn();
        }
      })();
    },
  };
}

export type RemoteStartupResumeOutcome =
  | "none"
  | "active"
  | "completed"
  | "failed"
  | "skipped";

export type ReviewStartGate = "start" | "handled" | "blocked";

/**
 * Saving the pairing is the last step that may roll back to the old library.
 * A stored pairing skips the save. In either case, a failed session restore
 * belongs to the selected library and must be retried there.
 */
export async function finishRemoteStartup<T = void>(deps: {
  syncError?: SyncError;
  savePairing?(): Promise<void>;
  selectPairing(): void;
  restoreSession(): Promise<T>;
}): Promise<{ value?: T; error?: SyncError; retryStartup: boolean }> {
  if (deps.savePairing) await deps.savePairing();
  deps.selectPairing();
  try {
    const value = await deps.restoreSession();
    return { value, error: deps.syncError, retryStartup: false };
  } catch (error) {
    // A stored pairing can reach restoration after a failed sync. Retrying
    // cannot fix rejected credentials, even if the session read timed out.
    const failure =
      deps.syncError?.kind === "auth" ? deps.syncError : toSyncError(error);
    return { error: failure, retryStartup: failure.kind === "transient" };
  }
}

/**
 * Before starting a new review on a paired server library, finish any
 * interrupted startup first so an unfinished session snapshot is restored
 * rather than overwritten and `remoteStartupIncomplete` cannot stay armed
 * underneath an active review.
 */
export async function prepareRemoteReviewStart(deps: {
  isConnectionBusy(): boolean;
  isStartupIncomplete(): boolean;
  resumeStartup(): Promise<RemoteStartupResumeOutcome>;
}): Promise<ReviewStartGate> {
  if (deps.isConnectionBusy()) return "blocked";
  if (!deps.isStartupIncomplete()) return "start";
  const outcome = await deps.resumeStartup();
  if (outcome === "active" || outcome === "completed") {
    return "handled";
  }
  if (outcome === "none" && !deps.isStartupIncomplete()) {
    return "start";
  }
  return "blocked";
}

export interface RemoteOnlineRecoveryDeps {
  hasPairing(): boolean;
  isStartupIncomplete(): boolean;
  isSchemaReady(): boolean;
  /** True when an earlier dashboard refresh or sync failed and must be retried. */
  needsDashboardRecovery(): boolean;
  /** True while an exclusive connection switch (pairing/upgrade/startup) is running. */
  isConnectionBusy?(): boolean;
  /** Re-run full startup connect when boot failed on a stored pairing. */
  resumeStartup(): Promise<unknown>;
  ensureSchema(): Promise<RemoteSchemaOutcome>;
  refreshDashboard(): Promise<void>;
  lookAgain(): void;
  setOnline(): void;
  setOffline(error: unknown): void;
  promptAuthRepair(message: string): void;
}

/**
 * Finish remote recovery when network connectivity returns:
 * - if a connection switch is already underway, do not compete with it;
 * - if startup with a stored pairing was interrupted, resume full startup so
 *   the learner leaves the error screen and restores their session;
 * - if the app is already open but an earlier schema upgrade or dashboard
 *   refresh failed, finish whichever step is still pending, update Online
 *   status, and refresh habits/reminders;
 * - route expired/revoked credentials through the existing repair flow.
 */
export async function recoverRemoteOnline(
  deps: RemoteOnlineRecoveryDeps,
): Promise<void> {
  if (deps.isConnectionBusy?.()) return;
  if (!deps.hasPairing()) {
    deps.lookAgain();
    return;
  }
  if (deps.isStartupIncomplete()) {
    await deps.resumeStartup();
    return;
  }
  if (deps.isSchemaReady() && !deps.needsDashboardRecovery()) {
    deps.lookAgain();
    return;
  }
  try {
    if (!deps.isSchemaReady()) {
      const outcome = await deps.ensureSchema();
      if (outcome.status === "cancelled") return;
    }
    await deps.refreshDashboard();
    deps.setOnline();
    deps.lookAgain();
  } catch (error) {
    const syncError = toSyncError(error);
    if (syncError.kind === "auth") {
      deps.promptAuthRepair(syncError.message);
      return;
    }
    deps.setOffline(syncError);
    deps.lookAgain();
  }
}

export interface ToggleHabitsShownDeps {
  hasPairing(): boolean;
  isSchemaReady(): boolean;
  isConnectionBusy?(): boolean;
  /** Current persisted learner preference — read fresh after async work. */
  isShown(): boolean;
  setShown(on: boolean): Promise<void>;
  refreshHabits(): Promise<void>;
  ensureSchema(): Promise<RemoteSchemaOutcome>;
  refreshAfterUpgrade(): Promise<void>;
  setOffline(error: unknown): void;
  promptAuthRepair(message: string): void;
}

/**
 * Handle flipping the "Show habits under Today" toggle on Mobile.
 *
 * Persists and paints the learner's latest choice immediately so a quick
 * on -> off flip while a remote schema upgrade is running is never overwritten
 * when the upgrade settles.
 */
export async function toggleHabitsShown(
  on: boolean,
  deps: ToggleHabitsShownDeps,
): Promise<void> {
  await deps.setShown(on);
  if (
    !on ||
    !deps.hasPairing() ||
    deps.isSchemaReady() ||
    deps.isConnectionBusy?.()
  ) {
    return;
  }

  try {
    const outcome = await deps.ensureSchema();
    if (outcome.status === "cancelled") return;
    await deps.refreshAfterUpgrade();
    if (deps.isShown()) {
      await deps.refreshHabits();
    }
  } catch (error) {
    const syncError = toSyncError(error);
    if (syncError.kind === "auth") {
      deps.promptAuthRepair(syncError.message);
      return;
    }
    deps.setOffline(syncError);
    if (deps.isShown()) {
      await deps.refreshHabits();
    }
  }
}
