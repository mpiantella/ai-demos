# Project standards

This is what every project in the portfolio has, and why. `npm run catalog:validate` enforces the
mechanical parts. The `demo-reviewer` agent (`/portfolio-review`) checks the rest.

## Folder layout

```
projects/<slug>/
├── project.yaml      # required: metadata (schema below)
├── README.md         # required: the write-up (sections below)
├── CLAUDE.md         # recommended: agent notes (stack, commands, gotchas)
├── .env.example      # required if anything reads environment variables
├── assets/           # cover image, screenshots, GIFs, diagrams
├── demo/             # for demo.type: embed (static build with index.html)
└── …                 # the project's own code, manifest, lockfile and tests
```

**Slug:** kebab-case and outcome-oriented, e.g. `rag-hr-policy-bot` or `bedrock-agent-travel-planner`.
It is permanent, because it appears in URLs.

## `project.yaml`

Schema: [`catalog/schema/project.schema.json`](../catalog/schema/project.schema.json).

| Field | Required | Notes |
|---|:-:|---|
| `slug` | ✓ | Equals the folder name |
| `title` | ✓ | 3–80 chars |
| `tagline` | ✓ | ≤140 chars. Shown on cards. Lead with the outcome |
| `summary` | ✓ | 2–4 sentences: the problem, what was built, why it matters |
| `kind` | ✓ | `app` · `agent` · `notebook` · `pipeline` · `notes` (write-up, no code) |
| `courses` | ✓ | One or more ids from `catalog/courses.yaml` |
| `status` | ✓ | `planned` · `in-progress` · `complete` (needs `completed`) |
| `featured` | | Leads the README and site |
| `example` | | Template content: badged on the site, excluded from the feed |
| `skills` | ✓ | Title case, consistent spelling across the repo (it drives the skills matrix) |
| `stack` | ✓ | Languages, frameworks, services |
| `models` | | Exact model IDs used |
| `highlights` | ✓ | 1–5 bullets. Quantify only what was measured |
| `cover` | | `assets/cover.png` or an https URL. Aim for 1200×630 |
| `started` / `completed` | ✓ / | `YYYY-MM-DD` or `YYYY-MM` |
| `demo` | ✓ | See [demo types](#demo-types) |
| `ai_assistance` | ✓ | `tools`, `level` (`none` · `minimal` · `pair` · `agent-led`), `notes` |
| `links` | | Extra `{label, url}`: blog post, slides, walkthrough video |

## Demo types

| `demo.type` | Use when | Required fields | On the site |
|---|---|---|---|
| `embed` | A static web build that needs no server and no key | `path` (+ optional `build`) | Live in an iframe on the project page |
| `external` | Needs a server or secret (Streamlit, Gradio, HF Spaces, Vercel) | `url` | A "Launch live demo" button |
| `video` | Hard to host, or a walkthrough tells the story better | `url` (YouTube embeds) | An embedded player or a link |
| `notebook` | Notebook projects | `url` (Colab or nbviewer) | An "Open notebook" button |
| `none` | Run locally only | none | The README's Quick start |

Never ship an API key in an `embed` demo. If a browser demo calls an API, the user brings their own key
and it stays in memory.

## README standard

Sections are `##` headings, in this order. Validation checks the **required** ones by prefix, so
"Highlights & skills" satisfies "Highlights".

| Section | Required | What good looks like |
|---|:-:|---|
| *(H1 + badges + tagline)* | ✓ | Title, status/kind/Built-with-Claude-Code badges, the tagline as a blockquote |
| What this demonstrates | ✓ | 2–3 sentences for a hiring manager: problem → solution → skill proven |
| Course & credential | ✓ | Table: course (link), issuer, credential type, status/date, verification link, module |
| Highlights | ✓ | The `highlights` bullets, then a skills and stack line |
| Architecture | ✓* | A Mermaid diagram that matches the code |
| Demo | ✓* | A screenshot or GIF from `assets/`, plus a live link if there is one |
| Quick start | ✓* | Prerequisites, then copy-pasteable setup, run and test commands from the project folder |
| How it works | ✓* | Key components and decisions, with relative links to files |
| Results | recommended | Measured results and the method, or say there are none |
| What I learned | ✓ | 3–5 honest, first-person takeaways |
| Built with Claude Code | ✓ | What the agents did, what you did, and how you reviewed it |
| Next steps | recommended | What you'd build next |

\* Not required for `kind: notes`.

## Definition of done

- [ ] `npm run catalog:validate` passes with no TODO warnings for this project
- [ ] Course registered. Credential link added once earned
- [ ] Quick start verified from a clean clone, and tests pass (CI workflow added from `docs/templates/project-ci.yml`)
- [ ] Visual: a cover or screenshot, and a live demo where feasible
- [ ] AI-assistance disclosure is accurate
- [ ] `npm run catalog:readme` run, and the README diff committed

## Writing style

Plain, specific and confident. Lead with outcomes, use numbers only when they're measured, and use
first person for reflections. No hype words, no emoji headings, no claims you can't link to evidence.
