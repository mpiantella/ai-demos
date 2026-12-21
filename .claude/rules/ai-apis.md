---
paths:
  - "projects/**"
---

# Projects that call AI models or APIs

- **Keys:** only from environment variables (`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, …), each listed with a
  comment in `.env.example`. Never hard-code, log or echo a key, and never put one in a URL, a notebook
  output or a test fixture.
- **Model IDs** live in one config spot (a constant, settings class or env var) and are recorded in
  `models:` in `project.yaml`. When the course doesn't dictate a model, default to the latest Claude
  models. Check the current IDs with the `claude-api` skill or the docs, not from memory.
- **Cost awareness:** state in the README roughly what one run costs or which tier it needs, and use
  prompt caching and small models for iteration where it fits.
- **Demos on a public site** must not ship a key. For a live demo that calls an API, either host it
  separately (`demo.type: external`, e.g. Hugging Face Spaces or Streamlit Community Cloud) with the key
  in that host's secrets, or have the user bring their own key and keep it in memory only.
- **Evals:** if the project claims quality ("answers 90% correctly"), the eval set and the script that
  produced the number must be in the project. Otherwise drop the claim.
- **Data:** no personal or customer data in prompts, fixtures or committed outputs. Use synthetic or
  public datasets and cite them.
