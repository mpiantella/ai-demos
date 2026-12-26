import json
import asyncio
from typing import Optional, Any
from contextlib import AsyncExitStack
from mcp import ClientSession, StdioServerParameters, types
from mcp.client.stdio import stdio_client
from pydantic import AnyUrl

from log_setup import log


class MCPClient:
    """MCP client: the app's side of one connection to one MCP server.

    The app (the "host") creates one client per server it wants to use.
    """

    def __init__(
        self,
        command: str,
        args: list[str],
        env: Optional[dict] = None,
    ):
        self._command = command
        self._args = args
        self._env = env
        # Added to the end of each log line, so you can tell servers apart.
        self._log = {"server": f"stdio://{args[-1]}"}
        self._session: Optional[ClientSession] = None
        self._exit_stack: AsyncExitStack = AsyncExitStack()

    async def connect(self):
        """Start the server and open a session with it.

        Transport: how messages travel. With stdio, the client runs the server
        as a subprocess and writes to its stdin and reads from its stdout.
        Session: one conversation over that transport. It begins with
        `initialize`, where both sides state what they support (capabilities).
        """
        log.info("starting server: %s %s", self._command, " ".join(self._args), extra=self._log)
        server_params = StdioServerParameters(
            command=self._command,
            args=self._args,
            env=self._env,
        )
        stdio_transport = await self._exit_stack.enter_async_context(
            stdio_client(server_params)
        )
        _stdio, _write = stdio_transport
        self._session = await self._exit_stack.enter_async_context(
            ClientSession(_stdio, _write)
        )
        await self._session.initialize()
        log.info("session initialized", extra=self._log)

    def session(self) -> ClientSession:
        if self._session is None:
            raise ConnectionError(
                "Client session not initialized or cache not populated. Call connect_to_server first."
            )
        return self._session

    async def list_tools(self) -> list[types.Tool]:
        """Ask the server which tools it has (`tools/list`).

        Tool: a function the server offers for a model to choose. Each comes
        with a name, a description and an input schema (JSON Schema).
        """
        log.info("-> tools/list", extra=self._log)
        result = await self.session().list_tools()
        log.info("<- %s", ", ".join(t.name for t in result.tools), extra=self._log)
        return result.tools

    async def call_tool(
        self, tool_name: str, tool_input: dict
    ) -> types.CallToolResult | None:
        """Run one tool on the server (`tools/call`).

        A tool that fails still returns a result, with `isError` set to True,
        so the model can read what went wrong.
        """
        log.info("-> tools/call %s %s", tool_name, tool_input, extra=self._log)
        result = await self.session().call_tool(tool_name, tool_input)
        log.info("<- isError=%s", result.isError, extra=self._log)
        return result

    async def list_prompts(self) -> list[types.Prompt]:
        """Ask the server which prompts it has (`prompts/list`).

        Prompt: a ready-made, tested instruction the server offers. The user
        picks it, here by typing `/` followed by its name.
        """
        log.info("-> prompts/list", extra=self._log)
        result = await self.session().list_prompts()
        log.info("<- %s", ", ".join(p.name for p in result.prompts), extra=self._log)
        return result.prompts

    async def get_prompt(self, prompt_name, args: dict[str, str]):
        """Get one prompt with its arguments filled in (`prompts/get`).

        The result is a list of messages, ready to send to the model.
        """
        log.info("-> prompts/get %s %s", prompt_name, args, extra=self._log)
        result = await self.session().get_prompt(prompt_name, args)
        log.info("<- %d message(s)", len(result.messages), extra=self._log)
        return result.messages

    async def read_resource(self, uri: str) -> Any:
        """Read one resource from the server (`resources/read`).

        Resource: data the server exposes under a URI. Unlike a tool, the app
        decides when to read it, not the model.
        MIME type: says how to decode it. Here JSON is parsed, text is returned
        as is.
        """
        log.info("-> resources/read %s", uri, extra=self._log)
        result = await self.session().read_resource(AnyUrl(uri))
        resource = result.contents[0]
        log.info("<- %s", resource.mimeType, extra=self._log)

        if isinstance(resource, types.TextResourceContents):
            if resource.mimeType == "application/json":
                return json.loads(resource.text)

        return resource.text

    async def cleanup(self):
        """Close the session and the transport, which ends the server process."""
        log.info("closing session", extra=self._log)
        await self._exit_stack.aclose()
        self._session = None

    async def __aenter__(self):
        await self.connect()
        return self

    async def __aexit__(self, exc_type, exc_val, exc_tb):
        await self.cleanup()


# For testing
async def main():
    async with MCPClient(
        command="uv",
        args=["run", "mcp_server.py"],
    ) as _client:
        log.info("harness connected, nothing else to do")


if __name__ == "__main__":
    asyncio.run(main())
