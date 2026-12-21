# AI-assisted development

This repository is built **with** AI as well as **about** it. Claude Code agents scaffold projects, draft
documentation, maintain the catalog and review the work. A human directs the work and reviews every change.
This document explains how that is set up and how AI use is disclosed.

## Disclosure policy

Every project states how it was built, in two places that must agree:

1. `ai_assistance` in `project.yaml`, shown on the site's project page:

   | `level` | Meaning |
   |---|---|
   | `none` | Hand-written |
   | `minimal` | Autocomplete or small snippets |
   | `pair` | Human-led. AI as a pair programmer for parts of the code and docs |
   | `agent-led` | Agents drafted most of the code and docs. The human designed, directed, reviewed and corrected |

2. The README's **Built with Claude Code** section: what the agents did, what the owner did, and how the
   work was reviewed.

Commits that include AI-generated changes keep Claude Code's `Co-Authored-By: Claude …` trailer, so
`git log` is an honest record too.

**Facts are never delegated.** Agents must not invent credential IDs, dates, verification links,
metrics or results. They ask, or leave a `<!-- TODO -->`. The repo's `CLAUDE.md`, rules and agent
prompts all repeat this.

## How Claude Code is configured here

```
CLAUDE.md                     repo map, golden rules, workflows, definition of done
projects/<slug>/CLAUDE.md     per-project stack and commands (loaded on demand)
.claude/
├── settings.json             permissions (read-only allowlist, secret-file denylist) and hooks
├── rules/                    path-scoped instructions, loaded only when matching files are touched
│   ├── projects.md           projects/**: independence, keep metadata in step
│   ├── catalog.md            catalog/**, project.yaml: schema, no fabrication
│   ├── python.md             *.py, pyproject.toml, *.ipynb: uv, ruff, pytest
│   ├── typescript.md         *.ts, *.astro, *.mjs: ESM, strict TS
│   ├── site.md               site/**: data contract, base path, accessibility
│   └── ai-apis.md            projects/**: keys, model IDs, cost, evals
├── agents/                   subagents with focused tools and prompts
│   ├── project-scaffolder    sets up a new project and its toolchain
│   ├── portfolio-writer      writes READMEs and narrative fields
│   ├── catalog-curator       maintains courses and metadata, verifies credential links
│   ├── demo-reviewer         read-only quality, security and credibility audit
│   └── site-engineer         Astro showcase site
├── skills/                   slash-command workflows
│   ├── new-project           /new-project <slug>
│   ├── add-course            /add-course
│   ├── document-project      /document-project <slug>
│   ├── sync-catalog          /sync-catalog
│   └── portfolio-review      /portfolio-review [slug]  (runs as demo-reviewer in a fork)
└── hooks/
    ├── session-summary.mjs   SessionStart: portfolio status in context
    ├── guard-secrets.mjs     PreToolUse(Edit|Write): blocks .env writes and key-shaped strings
    └── validate-catalog.mjs  PostToolUse(Edit|Write): re-validates metadata and feeds errors back
```

### Why it is split this way

- **CLAUDE.md stays short** (under 200 lines) because it loads in every session. Detail lives in
  path-scoped rules, which load only when Claude touches matching files, so Python guidance doesn't cost
  context while editing the site.
- **Skills orchestrate and agents execute.** A skill like `/new-project` gathers facts from the user (only
  the main conversation can ask questions), then briefs a subagent with tightly scoped tools. Subagents
  start with a fresh context, so the skill writes a complete brief.
- **The reviewer is structurally read-only.** `demo-reviewer` has `Write` and `Edit` disallowed, and
  `/portfolio-review` runs it in a forked context, so a review can't change what it reviews.
- **Hooks enforce and instructions guide.** Validation and secret-guarding run as hooks because they must
  happen every time. Instructions can be forgotten, hooks can't.
- **Permissions are conservative.** Only read-only commands are pre-approved. `catalog:build` and
  `site:build` still prompt, because they execute each project's `demo.build` command.

## Typical session

```text
/add-course                     → registers "AWS Certified AI Practitioner" (in-progress)
/new-project bedrock-kb-chatbot → scaffolds Python + uv, links the course, sets up tests and CI
… build the project with Claude as a pair programmer …
/document-project bedrock-kb-chatbot → README to the standard, asking for your takeaways
/portfolio-review bedrock-kb-chatbot → scorecard. Fix the "Fix first" items
/add-course                     → marks the course completed with its Credly link
/sync-catalog                   → README tables regenerated. Commit, then open a PR
```

## Human review

AI output is a draft. Before committing, the owner reads the diff, runs the project, and checks that
every claim in the README is true. `/portfolio-review` gives a second, adversarial read, but the
judgment stays human.
