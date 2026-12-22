---
name: new-project
description: Create an empty demo folder from the template and list it in the catalog. Scaffold only - the user builds the demo. Use when the user wants to start a new demo or project for a course.
argument-hint: "[slug] [course-id]"
---

# New demo

Arguments: `$ARGUMENTS`

**Scaffold only.** The user writes the solution. Don't write demo code, tests, CI or dependency files,
don't install tools, don't choose a stack and don't start subagents. If they want help building it,
they'll ask afterwards.

1. **Course:** find its id in `catalog/courses.yaml`. If it isn't there, do `/add-course` first.
2. **Name:** if no slug was given, suggest a short kebab-case one and use it unless the user objects.
3. **Create it** from the repo root:

   ```bash
   npm run new-project -- <slug> --course <course-id> --title "<Title>"
   npm run catalog:readme
   ```

   Add `--kind agent|notebook|pipeline|notes` only if it's obvious; the default is `app`.
4. **Stop.** Say where the folder is and that the TODOs in its `README.md` and `project.yaml` are the
   user's to fill in as they build.
