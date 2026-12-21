# Prompt Anatomy Builder: agent notes

**Example project.** It is the reference implementation of the project standard. Keep it working until
the first real project lands. After that, offer to delete it together with the `example-course` entry in
`catalog/courses.yaml`.

## Stack

Plain HTML, CSS and ES-module JavaScript in `demo/`. No dependencies, no build step, no network calls.

## Commands

Run from this folder (`projects/example-prompt-playground`).

- Serve: `python3 -m http.server 8000 -d demo`
- Test: none. Verify by hand, or open the site page at `/ai-demos/projects/example-prompt-playground/`.

## Conventions and gotchas

- The demo is embedded on the site in an iframe (`demo.type: embed`). Keep every path relative
  (`styles.css`, `app.js`), because the site serves it from `/ai-demos/demos/example-prompt-playground/`.
- The Clipboard API can be blocked inside iframes. `copyPrompt()` has a selection-based fallback, so keep it.
- Keep it dependency-free. That is the point of the example.
