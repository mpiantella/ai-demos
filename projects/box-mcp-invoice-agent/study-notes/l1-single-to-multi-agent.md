Here is a summary and a single-page study sheet for the **Processing Invoices Using Box MCP Server** lesson from [Build AI Apps with MCP Server: Working with Box Files](https://www.deeplearning.ai/courses/build-ai-apps-with-mcp-server-working-with-box-files#course-outline).

---

## Lesson Summary

This lesson demonstrates how to replace local PDF downloading and OCR with tool calling powered by Gemini (`gemini-2.5-flash`) and a locally hosted Box MCP server. Using the MCP Python SDK (`stdio_client`, `ClientSession`, and `StdioServerParameters`), the application connects to the Box MCP server over standard input/output (stdio), discovers the required tools, and lets Gemini orchestrate listing invoice files and extracting fields (`client_name`, `invoice_amount`, `product_name`) directly on the Box server side. Extracted records are stored in a local SQLite database and aggregated into total and per-client revenue reports.

---

# Study Sheet: Processing Invoices Using Box MCP Server

**Course:** [Build AI Apps with MCP Server: Working with Box Files](https://www.deeplearning.ai/courses/build-ai-apps-with-mcp-server-working-with-box-files#course-outline) (DeepLearning.AI)

**Core Shift:** Moving from local PDF parsing/OCR to server-side AI extraction via MCP tool calling.

## 1. Setup & Configuration

* **Model:** `gemini-2.5-flash` (used to drive tool calling rather than extracting text directly).
* **Environment Variables (`.env`):**
* `GEMINI_API_KEY`: Authenticates `genai.Client`.
* `BOX_FOLDER_ID`: Target Box folder containing the invoice files.


* **MCP Server Setup:** The Box MCP server repository is cloned locally and launched using `uv` via `stdio` transport. *(Note: You can also point to a remote MCP server in the cloud.)*
* **Target MCP Tools (Filtered List of 2):**
1. List contents of a Box folder.
2. AI extract freeform (extracts fields from a document on Box's servers).



### Key MCP Python SDK Imports

| Import | Purpose |
| --- | --- |
| `stdio_client` | Spawns and connects to the local MCP server using standard input/output transport. |
| `ClientSession` | Creates and initializes the communication session between the MCP client and server. |
| `StdioServerParameters` | Defines the command, arguments, and local path configuration to run the server. |

## 2. Core Helper Functions

* **`get_mcp_tools`:** Sends a list-tools request to the MCP server after connecting, filters the response to only the two required tools, and returns their names and expected parameters for Gemini.
* **`parse_json`:** Cleans up JSON responses returned by Gemini.
* **`generate`:** Sends the prompt and tool definitions to Gemini.
* If Gemini requests a tool call, the MCP client forwards the `call tool` request (function name + arguments) to the MCP server, parses the response, and returns it.
* If no tool is requested, it returns the plain text response.


* **`extract_invoice_fields`:** Takes a Box `file_id` and calls `generate` to extract `client_name`, `invoice_amount`, and `product_name`.

## 3. End-to-End Execution Loop

1. **Database Init:** Open a connection to `sqlite3` and create the `invoices` table if it does not exist.
2. **Spawn & Connect:** Initialize `stdio_client` with `StdioServerParameters` to run the Box MCP server in the background.
3. **Start Session:** Create and initialize `ClientSession` using the server's read and write streams.
4. **Discover Tools:** Call `get_mcp_tools` to retrieve the two filtered tool declarations.
5. **List Invoices:** Call `generate` to list files in `BOX_FOLDER_ID`. Gemini selects the list-contents tool (returns 5 invoices in the demo).
6. **Extract Fields:** Loop through each invoice and call `extract_invoice_fields`. Gemini selects the AI extract freeform tool.
7. **Store Data:** Insert the extracted fields into the SQLite database.
8. **Generate Reports:** Run two SQL queries against the `invoices` table:
```sql
-- Overall invoice summary
SELECT COUNT(*), SUM(amount) FROM invoices;

-- Revenue breakdown by client
SELECT client, COUNT(*), SUM(amount) FROM invoices GROUP BY client;

```

## 4. Key Takeaways

* **No Local File Processing:** Because extraction runs on Box's servers, your app does not need to download files or run local OCR.
* **Format Independence:** Offloading extraction to Box removes the PDF-only limitation and works across any document type supported by the MCP provider.
* **Provider Leverage:** MCP allows applications to take advantage of advanced server-side features built directly by the data provider.
* **Up Next:** Extending this application using a multi-agent architecture.

**Note**:

* **Without MCP ($M \times N$):** Every single AI application needs its own custom, point-to-point integration for every single external system. If you have **$M$** apps and **$N** external systems, you multiply them together:

5 \times 2 = 10


* **With MCP ($M + N$):** Each AI application only needs **one** connection to speak the MCP protocol, and each external system only needs **one** MCP server interface. Everyone uses the same standard language, so you add them together:

Think of it like universal power adapters (or USB-C): without a standard, every device needs a custom charger for every type of outlet ($5 \times 2$). With a standard, each device just needs one plug, and each outlet just needs one port ($5 + 2$).

Given that, which of the four answer choices matches the $M \times N$ and $M + N$ counts for 5 applications and 2 external systems?