---
paths:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.astro"
  - "**/*.mjs"
  - "**/package.json"
---

# TypeScript and JavaScript

- ESM everywhere (`"type": "module"`). Node version from `.nvmrc` (24).
- TypeScript in `strict` mode for new code. No `any` without a comment explaining why.
- Prefer the platform (fetch, `node:fs/promises`, `node:test`) over adding a dependency. Every new
  dependency should earn its place, because portfolio readers judge the lockfile too.
- Inside `projects/<slug>/`, the project has its own `package.json` and lockfile. Never add it to the
  root `workspaces`.
- In repo tooling (`scripts/`, `.claude/hooks/`), only the root devDependencies (`yaml`, `ajv`,
  `ajv-formats`) and Node built-ins are available.
- Use `async`/`await` with explicit error handling at boundaries, and never leave a floating promise.
