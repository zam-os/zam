/**
 * Runs the shared database contract against the mobile Tauri IPC provider,
 * with the invoke stub standing in for the Rust shell. Keeps the WebView
 * provider honest against the same contract as every other provider; the
 * Rust side mirrors the stub's semantics (see mobile/src-tauri/src/db.rs).
 */

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { createTauriDatabase } from "../../mobile/src/provider.js";
import { describeDatabaseContract } from "../helpers/db-contract.js";
import { createTauriInvokeStub } from "../helpers/tauri-invoke-stub.js";

describeDatabaseContract(
  "mobile Tauri IPC provider (invoke stub)",
  async () => {
    const dir = mkdtempSync(join(tmpdir(), "zam-mobile-contract-"));
    const stub = createTauriInvokeStub(join(dir, "contract.db"));
    const db = createTauriDatabase(stub.invoke);
    return {
      db,
      async cleanup() {
        stub.close();
        rmSync(dir, { recursive: true, force: true });
      },
    };
  },
);

describe("mobile Tauri IPC provider pragma translation", () => {
  it("uses pragma_table_info() for table_info so remote Turso migrations work", async () => {
    const dir = mkdtempSync(join(tmpdir(), "zam-mobile-pragma-"));
    const stub = createTauriInvokeStub(join(dir, "pragma.db"));
    const queries: string[] = [];
    const db = createTauriDatabase(async (command, args) => {
      if (command === "db_query" && typeof args?.sql === "string") {
        queries.push(args.sql);
      }
      return stub.invoke(command, args);
    });
    try {
      await db.exec("CREATE TABLE sample (id TEXT PRIMARY KEY, title TEXT);");
      const cols = (await db.pragma("table_info(sample)")) as Array<{
        name: string;
      }>;
      expect(cols.map((c) => c.name)).toEqual(["id", "title"]);
      expect(queries).toContain("SELECT * FROM pragma_table_info('sample')");
      expect(db.dialect).toBe("sqlite");
    } finally {
      stub.close();
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
