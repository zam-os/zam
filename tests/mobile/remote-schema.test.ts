/**
 * Automatic schema upgrades on paired server (Turso) libraries in Mobile.
 *
 * Learners who use ZAM only on Android or iOS (e.g. after moving a local
 * library onto Turso) never open a desktop app. Mobile must therefore bring
 * their server database up to `CURRENT_SCHEMA_VERSION` on connect so new
 * schema features like habits (M053) work without a desktop step.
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
import { kernelHabitsSource } from "../../mobile/src/habits-source.js";
import { messageKeys, t, tf } from "../../mobile/src/i18n.js";
import { createTauriDatabase } from "../../mobile/src/provider.js";
import { createRemoteSchemaUpgrader } from "../../mobile/src/setup/remote-schema.js";
import { SyncError } from "../../mobile/src/sync.js";
import {
  applySchemaAndMigrations,
  CURRENT_SCHEMA_VERSION,
  getSchemaVersion,
} from "../../src/kernel/db/provision.js";
import type { Database } from "../../src/kernel/db/types.js";
import { getHabitDay } from "../../src/kernel/habits/habit.js";
import { createTauriInvokeStub } from "../helpers/tauri-invoke-stub.js";

const cleanups: Array<() => void> = [];

afterEach(() => {
  while (cleanups.length > 0) (cleanups.pop() as () => void)();
});

function openMobileDb(name = "remote.db"): {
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
  return { db, queries };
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

const PROVISIONING_TIMEOUT = 60_000;

describe("createRemoteSchemaUpgrader", {
  timeout: PROVISIONING_TIMEOUT,
}, () => {
  it("upgrades a schema-52 remote database so habits appear without a desktop app", async () => {
    const { db } = openMobileDb();
    await seedSchema52(db);

    // Before upgrade, habits are silently hidden because M053 tables are missing.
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

    // Mobile connects and runs the remote schema upgrader.
    const upgrader = createRemoteSchemaUpgrader(db);
    const onMigrating = vi.fn();
    const outcome = await upgrader.ensure(onMigrating);

    expect(outcome).toEqual({
      status: "migrated",
      from: 52,
      to: CURRENT_SCHEMA_VERSION,
    });
    expect(onMigrating).toHaveBeenCalledTimes(1);
    expect(upgrader.isReady()).toBe(true);
    expect(await getSchemaVersion(db)).toBe(CURRENT_SCHEMA_VERSION);

    // Habits now load cleanly and the starter offer is shown immediately.
    const day = await getHabitDay(db, { userId: "me" });
    expect(day.habits).toEqual([]);
    await habits.refresh();
    expect(states.at(-1)).toEqual({ view: "offer" });
  });

  it("provisions an empty remote database that has no tables yet", async () => {
    const { db } = openMobileDb();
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
    const { db, queries } = openMobileDb();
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

    // Subsequent calls on the same connection reuse readiness with zero queries.
    const second = await upgrader.ensure(onMigrating);
    expect(second).toEqual({
      status: "current",
      version: CURRENT_SCHEMA_VERSION,
    });
    expect(queries).toHaveLength(1);
  });

  it("never downgrades a remote database already migrated by a newer ZAM", async () => {
    const { db } = openMobileDb();
    await applySchemaAndMigrations(db);
    const newer = CURRENT_SCHEMA_VERSION + 2;
    await db
      .prepare("UPDATE zam_schema_version SET version = ? WHERE singleton = 1")
      .run(newer);

    const upgrader = createRemoteSchemaUpgrader(db);
    const onMigrating = vi.fn();
    const outcome = await upgrader.ensure(onMigrating);

    expect(outcome).toEqual({ status: "current", version: newer });
    expect(onMigrating).not.toHaveBeenCalled();
    expect(await getSchemaVersion(db)).toBe(newer);
  });

  it("coalesces concurrent ensure calls into a single upgrade pass", async () => {
    const { db } = openMobileDb();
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
    const { db } = openMobileDb();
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

  it("does not let a stale upgrade mark a reset connection ready", async () => {
    const { db } = openMobileDb();
    await applySchemaAndMigrations(db);

    let releaseRead = () => {};
    const blockedRead = new Promise<void>((resolve) => {
      releaseRead = resolve;
    });
    let blockNext = true;
    const controlledDb: Database = {
      ...db,
      prepare(sql: string) {
        const stmt = db.prepare(sql);
        return {
          ...stmt,
          async get(...params: unknown[]) {
            if (blockNext) {
              blockNext = false;
              await blockedRead;
            }
            return stmt.get(...params);
          },
        };
      },
    };

    const upgrader = createRemoteSchemaUpgrader(controlledDb);
    const stale = upgrader.ensure();
    upgrader.reset();
    releaseRead();
    await stale;

    expect(upgrader.isReady()).toBe(false);
  });
});

describe("mobile remote schema upgrade wiring", () => {
  const main = readFileSync(
    join(import.meta.dirname, "..", "..", "mobile", "src", "main.ts"),
    "utf-8",
  );

  it("upgrades paired server databases in connect before refreshing the dashboard", () => {
    const connectIdx = main.indexOf("async function connect(");
    const body = main.slice(connectIdx, connectIdx + 1600);
    const resetIdx = body.indexOf("remoteSchema.reset()");
    const syncIdx = body.indexOf("await synchronize(");
    const ensureIdx = body.indexOf("await remoteSchema.ensure(");
    const refreshIdx = body.indexOf("await refresh(payload.learner.userId)");

    expect(resetIdx).toBeGreaterThan(-1);
    expect(syncIdx).toBeGreaterThan(resetIdx);
    expect(ensureIdx).toBeGreaterThan(syncIdx);
    expect(refreshIdx).toBeGreaterThan(ensureIdx);
  });

  it("retries remote schema upgrades on manual resync, online recovery, and habits toggle", () => {
    const resync = main.slice(
      main.indexOf('resyncButton.addEventListener("click"'),
      main.indexOf("async function openLocalLibrary"),
    );
    expect(resync).toContain("await remoteSchema.ensure(");

    const toggle = main.slice(
      main.indexOf('habitsShown.addEventListener("change"'),
      main.indexOf('startReviewButton.addEventListener("click"'),
    );
    expect(toggle).toContain("remoteSchema.ensure(");

    const online = main.slice(
      main.indexOf('window.addEventListener("online"'),
      main.indexOf('window.addEventListener("focus"'),
    );
    expect(online).toContain("remoteSchema.ensure(");
  });

  it("defines the upgrading status text in both German and English", () => {
    expect(messageKeys("de")).toContain("upgrading_server_db");
    expect(messageKeys("en")).toContain("upgrading_server_db");
  });
});
