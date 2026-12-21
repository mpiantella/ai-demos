---
name: new-project
description: Start a new hands-on portfolio project under projects/<slug>, tied to a course or credential. Gathers the course, kind, stack and demo type, scaffolds the project from the template, sets up its toolchain and registers it in the catalog. Use when the user wants to start a demo, lab or project for a course.
argument-hint: "[slug] [course-id]"
---

# New portfolio project

Arguments: `$ARGUMENTS` (optional: a slug, then a course id).

## 1. Gather the inputs

Read `catalog/courses.yaml` for the registered course ids. Then settle each of these, asking the user
in **one** AskUserQuestion round for whatever the arguments and conversation don't already answer:

- **Course:** pick from the registered ids. If the course isn't registered, run the `/add-course` flow
  first. Credential facts must come from the user.
- **Slug:** kebab-case and outcome-oriented (`rag-hr-policy-bot`, not `project1`). Suggest one.
- **Kind:** app | agent | notebook | pipeline | notes (notes = a write-up with no code).
- **Stack:** e.g. Python + Claude API, TypeScript + Agent SDK, Jupyter.
- **Demo type:** embed (a static page, runs on the site), external (a hosted app), video, notebook, or none.

## 2. Scaffold and set up

Delegate to the **project-scaffolder** subagent with a complete brief: slug, course id, kind, stack,
demo type, title, and anything the user said about scope. It runs
`npm run new-project -- <slug> --course <id> --kind <kind> --title "<Title>"`, sets up the toolchain
inside the project folder, and fills in the mechanical `project.yaml` fields.

## 3. Check and register

1. Run `npm run catalog:validate`. Fix errors. TODO warnings for narrative fields are expected now.
2. Run `npm run catalog:readme` so the root README lists the project as in progress.
3. If this is the first real project and `example-prompt-playground` still exists, ask whether to
   retire the example project and `example-course` (CONTRIBUTING.md → "Retire the example").

## 4. Hand back

Summarize what was created, the commands to run it, and the remaining TODOs: tagline, summary,
highlights, skills, and the README narrative. Suggest `/document-project <slug>` once there is code to
describe. Suggest a branch named `project/<slug>`, but don't commit unless the user asks.
