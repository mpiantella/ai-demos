---
name: add-course
description: Find a course and add it to catalog/courses.yaml, or update one (finished it, earned a certificate or badge). Use when the user starts, progresses through or completes a course.
argument-hint: "[course name]"
---

# Add or update a course

Course: `$ARGUMENTS`

1. **Look** in `catalog/courses.yaml`. If the course is there, update it. If not, search the web for its
   official page to get the exact name, issuer and URL.
2. **Ask** in one short round only for what's missing: is this the right course, its status (planned,
   in-progress, completed) and the start date. If completed, also the issue date and the public
   verification link.
3. **Write the entry**, using the field reference at the top of the file. The id is `<issuer>-<course>` in
   kebab-case. If the credential type is unclear, use `course-completion`. Never guess a date,
   credential ID or link: leave the field out.
4. **Refresh the README:** `npm run catalog:readme`. Then show the entry and stop.

A badge image goes in `catalog/badges/<course-id>.png`, with `badge_url: badges/<course-id>.png`.
