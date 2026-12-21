---
name: add-course
description: Register or update a course, certification, certificate or badge in catalog/courses.yaml, with or without a hands-on project. Covers enrolling (planned or in-progress), finishing (completed, with issue date, verification link and badge image) and recording key takeaways. Use when the user starts, progresses through or completes a course, or earns a badge.
argument-hint: "[course name or id]"
---

# Add or update a course or credential

Target: `$ARGUMENTS`

## 1. Find or create the entry

Read `catalog/courses.yaml`. If the course already exists (match on id or name), this is an
**update**. Otherwise it's a **new** entry with id `<issuer>-<course>` in kebab-case. Course ids are
permanent once a project references them.

## 2. Collect facts from the user, not from memory

Ask in one AskUserQuestion round for whatever isn't already known:

- name, issuer, platform (if different), public course `url`
- `credential_type`: certification | professional-certificate | certificate | badge | course-completion | none
- `status`: planned | in-progress | completed | expired, plus `started` and, once done, `issue_date`
- once earned: `credential_url` (the public verification page), `credential_id` if shown, and the badge image
- the skills the course covered, and 2–4 **key takeaways in the user's own words**, which matter most
  for courses with no project

Never fill in a credential ID, date, URL, hours or badge from your own knowledge or a guess. Leave a
field out if it's unknown. You may look up the public course URL and name, but say so.

## 3. Verify and store

- If a `credential_url` was given, delegate to the **catalog-curator** subagent (or fetch it yourself)
  to confirm the page shows the same name, issuer and date. Report what matched.
- Badge image: if the user gives a file or a public image URL, save it to
  `catalog/badges/<course-id>.<png|svg>` and set `badge_url: badges/<course-id>.<ext>`.
- Reuse existing skill spellings (check other entries) so the skills matrix groups them correctly.

## 4. Regenerate

Run `npm run catalog:validate`, then `npm run catalog:readme`. If a course just moved to `completed`,
check its projects (`courses:` references) and suggest updating their README "Course & credential"
table with the verification link.

Report the final entry and anything still missing.
