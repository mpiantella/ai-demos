# Model Context Protocol

> [!NOTE]
> **TODO: record the demo** for Introduction to Model Context Protocol, when prepping the portfolio demos.
> Record myself using the MCP client against the MCP server, with the [flow diagrams](01-introduction-to-mcp/mcp-basics/README.md#client-to-server-flow), and show:
>
> - the MCP Inspector
> - the tools, resources and prompt I added, working in the running app
> - the adjustments made to the code to make it work

> Build an MCP server, then connect Claude to it.

**Courses:** [Introduction to Model Context Protocol](https://academy.claude.com/courses/introduction-to-model-context-protocol), then [Build an MCP server](https://academy.claude.com/courses/build-an-mcp-server) · Claude Academy

## What this demonstrates

You'll find the code from two Claude Academy courses here, one folder each. Take them in order. The first is a command-line chat where Claude works with documents through an MCP server. The second is a [local weather server](#the-weather-server) that gives Claude live US weather data.

## The courses

### 1. [Introduction to Model Context Protocol](01-introduction-to-mcp/README.md)

An MCP server and client built with the Python SDK, covering tools, resources, prompts and the MCP Inspector.

**Before you start:** basic Python, async/await, how APIs work, and an Anthropic API key.

Claude Academy says [this course](https://academy.claude.com/courses/introduction-to-model-context-protocol) is retiring soon. If you want its badge, pass the quiz before then.

### 2. [Build an MCP server](02-build-an-mcp-server/README.md)

Next, connect Claude to an API, so it can look things up and take action for you. You turn API operations into tools, write descriptions and error messages that help Claude use them well, add the server to Claude Code, and give it a URL with sign-in.

**Before you start:** you can read Python and have called an HTTP API.

## The weather server

A local MCP server that runs over stdio and reads from the US National Weather Service. It needs no API key.

| Tool | Input | Returns |
|---|---|---|
| `get_alerts` | Two-letter state code | Active weather alerts |
| `get_forecast` | Latitude and longitude | The next five forecast periods |

Asking Claude what the plugin can do:

![Claude describing the weather server's two tools, their inputs and their limits](assets/weather-tools.png)

Asking for a forecast, which calls both tools:

![Claude showing a forecast table after calling the get_forecast and get_alerts tools](assets/weather-forecast.png)

[Code and setup](02-build-an-mcp-server/weather/README.md) · [command-line client](02-build-an-mcp-server/mcp-client/README.md)

## Quick start

```bash
cd projects/model-context-protocol/01-introduction-to-mcp/mcp-basics
cp ../../.env.example .env   # then add your API key
uv run main.py
```

For the weather server with its command-line client:

```bash
cd projects/model-context-protocol/02-build-an-mcp-server/mcp-client
cp ../../.env.example .env   # then add your API key
uv run client.py uv --directory ../weather run weather.py
```

More in the [mcp-basics README](01-introduction-to-mcp/mcp-basics/README.md) and the [study guide](01-introduction-to-mcp/STUDY-GUIDE.md).

## How it works

The chat app is an MCP client. It starts the server over stdio, gives Claude the server's tools and runs the ones Claude asks for. See the [flow diagrams](01-introduction-to-mcp/mcp-basics/README.md#client-to-server-flow).

## What I learned

<!-- TODO: a few takeaways in your own words -->

## Built with Claude Code

- **Claude Code:** set up the folders, wrote the course descriptions and diagrams, added the logging and concept docstrings, removed the non-uv and Windows code, and fixed a missing `json` import.
- **Me:** completed the first course's tools, resources, prompt and client methods.

For the second course:

- **Weather server and client:** code from the course and the MCP documentation, which I ran and adapted.
- **Claude Code:** wrote the weather section of this page and tidied the folder for publishing.
