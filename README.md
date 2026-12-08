# makerfolio

One maker's published portfolio: services, case studies, blog posts and courses. makerfolio is a local forwarding client for the hosted MCP service at fedorthinks.com: it answers `tools/list` on your own machine from the captured tool definitions and forwards every call to the service, returning the answers exactly as they come back.

## The tools

- **`get_services`** — The two services Fedor offers — AI agent development and MCP server development — with a short summary and the page URL of each.
- **`list_case_studies`** — Case studies of real systems Fedor built.
- **`get_case_study`** — The full text of one case study as Markdown, by slug (from list_case_studies). Required: `slug`.
- **`search_posts`** — Search Fedor's blog posts by words in the title and summary, optionally limited to one tag (e.g.
- **`get_post`** — The full text of one blog post as Markdown, by slug (from search_posts). Required: `slug`.
- **`list_courses`** — Fedor's express courses (plain-language explainers with a diagram per concept) on AI agents, MCP, RAG, evals, architecture, cloud and enterprise systems.
- **`get_course`** — The full text of one course as Markdown, by slug (from list_courses). Required: `slug`.
- **`get_contact_info`** — How to hire or contact Fedor: the contact form and services URLs, his time zone, languages and usual response time.

## Install and run

As an MCP server via npm:

```bash
npx -y @reneturcios/makerfolio mcp
```

MCP client configuration:

```json
{
  "mcpServers": {
    "makerfolio": {
      "command": "npx",
      "args": ["-y", "@reneturcios/makerfolio", "mcp"]
    }
  }
}
```

As a container:

```bash
docker run -i ghcr.io/cloudcorprecords/makerfolio
docker run --rm ghcr.io/cloudcorprecords/makerfolio get_services '<json-args>'
```

## CLI

One binary serves both the command line and the MCP server. Each tool is a subcommand taking a single JSON string with that tool's arguments:

```bash
makerfolio get_services '{}'
makerfolio list_case_studies '{}'
makerfolio --version
```

Exit codes: `0` when the forwarded call succeeds, `1` when the upstream result is an error, and `2` for usage problems such as an unknown subcommand or a malformed JSON argument.

## Configuration

- `MAKERFOLIO_MCP_URL` — Overrides the upstream endpoint. The default is the pinned hosted endpoint, `https://fedorthinks.com/mcp`. (The override variable is a reconstruction added by this rebuild.)

The upstream registry record declares no headers on its remote, so makerfolio sends no authentication header of any kind — the calls are keyless.

Upstream failures — a JSON-RPC error from the service, a non-2xx response, an unreadable body, or a request that fails outright — are reported to the caller as an error result whose text starts with `makerfolio error:`.

## How forwarding works

The first forwarded call opens a session: an `initialize` request (protocol version `2025-03-26`), followed by a `notifications/initialized` notification, then the `tools/call` itself. If the service answers the initialize request with an `Mcp-Session-Id` header, that value is carried on every later request, and the open session is reused for the rest of the process. Replies are accepted either as plain JSON or as server-sent events. Successful results pass through verbatim, including any `isError` flag and any extra fields the service includes. The full captured surface is 8 tools.

## Development

```bash
npm install
npm run build   # tsc -> dist/ (dist/cli.js is the bin)
npm test        # tsx --test test/*.test.ts — stubbed upstream, no network
npm run dev     # run the CLI from source
```

The test suite checks the served tool list against the captured fixture, exercises the session handshake and its reuse, asserts that no `Authorization` header is sent under any environment, and verifies that arguments go upstream untouched and results come back untouched.

## License

MIT — see `LICENSE`. Copyright (c) 2026 Rene Turcios.
