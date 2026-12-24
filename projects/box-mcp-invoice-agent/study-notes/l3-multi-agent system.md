Here is a study guide for **Processing Invoices Using a Multi-Agent System** (Lesson 5) from [Build AI Apps with MCP Server: Working with Box Files](https://www.deeplearning.ai/courses/build-ai-apps-with-mcp-server-working-with-box-files#course-outline).

---

# Study Guide: Processing Invoices Using a Multi-Agent System

**Course:** [Build AI Apps with MCP Server: Working with Box Files](https://www.deeplearning.ai/courses/build-ai-apps-with-mcp-server-working-with-box-files#course-outline) — DeepLearning.AI

**Core Goal:** Transform a single MCP-powered application into a **three-agent system** built with Google's **Agent Development Kit (ADK)** that communicates over the **[A2A (Agent-to-Agent) protocol](https://a2a-protocol.org/latest/)**.

---

## 1. Environment & Stack Configuration

* **Model:** `gemini-2.5-pro`
* **Frameworks:**
* **Google ADK** (`Agent`, `RemoteA2aAgent`, `Runner`, `MCPToolset`) — Defines MCP-compliant agents and manages execution.
* **A2A SDK** (`A2AStarletteApplication`, `DefaultRequestHandler`, `A2AClient`, `AgentCard`, `AgentSkill`) — Exposes agents as HTTP servers and enables standardized agent-to-agent discovery and messaging.


* **Key Environment Variables & Settings:**
* `BOX_FOLDER_ID`: Target Box folder containing invoices.
* `BOX_MCP_SERVER_PATH`: Local path to the Box MCP server (`"./mcp-server-box"`).
* `DLAI_LOCAL_URL`: URL template used to expose each local agent server.
* `nest_asyncio.apply()`: Allows nested event loops inside the Jupyter Notebook.


* **Local Agent Ports:**
* `FILES_AGENT_PORT = 10024`
* `EXTRACTION_AGENT_PORT = 10025`
* `ORCHESTRATOR_AGENT_PORT = 10026`



### Shared Box MCP Server Connection

Each MCP-enabled agent connects to the Box MCP server using `StdioConnectionParams`:

```python
connection_params = StdioConnectionParams(
    server_params=StdioServerParameters(
        command="uv",
        args=["--directory", BOX_MCP_SERVER_PATH, "run", "src/mcp_server_box.py"],
        timeout=60,
    )
)

```

---

## 2. The Three Specialized Agents

Every agent follows a three-part pattern:

1. **`Agent`**: Defines the model, instructions, and either `MCPToolset` (for Box tools) or `sub_agents` (for delegation).
2. **`AgentCard`**: Publishes the agent's URL, description, streaming capability, input/output modes, and `AgentSkill` definitions.
3. **`RemoteA2aAgent`**: Registers a remote sub-agent endpoint (`AGENT_CARD_WELL_KNOWN_PATH`) so the Orchestrator can discover and call it over A2A.

| Agent | Port | MCP Tool / Sub-Agents | Core Responsibility |
| --- | --- | --- | --- |
| **`files_agent`** (`Files Agent`) | `10024` | `box_list_folder_content_by_folder_id` | Lists the ID of every file inside a given Box folder. |
| **`extraction_agent`** (`Invoice Data Extraction Agent`) | `10025` | `box_ai_extract_freeform_tool` | Extracts `ID`, `client_name`, `invoice_amount`, and `product_name` as raw JSON (no markdown). |
| **`orchestrator_agent`** (`Orchestrator Agent`) | `10026` | `sub_agents`: `[remote_files_agent, remote_extraction_agent]` | Interprets user requests, plans multi-step sequences, and delegates work to specialized remote agents via A2A. |

---

## 3. Serving Agents Over A2A (`create_agent_a2a_server`)

To expose an ADK agent as a standalone A2A HTTP server, four components wrap the agent:

1. **`Runner`**: Provides the ADK execution environment using `InMemoryArtifactService`, `InMemorySessionService`, and `InMemoryMemoryService`.
2. **`A2aAgentExecutor`**: Bridges the A2A protocol with the ADK `Runner`, translating incoming requests and pushing results to an event queue.
3. **`DefaultRequestHandler`**: Processes the executor's event queue using an `InMemoryTaskStore`.
4. **`A2AStarletteApplication`**: Wraps the `agent_card` and `http_handler` into an ASGI web app served by `uvicorn`.

> **Notebook Execution Note:** In production, each agent typically lives in its own Python file and runs in a separate terminal. In this lab, `run_agent_in_background` launches each `uvicorn` server in a daemon thread with its own `asyncio` event loop.

---

## 4. Calling the System with `A2ASimpleClient`

The client connects **only to the Orchestrator** (`port 10026`). When `create_task(agent_url, message)` is called:

1. **Fetch & Cache Agent Card:** Sends an HTTP `GET` request to `<agent_url><AGENT_CARD_WELL_KNOWN_PATH>` and caches the returned `AgentCard` metadata.
2. **Initialize `A2AClient`:** Uses `httpx.AsyncClient` (with extended read timeouts) and the fetched `AgentCard`.
3. **Send Message:** Wraps the prompt in a `SendMessageRequest` with `MessageSendParams` (`role: "user"`, `parts: [{"kind": "text", "text": message}]`, and a UUID `messageId`).
4. **Extract Response:** Parses `result.artifacts[].parts[].text` from the JSON response (or returns formatted JSON if no text part is found).

### Example Prompts Sent to the Orchestrator

* **List files:** `f"List files in folder {BOX_FOLDER_ID}."`
* **Extract a specific invoice:** `"Extract data from file 1956535377108"`

---

## 5. Key Takeaways & References

* **Clean Separation:** Only the Orchestrator knows how to coordinate `remote_files_agent` and `remote_extraction_agent`; the worker agents only know their single Box MCP tool.
* **Standardized Discovery:** Every agent exposes its capabilities via `AGENT_CARD_WELL_KNOWN_PATH`, eliminating custom glue code.
* **Further Reading:** [A2A Documentation](https://a2a-protocol.org/latest/) | [A2A Introduction in ADK documentation](https://google.github.io/adk-docs/a2a/intro/)