---
paths:
  - "projects/**/*.py"
  - "projects/**/pyproject.toml"
  - "projects/**/*.ipynb"
---

# Python projects

- **Tooling:** `uv` for environments and dependencies (`uv init`, `uv add`, `uv sync`, `uv run`). Commit
  `pyproject.toml` and `uv.lock`, and pin `requires-python`. No global installs, no bare
  `requirements.txt` unless the course mandates one.
- **Layout:** `src/<package>/` for code, `tests/` for pytest, and `notebooks/` for exploration.
  Notebooks are for storytelling; reusable logic lives in `src/`.
- **Quality:** type hints on public functions, `ruff check` + `ruff format`, and `pytest` for anything
  with logic. Keep tests offline: mock model and API calls, and mark live tests `@pytest.mark.live`.
- **Config:** read settings from environment variables (e.g. `os.environ["ANTHROPIC_API_KEY"]` or
  `pydantic-settings`), loaded from `.env` with `python-dotenv` in entry points only.
- **Notebooks:** clear large outputs before committing, keep cells runnable top to bottom, and put a
  short markdown intro in the first cell that states the course module it accompanies.
- Never commit datasets over a few MB, model weights or `.venv/`. Document how to download them instead.
