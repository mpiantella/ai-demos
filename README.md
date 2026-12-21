<div align="center">

# AI Training Portfolio

**Hands-on AI projects built alongside certification courses: each one documented, reproducible and linked to the credential it accompanies.**

[**Live showcase**](https://mpiantella.github.io/ai-demos/) ·
[Certifications](https://mpiantella.github.io/ai-demos/certifications/) ·
[Main portfolio](https://mpiantella.github.io/portfolio/) ·
[`catalog.json` feed](https://mpiantella.github.io/ai-demos/catalog.json)

[![CI](https://github.com/mpiantella/ai-demos/actions/workflows/ci.yml/badge.svg)](https://github.com/mpiantella/ai-demos/actions/workflows/ci.yml)
[![Deploy](https://github.com/mpiantella/ai-demos/actions/workflows/deploy-site.yml/badge.svg)](https://github.com/mpiantella/ai-demos/actions/workflows/deploy-site.yml)
[![Built with Claude Code](https://img.shields.io/badge/built_with-Claude_Code-d97757)](docs/ai-assisted-development.md)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

</div>

## At a glance

<!-- catalog:stats:start -->
<p align="center">
  <img alt="hands-on projects: 0" src="https://img.shields.io/badge/hands--on_projects-0-4f46e5?style=for-the-badge">
  <img alt="courses: 0" src="https://img.shields.io/badge/courses-0-0891b2?style=for-the-badge">
  <img alt="credentials earned: 0" src="https://img.shields.io/badge/credentials_earned-0-16a34a?style=for-the-badge">
  <img alt="skills: 0" src="https://img.shields.io/badge/skills-0-9333ea?style=for-the-badge">
</p>

<sub>Entries tagged `example` show the format and are not counted. Replace them with real ones (see [CONTRIBUTING.md](CONTRIBUTING.md)).</sub>
<!-- catalog:stats:end -->

## Featured projects

<!-- catalog:featured:start -->
| | Project | What it demonstrates | Course | Demo |
|:-:|---|---|---|:-:|
| <img src="projects/example-prompt-playground/assets/cover.svg" alt="" width="120"> | **[Prompt Anatomy Builder](projects/example-prompt-playground)** <sub>`example`</sub> | Compose a structured prompt block by block and see how role, context, examples and format shape it.<br>`Prompt engineering` `Structured prompting` `Few-shot examples` | [Example Course (replace with your first real course)](https://example.com/courses/prompt-engineering)<br><sub>Example Academy</sub> | [▶ Live demo](https://mpiantella.github.io/ai-demos/projects/example-prompt-playground/) |
<!-- catalog:featured:end -->

## All projects

<!-- catalog:projects:start -->
| Project | Kind | Status | Course | Stack | Demo |
|---|---|---|---|---|:-:|
| **[Prompt Anatomy Builder](projects/example-prompt-playground)** <sub>`example`</sub><br><sub>Compose a structured prompt block by block and see how role, context, examples and format shape it.</sub> | app | ✅ Complete | [Example Course (replace with your first real course)](https://example.com/courses/prompt-engineering)<br><sub>Example Academy</sub> | HTML, CSS, JavaScript | [▶ Live demo](https://mpiantella.github.io/ai-demos/projects/example-prompt-playground/) |
<!-- catalog:projects:end -->

## Certifications & badges

Every course on the learning path, including those that are learning only, with no project.

<!-- catalog:certifications:start -->
| | Credential | Issuer | Type | Status | Date | Verify | Projects |
|:-:|---|---|---|---|---|:-:|---|
|  | **[Example Course (replace with your first real course)](https://example.com/courses/prompt-engineering)** <sub>`example`</sub> | Example Academy | Badge | 🚧 In progress | since 2026-12-20 | — | [Prompt Anatomy Builder](projects/example-prompt-playground) |
<!-- catalog:certifications:end -->

## Skills matrix

Where each skill was learned (courses) and where it was put into practice (projects).

<!-- catalog:skills:start -->
| Skill | Demonstrated in | Learned in |
|---|---|---|
| Few-shot examples | [Prompt Anatomy Builder](projects/example-prompt-playground) <sub>`example`</sub> | Example Course (replace with your first real course) <sub>`example`</sub> |
| Prompt engineering | [Prompt Anatomy Builder](projects/example-prompt-playground) <sub>`example`</sub> | Example Course (replace with your first real course) <sub>`example`</sub> |
| Structured prompting | [Prompt Anatomy Builder](projects/example-prompt-playground) <sub>`example`</sub> | Example Course (replace with your first real course) <sub>`example`</sub> |
<!-- catalog:skills:end -->

## How this repository works

Each project is a **self-contained folder** with its own stack, dependencies, tests and README, so it can
be cloned and run on its own. A small metadata layer ties them together:

```mermaid
flowchart LR
  C[catalog/courses.yaml<br/>courses & credentials] --> S[[scripts/catalog.mjs]]
  P["projects/*/project.yaml<br/>project metadata"] --> S
  S --> R[This README's tables]
  S --> W[Showcase site<br/>GitHub Pages]
  S --> F[catalog.json feed<br/>for the main portfolio]
```

- **Every project names its course and credential.** Earned credentials link to the issuer's public
  verification page.
- **Courses without a project still count.** They are listed with key takeaways.
- **Nothing aggregated is hand-maintained.** The tables above, the site and the feed are generated, and
  CI fails if they drift.
- **Some demos run live** on the [showcase site](https://mpiantella.github.io/ai-demos/), embedded
  straight into the project page.

Details: [architecture](docs/architecture.md) · [project standards](docs/project-standards.md) ·
[ADRs](docs/adr/)

## Built with Claude Code

This repository is set up for agentic development with [Claude Code](https://claude.com/claude-code),
and every project discloses how AI was used ([policy](docs/ai-assisted-development.md)).

| Layer | What's there |
|---|---|
| **Instructions** | [`CLAUDE.md`](CLAUDE.md) for repo-wide rules, plus a `CLAUDE.md` in each project for its stack and commands |
| **Path-scoped rules** | [`.claude/rules/`](.claude/rules/): project independence, catalog integrity, Python, TypeScript, site, AI APIs |
| **Subagents** | [`.claude/agents/`](.claude/agents/): `project-scaffolder`, `portfolio-writer`, `catalog-curator`, `demo-reviewer` (read-only), `site-engineer` |
| **Skills** | [`.claude/skills/`](.claude/skills/): `/new-project`, `/add-course`, `/document-project`, `/sync-catalog`, `/portfolio-review` |
| **Hooks** | [`.claude/hooks/`](.claude/hooks/): session status on start, a secret guard before writes, metadata validation after writes |
| **Guardrails** | Agents never invent credential facts or metrics. They ask, or leave a TODO |

## Repository map

```
├── catalog/            courses.yaml (every course & credential), badges/, JSON schemas
├── projects/           one folder per project + _template/ (scaffold with npm run new-project)
├── site/               Astro + Tailwind showcase, deployed to GitHub Pages
├── scripts/            catalog.mjs: validate · build · readme · summary · new
├── docs/               architecture, project standards, AI-assisted development, ADRs, templates
├── .claude/            rules, agents, skills, hooks, settings for Claude Code
└── .github/            CI, Pages deploy, PR template, Dependabot
```

## Add a course or project

```bash
npm ci
npm run new-project -- <slug> --course <course-id> --kind app --title "Project title"
npm run catalog:check && npm run catalog:readme
```

Or, in Claude Code: `/add-course`, then `/new-project <slug>`. The full walkthrough is in
[**CONTRIBUTING.md**](CONTRIBUTING.md).

## License

[MIT](LICENSE) © 2026 Maria Lucena
