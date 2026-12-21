---
name: sync-catalog
description: Validate all portfolio metadata (catalog/courses.yaml, every projects/*/project.yaml and README) and regenerate the root README's generated sections. Use after changing any project or course, before committing, or when CI reports "README generated sections are stale".
allowed-tools: Bash(npm run catalog:validate) Bash(npm run catalog:readme) Bash(npm run catalog:check) Bash(git diff --stat) Bash(git diff README.md)
---

# Sync the catalog

1. Run `npm run catalog:validate`.
   - **Errors:** fix them at the source (`project.yaml`, `courses.yaml` or a project README), never by
     editing generated output. For any fact you'd have to guess (a credential, date or URL), stop and
     ask the user instead.
   - **Warnings:** list them for the user. Don't fix narrative TODOs silently; offer `/document-project`.
2. Run `npm run catalog:readme` to regenerate the README sections between the
   `<!-- catalog:*:start/end -->` markers.
3. Run `npm run catalog:check` to confirm everything is clean.
4. Show `git diff --stat` and summarize what changed in `README.md`.

Don't run `npm run catalog:build` or the site build here: `demo.build` commands execute project code.
If the user wants a site preview, suggest `npm run site:dev`.
