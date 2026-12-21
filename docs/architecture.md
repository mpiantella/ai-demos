# Architecture

This repository is a **collection of independent projects** plus a thin layer that catalogs them. The
catalog layer turns a few metadata files into three outputs: the root README, the showcase site, and a
JSON feed for the main portfolio site.

## Data flow

```mermaid
flowchart LR
  subgraph Sources["Sources of truth (edited by hand or by agents)"]
    C[catalog/courses.yaml]
    PY["projects/*/project.yaml"]
    PR["projects/*/README.md"]
    D["projects/*/demo (static build)"]
  end

  S[[scripts/catalog.mjs]]
  C --> S
  PY --> S
  PR -. section checks .-> S

  S -->|readme| R[README.md<br/>generated sections]
  S -->|build| SD[site/src/data/catalog.json]
  S -->|build| F[site/public/catalog.json<br/>public feed, no examples]
  D -->|build: copy| DM[site/public/demos/&lt;slug&gt;/]

  SD --> A[Astro site]
  PR -->|content collection| A
  DM --> A
  A -->|GitHub Pages| W([mpiantella.github.io/ai-demos])
  F --> W
  W -. fetch catalog.json .-> P([Main portfolio site])
```

## Components

| Component | Path | Responsibility |
|---|---|---|
| Courses registry | `catalog/courses.yaml` | Every course, certification and badge, with or without a project |
| Project metadata | `projects/<slug>/project.yaml` | What a project is, which course it serves, its demo, its AI-assistance disclosure |
| Schemas | `catalog/schema/*.schema.json` | JSON Schema (2020-12) contracts for both files |
| Catalog tool | `scripts/catalog.mjs` | `validate`, `build`, `readme [--check]`, `summary`, `new <slug>` |
| Root README | `README.md` | Hand-written narrative + generated sections between `<!-- catalog:*:start/end -->` markers |
| Showcase site | `site/` | Astro 7 + Tailwind v4 static site, deployed to GitHub Pages |
| Feed | `/catalog.json` on the site | Real (non-example) courses and projects, absolute URLs, for other sites to consume |
| Agent layer | `CLAUDE.md`, `.claude/` | Instructions, path-scoped rules, subagents, skills and hooks for Claude Code |
| CI/CD | `.github/workflows/` | `ci.yml` (validate + build), `deploy-site.yml` (Pages) |

## Design decisions

- **Independent projects, shared catalog** ([ADR 0001](adr/0001-independent-projects-monorepo.md)).
  Projects never depend on each other or on root tooling, so any folder can be copied out and still work.
  Only the catalog layer is shared.
- **Astro for the showcase** ([ADR 0002](adr/0002-astro-showcase-site.md)). It is markdown-native, so
  project READMEs render as page bodies, and it is static-first, so live demos are just iframes of
  static builds.
- **Generated, never hand-edited.** The README tables, `site/src/data/catalog.json`, the feed and the
  copied demos are all derived. CI fails if the README's generated sections are stale
  (`npm run catalog:check`).
- **Examples are quarantined.** Entries with `example: true` show the format on the site and README but
  never reach the public feed, so the portfolio never presents placeholder credentials as real.

## The feed contract (`catalog.json`)

Consumers such as the main portfolio site can rely on these fields. New fields may be added, but
existing ones are not renamed or removed without a `version` bump.

```jsonc
{
  "version": 1,
  "generated_at": "ISO-8601",
  "site_url": "https://mpiantella.github.io/ai-demos",
  "repo_url": "https://github.com/mpiantella/ai-demos",
  "stats": { "projects": 0, "courses": 0, "credentials_earned": 0, "skills": 0, ... },
  "courses": [{
    "id", "name", "issuer", "url", "credential_type", "status", "started", "issue_date",
    "expiry_date", "credential_id", "credential_url", "badge_url" /* absolute */, "skills",
    "key_takeaways", "projects" /* slugs */
  }],
  "projects": [{
    "slug", "title", "tagline", "summary", "kind", "status", "featured", "courses", "skills",
    "stack", "models", "highlights", "started", "completed", "cover_url", "demo": { "type", "url", "note" },
    "ai_assistance", "links", "repo_url", "page_url"
  }]
}
```

Course fields deliberately mirror the main portfolio's `Certification` model (`name`, `issuer`,
`issue_date`, `credential_id`, `credential_url`, `badge_url`, `skills`), so mapping them is direct.

## Live demos

A project with `demo.type: embed` points `demo.path` at a folder containing `index.html`. If it needs a
build step, it also sets `demo.build`, a command that runs in the project folder during
`catalog:build` (Node-based demos only, because CI only has Node). The output is copied to
`site/public/demos/<slug>/` and iframed on the project page with a restrictive `sandbox`. Demos that
need a server or an API key are hosted elsewhere (`demo.type: external`). See
[project-standards.md](project-standards.md#demo-types).
