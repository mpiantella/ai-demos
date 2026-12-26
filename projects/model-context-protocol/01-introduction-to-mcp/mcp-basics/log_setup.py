"""One shared logger for following a request through the chain.

Logs go to stderr: with the stdio transport, stdout carries the MCP messages,
so anything else printed there by the server would corrupt them.
"""

import logging
import sys

SERVER_URI = "stdio://mcp_server.py"  # a label: stdio has no network address

_handler = logging.StreamHandler(sys.stderr)
_handler.setFormatter(
    logging.Formatter(
        "%(asctime)s | %(filename)-13s | %(funcName)-22s | %(message)s | %(server)s",
        datefmt="%H:%M:%S",
        defaults={"server": SERVER_URI},
    )
)

log = logging.getLogger("chain")
log.setLevel(logging.INFO)
log.addHandler(_handler)
log.propagate = False  # keeps FastMCP's own logging setup from repeating lines
