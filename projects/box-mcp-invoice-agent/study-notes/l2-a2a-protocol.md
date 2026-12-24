Here is a cleaned-up, single-page study sheet based on the lesson transcript and architecture diagram.

---

# Study Sheet: From a Single Agent to a Multi-Agent Architecture

**Course:** [Build AI Apps with MCP Server: Working with Box Files](https://www.deeplearning.ai/courses/build-ai-apps-with-mcp-server-working-with-box-files#course-outline) — DeepLearning.AI

**Core Concept:** Scaling an MCP-based application by splitting complex logic into specialized agents that communicate via the **Agent-to-Agent (A2A) protocol**.

---

## 1. Why Transition Away from a Single Agent?

While an MCP-based solution is flexible and robust, layering advanced business logic onto a single script causes complexity to grow quickly. For example, an invoice workflow might need to:

* **Classify invoices** (e.g., tag invoices over **$10,000** as *important*).
* **Schedule reminders** (e.g., send email follow-ups for unpaid/past-due invoices).
* **Detect anomalies** (e.g., flag invoices that are unusually late compared to a client's typical payment history).

A **Multi-Agent Architecture** replaces one large, complex agent with a collection of small, specialized agents—each with a single, clear responsibility.

### Key Benefits

* **Maintainability:** Smaller agents are easier to build, test, and maintain.
* **Flexibility:** Individual agents can be swapped out for better implementations or recomposed into new workflows.
* **Independent Scaling:** Each agent scales based on its own workload without affecting the rest of the system.
* **Team Ownership:** Different teams can independently develop and maintain separate agents.

---

## 2. The Agent-to-Agent (A2A) Protocol

When specialized agents are built by different teams or run in different environments, they need a standard way to collaborate. **A2A** is an open standard that serves as a universal language for agents.

| Property | What It Enables |
| --- | --- |
| **Interoperability** | Avoids custom point-to-point integrations between every pair of agents. |
| **Discoverability** | Allows an agent to ask another *"What can you do?"* and receive a standardized response. |
| **Delegation** | Enables agents to hand off tasks and request actions from one another to execute complex workflows. |

---

## 3. Invoice Application: Multi-Agent Architecture

An **Orchestrator Agent** sits at the center of the system. When it receives a request, it creates a plan and delegates subtasks to specialized agents over A2A:

| Agent | Connected To | Single Responsibility |
| --- | --- | --- |
| **Orchestrator Agent** | All agents | Receives requests, plans the workflow, and delegates tasks via A2A. |
| **File Agent** | MCP Box Server | Lists files inside a target folder. |
| **Extraction Agent** | MCP Box Server | Extracts structured fields/data from documents. |
| **Scheduler Agent** | MCP Box Server | Checks invoice deadlines and schedules email reminders for past-due invoices. |
| **Tagger Agent** | Database | Applies an *important* tag to invoices of **$10,000 or more**. |
| **Report Agent** | Database | Generates a final report summarizing the invoice contents. |
| **Anomaly Agent** | Database | Runs an anomaly detection model to identify unusually late payments based on client history. |

---

## 4. Key Takeaways

* Use **MCP** to connect agents to external data/tools (e.g., Box files).
* Use **Multi-Agent Architecture** to keep growing business logic modular, testable, and scalable.
* Use **A2A** so independent agents can discover each other's capabilities and collaborate without custom glue code.
* **Up Next:** Implementing a working multi-agent version using **three agents** communicating through the A2A protocol.