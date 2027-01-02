# Build an MCP server

Code for the Claude Academy course [Build an MCP server](https://academy.claude.com/courses/build-an-mcp-server): a local MCP server that gives Claude US weather alerts and forecasts.

| Folder or file | What it is |
|---|---|
| [`weather/`](weather/README.md) | The MCP server, with the `get_alerts` and `get_forecast` tools |
| [`mcp-client/`](mcp-client/README.md) | A command-line chat that connects Claude to the server |
| [`server.py`](server.py) | A first "hello world" server with one tool and one resource |
| [`study-notes.md`](study-notes.md) | Study notes for the course lessons |

## Run it

You need [uv](https://docs.astral.sh/uv/). The [weather README](weather/README.md) shows how to add the server to Claude Code, and the [client README](mcp-client/README.md) how to chat with it from a terminal.
