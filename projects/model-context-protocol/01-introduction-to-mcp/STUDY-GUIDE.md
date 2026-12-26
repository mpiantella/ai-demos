# Study guide: MCP basics

What the [mcp-basics](mcp-basics/README.md) app demonstrates, and which parts are now dated.
Flow diagrams are in its [README](mcp-basics/README.md#client-to-server-flow).

## The pieces

| Piece | What it does | Where |
|---|---|---|
| Host | The app the user talks to. It calls Claude and creates the clients. | [main.py](mcp-basics/main.py), [core/](mcp-basics/core) |
| Client | One connection to one server. | [mcp_client.py](mcp-basics/mcp_client.py) |
| Server | Offers tools, resources and prompts. | [mcp_server.py](mcp-basics/mcp_server.py) |
| Transport | Carries JSON-RPC messages. Here stdio: the server is a subprocess. | `connect()` in the client |

The model never talks to the server. The host passes it the tool list, and runs what it asks for.

## Tools, resources and prompts

| | Tool | Resource | Prompt |
|---|---|---|---|
| Who chooses | the model | the app | the user |
| Purpose | do something | provide data | reuse a tested instruction |
| Here | `read_doc_contents`, `edit_document` | `docs://documents`, `docs://documents/{doc_id}` | `format` |
| In the chat | asked in plain words | `@plan.md` | `/format plan.md` |
| Requests | `tools/list`, `tools/call` | `resources/read` | `prompts/list`, `prompts/get` |

## Ideas worth remembering

- **Descriptions are the interface.** Claude picks a tool from its name, description and input schema.
- **The SDK writes the schema.** Type hints and `Field(description=...)` become the JSON Schema.
- **Tool errors are results.** A raised exception comes back with `isError=True`, so the model can react.
- **Resources can be fixed or templated.** `{doc_id}` in a URI becomes a function argument. The MIME type tells the client how to decode the answer.
- **A prompt only returns messages.** The host sends them to the model, which may then use tools.
- **One question can mean several model calls.** The loop continues while `stop_reason` is `tool_use`.
- **With stdio, log to stderr.** stdout carries the protocol.
- **Test the server on its own** with the MCP Inspector (`uv run mcp dev mcp_server.py`).

## Outdated or old practice

Checked on 2026-12-26. The app still runs because its versions are pinned in `uv.lock`
(`mcp` 1.8.0, `anthropic` 0.51.0).

### MCP protocol

The [2026-07-28 specification](https://modelcontextprotocol.io/specification/2026-07-28/changelog) changed a lot after what this app uses.

| Here or in older material | Now |
|---|---|
| `initialize` handshake and a session, as in the diagrams | Removed. Each request carries its version and capabilities, and servers implement `server/discover`. |
| `ping`, `logging/setLevel` | Removed |
| Sampling, Roots and MCP Logging features (not used here) | Deprecated |
| HTTP+SSE transport (not used here) | Deprecated, use Streamable HTTP |

### MCP Python SDK

Version 2 implements the new specification. Version 1 still gets critical and security fixes.
See the [migration guide](https://py.sdk.modelcontextprotocol.io/migration/).

| Version 1, used here | Version 2 |
|---|---|
| `FastMCP` from `mcp.server.fastmcp` | `MCPServer` from `mcp.server.mcpserver`; the old import fails |
| `inputSchema`, `isError`, `mimeType` | `input_schema`, `is_error`, `mime_type` |

Keep `mcp<2` in [pyproject.toml](mcp-basics/pyproject.toml) until you migrate. 1.8.0 is an early 1.x release, so consider updating within 1.x.

### Claude API

| In [core/claude.py](mcp-basics/core/claude.py) | Status |
|---|---|
| Always sends `temperature` | Rejected on API version `2026-10-21` (`anthropic` 2.0), even at the default. [Migration guide](https://platform.claude.com/docs/en/api/migration-2026-10-21). |
| `thinking={"type": "enabled", "budget_tokens": ...}` (never switched on) | Claude Haiku 5.5 rejects it. Use `{"type": "adaptive"}`. |

### Habits to improve

- The tool loop is written by hand. That is good for learning; the Anthropic SDK now has a beta tool runner and MCP helpers that do it.
- The blocking `Anthropic` client is used inside `async` code. `AsyncAnthropic` fits better.
- [core/tools.py](mcp-basics/core/tools.py): if `call_tool` raises, the error handler reads `tool_output` before it is assigned.
- `stop_sequences=[]` is a mutable default argument.

## Check yourself

1. Who decides to use a tool, a resource and a prompt?
2. Why does one tool question need two calls to Claude?
3. What breaks if the server prints to stdout?
4. What does `/format plan.md` send to the server, and what comes back?
5. What would you change to move to SDK version 2?
