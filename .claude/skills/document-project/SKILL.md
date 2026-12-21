---
name: document-project
description: Write or refresh a project's README.md (and the narrative fields in its project.yaml) to the portfolio standard, so it reads well for recruiters and is accurate for engineers. Use when a project's code is ready or has changed, or when the user asks to document, polish or write up a project.
argument-hint: "<slug>"
---

# Document a project

Project: `projects/$ARGUMENTS/`. If no slug was given, list the projects with README TODO warnings
(`npm run catalog:validate`) and ask which one.

## 1. Gather facts only the user knows

Read the project's code, `project.yaml`, `CLAUDE.md`, the current README and its course entry in
`catalog/courses.yaml`. Then ask the user, in one AskUserQuestion round, only for what the code can't
tell you:

- What they learned or found surprising (for "What I learned")
- Any results or measurements, and how they got them (for "Results")
- Credential status and verification link, if the course is done
- What they did themselves versus what the agents did (for "Built with Claude Code")

Skip any of these that the conversation already answered.

## 2. Draft

Delegate to the **portfolio-writer** subagent with a full brief: the slug, every fact from step 1
quoted verbatim, and the instruction to follow `docs/project-standards.md`. It updates `README.md` and
the `tagline`, `summary` and `highlights` fields in `project.yaml`.

## 3. Check

1. Read the draft yourself. Every command in Quick start must match a real entry point, every relative
   link must resolve, and every number must trace to the user's input or the repo.
2. If a screenshot or GIF is missing, tell the user what to capture and where to save it (`assets/`).
3. Run `npm run catalog:validate`, then `npm run catalog:readme`.

Report what changed and every TODO left for the user.
