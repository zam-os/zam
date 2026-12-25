/**
 * Schema upgrades and recovery for a paired server database on Mobile.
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
   * Returns `{ status: "cancelled" }` if `reset()` switches connections before
   * completion so stale SQL never reaches a newly opened library. Other
   * failures are thrown as `SyncError` (`"auth"` vs `"transient"`) and leave
   * `isReady()` false so a later retry can complete the idempotent upgrade.
   */
  ensure(onMigrating?: () => void): Promise<RemoteSchemaOutcome>;
  /** Record that another step (e.g. `upgradeToServerDatabase`) already provisioned this connection. */
  markReady(version?: number): void;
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

    async reset(): Promise<void> {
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
      await draining;
    },
  };
}

export interface RemoteOnlineRecoveryDeps {
  hasPairing(): boolean;
  isStartupIncomplete(): boolean;
  isSchemaReady(): boolean;
  /** Re-run full startup connect when boot failed on a stored pairing. */
  resumeStartup(): Promise<void>;
  ensureSchema(): Promise<RemoteSchemaOutcome>;
  refreshDashboard(): Promise<void>;
  lookAgain(): void;
  setOnline(): void;
  setOffline(error: unknown): void;
  promptAuthRepair(message: string): void;
}

/**
 * Finish remote recovery when network connectivity returns:
 * - if startup with a stored pairing was interrupted, resume full startup so
 *   the learner leaves the error screen and restores their session;
 * - if the app is already open but an earlier schema upgrade failed, complete
 *   the upgrade, refresh the dashboard and connection state, and refresh
 *   habits/reminders;
 * - route expired/revoked credentials through the existing repair flow.
 */
export async function recoverRemoteOnline(
  deps: RemoteOnlineRecoveryDeps,
): Promise<void> {
  if (!deps.hasPairing()) {
    deps.lookAgain();
    return;
  }
  if (deps.isStartupIncomplete()) {
    await deps.resumeStartup();
    return;
  }
  if (deps.isSchemaReady()) {
    deps.lookAgain();
    return;
  }
  try {
    const outcome = await deps.ensureSchema();
    if (outcome.status === "cancelled") return;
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
  if (!on || !deps.hasPairing() || deps.isSchemaReady()) return;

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
