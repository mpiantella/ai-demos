# AI Demos

Small hands-on demos I build while taking AI courses. Each demo has its own folder, and they're all
displayed in one place: the **[showcase site](https://mpiantella.github.io/ai-demos/)**.

## Demos

<!-- catalog:projects:start -->
| Demo | Course | Status | Try it |
|---|---|---|:-:|
| **[Prompt Anatomy Builder](projects/example-prompt-playground)** <sub>`example`</sub><br><sub>Compose a structured prompt block by block and see how role, context, examples and format shape it.</sub> | [Example Course (replace with your first real course)](https://example.com/courses/prompt-engineering) | ✅ Complete | [▶ Live demo](https://mpiantella.github.io/ai-demos/projects/example-prompt-playground/) |
| **[Introduction to Generative AI for Software Development](projects/generative-ai-software-development)**<br><sub>Course notes on transformers, prompting LLMs and LLM-assisted code analysis</sub> | Introduction to Generative AI for Software Development | ✅ Complete | — |
| **[Model Context Protocol](projects/model-context-protocol)**<br><sub>Build an MCP server, then connect Claude to it.</sub> | [Introduction to Model Context Protocol](https://academy.claude.com/courses/introduction-to-model-context-protocol)<br>[Build an MCP server](https://academy.claude.com/courses/build-an-mcp-server) | 🚧 In progress | — |
| **[Box MCP Invoice Agent](projects/box-mcp-invoice-agent)**<br><sub>Extracts invoice data with Gemini, from local PDFs to Box over MCP to a three-agent A2A system</sub> | [Build AI Apps with MCP Server: Working with Box Files](https://www.deeplearning.ai/short-courses/build-ai-apps-with-mcp-server-working-with-box-files) | ✅ Complete | — |
<!-- catalog:projects:end -->

## Courses

<!-- catalog:certifications:start -->
| Course | Issuer | Type | Status | Date | Verify |
|---|---|---|---|---|:-:|
| [Build an MCP server](https://academy.claude.com/courses/build-an-mcp-server) | Anthropic | Badge | ✅ Earned | 2026-12-27 | [Verify ↗](https://academy.claude.com/verify/119d3a7f9e90c115f69d26db330a0a6f) |
| <img src="catalog/badges/anthropic-introduction-to-model-context-protocol.png" alt="" width="32"> [Introduction to Model Context Protocol](https://academy.claude.com/courses/introduction-to-model-context-protocol) | Anthropic | Badge | ✅ Earned | 2026-12-26 | [Verify ↗](https://academy.claude.com/verify/2a6cdca891ee96de248a1cc84cd6cc0a) |
| [Build AI Apps with MCP Server: Working with Box Files](https://www.deeplearning.ai/short-courses/build-ai-apps-with-mcp-server-working-with-box-files) | DeepLearning.AI | Course | ✅ Earned | 2026-12-24 | [Verify ↗](https://www.deeplearning.ai/accomplishments/65d66545-4b57-4a8e-964f-c3d69298f6ff) |
| [Claude 101](https://academy.claude.com/courses/claude-101) | Anthropic | Badge | ✅ Earned | 2026-12-20 | [Verify ↗](https://academy.claude.com/verify/4f6775f1f83a00f31634f5b6d494c006) |
| Introduction to Generative AI for Software Development | DeepLearning.AI | Certificate | ✅ Earned | 2026-01-02 | [Verify ↗](https://www.deeplearning.ai/certificates/ac517ffc-4995-4a46-ac05-ef3683f80708) |
| [Example Course (replace with your first real course)](https://example.com/courses/prompt-engineering) <sub>`example`</sub> | Example Academy | Badge | 🚧 In progress | since 2026-12-20 | — |
<!-- catalog:certifications:end -->

## Add a demo

Run `npm ci` once after cloning (needs Node 24). Then, in [Claude Code](https://claude.com/claude-code):

1. **`/add-course <name>`** finds the course and adds it to the list above.
2. **`/new-project <slug>`** creates `projects/<slug>/` from the template. It's an empty starting point.
3. **Build the demo** in that folder, with whatever tools you like.
4. **Fill in** its `README.md` and `project.yaml`, then run `npm run catalog:readme` to update these tables.

Pushing to `main` updates the site. Without Claude Code, edit `catalog/courses.yaml` by hand and run
`npm run new-project -- <slug> --course <course-id> --title "Title"`.

## What's in here

| Folder | What it's for |
|---|---|
| `projects/` | One folder per demo, plus `_template/`, which new demos are copied from |
| `catalog/` | `courses.yaml`, the list of courses and certifications |
| `site/` | The showcase website |
| `scripts/` | Builds the tables above and the data for the site |
| `.claude/` | The two skills above, and small automatic checks (e.g. blocking API keys from being saved) |

[MIT](LICENSE) © 2026 Maria Lucena
