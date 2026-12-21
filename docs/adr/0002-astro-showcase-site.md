# ADR 0002: Astro + Tailwind for the showcase site

- **Status:** Accepted
- **Date:** 2026-12-20

## Context

The portfolio needs a web showcase beyond the GitHub README. It should offer filterable project
cards, per-project pages, a credentials page, and **live demos for projects that can run in the
browser**. It is hosted for free on GitHub Pages. The main portfolio site
(`mpiantella/portfolio`) is a Go-template static site with Tailwind, and it should be able to reuse
this data later.

Options considered: extend the Go generator, plain HTML/JS, or Astro.

## Decision

Use **Astro** (static output) with **Tailwind CSS v4**, in `site/` as the repo's only npm workspace.

- Project READMEs are rendered directly as page bodies through a content collection (a glob loader over
  `../projects/*/README.md`), so there is a single write-up per project.
- Markdown uses the `unified()` processor from `@astrojs/markdown-remark` (Astro 7's default is Sätteri),
  so standard remark plugins work. A small plugin adapts GitHub-flavored READMEs.
- Live demos are static builds copied into `public/demos/<slug>/` and iframed. No framework runtime is
  needed, and islands stay available if a demo ever needs one.
- Interactivity (filters, theme toggle, Mermaid) is small vanilla scripts.
- The build also publishes `catalog.json` as a stable feed for the main portfolio site.

## Consequences

- ✅ Markdown-native, fast, zero JavaScript by default, and a natural fit for embedded demos.
- ✅ Tailwind keeps the visual language close to the main portfolio.
- ✅ The main portfolio can show an "AI Training" section by fetching `catalog.json`, with no coupling
  between build systems.
- ⚠️ A second stack alongside the Go portfolio. Accepted, because the showcase's needs (markdown
  rendering, embeds) differ.
- ⚠️ Astro major versions move quickly. Dependabot keeps it current, and CI builds the site on every PR.
