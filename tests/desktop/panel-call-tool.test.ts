import { App } from "@modelcontextprotocol/ext-apps";
import { AppBridge } from "@modelcontextprotocol/ext-apps/app-bridge";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import {
  type CallToolResult,
  ErrorCode,
  McpError,
} from "@modelcontextprotocol/sdk/types.js";
import { describe, expect, it, vi } from "vitest";
import { createCallTool } from "../../desktop/src/panel/context-bar.js";

function fakeApp(opts: {
  capabilities?: Record<string, unknown>;
  callServerTool: (...args: unknown[]) => Promise<CallToolResult>;
}) {
  const callServerTool = vi.fn(opts.callServerTool);
  const app = {
    getHostCapabilities: () => opts.capabilities,
    getHostVersion: () => undefined,
    callServerTool,
  } as unknown as App;
  return { app, callServerTool };
}

const ok = (payload: unknown) => async (): Promise<CallToolResult> => ({
  content: [{ type: "text", text: JSON.stringify(payload) }],
});

describe("createCallTool host capability handling", () => {
  it.each([{ serverTools: {} }, undefined])(
    "uses the SDK default for the queue when serverTools is advertised or capabilities are unknown (%j)",
    async (capabilities) => {
      const { app, callServerTool } = fakeApp({
        capabilities,
        callServerTool: ok({ cards: [] }),
      });
      await expect(createCallTool(app)("zam_get_reviews", {})).resolves.toEqual(
        {
          cards: [],
        },
      );
      expect(callServerTool.mock.calls[0][1]).toBeUndefined();
    },
  );

  it("uses the short deadline until a host without serverTools returns a tool result", async () => {
    const { app, callServerTool } = fakeApp({
      capabilities: { openLinks: {} },
      callServerTool: ok({ cards: [] }),
    });
    const callTool = createCallTool(app);
    await expect(callTool("zam_get_reviews", {})).resolves.toEqual({
      cards: [],
    });
    await expect(callTool("zam_get_reviews", {})).resolves.toEqual({
      cards: [],
    });
    expect(callServerTool.mock.calls[0][1]).toEqual({ timeout: 10_000 });
    expect(callServerTool.mock.calls[1][1]).toBeUndefined();
  });

  it.each(["zam_companion_sample", "zam_submit_review", "zam_studio_bridge"])(
    "keeps the SDK deadline for %s on a host without serverTools",
    async (name) => {
      const { app, callServerTool } = fakeApp({
        capabilities: {},
        callServerTool: ok({ ok: true }),
      });
      await expect(createCallTool(app)(name, {})).resolves.toEqual({
        ok: true,
      });
      expect(callServerTool.mock.calls[0][1]).toBeUndefined();
    },
  );

  it("reports an unanswered Recall queue request through the SDK after 10 seconds", async () => {
    vi.useFakeTimers();
    const [appTransport, hostTransport] = InMemoryTransport.createLinkedPair();
    const app = new App(
      { name: "test-panel", version: "1.0.0" },
      {},
      {
        autoResize: false,
      },
    );
    const host = new AppBridge(
      null,
      { name: "example-host", version: "1.2.3" },
      { openLinks: {}, sampling: {} },
    );
    const callServerTool = vi.fn(() => new Promise<CallToolResult>(() => {}));
    host.oncalltool = callServerTool;

    try {
      await host.connect(hostTransport);
      await app.connect(appTransport);
      const timeout = expect(
        createCallTool(app)("zam_get_reviews", {}),
      ).rejects.toMatchObject({
        message:
          "The zam_get_reviews call timed out in example-host 1.2.3. The advertised capabilities (openLinks, sampling) do not include server tool calls. Open ZAM Desktop or run zam learn.",
        cause: expect.objectContaining({ code: ErrorCode.RequestTimeout }),
      });
      await vi.advanceTimersByTimeAsync(10_000);
      await timeout;
      expect(callServerTool).toHaveBeenCalledOnce();
    } finally {
      vi.useRealTimers();
      await app.close();
      await host.close();
    }
  });

  it("reports the observed timeout for a write and keeps the original error", async () => {
    const cause = new McpError(ErrorCode.RequestTimeout, "Request timed out");
    const { app } = fakeApp({
      capabilities: { serverTools: {} },
      callServerTool: async () => {
        throw cause;
      },
    });
    await expect(
      createCallTool(app)("zam_submit_review", {}),
    ).rejects.toMatchObject({
      message:
        "The zam_submit_review call timed out in unknown host (advertised capabilities: serverTools). Open ZAM Desktop to continue.",
      cause,
    });
  });

  it("reports empty capabilities and suggests Desktop for Settings", async () => {
    const { app } = fakeApp({
      capabilities: {},
      callServerTool: async () => {
        throw new McpError(ErrorCode.RequestTimeout, "Request timed out");
      },
    });
    await expect(
      createCallTool(app)("zam_studio_bridge", { cmd: "study-learning-set" }),
    ).rejects.toThrow(
      "The zam_studio_bridge call timed out in unknown host. The advertised capabilities (none) do not include server tool calls. Open ZAM Desktop to continue.",
    );
  });

  it("passes other errors through unchanged", async () => {
    const cause = new Error("boom");
    const { app } = fakeApp({
      capabilities: { serverTools: {} },
      callServerTool: async () => {
        throw cause;
      },
    });
    await expect(createCallTool(app)("zam_x", {})).rejects.toBe(cause);
  });

  it("keeps surfacing the server's JSON error on isError", async () => {
    const { app } = fakeApp({
      capabilities: { serverTools: {} },
      callServerTool: async () => ({
        isError: true,
        content: [{ type: "text", text: JSON.stringify({ error: "nope" }) }],
      }),
    });
    await expect(createCallTool(app)("zam_x", {})).rejects.toThrow("nope");
  });
});
