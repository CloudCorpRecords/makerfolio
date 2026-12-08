/**
 * makerfolio core: a forwarding client for the hosted
 * MCP server at https://fedorthinks.com/mcp.
 *
 * No data of the upstream service lives on this machine.
 * tools/list is answered from the literal definitions
 * below, which reproduce a live capture of the upstream
 * server word for word (name, title where captured,
 * description and inputSchema exactly as captured). A
 * tools/call travels upstream over a streamable-HTTP
 * JSON-RPC session: an initialize POST, a
 * notifications/initialized POST, then the tools/call
 * POST, carrying the Mcp-Session-Id response header on
 * later requests when the upstream issues one. The
 * session opens lazily on the first forwarded call and
 * is reused for the client's lifetime.
 *
 * The endpoint is pinned to https://fedorthinks.com/mcp
 * and may be replaced with the MAKERFOLIO_MCP_URL
 * environment variable (that override is a labelled
 * reconstruction). The registry record declares NO
 * headers on the remote: no auth header is ever sent,
 * under any environment.
 *
 * A successful upstream result is returned exactly as
 * received, isError flag and extra fields included.
 * Failures — an upstream JSON-RPC error, a non-2xx
 * status, a body that cannot be parsed, or a fetch
 * that throws or times out — become an isError result
 * whose text begins with `makerfolio error:` (that
 * rendering is a labelled reconstruction). Replies may
 * be plain JSON or SSE (`data:` lines); the JSON-RPC
 * message whose id matches the request wins.
 */
import type {
  FetchFn,
  FetchResponseLike,
  ForwardDeps,
  ToolArgs,
  ToolDef,
  ToolResult,
} from "./types.js";

export const VERSION = "0.1.0";

export const DEFAULT_ENDPOINT_URL = "https://fedorthinks.com/mcp";

export const DEFAULT_TIMEOUT_MS = 30000;

export const PROTOCOL_VERSION = "2025-03-26";

/* ------------------------------------------------------------------ */
/* Tool definitions (tools/list literals, verbatim from the live       */
/* capture in harness/fixtures/fedorthinks-tools.json;        */
/* generated programmatically by parsing and re-serialising the        */
/* fixture JSON, never retyped)                                        */
/* ------------------------------------------------------------------ */

export const TOOL_DEFS: ToolDef[] = [
  {
    "description": "The two services Fedor offers — AI agent development and MCP server development — with a short summary and the page URL of each.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "language": {
          "description": "Language of the returned text: en, ru, es or zh. Defaults to en.",
          "default": "en",
          "type": "string",
          "enum": [
            "en",
            "es",
            "ru",
            "zh"
          ]
        }
      }
    },
    "name": "get_services",
    "title": "Get services"
  },
  {
    "description": "Case studies of real systems Fedor built. Filter by focus: 'agents', 'mcp', 'other' or 'all' (default). Returns slug, title, summary and URL; use get_case_study for the full text.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "focus": {
          "description": "Which case studies to list.",
          "default": "all",
          "type": "string",
          "enum": [
            "agents",
            "mcp",
            "other",
            "all"
          ]
        },
        "language": {
          "description": "Language of the returned text: en, ru, es or zh. Defaults to en.",
          "default": "en",
          "type": "string",
          "enum": [
            "en",
            "es",
            "ru",
            "zh"
          ]
        }
      }
    },
    "name": "list_case_studies",
    "title": "List case studies"
  },
  {
    "description": "The full text of one case study as Markdown, by slug (from list_case_studies).",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "slug": {
          "description": "Case study slug, e.g. 'miamiflow'.",
          "type": "string",
          "minLength": 1,
          "maxLength": 100
        },
        "language": {
          "description": "Language of the returned text: en, ru, es or zh. Defaults to en.",
          "default": "en",
          "type": "string",
          "enum": [
            "en",
            "es",
            "ru",
            "zh"
          ]
        }
      },
      "required": [
        "slug"
      ]
    },
    "name": "get_case_study",
    "title": "Get a case study"
  },
  {
    "description": "Search Fedor's blog posts by words in the title and summary, optionally limited to one tag (e.g. 'agents', 'mcp'). Returns up to 10 matches, newest first; use get_post for the full text.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "query": {
          "description": "Words to look for; empty lists the newest posts.",
          "default": "",
          "type": "string",
          "maxLength": 200
        },
        "tag": {
          "description": "Only posts with this tag.",
          "type": "string",
          "maxLength": 40
        },
        "language": {
          "description": "Language of the returned text: en, ru, es or zh. Defaults to en.",
          "default": "en",
          "type": "string",
          "enum": [
            "en",
            "es",
            "ru",
            "zh"
          ]
        }
      }
    },
    "name": "search_posts",
    "title": "Search posts"
  },
  {
    "description": "The full text of one blog post as Markdown, by slug (from search_posts).",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "slug": {
          "description": "Post slug, e.g. 'agents-that-remember'.",
          "type": "string",
          "minLength": 1,
          "maxLength": 120
        },
        "language": {
          "description": "Language of the returned text: en, ru, es or zh. Defaults to en.",
          "default": "en",
          "type": "string",
          "enum": [
            "en",
            "es",
            "ru",
            "zh"
          ]
        }
      },
      "required": [
        "slug"
      ]
    },
    "name": "get_post",
    "title": "Get a post"
  },
  {
    "description": "Fedor's express courses (plain-language explainers with a diagram per concept) on AI agents, MCP, RAG, evals, architecture, cloud and enterprise systems. Optionally filter by words in the title and summary. Returns slug, title, summary, level, reading time and URL; use get_course for the full text.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "query": {
          "description": "Words to look for, e.g. 'mcp' or 'snowflake'; empty lists all courses.",
          "default": "",
          "type": "string",
          "maxLength": 200
        },
        "language": {
          "description": "Language of the returned text: en, ru, es or zh. Defaults to en.",
          "default": "en",
          "type": "string",
          "enum": [
            "en",
            "es",
            "ru",
            "zh"
          ]
        }
      }
    },
    "name": "list_courses",
    "title": "List courses"
  },
  {
    "description": "The full text of one course as Markdown, by slug (from list_courses). Courses are long: each concept has a card with what it is, an example, the catch and related concepts.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "slug": {
          "description": "Course slug, e.g. 'mcp-express'.",
          "type": "string",
          "minLength": 1,
          "maxLength": 120
        },
        "language": {
          "description": "Language of the returned text: en, ru, es or zh. Defaults to en.",
          "default": "en",
          "type": "string",
          "enum": [
            "en",
            "es",
            "ru",
            "zh"
          ]
        }
      },
      "required": [
        "slug"
      ]
    },
    "name": "get_course",
    "title": "Get a course"
  },
  {
    "description": "How to hire or contact Fedor: the contact form and services URLs, his time zone, languages and usual response time.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "language": {
          "description": "Language of the returned text: en, ru, es or zh. Defaults to en.",
          "default": "en",
          "type": "string",
          "enum": [
            "en",
            "es",
            "ru",
            "zh"
          ]
        }
      }
    },
    "name": "get_contact_info",
    "title": "Get contact info"
  }
];

export const TOOL_NAMES = TOOL_DEFS.map((t) => t.name);

/** Whether `name` belongs to the captured surface. */
export function isKnownTool(name: string): boolean {
  return TOOL_NAMES.includes(name);
}

/* ------------------------------------------------------------------ */
/* Forwarding client                                                   */
/* ------------------------------------------------------------------ */

function errorResult(detail: string): ToolResult {
  return {
    content: [{ type: "text", text: `makerfolio error: ${detail}` }],
    isError: true,
  };
}

function rpcErrorMessage(error: unknown): string {
  if (error !== null && typeof error === "object") {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message !== "") return message;
    return JSON.stringify(error);
  }
  return String(error);
}

/**
 * Read a JSON-RPC response body, tolerating SSE framing.
 * Returns the message whose id matches `expectedId` when
 * present, otherwise the last parseable message, otherwise
 * null when nothing in the body parses.
 */
export function parseRpcBody(
  text: string,
  expectedId?: number,
): Record<string, unknown> | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const candidates: Record<string, unknown>[] = [];
  const tryPush = (payload: string): void => {
    try {
      const parsed: unknown = JSON.parse(payload);
      if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
        candidates.push(parsed as Record<string, unknown>);
      }
    } catch {
      // Not a JSON payload; skip this candidate.
    }
  };
  if (trimmed.includes("data:")) {
    for (const line of trimmed.split("\n")) {
      const t = line.trim();
      if (!t.startsWith("data:")) continue;
      const payload = t.slice("data:".length).trim();
      if (payload !== "" && payload !== "[DONE]") tryPush(payload);
    }
  } else {
    tryPush(trimmed);
  }
  if (candidates.length === 0) return null;
  if (expectedId !== undefined) {
    const match = candidates.find((c) => c.id === expectedId);
    if (match !== undefined) return match;
  }
  return candidates[candidates.length - 1];
}

async function defaultFetch(
  url: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    signal?: AbortSignal;
  },
): Promise<FetchResponseLike> {
  return fetch(url, init) as unknown as FetchResponseLike;
}

/**
 * A forwarding client holding a single upstream session,
 * opened lazily on first use and reused from then on
 * (for the process lifetime in the MCP server, or for a
 * single invocation in the CLI).
 */
export class MakerfolioClient {
  private readonly deps: ForwardDeps;
  private sessionId: string | null = null;
  private ready = false;
  private sessionPromise: Promise<void> | null = null;
  private idCounter = 0;

  constructor(deps: ForwardDeps = {}) {
    this.deps = deps;
  }

  private fetchFn(): FetchFn {
    return this.deps.fetchFn ?? defaultFetch;
  }

  private endpointUrl(): string {
    if (this.deps.url && this.deps.url.trim() !== "") return this.deps.url.trim();
    const raw = (this.deps.env ?? process.env).MAKERFOLIO_MCP_URL;
    if (raw && raw.trim() !== "") return raw.trim();
    return DEFAULT_ENDPOINT_URL;
  }

  private timeoutMs(): number {
    if (typeof this.deps.timeoutMs === "number" && this.deps.timeoutMs > 0) {
      return this.deps.timeoutMs;
    }
    return DEFAULT_TIMEOUT_MS;
  }

  private nextId(): number {
    this.idCounter += 1;
    return this.idCounter;
  }

  private async post(
    body: unknown,
    withSession: boolean,
  ): Promise<FetchResponseLike> {
    // The registry record declares NO headers on the remote:
    // no Authorization (or any other auth) header is ever sent.
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    };
    if (withSession && this.sessionId !== null) {
      headers["Mcp-Session-Id"] = this.sessionId;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs());
    try {
      return await this.fetchFn()(this.endpointUrl(), {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private async ensureSession(): Promise<void> {
    if (this.ready) return;
    if (this.sessionPromise === null) {
      this.sessionPromise = (async () => {
        const initId = this.nextId();
        const initRes = await this.post(
          {
            jsonrpc: "2.0",
            id: initId,
            method: "initialize",
            params: {
              protocolVersion: PROTOCOL_VERSION,
              capabilities: {},
              clientInfo: { name: "makerfolio", version: VERSION },
            },
          },
          false,
        );
        const sessionId = initRes.headers.get("mcp-session-id");
        if (sessionId) this.sessionId = sessionId;
        const initText = await initRes.text();
        const initParsed = parseRpcBody(initText, initId);
        if (initParsed !== null && initParsed.error) {
          throw new Error(rpcErrorMessage(initParsed.error));
        }
        if (initRes.status < 200 || initRes.status >= 300) {
          throw new Error(`HTTP ${initRes.status}`);
        }
        if (initParsed === null && initText.trim() !== "") {
          throw new Error("malformed response");
        }
        const initializedRes = await this.post(
          { jsonrpc: "2.0", method: "notifications/initialized" },
          true,
        );
        try {
          await initializedRes.text();
        } catch {
          // Nothing needed from the notification response body.
        }
        this.ready = true;
      })();
    }
    try {
      await this.sessionPromise;
    } catch (err) {
      this.sessionPromise = null;
      this.sessionId = null;
      throw err;
    }
  }

  /** Forward one tool call; upstream failures come back as isError results. */
  async callTool(name: string, args: ToolArgs): Promise<ToolResult> {
    try {
      await this.ensureSession();
    } catch (err) {
      return errorResult(err instanceof Error ? err.message : String(err));
    }

    const callId = this.nextId();
    let callRes: FetchResponseLike;
    try {
      callRes = await this.post(
        {
          jsonrpc: "2.0",
          id: callId,
          method: "tools/call",
          params: { name, arguments: args ?? {} },
        },
        true,
      );
    } catch (err) {
      return errorResult(
        `request failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    const parsed = parseRpcBody(await callRes.text(), callId);
    if (parsed !== null && parsed.error) {
      return errorResult(rpcErrorMessage(parsed.error));
    }
    if (callRes.status < 200 || callRes.status >= 300) {
      return errorResult(`HTTP ${callRes.status}`);
    }
    if (parsed === null) return errorResult("malformed response");
    const result = parsed.result as ToolResult | undefined;
    if (result === undefined || result === null || typeof result !== "object") {
      return errorResult("malformed response");
    }
    // Hand the upstream result back exactly as received.
    return result;
  }
}

/** Build a forwarding client; tests inject a fake fetch and env through deps. */
export function createClient(deps: ForwardDeps = {}): MakerfolioClient {
  return new MakerfolioClient(deps);
}

/** One-shot helper: a fresh client for a single call (the CLI path). */
export async function callTool(
  name: string,
  args: ToolArgs,
  deps: ForwardDeps = {},
): Promise<ToolResult> {
  return new MakerfolioClient(deps).callTool(name, args);
}
