---
paths:
  - "catalog/**"
  - "projects/*/project.yaml"
---

# Catalog metadata (courses.yaml, project.yaml)

- **Schemas are authoritative:** `catalog/schema/courses.schema.json` and `project.schema.json`.
  Unknown fields fail validation. If a new field is genuinely needed, change the schema,
  `scripts/catalog.mjs` (normalize/README) and `site/src/lib/catalog.ts` together.
- **No fabrication.** Never invent `credential_id`, `issue_date`, `expiry_date`, `credential_url`,
  `badge_url`, `hours` or skills the course didn't cover. Get them from the user or from the credential
  page itself (fetch it if the user gives a URL). If unknown, leave the field out. Don't use placeholders.
- **Verification links** should be the issuer's public page (Credly, Accredible, the issuer portal), not
  a screenshot or a share-tracking redirect.
- **Badge images** go in `catalog/badges/<course-id>.<png|svg>` and are referenced as
  `badges/<course-id>.png`. Don't hotlink images that need a login.
- **Course ids** are permanent once a project references them. Rename only with a matching update to
  every `courses:` list.
- **Status transitions:** project `planned → in-progress → complete` (set `completed:`). Course
  `planned → in-progress → completed` (set `issue_date:`, then `credential_url` once issued).
- **Dates** are `YYYY-MM-DD`, or `YYYY-MM` when the day is unknown.
- Skills use Title case, and the same skill keeps the same spelling everywhere, because the skills
  matrix groups by name.
- After any change: `npm run catalog:validate`, then `npm run catalog:readme`.
