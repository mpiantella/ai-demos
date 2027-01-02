# MCP client

A command-line chat that connects Claude to the tools on an MCP server.

Built using [Build an MCP client](https://modelcontextprotocol.io/docs/2026-07-28/develop/build-client).

## Start here

You need [uv](https://docs.astral.sh/uv/) and an Anthropic API key. The commands below are for macOS or Linux. Run them all from the `mcp-client` folder.

**1. Install** (first time only)

```bash
uv sync
```

**2. Add your API key** (first time only) in a `.env` file in `mcp-client/` (git ignores it):

```
ANTHROPIC_API_KEY=your-api-key-here
```

**3. Activate the environment** (every new terminal)

```bash
source .venv/bin/activate
```

**4. Run the client**

```bash
python client.py uv --directory ../weather run weather.py
```

Type a question at the `Query:` prompt. Type `clear` to forget the conversation, or `quit` to exit.

## Why one command starts both

The client and the [weather server](../weather/weather.py) are separate programs, but they talk over **stdio**: the server's standard input and output. Only the program that launches the server gets that connection, so the client has to launch it.

- Everything after `client.py` is the command the client uses to start the server.
- **Don't start the server yourself.** The client can't connect to a server that is already running this way. It also stops the server when you quit.
- You only activate the client's environment. `uv --directory ../weather run` uses the server's own environment and installs what it needs.

The code stays independent: you can pass this client the command for a different stdio server. Running the two separately would need an HTTP transport, which means changing both `weather.py` and `client.py`.

## What you can ask

When it connects, you should see:

```
Connected over protocol 2026-07-28 with tools: ['get_alerts', 'get_forecast']
```

| Tool | What it returns | Try asking |
|---|---|---|
| `get_alerts` | Active weather alerts for a two-letter state code | `Are there any weather alerts in CA?` |
| `get_forecast` | The next five forecast periods for a latitude and longitude | `What's the forecast for 40.71, -74.01?` |

The data comes from the [US National Weather Service](https://www.weather.gov/documentation/services-web-api), so it covers US locations only and needs no API key of its own.

Without an Anthropic API key, the client lists the tools and then exits.

## How it works

`MCPClient` is the **go-between for Claude and an MCP server**. Claude can ask to use a tool, but can't run it. The client runs it and reports back.

Think of a restaurant: **Claude** decides what to order, the **MCP server** is the kitchen, and the **client** is the waiter carrying orders and food between them.

### What each part does

| Part | In plain terms |
|---|---|
| `__init__` | Sets up empty holders: the server connection, the tool list and the conversation history |
| `anthropic` | Creates the Claude API connection the first time it's needed |
| `connect_to_server` | Starts the server, connects to it and asks, "What tools do you have?" |
| `process_query` | Handles one question from start to finish |
| `chat_loop` | Reads your questions and prints the replies until you quit |
| `cleanup` | Closes the connection, which also stops the server |
| `tool_result_content` (outside the class) | Translates the server's answer into a format Claude's API accepts |
| `main` (outside the class) | Checks the arguments, connects, starts the chat and always cleans up |

### The loop in `process_query`

1. Send Claude your question, the history and the list of tools.
2. Claude either **answers** or **asks for a tool**.
3. If it asks for a tool, the client calls the MCP server.
4. The result goes back to Claude, and the loop returns to step 2.

It allows up to 10 rounds of tool use, and also stops if Claude declines or a reply is cut off.

### The chat loop and shutdown

- Waiting for your input happens on a separate thread, so it doesn't block the connection to the server.
- Empty lines are ignored.
- If a question fails with an error, it's removed from the history and the chat keeps going.
- `main` calls `cleanup` in a `finally` block, so the connection is closed even after an error.
- The entry point lets Ctrl-C exit at once, without waiting for the input thread.

## How it ties to the Anthropic courses

- **[Introduction to Model Context Protocol](https://academy.claude.com/courses/introduction-to-model-context-protocol)**: covers the roles of clients and servers. This is the client side.
- **[Build an MCP server](https://academy.claude.com/courses/build-an-mcp-server)**: covers the server side, such as designing tools, testing them and handling errors.

The server **offers** tools, and this client **discovers and calls** them. A tool's name, description and input types are what Claude sees, which is why they're worth writing well.

This client uses tools only. It doesn't read resources or prompts.


## Further reading https://modelcontextprotocol.io/docs/2026-07-28/develop/clients/client-best-practices