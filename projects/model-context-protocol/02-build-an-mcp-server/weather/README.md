# Weather MCP server

An MCP server with two tools for US weather, using data from the [National Weather Service](https://www.weather.gov/documentation/services-web-api). It needs no API key.

| Tool | Input | Returns |
|---|---|---|
| `get_alerts` | Two-letter state code, such as `CA` | Active weather alerts |
| `get_forecast` | Latitude and longitude | The next five forecast periods |

## Start here

You need [uv](https://docs.astral.sh/uv/) and Python 3.15 or later. Run these from the `weather` folder:

```bash
uv sync
source .venv/bin/activate
python weather.py
```

**Seeing nothing is normal.** The server is waiting for a program to send it messages on standard input (stdio). Press Ctrl-C to stop it.

This only checks that it starts. To use the tools, pick an option below. Each one starts the server for you, so you don't need to run it first.

## Development options

### Use it with the MCP client

The client is in the sibling folder, [`mcp-client`](../mcp-client/README.md). Follow its setup once, then from `mcp-client`:

```bash
source .venv/bin/activate
python client.py uv --directory ../weather run weather.py
```

### Use it with Claude Code (macOS)

**1. Register the server** (once). Run this from the `weather` folder:

```bash
claude mcp add --scope user weather -- uv --directory "$PWD" run weather.py
```

`--scope user` makes it available in every folder. `$PWD` saves the full path to this folder, so register again if you move it.

**2. Check the connection:**

```bash
claude mcp get weather
```

Look for `Connected`.

**3. Check that it's really being called.** Start a new session with `claude`, run `/mcp` to see `weather` and its two tools, then ask:

```
Use the weather server to get the alerts for CA
```

| What you see | What it means |
|---|---|
| A tool call labeled `weather` (`get_alerts`), often after a permission prompt | Your server was called |
| A web search or fetch, or an answer with no tool call | Your server was **not** called |

A correct-looking weather answer is not proof on its own. Look for the tool call.

To unregister: `claude mcp remove weather --scope user`.

### Debug in VS Code

You can step through the code by attaching the VS Code debugger to the server while the client runs it. You need the **Python Debugger** extension.

**1.** Add this to `.vscode/launch.json` in the folder you have open in VS Code:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Attach to weather server",
      "type": "debugpy",
      "request": "attach",
      "connect": { "host": "localhost", "port": 5678 }
    }
  ]
}
```

**2.** From `mcp-client`, with its environment active, start the client with the debugger added to the server command:

```bash
python client.py uv --directory ../weather run --with debugpy python -Xfrozen_modules=off -m debugpy --listen 5678 weather.py
```

**3.** In VS Code, set a breakpoint inside `get_alerts`, open **Run and Debug**, and start **Attach to weather server**.

**4.** At the client's `Query:` prompt, ask `Are there any weather alerts in CA?`. VS Code pauses at your breakpoint. Use F10 to step over, F11 to step into and F5 to continue.

To debug startup code, add `--wait-for-client` after `5678`. The server then waits until you attach, so attach right away or the client may give up.

## How it works

[`weather.py`](weather.py) has no server class of its own. It creates one `MCPServer` object, `mcp`, and registers two functions on it as tools. The classes in the file describe the **shape of the data**.

### What each part does

| Part | In plain terms |
|---|---|
| `mcp = MCPServer(...)` | The server. Its name and version identify it to clients |
| `WEATHER_TOOL_ANNOTATIONS` | Hints to the host: the tools only read, and they call an outside service |
| `Alert`, `Alerts`, `Period`, `Forecast` | Pydantic models that define what the tools return |
| `make_nws_request` | Calls the weather API, and returns `None` if anything fails |
| `format_alert`, `format_period` | Turn the data into readable text |
| `get_alerts`, `get_forecast` | The tools. `@mcp.tool` makes them visible to clients |
| `main` | Runs the server over stdio |

### What happens in a tool call

1. The client asks the server what tools it has.
2. The model picks a tool, and the client sends its name and arguments.
3. The server checks the arguments against the type hints, then runs the function.
4. The function calls the weather API and fills in the models.
5. The server returns both readable text and structured data.

`get_forecast` calls the API twice: once to find the forecast URL for the location, then again to get the forecast.

## Concepts to review

- **The function is the tool's description.** Its name, docstring, type hints and `Field` descriptions are what the model reads.
- **Input validation.** Limits such as `ge=-90` or `max_length=2` reject bad arguments before your code runs.
- **Two kinds of output.** `CallToolResult` carries `content` (text) and `structured_content` (data that matches the model).
- **Errors.** `ToolError` tells the model the call failed, so it can react. No active alerts is a normal result, not an error.
- **Annotations are hints.** They describe a tool's behavior but don't enforce it.
- **Async.** `await` lets the server handle other work while it waits for the API.
- **stdio.** Standard output carries the protocol messages, so don't `print()` to it. Write logs to standard error.
