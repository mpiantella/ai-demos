# AI demos: agent instructions

Maria Lucena's demo repository: small hands-on demos built while taking AI courses, plus one place to
display them (the root README and https://mpiantella.github.io/ai-demos/). **Keep it simple.**

```
catalog/courses.yaml     courses and certifications
projects/<slug>/         one folder per demo
projects/_template/      what a new demo starts from
scripts/catalog.mjs      checks the metadata, fills the README tables, feeds the site
site/                    the showcase website (Astro, GitHub Pages)
```

## Rules

1. **Maria builds the demos.** Scaffolding means copying the template, nothing more. Write demo code only
   when asked, and do only the part asked for.
2. **Don't add machinery.** No new tools, agents, skills, hooks, workflows or docs unless asked. Prefer
   what's already installed (plain `python -m venv` + `pip`, or `npm`).
3. **Demos are independent.** Nothing in one `projects/` folder depends on another.
4. **Never invent facts:** credential IDs, dates, links, results or what Maria learned. Ask, or leave a TODO.
5. **No secrets in git.** Keys go in a demo's `.env` (ignored by git). Never read or print it.
6. **Don't hand-edit the README tables** between `<!-- catalog:… -->` markers. Edit `courses.yaml` or
   `project.yaml`, then run `npm run catalog:readme`.
7. Keep each demo's "Built with Claude Code" section honest about who did what.

## Commands (repo root)

```bash
npm ci                    # once
npm run new-project -- <slug> --course <course-id> --title "Title"
npm run catalog:readme    # refresh the README tables
npm run catalog:check     # what CI runs
npm run site:dev          # preview the showcase site
```

Skills: `/add-course`, `/new-project`. Commits use Conventional Commits, e.g. `feat(<slug>): …`.
