---
paths:
  - "projects/**"
---

# Working inside a project

- **Stay inside the project folder.** Never import from, symlink to or copy at runtime from another
  `projects/*` folder or the repo root. If two projects need the same helper, duplicate it. Independence
  beats DRY here, because each project must clone and run on its own.
- **Own your toolchain:** dependency manifest and lockfile (`pyproject.toml` + `uv.lock`,
  `package.json` + `package-lock.json`, etc.), a `.env.example` listing every variable read, and tests
  where the project has logic worth testing.
- **Keep `project.yaml` in step** with reality whenever you change a project: `status`, `skills`,
  `stack`, `models`, `demo`, `completed`, `highlights`. The PostToolUse hook re-validates it on save.
- **Keep the README in step** with the code: Quick start commands must match the real entry points, and
  "How it works" must link to files that exist (relative links like `[src/agent.py](src/agent.py)`).
- **Images and diagrams** go in `assets/`. Use Mermaid for architecture, because GitHub and the site
  both render it.
- **Per-project agent notes** go in the project's `CLAUDE.md` (stack, commands, gotchas). Don't repeat
  repo-wide rules there.
- **Before calling it done:** run the project's tests and Quick start, then `npm run catalog:check` from
  the repo root.
- Never edit `projects/_template/` while working on a specific project. Template changes are repo work
  (`chore(repo)`).
