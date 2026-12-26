# MCP Basics

A command-line chat with Claude that uses an MCP server for documents. Built for
[Introduction to Model Context Protocol](../README.md). Concepts and dated practices are in the
[study guide](../STUDY-GUIDE.md).

## Run it

You need [uv](https://docs.astral.sh/uv/). Run these from this folder.

```bash
cp ../../.env.example .env      # then add your API key
uv run main.py            # the chat
uv run mcp_client.py      # the client to server test
uv run mcp dev mcp_server.py   # MCP Inspector: open the link it prints, then Connect
```

In the chat:

- Ask a question and Claude uses a tool when it needs one.
- Type `@` and a document id, such as `@plan.md`, to attach a resource.
- Type `/format plan.md` to run a prompt.

## What the server offers

| Type | Name | Who chooses it |
|---|---|---|
| Tool | `read_doc_contents`, `edit_document` | Claude |
| Resource | `docs://documents`, `docs://documents/{doc_id}` | the app |
| Prompt | `format` | you |

Documents live in memory, so edits are lost when the server stops.

## Client to server flow

`uv run mcp_client.py` is the test harness. It only connects and cleans up (it only logs a line).
The tool calls in the middle happen when something uses the client, as `main.py` does.

```mermaid
sequenceDiagram
    participant C as Caller
    participant M as MCPClient (mcp_client.py)
    participant S as DocumentMCP (mcp_server.py)

    C->>M: async with MCPClient(...)
    M->>S: start server over stdio (uv run mcp_server.py)
    M->>S: initialize
    S-->>M: capabilities

    opt Tool use (not in the harness)
        C->>M: list_tools()
        M->>S: tools/list
        S-->>C: read_doc_contents, edit_document

        C->>M: call_tool("read_doc_contents", {doc_id})
        M->>S: tools/call
        S-->>C: document text

        C->>M: call_tool("edit_document", {doc_id, old_str, new_str})
        M->>S: tools/call
        S-->>C: empty result (document updated in memory)

        C->>M: read_resource("docs://documents")
        M->>S: resources/read
        S-->>C: list of doc ids

        C->>M: list_prompts()
        M->>S: prompts/list
        S-->>C: format

        C->>M: get_prompt("format", {doc_id})
        M->>S: prompts/get
        S-->>C: messages to send to the model

        Note over C,S: Unknown doc_id returns a result with isError = true
    end

    C->>M: exit the async with block
    M->>S: close session and stdio (cleanup)
```

## Full sequence

### The test harness: `uv run mcp_client.py`

No Claude and no tool calls. It proves the client can start the server and talk to it.

```mermaid
sequenceDiagram
    autonumber
    participant H as main() (mcp_client.py)
    participant M as MCPClient
    participant CS as ClientSession (MCP SDK)
    participant S as mcp_server.py (subprocess)

    H->>M: MCPClient(command="uv", args=["run", "mcp_server.py"])
    H->>M: async with calls __aenter__()
    M->>M: connect()
    M->>S: stdio_client() starts "uv run mcp_server.py"
    S-->>M: read and write streams (stdout, stdin)
    M->>CS: ClientSession(read, write)
    M->>CS: initialize()
    CS->>S: initialize request
    S-->>CS: server name and capabilities
    CS->>S: initialized notification
    H->>H: log "harness connected"
    H->>M: leaving the block calls __aexit__()
    M->>M: cleanup() runs aclose()
    M->>CS: close session
    M->>S: close streams, process exits
```

### A chat question that uses a tool: `uv run main.py`

Example: "What is in plan.md?". `main.py` first connects the same way as steps 1-10 above.

```mermaid
sequenceDiagram
    autonumber
    actor U as You
    participant Ch as Chat.run (core/chat.py)
    participant CC as CliChat (core/cli_chat.py)
    participant W as Claude.chat (core/claude.py)
    participant L as Claude API
    participant T as ToolManager (core/tools.py)
    participant M as MCPClient
    participant S as mcp_server.py

    U->>Ch: What is in plan.md?

    Ch->>CC: _process_query(query)
    CC->>M: read_resource("docs://documents")
    M->>S: resources/read
    S->>S: list_docs()
    S-->>M: doc ids (JSON)
    M-->>CC: list of ids
    CC-->>Ch: message added, with any @mentioned docs

    Ch->>T: get_all_tools(clients)
    T->>M: list_tools()
    M->>S: tools/list
    S-->>M: names, descriptions, input schemas
    M-->>T: list of Tool
    T-->>Ch: tools in Claude's format

    Ch->>W: chat(messages, tools)
    W->>L: messages + tools
    L-->>W: response
    W-->>Ch: stop_reason "tool_use": read_doc_contents, doc_id "plan.md"

    Ch->>T: execute_tool_requests(clients, response)
    T->>M: list_tools() to find the client that has the tool
    M->>S: tools/list
    S-->>M: tools
    M-->>T: list of Tool
    T->>M: call_tool("read_doc_contents", {"doc_id": "plan.md"})
    M->>S: tools/call
    S->>S: read_document("plan.md")
    S-->>M: CallToolResult
    M-->>T: CallToolResult
    T-->>Ch: tool_result block

    Ch->>T: get_all_tools(clients) again
    T->>M: list_tools()
    M->>S: tools/list
    S-->>M: tools
    M-->>T: list of Tool
    T-->>Ch: tools

    Ch->>W: chat(messages now with the tool_result, tools)
    W->>L: messages + tools
    L-->>W: response
    W-->>Ch: final text, stop_reason is not "tool_use"
    Ch-->>U: answer
```

### Running a prompt: `/format plan.md`

The user picks the prompt, the server fills it in, and Claude then edits the document with a tool.

```mermaid
sequenceDiagram
    autonumber
    actor U as You
    participant Ch as Chat.run (core/chat.py)
    participant CC as CliChat (core/cli_chat.py)
    participant L as Claude (core/claude.py)
    participant T as ToolManager (core/tools.py)
    participant M as MCPClient
    participant S as mcp_server.py

    U->>Ch: /format plan.md
    Ch->>CC: _process_query(query)
    CC->>M: get_prompt("format", {"doc_id": "plan.md"})
    M->>S: prompts/get
    S->>S: format_document("plan.md")
    S-->>M: one user message
    M-->>CC: messages
    CC-->>Ch: added to the conversation

    Ch->>T: get_all_tools(clients)
    T->>M: list_tools()
    M->>S: tools/list
    S-->>T: tools

    Ch->>L: messages + tools
    L-->>Ch: tool_use: edit_document
    Ch->>T: execute_tool_requests(clients, response)
    T->>M: call_tool("edit_document", {doc_id, old_str, new_str})
    M->>S: tools/call
    S->>S: edit_document("plan.md")
    S-->>T: CallToolResult
    T-->>Ch: tool_result block

    Ch->>L: messages with the tool_result + tools
    L-->>Ch: final text
    Ch-->>U: the formatted document
```

Claude may first call `read_doc_contents`, since the prompt gives it only the document id.
As in the question above, the tool list is fetched again before each call to Claude.

## Notes

- The loop in `Chat.run` repeats for as long as Claude answers with `tool_use`.
- Claude only asks for a tool. `ToolManager` is what runs it.
- `edit_document` follows the same path as `read_doc_contents`.
- `@plan.md` mentions read the doc through `resources/read`, not a tool.
- At startup `main.py` calls `resources/read` and `prompts/list`, to fill the `@` and `/` autocomplete.

## Reading the logs

Every step logs to stderr as `time | file | function | what happened | server`:

```
23:02:18 | mcp_client.py | call_tool     | -> tools/call read_doc_contents {'doc_id': 'plan.md'} | stdio://mcp_server.py
23:02:18 | mcp_server.py | read_document | tool read_doc_contents(doc_id='plan.md') | stdio://mcp_server.py
23:02:18 | mcp_client.py | call_tool     | <- isError=False | stdio://mcp_server.py
```

`->` is a request and `<-` its answer. `stdio://mcp_server.py` is only a label, since stdio has no network address. The logger is in [log_setup.py](log_setup.py).
