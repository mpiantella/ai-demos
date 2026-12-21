# Guide: adding courses and projects

This is the step-by-step guide to growing the portfolio. It works by hand or with Claude Code. Each
step shows both. The standards behind it are in [docs/project-standards.md](docs/project-standards.md).

**Contents:** [Setup](#0-one-time-setup) · [Register a course](#1-register-a-course) ·
[Start a project](#2-start-a-project) · [Build it](#3-build-it) · [Document it](#4-document-it) ·
[Review it](#5-review-it) · [Record the credential](#6-record-the-credential) ·
[Publish](#7-publish) · [Retire the example](#retire-the-example) · [Troubleshooting](#troubleshooting)

---

## 0. One-time setup

```bash
nvm use            # Node 24 (from .nvmrc)
npm ci             # catalog tooling + showcase site
npm run catalog:check
```

For the site to deploy, turn on GitHub Pages once: **Settings → Pages → Build and deployment →
Source: GitHub Actions**. After that, every push to `main` publishes https://mpiantella.github.io/ai-demos/.

Claude Code picks up `CLAUDE.md`, `.claude/rules`, the agents, skills and hooks automatically. Open the
repo and the session starts with a portfolio status line.

## 1. Register a course

Every course goes in [`catalog/courses.yaml`](catalog/courses.yaml), **even one with no project**. It still
shows on the Certifications page and in the README.

- **With Claude:** `/add-course`. It asks for the facts and never guesses them.
- **By hand:** copy the commented field reference at the top of the file. The id is `<issuer>-<course>`,
  e.g. `anthropic-claude-code-in-action`. Set `status: in-progress` and `started:`.

For a course with no project, add 2–4 `key_takeaways` in your own words. They are what makes a
learning-only entry worth reading.

## 2. Start a project

- **With Claude:** `/new-project <slug>`. It asks for the course, kind, stack and demo type, then the
  `project-scaffolder` agent sets up the folder and toolchain.
- **By hand:**

  ```bash
  npm run new-project -- rag-hr-policy-bot --course <course-id> --kind app --title "HR Policy Assistant"
  git switch -c project/rag-hr-policy-bot
  ```

  Then set up the stack inside `projects/<slug>/` (see `.claude/rules/python.md` and `typescript.md`).

Pick the **kind** that fits: `app`, `agent`, `notebook`, `pipeline`, or `notes` for a write-up with no
code. Pick the **demo type** early. A static, key-free page (`embed`) runs live on the site, which is the
most eye-catching option.

## 3. Build it

Work inside `projects/<slug>/` only. Keep it independent: its own dependencies, lockfile, `.env.example`
and tests. Keep `project.yaml` current as you go. The PostToolUse hook re-validates it every time Claude
edits it.

If the project has tests, add CI for it:

```bash
cp docs/templates/project-ci.yml .github/workflows/project-<slug>.yml   # then replace <slug>
```

## 4. Document it

- **With Claude:** `/document-project <slug>`. It reads the code, asks only for what it can't know (your
  takeaways, results, what you did yourself), and has `portfolio-writer` draft the README.
- **By hand:** fill in every section of the template README. Required sections are checked by
  `npm run catalog:validate`.

Make it catch the eye:

- **Tagline:** lead with the outcome ("Answers HR policy questions with cited sources"), not the tech.
- **Visual:** add a 1200×630 cover in `assets/` (set `cover:`), plus a screenshot or GIF in the Demo section.
- **Highlights:** three concrete bullets. Quantify only what you measured.
- **Architecture:** a Mermaid diagram. GitHub and the site both render it.

## 5. Review it

`/portfolio-review <slug>` runs the read-only `demo-reviewer` agent. You get a scorecard covering catalog
health, independence, secrets, reproducibility, code quality, docs, credibility and recruiter appeal,
with the "Fix first" items ranked. Fix those, then run it again.

## 6. Record the credential

When you finish the course, run `/add-course` again (or edit the entry yourself):

- `status: completed`, `issue_date:`, and `credential_url:` (the issuer's **public** verification page)
- `credential_id:` if the credential shows one
- the badge image saved to `catalog/badges/<course-id>.png`, with `badge_url: badges/<course-id>.png`

Then set the project's `status: complete` and `completed:`, and update its README's "Course &
credential" table with the verification link.

## 7. Publish

```bash
npm run catalog:readme     # regenerate the README tables
npm run catalog:check      # what CI runs
npm run site:dev           # optional: preview the site locally
git add -A && git commit -m "feat(<slug>): add <short description>"
```

Open a PR and fill in the checklist. When it merges, `deploy-site.yml` publishes the site and the
`catalog.json` feed.

Commit messages use Conventional Commits, with the project slug or area as scope: `feat(<slug>)`,
`docs(catalog)`, `fix(site)`, `chore(claude)`, `chore(repo)`.

---

## Retire the example

`projects/example-prompt-playground/` and the `example-course` entry exist only to show the format.
Once your first real project is in:

```bash
git rm -r projects/example-prompt-playground
# delete the example-course entry from catalog/courses.yaml
npm run catalog:readme && npm run catalog:check
```

Example entries never reach the public `catalog.json` feed, even while they exist.

## Troubleshooting

| Symptom | Fix |
|---|---|
| CI: "README.md generated sections are stale" | `npm run catalog:readme`, then commit `README.md` |
| `unknown course "…"` | Register it in `catalog/courses.yaml` first (`/add-course`) |
| `missing required section "## …"` | Add the heading. See [project-standards.md](docs/project-standards.md#readme-standard) |
| `demo.path "…" does not contain an index.html` | Point `demo.path` at the built folder, or add `demo.build` |
| A live demo is broken on the site but works locally | Use relative asset paths. The site serves it from `/ai-demos/demos/<slug>/` |
| Claude didn't load a skill or agent | Check the frontmatter parses (`---` on the first line) and restart the session |
