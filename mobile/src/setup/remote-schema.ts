/**
 * Schema upgrades for a paired server database on Mobile.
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
  | { status: "migrated"; from: number | null; to: number };

export interface RemoteSchemaUpgrader {
  /** Whether the currently open remote connection has been verified at >= current schema. */
  isReady(): boolean;
  /**
   * Ensure the connected remote database is at least `CURRENT_SCHEMA_VERSION`.
   * Concurrent calls on the same connection share one in-flight upgrade; once
   * confirmed ready, later calls return immediately without another round trip
   * until `reset()` is called.
   *
   * Failures are thrown as `SyncError` (`"auth"` vs `"transient"`) and leave
   * `isReady()` false so a later retry can complete the idempotent upgrade.
   */
  ensure(onMigrating?: () => void): Promise<RemoteSchemaOutcome>;
  /** Record that another step (e.g. `upgradeToServerDatabase`) already provisioned this connection. */
  markReady(version?: number): void;
  /** Clear readiness and detach any in-flight upgrade when the connection closes or switches. */
  reset(): void;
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
      const run = (async (): Promise<RemoteSchemaOutcome> => {
        try {
          const version = await getSchemaVersion(db);
          if (version !== null && version >= CURRENT_SCHEMA_VERSION) {
            if (mine === generation) readyVersion = version;
            return { status: "current", version };
          }
          onMigrating?.();
          await applySchemaAndMigrations(db);
          if (mine === generation) readyVersion = CURRENT_SCHEMA_VERSION;
          return {
            status: "migrated",
            from: version,
            to: CURRENT_SCHEMA_VERSION,
          };
        } catch (error) {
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

    reset(): void {
      generation += 1;
      readyVersion = null;
      inFlight = null;
    },
  };
}
