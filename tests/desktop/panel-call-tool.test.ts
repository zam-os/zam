import type { App } from "@modelcontextprotocol/ext-apps";
import { describe, expect, it, vi } from "vitest";
import {
  createCallTool,
  describeHost,
  UNADVERTISED_TOOL_CALL_TIMEOUT_MS,
} from "../../desktop/src/panel/context-bar.js";

function timeoutError(): Error {
  return Object.assign(new Error("MCP error -32001: Request timed out"), {
    code: -32001,
  });
}

function fakeApp(opts: {
  capabilities?: Record<string, unknown>;
  host?: { name: string; version: string };
  callServerTool: (...args: unknown[]) => Promise<unknown>;
}) {
  const callServerTool = vi.fn(opts.callServerTool);
  const app = {
    getHostCapabilities: () => opts.capabilities,
    getHostVersion: () => opts.host,
    callServerTool,
  } as unknown as App;
  return { app, callServerTool };
}

const ok = (payload: unknown) => async () => ({
  content: [{ type: "text", text: JSON.stringify(payload) }],
});

describe("createCallTool host capability handling", () => {
  it("uses the SDK default timeout when the host advertises serverTools", async () => {
    const { app, callServerTool } = fakeApp({
      capabilities: { serverTools: {} },
      callServerTool: ok({ cards: [] }),
    });
    await expect(createCallTool(app)("zam_get_reviews", {})).resolves.toEqual({
      cards: [],
    });
    expect(callServerTool.mock.calls[0][1]).toBeUndefined();
  });

  it("still tries the call, with a short timeout, when serverTools is not advertised", async () => {
    const { app, callServerTool } = fakeApp({
      capabilities: { openLinks: {} },
      callServerTool: ok({ ok: true }),
    });
    await expect(createCallTool(app)("zam_get_reviews", {})).resolves.toEqual({
      ok: true,
    });
    expect(callServerTool.mock.calls[0][1]).toEqual({
      timeout: UNADVERTISED_TOOL_CALL_TIMEOUT_MS,
    });
  });

  it("explains a timeout on a host without serverTools, naming host and capabilities", async () => {
    const { app } = fakeApp({
      capabilities: { openLinks: {}, sampling: {} },
      host: { name: "example-host", version: "1.2.3" },
      callServerTool: async () => {
        throw timeoutError();
      },
    });
    const error = await createCallTool(app)("zam_get_reviews", {}).catch(
      (e: Error) => e,
    );
    expect(error.message).toContain("example-host 1.2.3");
    expect(error.message).toContain("zam_get_reviews");
    expect(error.message).toContain("openLinks, sampling");
    expect(error.message).toContain("does not advertise server tool calls");
  });

  it("explains a timeout on a host that advertises serverTools too", async () => {
    const { app } = fakeApp({
      capabilities: { serverTools: {} },
      callServerTool: async () => {
        throw timeoutError();
      },
    });
    const error = await createCallTool(app)("zam_get_reviews", {}).catch(
      (e: Error) => e,
    );
    expect(error.message).toContain("did not deliver the zam_get_reviews call");
    expect(error.message).toContain("unknown host");
  });

  it("passes other errors through unchanged", async () => {
    const { app } = fakeApp({
      capabilities: { serverTools: {} },
      callServerTool: async () => {
        throw new Error("boom");
      },
    });
    await expect(createCallTool(app)("zam_x", {})).rejects.toThrow("boom");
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

describe("describeHost", () => {
  it("reports 'none' when the host advertises no capabilities", () => {
    const { app } = fakeApp({ capabilities: {}, callServerTool: ok(null) });
    expect(describeHost(app)).toEqual({
      host: "unknown host",
      capabilities: "none",
    });
  });
});
