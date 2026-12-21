# ADR 0001: Independent projects in one repository, joined by a metadata catalog

- **Status:** Accepted
- **Date:** 2026-12-20

## Context

The portfolio will hold projects from many AI courses over time, in different stacks: Python notebooks,
TypeScript agents, cloud-provider labs, and write-ups with no code. Readers (recruiters, hiring
managers, engineers) need to find projects by course, credential and skill. Each project should be
something an engineer can clone and run on its own. Some courses produce no implementation at all but
still belong in the portfolio.

## Decision

- Keep **one repository**, with each project in `projects/<slug>/` as a **self-contained unit**: its own
  dependencies, lockfile, environment template, tests, README and agent notes. Projects never import
  from each other or from root tooling, and they are not package-manager workspaces.
- Describe every project with a **`project.yaml`** and every course or credential in
  **`catalog/courses.yaml`**, both validated against JSON Schemas. Courses without projects are
  first-class entries.
- Generate everything that aggregates projects (README tables, the site, the feed) from that metadata,
  using one script, `scripts/catalog.mjs`. CI fails when generated output is stale.
- Use a **flat** `projects/` folder and group by metadata (issuer, course, skill), not by directory.
  Moving a project between courses then needs no folder rename and breaks no URL.

## Consequences

- ✅ Any project can be copied out and still work. Stacks can differ freely.
- ✅ The README and site stay consistent with no manual table upkeep, and the feed lets other sites
  reuse the data.
- ✅ Agents get one validation command and one schema to follow, plus hooks that catch drift.
- ⚠️ Shared helpers are duplicated across projects. That is accepted in exchange for independence.
- ⚠️ Per-project CI must be added per project (from `docs/templates/project-ci.yml`) with path filters.
- ⚠️ Two places to update when a project changes (code and `project.yaml`), mitigated by a hook and
  CI checks.
