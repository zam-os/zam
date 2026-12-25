/**
 * Automatic schema upgrades, online recovery, and habits toggle handling for
 * paired server (Turso) libraries in Mobile.
 *
 * Learners who use ZAM only on Android or iOS (e.g. after moving a local
 * library onto Turso) never open a desktop app. Mobile must therefore bring
 * their server database up to `CURRENT_SCHEMA_VERSION` on connect so new
 * schema features like habits (M053) work without a desktop step — while
 * keeping migrations strictly bound to the connection they started on and
 * never lowering a newer schema marker written by another device.
 */

import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createHabitsController,
  type HabitsState,
  habitError,
} from "../../desktop/src/habits/habits-view.js";
import {
  kernelHabitsSource,
  readHabitsShown,
  writeHabitsShown,
} from "../../mobile/src/habits-source.js";
import { messageKeys, t, tf } from "../../mobile/src/i18n.js";
import { createTauriDatabase } from "../../mobile/src/provider.js";
import {
  type ConnectionTurn,
  createConnectionCoordinator,
  createRemoteSchemaUpgrader,
  recoverRemoteOnline,
  toggleHabitsShown,
} from "../../mobile/src/setup/remote-schema.js";
import { SyncError } from "../../mobile/src/sync.js";
import {
  applySchemaAndMigrations,
  CURRENT_SCHEMA_VERSION,
  getSchemaVersion,
} from "../../src/kernel/db/provision.js";
import type { Database } from "../../src/kernel/db/types.js";
import { getHabitDay } from "../../src/kernel/habits/habit.js";
import {
  createTauriInvokeStub,
  type TauriInvokeStub,
} from "../helpers/tauri-invoke-stub.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) (cleanups.pop() as () => void)();
});

function openStub(name = "remote.db"): {
  stub: TauriInvokeStub;
  db: Database;
  queries: string[];
} {
  const dir = mkdtempSync(join(tmpdir(), "zam-mobile-remote-schema-"));
  const stub = createTauriInvokeStub(join(dir, name));
  const queries: string[] = [];
  const db = createTauriDatabase(async (command, args) => {
    if (command === "db_query" && typeof args?.sql === "string") {
      queries.push(args.sql);
    }
    return stub.invoke(command, args);
  });
  cleanups.push(() => {
    stub.close();
    rmSync(dir, { recursive: true, force: true });
  });
  return { stub, db, queries };
}

/** Simulate a pre-0.73.0 Turso database at schema 52 (without M053 habit tables). */
async function seedSchema52(db: Database): Promise<void> {
  await applySchemaAndMigrations(db);
  await db.exec(`
    DROP TABLE IF EXISTS habit_checks;
    DROP TABLE IF EXISTS habit_short_days;
    DROP TABLE IF EXISTS habits;
  `);
  await db
    .prepare("UPDATE zam_schema_version SET version = 52 WHERE singleton = 1")
    .run();
}

/** Simulate a newer Turso database already upgraded by a newer ZAM client. */
async function seedSchemaVersion(db: Database, version: number): Promise<void> {
  await applySchemaAndMigrations(db);
  await db
    .prepare("UPDATE zam_schema_version SET version = ? WHERE singleton = 1")
    .run(version);
}

/** A switchable Tauri handle mirroring `mobile/src-tauri/src/db.rs`'s single active connection. */
function createSwitchableTauriDb(initial: TauriInvokeStub) {
  let active = initial;
  const opsByStub = new Map<TauriInvokeStub, string[]>();
  const record = (target: TauriInvokeStub, command: string) => {
    const list = opsByStub.get(target) ?? [];
    list.push(command);
    opsByStub.set(target, list);
  };
  let intercept:
    | ((
        target: TauriInvokeStub,
        command: string,
        args?: Record<string, unknown>,
      ) => Promise<unknown>)
    | null = null;

  const db = createTauriDatabase(async (command, args) => {
    const target = active;
    record(target, command);
    if (intercept) return intercept(target, command, args);
    return target.invoke(command, args);
  });

  return {
    db,
    switchTo(next: TauriInvokeStub) {
      active = next;
    },
    setIntercept(fn: typeof intercept) {
      intercept = fn;
    },
    opsOn(target: TauriInvokeStub): string[] {
      return [...(opsByStub.get(target) ?? [])];
    },
  };
}

function gate(): {
  promise: Promise<void>;
  release: () => void;
} {
  let release = () => {};
  const promise = new Promise<void>((resolve) => {
    release = resolve;
  });
  return { promise, release };
}

const PROVISIONING_TIMEOUT = 60_000;

describe("createRemoteSchemaUpgrader", {
  timeout: PROVISIONING_TIMEOUT,
}, () => {
  it("upgrades a schema-52 remote database so habits appear without a desktop app", async () => {
    const { db } = openStub();
    await seedSchema52(db);

    const states: HabitsState[] = [];
    let shown = true;
    const habits = createHabitsController({
      source: kernelHabitsSource(
        db,
        () => "me",
        () => "de",
      ),
      locale: () => "de",
      errorMessage: (error) => habitError(error, { t, tf }),
      shown: {
        get: () => shown,
        set: (on) => {
          shown = on;
        },
      },
      paint: (state) => states.push(state),
    });

    await habits.refresh();
    expect(states.at(-1)).toEqual({ view: "hidden", justDismissed: false });

    // Connect sequence: reset -> upgrade -> refresh dashboard -> refresh habits.
    const upgrader = createRemoteSchemaUpgrader(db);
    const onMigrating = vi.fn();
    await upgrader.reset();
    const outcome = await upgrader.ensure(onMigrating);

    expect(outcome).toEqual({
      status: "migrated",
      from: 52,
      to: CURRENT_SCHEMA_VERSION,
    });
    expect(onMigrating).toHaveBeenCalledTimes(1);
    expect(upgrader.isReady()).toBe(true);
    expect(await getSchemaVersion(db)).toBe(CURRENT_SCHEMA_VERSION);

    const day = await getHabitDay(db, { userId: "me" });
    expect(day.habits).toEqual([]);
    await habits.refresh();
    expect(states.at(-1)).toEqual({ view: "offer" });
  });

  it("provisions an empty remote database that has no tables yet", async () => {
    const { db } = openStub();
    const upgrader = createRemoteSchemaUpgrader(db);
    const onMigrating = vi.fn();

    const outcome = await upgrader.ensure(onMigrating);

    expect(outcome).toEqual({
      status: "migrated",
      from: null,
      to: CURRENT_SCHEMA_VERSION,
    });
    expect(onMigrating).toHaveBeenCalledTimes(1);
    expect(await getSchemaVersion(db)).toBe(CURRENT_SCHEMA_VERSION);
  });

  it("pays one version read and skips DDL when already at the current schema", async () => {
    const { db, queries } = openStub();
    await applySchemaAndMigrations(db);
    queries.length = 0;

    const upgrader = createRemoteSchemaUpgrader(db);
    const onMigrating = vi.fn();
    const first = await upgrader.ensure(onMigrating);

    expect(first).toEqual({
      status: "current",
      version: CURRENT_SCHEMA_VERSION,
    });
    expect(onMigrating).not.toHaveBeenCalled();
    expect(queries).toHaveLength(1);
    expect(upgrader.isReady()).toBe(true);

    const second = await upgrader.ensure(onMigrating);
    expect(second).toEqual({
      status: "current",
      version: CURRENT_SCHEMA_VERSION,
    });
    expect(queries).toHaveLength(1);
  });

  it("never downgrades a remote database already migrated by a newer ZAM", async () => {
    const { db } = openStub();
    const newer = CURRENT_SCHEMA_VERSION + 2;
    await seedSchemaVersion(db, newer);

    const upgrader = createRemoteSchemaUpgrader(db);
    const onMigrating = vi.fn();
    const outcome = await upgrader.ensure(onMigrating);

    expect(outcome).toEqual({ status: "current", version: newer });
    expect(onMigrating).not.toHaveBeenCalled();
    expect(await getSchemaVersion(db)).toBe(newer);
  });

  it("keeps a newer schema marker written by another device during Mobile's migration", async () => {
    const { db, stub } = openStub();
    await seedSchema52(db);
    const newer = CURRENT_SCHEMA_VERSION + 2;

    let bumped = false;
    const racingDb = createTauriDatabase(async (command, args) => {
      const result = await stub.invoke(command, args);
      // Right after Mobile reads version 52, another device finishes upgrading to 55.
      if (
        !bumped &&
        command === "db_query" &&
        typeof args?.sql === "string" &&
        args.sql.includes("zam_schema_version")
      ) {
        bumped = true;
        await stub.invoke("db_execute", {
          sql: "UPDATE zam_schema_version SET version = ? WHERE singleton = 1",
          params: [newer],
        });
      }
      return result;
    });

    const upgrader = createRemoteSchemaUpgrader(racingDb);
    await upgrader.ensure();

    expect(bumped).toBe(true);
    expect(await getSchemaVersion(db)).toBe(newer);
  });

  it("coalesces concurrent ensure calls into a single upgrade pass", async () => {
    const { db } = openStub();
    await seedSchema52(db);

    const upgrader = createRemoteSchemaUpgrader(db);
    const onMigrating = vi.fn();
    const [a, b] = await Promise.all([
      upgrader.ensure(onMigrating),
      upgrader.ensure(onMigrating),
    ]);

    expect(a).toEqual({
      status: "migrated",
      from: 52,
      to: CURRENT_SCHEMA_VERSION,
    });
    expect(b).toEqual(a);
    expect(onMigrating).toHaveBeenCalledTimes(1);
  });

  it("classifies failures as SyncError, keeps readiness false, and recovers on retry", async () => {
    const { db } = openStub();
    await seedSchema52(db);

    let failMode: "auth" | "transient" | null = "transient";
    const flakyDb: Database = {
      ...db,
      async exec(sql: string) {
        if (failMode === "transient") {
          throw new Error("connection reset by peer");
        }
        if (failMode === "auth") {
          throw new Error("HTTP 403 Forbidden");
        }
        return db.exec(sql);
      },
    };

    const upgrader = createRemoteSchemaUpgrader(flakyDb);

    await expect(upgrader.ensure()).rejects.toMatchObject({
      name: "SyncError",
      kind: "transient",
    });
    expect(upgrader.isReady()).toBe(false);

    failMode = "auth";
    await expect(upgrader.ensure()).rejects.toBeInstanceOf(SyncError);
    await expect(upgrader.ensure()).rejects.toMatchObject({ kind: "auth" });
    expect(upgrader.isReady()).toBe(false);

    failMode = null;
    const recovered = await upgrader.ensure();
    expect(recovered).toEqual({
      status: "migrated",
      from: 52,
      to: CURRENT_SCHEMA_VERSION,
    });
    expect(upgrader.isReady()).toBe(true);
  });

  it("writes zero statements to library B when switching connections after library A's version read", async () => {
    const libA = openStub("library-a.db");
    const libB = openStub("library-b.db");
    await seedSchema52(libA.db);
    const newer = CURRENT_SCHEMA_VERSION + 2;
    await seedSchemaVersion(libB.db, newer);

    const handle = createSwitchableTauriDb(libA.stub);
    const readStarted = gate();
    const releaseRead = gate();
    let blocked = true;
    handle.setIntercept(async (target, command, args) => {
      const result = await target.invoke(command, args);
      if (blocked && target === libA.stub && command === "db_query") {
        blocked = false;
        readStarted.release();
        await releaseRead.promise;
      }
      return result;
    });

    const upgrader = createRemoteSchemaUpgrader(handle.db);
    const onMigrating = vi.fn();
    const stale = upgrader.ensure(onMigrating);
    await readStarted.promise;

    // Caller starts switching connections: reset drains the old task before db_open(B).
    const resetDone = upgrader.reset();
    releaseRead.release();
    await resetDone;
    handle.switchTo(libB.stub);

    expect(await stale).toEqual({ status: "cancelled" });
    expect(onMigrating).not.toHaveBeenCalled();
    expect(upgrader.isReady()).toBe(false);
    expect(handle.opsOn(libB.stub)).toEqual([]);
    expect(await getSchemaVersion(libB.db)).toBe(newer);
  });

  it("writes zero statements to library B when switching connections mid-DDL on library A", async () => {
    const libA = openStub("library-a-ddl.db");
    const libB = openStub("library-b-ddl.db");
    await seedSchema52(libA.db);
    const newer = CURRENT_SCHEMA_VERSION + 2;
    await seedSchemaVersion(libB.db, newer);

    const handle = createSwitchableTauriDb(libA.stub);
    const ddlStarted = gate();
    const releaseDdl = gate();
    let blocked = true;
    handle.setIntercept(async (target, command, args) => {
      if (blocked && target === libA.stub && command === "db_execute_batch") {
        blocked = false;
        ddlStarted.release();
        await releaseDdl.promise;
      }
      return target.invoke(command, args);
    });

    const upgrader = createRemoteSchemaUpgrader(handle.db);
    const stale = upgrader.ensure();
    await ddlStarted.promise;

    // Drain and cancel before switching the underlying connection to library B.
    const resetDone = upgrader.reset();
    releaseDdl.release();
    await resetDone;
    handle.switchTo(libB.stub);

    expect(await stale).toEqual({ status: "cancelled" });
    expect(upgrader.isReady()).toBe(false);
    expect(handle.opsOn(libB.stub)).toEqual([]);
    expect(await getSchemaVersion(libB.db)).toBe(newer);
    // Library A stopped before stamping CURRENT_SCHEMA_VERSION.
    expect(await getSchemaVersion(libA.db)).toBe(52);
  });
});

describe("createConnectionCoordinator", {
  timeout: PROVISIONING_TIMEOUT,
}, () => {
  it("serializes automatic recovery A and manual pairing B so active library, saved pairing, and migrated DB end up on B", async () => {
    const libA = openStub("pair-a.db");
    const libB = openStub("pair-b.db");
    await seedSchema52(libA.db);
    await seedSchema52(libB.db);

    const handle = createSwitchableTauriDb(libA.stub);
    const upgrader = createRemoteSchemaUpgrader(handle.db);
    const coordinator = createConnectionCoordinator({
      onSupersede: () => upgrader.cancel(),
    });

    const openAStarted = gate();
    const releaseOpenA = gate();
    let activeName: "A" | "B" | null = null;
    let savedPairing: "A" | "B" | null = null;
    let status: "Online" | "Offline" = "Offline";

    const openNative = async (which: "A" | "B") => {
      if (which === "A") {
        openAStarted.release();
        await releaseOpenA.promise;
        handle.switchTo(libA.stub);
        activeName = "A";
      } else {
        handle.switchTo(libB.stub);
        activeName = "B";
      }
    };

    const runConnect = async (
      which: "A" | "B",
      save: boolean,
      turn: ConnectionTurn,
    ) => {
      if (turn.isSuperseded()) return;
      await upgrader.reset();
      if (turn.isSuperseded()) return;
      await openNative(which);
      if (turn.isSuperseded()) return;
      const outcome = await upgrader.ensure();
      if (outcome.status === "cancelled" || turn.isSuperseded()) return;
      if (save) savedPairing = which;
      status = "Online";
    };

    // 1. Automatic recovery for A starts and blocks in db_open(A)'s probe.
    const autoA = coordinator.run((turn) => runConnect("A", false, turn), {
      ifIdle: true,
    });
    await openAStarted.promise;

    // 2. Learner manually pairs B while A's db_open probe is still in flight.
    const manualB = coordinator.run((turn) => runConnect("B", true, turn));

    // 3. Release A's probe: A exits immediately and B takes over exclusively.
    releaseOpenA.release();
    await Promise.all([autoA, manualB]);

    expect(activeName).toBe("B");
    expect(savedPairing).toBe("B");
    expect(status).toBe("Online");
    expect(await getSchemaVersion(libB.db)).toBe(CURRENT_SCHEMA_VERSION);
    expect(await getSchemaVersion(libA.db)).toBe(52);
  });

  it("cancels an in-progress migration on A when manual pairing B supersedes it", async () => {
    const libA = openStub("mid-ddl-a.db");
    const libB = openStub("mid-ddl-b.db");
    await seedSchema52(libA.db);
    await seedSchema52(libB.db);

    const handle = createSwitchableTauriDb(libA.stub);
    const ddlStarted = gate();
    const releaseDdl = gate();
    let blocked = true;
    handle.setIntercept(async (target, command, args) => {
      if (blocked && target === libA.stub && command === "db_execute_batch") {
        blocked = false;
        ddlStarted.release();
        await releaseDdl.promise;
      }
      return target.invoke(command, args);
    });

    const upgrader = createRemoteSchemaUpgrader(handle.db);
    const coordinator = createConnectionCoordinator({
      onSupersede: () => upgrader.cancel(),
    });
    let savedPairing: "A" | "B" | null = null;

    const autoA = coordinator.run(
      async (turn) => {
        await upgrader.reset();
        handle.switchTo(libA.stub);
        const outcome = await upgrader.ensure();
        if (outcome.status === "cancelled" || turn.isSuperseded()) return;
        savedPairing = "A";
      },
      { ifIdle: true },
    );
    await ddlStarted.promise;

    const manualB = coordinator.run(async (turn) => {
      await upgrader.reset();
      handle.switchTo(libB.stub);
      const outcome = await upgrader.ensure();
      if (outcome.status === "cancelled" || turn.isSuperseded()) return;
      savedPairing = "B";
    });

    releaseDdl.release();
    await Promise.all([autoA, manualB]);

    expect(savedPairing).toBe("B");
    expect(await getSchemaVersion(libB.db)).toBe(CURRENT_SCHEMA_VERSION);
    expect(await getSchemaVersion(libA.db)).toBe(52);
  });

  it("does not let automatic recovery supersede an active manual pairing", async () => {
    const coordinator = createConnectionCoordinator();
    const holdManual = gate();
    let manualSuperseded = false;
    const autoTask = vi.fn(async () => {});

    const manual = coordinator.run(async (turn) => {
      await holdManual.promise;
      manualSuperseded = turn.isSuperseded();
    });

    await coordinator.run(autoTask, { ifIdle: true });
    holdManual.release();
    await manual;

    expect(autoTask).not.toHaveBeenCalled();
    expect(manualSuperseded).toBe(false);
  });
});

describe("recoverRemoteOnline", { timeout: PROVISIONING_TIMEOUT }, () => {
  it("resumes interrupted startup when connectivity returns after a failed boot", async () => {
    const resumeStartup = vi.fn(async () => {});
    const ensureSchema = vi.fn(async () => ({
      status: "current" as const,
      version: CURRENT_SCHEMA_VERSION,
    }));
    const lookAgain = vi.fn();

    await recoverRemoteOnline({
      hasPairing: () => true,
      isStartupIncomplete: () => true,
      isSchemaReady: () => false,
      needsDashboardRecovery: () => false,
      resumeStartup,
      ensureSchema,
      refreshDashboard: vi.fn(async () => {}),
      lookAgain,
      setOnline: vi.fn(),
      setOffline: vi.fn(),
      promptAuthRepair: vi.fn(),
    });

    expect(resumeStartup).toHaveBeenCalledTimes(1);
    expect(ensureSchema).not.toHaveBeenCalled();
    expect(lookAgain).not.toHaveBeenCalled();
  });

  it("finishes migration, refreshes dashboard, updates online status, and refreshes habits", async () => {
    const { db } = openStub();
    await seedSchema52(db);
    const upgrader = createRemoteSchemaUpgrader(db);

    const events: string[] = [];
    await recoverRemoteOnline({
      hasPairing: () => true,
      isStartupIncomplete: () => false,
      isSchemaReady: () => upgrader.isReady(),
      needsDashboardRecovery: () => true,
      resumeStartup: vi.fn(async () => {}),
      ensureSchema: () => upgrader.ensure(() => events.push("migrating")),
      refreshDashboard: async () => {
        events.push("refreshDashboard");
      },
      lookAgain: () => {
        events.push("lookAgain");
      },
      setOnline: () => {
        events.push("online");
      },
      setOffline: () => {
        events.push("offline");
      },
      promptAuthRepair: () => {
        events.push("authRepair");
      },
    });

    expect(events).toEqual([
      "migrating",
      "refreshDashboard",
      "online",
      "lookAgain",
    ]);
    expect(upgrader.isReady()).toBe(true);
    expect(await getSchemaVersion(db)).toBe(CURRENT_SCHEMA_VERSION);
  });

  it("retries dashboard recovery on a later online event even when schema is already ready", async () => {
    const { db } = openStub();
    await seedSchema52(db);
    const upgrader = createRemoteSchemaUpgrader(db);

    let failDashboard = true;
    let needsDashboardRecovery = true;
    let connectionLabel: "Online" | "Offline" = "Offline";
    let dashboardRefreshes = 0;
    const ensureSpy = vi.fn(() => upgrader.ensure());
    const lookAgain = vi.fn();

    const deps = {
      hasPairing: () => true,
      isStartupIncomplete: () => false,
      isSchemaReady: () => upgrader.isReady(),
      needsDashboardRecovery: () => needsDashboardRecovery,
      resumeStartup: vi.fn(async () => {}),
      ensureSchema: ensureSpy,
      refreshDashboard: async () => {
        dashboardRefreshes += 1;
        if (failDashboard) throw new Error("network dropped");
      },
      lookAgain,
      setOnline: () => {
        needsDashboardRecovery = false;
        connectionLabel = "Online";
      },
      setOffline: () => {
        needsDashboardRecovery = true;
        connectionLabel = "Offline";
      },
      promptAuthRepair: vi.fn(),
    };

    // Retry 1: migration succeeds, then refreshDashboard fails -> stays Offline.
    await recoverRemoteOnline(deps);
    expect(upgrader.isReady()).toBe(true);
    expect(connectionLabel).toBe("Offline");
    expect(needsDashboardRecovery).toBe(true);
    expect(ensureSpy).toHaveBeenCalledTimes(1);

    // Retry 2: schema is already ready, but dashboard recovery still runs and sets Online.
    failDashboard = false;
    await recoverRemoteOnline(deps);
    expect(ensureSpy).toHaveBeenCalledTimes(1);
    expect(dashboardRefreshes).toBe(2);
    expect(connectionLabel).toBe("Online");
    expect(needsDashboardRecovery).toBe(false);

    // Retry 3: both schema and dashboard are healthy -> only lookAgain runs.
    await recoverRemoteOnline(deps);
    expect(dashboardRefreshes).toBe(2);
    expect(lookAgain).toHaveBeenCalledTimes(3);
  });

  it("skips online recovery while a connection switch is already underway", async () => {
    const resumeStartup = vi.fn(async () => {});
    const ensureSchema = vi.fn(async () => ({
      status: "current" as const,
      version: CURRENT_SCHEMA_VERSION,
    }));
    const lookAgain = vi.fn();

    await recoverRemoteOnline({
      hasPairing: () => true,
      isStartupIncomplete: () => true,
      isSchemaReady: () => false,
      needsDashboardRecovery: () => true,
      isConnectionBusy: () => true,
      resumeStartup,
      ensureSchema,
      refreshDashboard: vi.fn(async () => {}),
      lookAgain,
      setOnline: vi.fn(),
      setOffline: vi.fn(),
      promptAuthRepair: vi.fn(),
    });

    expect(resumeStartup).not.toHaveBeenCalled();
    expect(ensureSchema).not.toHaveBeenCalled();
    expect(lookAgain).not.toHaveBeenCalled();
  });

  it("routes authentication failures during online recovery to the repair flow", async () => {
    const promptAuthRepair = vi.fn();
    const setOnline = vi.fn();
    const setOffline = vi.fn();
    const lookAgain = vi.fn();

    await recoverRemoteOnline({
      hasPairing: () => true,
      isStartupIncomplete: () => false,
      isSchemaReady: () => false,
      needsDashboardRecovery: () => true,
      resumeStartup: vi.fn(async () => {}),
      ensureSchema: async () => {
        throw new SyncError("auth", "HTTP 401 Unauthorized");
      },
      refreshDashboard: vi.fn(async () => {}),
      lookAgain,
      setOnline,
      setOffline,
      promptAuthRepair,
    });

    expect(promptAuthRepair).toHaveBeenCalledWith("HTTP 401 Unauthorized");
    expect(setOnline).not.toHaveBeenCalled();
    expect(setOffline).not.toHaveBeenCalled();
    expect(lookAgain).not.toHaveBeenCalled();
  });

  it("leaves status untouched when recovery is cancelled by a connection switch", async () => {
    const setOnline = vi.fn();
    const refreshDashboard = vi.fn(async () => {});
    const lookAgain = vi.fn();

    await recoverRemoteOnline({
      hasPairing: () => true,
      isStartupIncomplete: () => false,
      isSchemaReady: () => false,
      needsDashboardRecovery: () => true,
      resumeStartup: vi.fn(async () => {}),
      ensureSchema: async () => ({ status: "cancelled" }),
      refreshDashboard,
      lookAgain,
      setOnline,
      setOffline: vi.fn(),
      promptAuthRepair: vi.fn(),
    });

    expect(refreshDashboard).not.toHaveBeenCalled();
    expect(setOnline).not.toHaveBeenCalled();
    expect(lookAgain).not.toHaveBeenCalled();
  });
});

describe("toggleHabitsShown", { timeout: PROVISIONING_TIMEOUT }, () => {
  it("preserves a quick on -> off choice while the remote schema upgrade is pending", async () => {
    const { db } = openStub();
    await seedSchema52(db);

    const store = new Map<string, string>();
    const storage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
    };
    const states: HabitsState[] = [];
    const habits = createHabitsController({
      source: kernelHabitsSource(
        db,
        () => "me",
        () => "de",
      ),
      locale: () => "de",
      errorMessage: (error) => habitError(error, { t, tf }),
      shown: {
        get: () => readHabitsShown(storage),
        set: (on) => writeHabitsShown(storage, on),
      },
      paint: (state) => states.push(state),
    });

    const upgradeStarted = gate();
    const releaseUpgrade = gate();
    const upgrader = createRemoteSchemaUpgrader(db);
    const deps = {
      hasPairing: () => true,
      isSchemaReady: () => upgrader.isReady(),
      isShown: () => readHabitsShown(storage),
      setShown: (on: boolean) => habits.setShown(on),
      refreshHabits: () => habits.refresh(),
      ensureSchema: async () => {
        upgradeStarted.release();
        await releaseUpgrade.promise;
        return upgrader.ensure();
      },
      refreshAfterUpgrade: vi.fn(async () => {}),
      setOffline: vi.fn(),
      promptAuthRepair: vi.fn(),
    };

    // Learner switches Habits ON, then immediately OFF while upgrade is pending.
    const turnOn = toggleHabitsShown(true, deps);
    await upgradeStarted.promise;
    await toggleHabitsShown(false, deps);

    expect(readHabitsShown(storage)).toBe(false);
    expect(states.at(-1)).toEqual({ view: "hidden", justDismissed: false });

    releaseUpgrade.release();
    await turnOn;

    // Storage still says disabled and the offer never pops back in.
    expect(readHabitsShown(storage)).toBe(false);
    expect(states.at(-1)).toEqual({ view: "hidden", justDismissed: false });
  });

  it("shows habits after upgrading when the learner leaves the toggle enabled", async () => {
    const { db } = openStub();
    await seedSchema52(db);

    const store = new Map<string, string>();
    const storage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
    };
    writeHabitsShown(storage, false);

    const states: HabitsState[] = [];
    const habits = createHabitsController({
      source: kernelHabitsSource(
        db,
        () => "me",
        () => "de",
      ),
      locale: () => "de",
      errorMessage: (error) => habitError(error, { t, tf }),
      shown: {
        get: () => readHabitsShown(storage),
        set: (on) => writeHabitsShown(storage, on),
      },
      paint: (state) => states.push(state),
    });

    const upgrader = createRemoteSchemaUpgrader(db);
    const refreshAfterUpgrade = vi.fn(async () => {});

    await toggleHabitsShown(true, {
      hasPairing: () => true,
      isSchemaReady: () => upgrader.isReady(),
      isShown: () => readHabitsShown(storage),
      setShown: (on) => habits.setShown(on),
      refreshHabits: () => habits.refresh(),
      ensureSchema: () => upgrader.ensure(),
      refreshAfterUpgrade,
      setOffline: vi.fn(),
      promptAuthRepair: vi.fn(),
    });

    expect(readHabitsShown(storage)).toBe(true);
    expect(refreshAfterUpgrade).toHaveBeenCalledTimes(1);
    expect(states.at(-1)).toEqual({ view: "offer" });
  });

  it("routes authentication failures triggered from the toggle to repair", async () => {
    const promptAuthRepair = vi.fn();
    let shown = false;

    await toggleHabitsShown(true, {
      hasPairing: () => true,
      isSchemaReady: () => false,
      isShown: () => shown,
      setShown: async (on) => {
        shown = on;
      },
      refreshHabits: vi.fn(async () => {}),
      ensureSchema: async () => {
        throw new SyncError("auth", "403 Forbidden");
      },
      refreshAfterUpgrade: vi.fn(async () => {}),
      setOffline: vi.fn(),
      promptAuthRepair,
    });

    expect(shown).toBe(true);
    expect(promptAuthRepair).toHaveBeenCalledWith("403 Forbidden");
  });
});

describe("mobile remote schema upgrade wiring", () => {
  const main = readFileSync(
    join(import.meta.dirname, "..", "..", "mobile", "src", "main.ts"),
    "utf-8",
  );

  it("drains remoteSchema before every db_close and serializes connection switches", () => {
    const closeMatches = [...main.matchAll(/await invoke\("db_close"\)/g)];
    expect(closeMatches.length).toBeGreaterThanOrEqual(4);
    for (const match of closeMatches) {
      const idx = match.index ?? 0;
      expect(main.slice(Math.max(0, idx - 160), idx)).toContain(
        "await remoteSchema.reset()",
      );
    }

    const connectIdx = main.indexOf("async function connect(");
    const body = main.slice(connectIdx, connectIdx + 2200);
    const resetIdx = body.indexOf("await remoteSchema.reset()");
    const syncIdx = body.indexOf("await synchronize(");
    const ensureIdx = body.indexOf("await remoteSchema.ensure(");
    const refreshIdx = body.indexOf("await refresh(payload.learner.userId)");

    expect(resetIdx).toBeGreaterThan(-1);
    expect(syncIdx).toBeGreaterThan(resetIdx);
    expect(ensureIdx).toBeGreaterThan(syncIdx);
    expect(refreshIdx).toBeGreaterThan(ensureIdx);

    for (const fn of [
      "async function resumeRemoteStartup(",
      "async function applyPairing(",
      "async function runUpgrade(",
      "async function startOnThisDevice(",
      "async function start(",
    ]) {
      const startIdx = main.indexOf(fn);
      expect(main.slice(startIdx, startIdx + 900), fn).toContain(
        "connectionCoordinator.run(",
      );
    }
  });

  it("delegates online recovery, manual resync, and the habits toggle to the helpers", () => {
    const resync = main.slice(
      main.indexOf('resyncButton.addEventListener("click"'),
      main.indexOf("async function openLocalLibrary"),
    );
    expect(resync).toContain("remoteSchema.ensure(");

    const toggle = main.slice(
      main.indexOf('habitsShown.addEventListener("change"'),
      main.indexOf('startReviewButton.addEventListener("click"'),
    );
    expect(toggle).toContain("toggleHabitsShown(");

    const online = main.slice(
      main.indexOf('window.addEventListener("online"'),
      main.indexOf('window.addEventListener("focus"'),
    );
    expect(online).toContain("recoverRemoteOnline(");
    expect(online).toContain("needsDashboardRecovery");
    expect(online).toContain("isConnectionBusy");
  });

  it("defines the upgrading status text in both German and English", () => {
    expect(messageKeys("de")).toContain("upgrading_server_db");
    expect(messageKeys("en")).toContain("upgrading_server_db");
  });
});
