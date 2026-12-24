"""OAuth sign-in for Box's hosted MCP server (https://mcp.box.com).

Tokens are kept in memory only, so restarting the kernel means signing in again.
"""

import asyncio
import logging
import os
import threading
import time
import webbrowser
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlparse

import httpx
from mcp import ClientSession
from mcp.client.auth import OAuthClientProvider
from mcp.client.streamable_http import streamablehttp_client
from mcp.shared.auth import OAuthClientInformationFull, OAuthClientMetadata

BOX_MCP_URL = "https://mcp.box.com"
SIGN_IN_TIMEOUT = 300  # seconds


class MemoryTokenStorage:
    """Holds the Box app credentials and the tokens from the current sign-in."""

    def __init__(self, client_info):
        self.client_info = client_info
        self.tokens = None

    async def get_tokens(self):
        return self.tokens

    async def set_tokens(self, tokens):
        self.tokens = tokens

    async def get_client_info(self):
        return self.client_info

    async def set_client_info(self, client_info):
        self.client_info = client_info


def wait_for_redirect(redirect_url, stop=None):
    """Serve the redirect URL until Box sends the browser back with a code."""
    target = urlparse(redirect_url)
    result = {}

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            request = urlparse(self.path)
            if request.path != target.path:
                self.send_error(404)
                return
            result.update({k: v[0] for k, v in parse_qs(request.query).items()})
            self.send_response(200)
            self.send_header("Content-Type", "text/plain")
            self.end_headers()
            self.wfile.write(b"You can close this tab and return to the notebook.")

        def log_message(self, *args):
            pass  # the default log would print the authorization code

    stop = stop or threading.Event()
    deadline = time.monotonic() + SIGN_IN_TIMEOUT
    with HTTPServer((target.hostname, target.port), Handler) as server:
        server.timeout = 1  # wake up regularly, so an interrupted cell frees the port
        while "code" not in result and "error" not in result:
            if stop.is_set() or time.monotonic() > deadline:
                raise RuntimeError(
                    "Box never redirected back to the notebook. If the browser showed a Box "
                    "error page, check that this app's redirect URI is exactly "
                    f"{redirect_url} and that the client ID in .env belongs to that app."
                )
            server.handle_request()

    if "error" in result:
        detail = result.get("error_description", "no description given")
        raise RuntimeError(f"Box refused the sign-in: {result['error']} ({detail})")
    return result["code"], result.get("state")


def box_auth(storage=None):
    """Build the auth object for the MCP client from the values in .env.

    Pass another auth object's storage to reuse its sign-in.
    """
    client_id = os.getenv("BOX_CLIENT_ID")
    client_secret = os.getenv("BOX_CLIENT_SECRET")
    redirect_url = os.getenv("BOX_REDIRECT_URL", "http://localhost:8000/callback")
    if not client_id or not client_secret:
        raise RuntimeError("Set BOX_CLIENT_ID and BOX_CLIENT_SECRET in .env")

    metadata = OAuthClientMetadata(
        redirect_uris=[redirect_url],
        token_endpoint_auth_method="client_secret_post",
    )
    client_info = OAuthClientInformationFull(
        client_id=client_id,
        client_secret=client_secret,
        redirect_uris=[redirect_url],
        token_endpoint_auth_method="client_secret_post",
    )

    async def open_browser(url):
        print(f"Client ID in use: {client_id[:8]}...  Redirect URI: {redirect_url}")
        print(f"Sign in to Box in your browser. If it didn't open, visit:\n{url}")
        webbrowser.open(url)

    async def receive_code():
        stop = threading.Event()
        try:
            return await asyncio.to_thread(wait_for_redirect, redirect_url, stop)
        finally:
            stop.set()

    return OAuthClientProvider(
        server_url=BOX_MCP_URL,
        client_metadata=metadata,
        storage=storage or MemoryTokenStorage(client_info),
        redirect_handler=open_browser,
        callback_handler=receive_code,
    )


def root_causes(error):
    """Unpack the exception groups that the MCP client wraps errors in."""
    if isinstance(error, BaseExceptionGroup):
        return [cause for inner in error.exceptions for cause in root_causes(inner)]
    return [error]


def describe(error):
    """One readable line for a sign-in or connection error."""
    if isinstance(error, httpx.HTTPStatusError):
        response = error.response
        reason = response.headers.get("www-authenticate", response.reason_phrase)
        return f"HTTP {response.status_code} from {response.request.url}: {reason}"
    return f"{type(error).__name__}: {error}"


async def check_sign_in(auth, debug=False):
    """Sign in and list the server's tools. debug=True shows the full traceback."""
    sdk_log = logging.getLogger("mcp.client.auth.oauth2")
    sdk_log.disabled = not debug
    try:
        async with streamablehttp_client(BOX_MCP_URL, auth=auth) as (read, write, _):
            async with ClientSession(read, write) as session:
                await session.initialize()
                tools = (await session.list_tools()).tools
    except Exception as error:
        if debug:
            raise
        causes = "\n".join(describe(cause) for cause in root_causes(error))
        raise RuntimeError(f"Could not connect to Box:\n{causes}") from None
    finally:
        sdk_log.disabled = False

    print(f"Signed in. The server offers {len(tools)} tools:")
    print(", ".join(sorted(tool.name for tool in tools)))
