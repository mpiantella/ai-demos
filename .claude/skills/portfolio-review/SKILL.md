---
name: portfolio-review
description: Audit the whole portfolio, or one project, for completeness, reproducibility, secrets, code quality, honest AI disclosure and recruiter appeal, and return a prioritized scorecard with concrete fixes. Read-only. Use before sharing the portfolio, before merging a project, or when the user asks what to improve next.
argument-hint: "[slug]"
context: fork
agent: demo-reviewer
---

Review the AI training portfolio in this repository.

**Scope:** if `$ARGUMENTS` names a project slug, review `projects/$ARGUMENTS/` in depth. Otherwise review
every project under `projects/` (skip `_template`), the catalog, and the root README, and rank the
projects by how ready they are to share.

Ground rules:

- Start with `npm run catalog:validate` and use its errors and warnings as evidence.
- Read `CLAUDE.md`, `docs/project-standards.md` and `docs/ai-assisted-development.md` for the standards
  you are reviewing against.
- Entries with `example: true` exist only to show the format. Note whether they should now be retired,
  but don't score them as real work.
- Stay read-only. Run a project's own tests only if they are offline and fast.

Return the scorecard in the format your instructions define, with "Fix first" items naming file, change
and owner.
