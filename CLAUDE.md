# AI Training Portfolio: agent instructions

This repo is Maria Lucena's portfolio of hands-on AI projects, each built alongside an AI certification
course. Recruiters, hiring managers and engineers read it on GitHub and on the showcase site
(https://mpiantella.github.io/ai-demos/). Optimize for **credibility, clarity and reproducibility**.

## How the repo fits together

```
catalog/courses.yaml        every course, certification and badge (with or without a project)
projects/<slug>/            one independent project: project.yaml + README.md + CLAUDE.md + its own code
projects/_template/         copied by `npm run new-project`; never edited for a specific project
scripts/catalog.mjs         validate · build · readme · summary · new
site/                       Astro + Tailwind showcase (GitHub Pages); reads the generated catalog
docs/                       standards, architecture, AI-assistance policy, ADRs
.claude/                    rules (path-scoped), agents, skills, hooks, settings
```

Data flow: `courses.yaml` + `projects/*/project.yaml` + `projects/*/README.md` → `scripts/catalog.mjs`
→ the root README's generated sections, `site/src/data/catalog.json`, and the public feed
`site/public/catalog.json` (examples excluded, consumed by the main portfolio site).

## Golden rules

1. **Projects are independent.** No imports, shared code or relative paths across `projects/*`. Each
   project owns its dependencies, lockfile, `.env.example`, tests and run instructions. Projects are
   *not* npm workspaces; only `site/` is.
2. **Metadata is the source of truth.** When a project changes, update its `project.yaml` (status,
   skills, stack, demo, dates). Never hand-edit content between `<!-- catalog:*:start -->` and
   `<!-- catalog:*:end -->` in `README.md`. Regenerate it with `npm run catalog:readme`.
3. **Never fabricate credentials or results.** Credential IDs, issue dates, verification URLs, badge
   images, scores and metrics come from the user or a source you have actually checked. If you
   don't know, ask, or leave a `<!-- TODO -->` and say so. This is a portfolio: an invented fact is a
   reputational risk.
4. **No secrets in git.** Keys come from environment variables documented in `.env.example`. Never
   read, print or write a real `.env`. The `guard-secrets` hook blocks obvious keys.
5. **Disclose AI assistance honestly.** Keep `ai_assistance` in `project.yaml` and the README's
   "Built with Claude Code" section accurate (see `docs/ai-assisted-development.md`).
6. **Leave it runnable.** A stranger must be able to follow a project's Quick start from a clean clone.

## Workflows: prefer the skills

| Task | Skill | Under the hood |
|---|---|---|
| Start a project for a course | `/new-project <slug>` | `npm run new-project -- <slug> --course <id> --kind <kind>` |
| Register or complete a course or badge | `/add-course` | edit `catalog/courses.yaml` |
| Write or refresh a project README | `/document-project <slug>` | `portfolio-writer` agent |
| Validate and regenerate everything | `/sync-catalog` | `npm run catalog:check`, `npm run catalog:readme` |
| Audit quality before sharing | `/portfolio-review [slug]` | `demo-reviewer` agent (read-only) |

Subagents in `.claude/agents/`: `project-scaffolder`, `portfolio-writer`, `catalog-curator`,
`demo-reviewer`, `site-engineer`. Delegate to them for focused work; they don't see this conversation,
so brief them fully (slug, course id, stack, what done looks like).

## Commands (run from the repo root)

```bash
npm ci                         # tooling + site deps (Node 24, see .nvmrc)
npm run catalog:validate       # schema + cross-reference + README section checks
npm run catalog:check          # validate + fail if README generated sections are stale (CI runs this)
npm run catalog:readme         # regenerate README sections
npm run site:dev               # build catalog, then Astro dev server
npm run site:build             # build catalog, then static site → site/dist
npm run new-project -- <slug> --course <id> --kind app|agent|notebook|pipeline|notes --title "Title"
```

Project-level commands live in each `projects/<slug>/CLAUDE.md`. Run them from that folder.

## Definition of done for a project

- [ ] `project.yaml` valid and current (`status: complete` needs `completed:`)
- [ ] The course is registered in `catalog/courses.yaml`, and the credential link is added once earned
- [ ] README has every required section (see `docs/project-standards.md`) with no `<!-- TODO -->` left
- [ ] Quick start works from a clean checkout. Tests pass if the project has them
- [ ] A screenshot, GIF or live demo, plus an architecture diagram
- [ ] `npm run catalog:check` passes after `npm run catalog:readme`

## Conventions

- **Commits:** Conventional Commits, with the project slug or area as scope: `feat(rag-support-bot): …`,
  `docs(catalog): …`, `fix(site): …`, `chore(claude): …`, `chore(repo): …`. Keep AI-assisted commits'
  `Co-Authored-By: Claude …` trailer.
- **Branches:** `project/<slug>` for project work, `chore/<topic>` for repo work. Open PRs against `main`.
- **Naming:** project slugs and course ids are kebab-case. Course ids are `<issuer>-<course>`.
- **Models:** when a project calls an LLM, default to the latest Claude models and keep the model ID in
  config, not scattered through the code.
- **Examples:** `example: true` entries (the `example-prompt-playground` project and `example-course`)
  exist only to show the format. Once real entries exist, offer to remove them.

## Where to look

- Metadata fields and README standard → `docs/project-standards.md`, `catalog/schema/*.json`
- Architecture of the catalog, site and feed → `docs/architecture.md`
- AI usage and attribution policy → `docs/ai-assisted-development.md`
- Human contributor guide → `CONTRIBUTING.md`
