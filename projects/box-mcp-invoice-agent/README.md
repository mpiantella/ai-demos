# Box MCP Invoice Agent

## TODO: UPDATE STRUCTURE FOR DEMO

The repo holds the files and folder used to complete the course, but running the python notebooks locally gave me the experience needed to set them up and execute them. As it turns out the code was outdated. The course today points at cloning the repe while Box has moved to integrations configuded from the developer dashboards and the Tools used have been renamed.

All the this was done and tested and executed. Maybe a run of the notebooks could be attached to the rendering page and a walktrhough of what was done to complete the certification with a summary of learnings and an example of how this can be put to use in other domains.


> Reads PDF invoices, extracts the key fields with Gemini and reports totals by client.

**Course:** [Build AI Apps with MCP Server: Working with Box Files](https://www.deeplearning.ai/short-courses/build-ai-apps-with-mcp-server-working-with-box-files) · DeepLearning.AI · [Certificate of completion](https://www.deeplearning.ai/accomplishments/65d66545-4b57-4a8e-964f-c3d69298f6ff)

## What this demonstrates

One invoice workflow, built three ways with `gemini-3.5-flash-lite`:

- [`lesson1/L1.ipynb`](lesson1/L1.ipynb): reads the PDFs in `lesson1/invoices/`, extracts the fields, stores them in SQLite and reports totals by client.
- [`lesson2/L3.ipynb`](lesson2/L3.ipynb): does the same with invoices kept in Box, using tools from [Box's hosted MCP server](https://developer.box.com/guides/box-mcp/setup).
- [`lesson3/L5.ipynb`](lesson3/L5.ipynb): splits the work between three agents that talk over [A2A](https://a2a-protocol.org/latest/). It lists the folder and extracts one invoice.

My notes for each stage are in [`study-notes/`](study-notes/). They follow the course's original setup, so some model and server details differ from the notebooks.

| Lesson 3 agent | Port | Job |
| --- | --- | --- |
| Orchestrator | 10026 | Passes each request to the right agent |
| Files | 10024 | Lists the Box folder |
| Extraction | 10025 | Pulls the invoice fields from a file |

## Quick start

Needs [`uv`](https://docs.astral.sh/uv/getting-started/installation/) and the VS Code Python and Jupyter extensions. Each lesson has its own environment and `.env`.

### Lesson 1

1. From this project folder:

   ```bash
   cd lesson1
   uv venv --python 3.13
   uv pip install -r requirements.txt
   cp .env.example .env
   ```

2. Put your [Gemini API key](https://aistudio.google.com/apikey) in `lesson1/.env`.
3. Open `lesson1/L1.ipynb` in VS Code.
4. **Select Kernel → Python Environments →** `lesson1/.venv`.
5. **Run All**.

### Install lesson 2

1. In the Box Admin Console (needs admin access), go to **Integrations**, search "Box MCP server" and click **Configure**. Add integration credentials with redirect URI `http://localhost:8000/callback` and the `root_readwrite` and `ai.readwrite` scopes.
2. On the **Box MCP Server** tab, enable the folder listing and Box AI tools. Put the invoices in a Box folder.
3. From this project folder:

   ```bash
   cd lesson2
   uv venv --python 3.13
   uv pip install -r requirements.txt
   cp .env.example .env
   ```

4. Fill in `lesson2/.env`: Gemini key, Box folder ID, Box client ID and secret.

### Install lesson 3

Uses the same Box app and settings as lesson 2, so finish that first. From this project folder:

```bash
cd lesson3
uv venv --python 3.13
uv pip install -r requirements.txt
cp ../lesson2/.env .env
```

### Run lesson 2

1. Open `lesson2/L3.ipynb` in VS Code.
2. **Select Kernel → Python Environments →** `lesson2/.venv`.
3. **Run All**. A browser window asks you to sign in to Box. The sign-in lasts until you restart the kernel.

### Run lesson 3

1. Open `lesson3/L5.ipynb` in VS Code.
2. **Select Kernel → Python Environments →** `lesson3/.venv`.
3. **Run All** and sign in to Box. It lists the folder, then extracts the first file.

The agents listen on this computer only. In a long session, Box may ask you to sign in again.

## If something goes wrong

- **VS Code asks to install `ipykernel`:** the wrong kernel is selected. Pick the lesson's `.venv`.
- **The `.venv` isn't listed:** run **Developer: Reload Window** from the Command Palette. If it's still missing, register it from the lesson folder, reload, and pick it under **Jupyter Kernel** (change `3` to the lesson number):

  ```bash
  .venv/bin/python -m ipykernel install --user --name box-lesson3 --display-name "Box lesson 3"
  ```
- **`uv` not found:** quit VS Code completely and reopen it.
- **`Address already in use`:** port 8000 (sign-in) or 10024–10026 (agents) is taken. Restart the kernel, or stop whatever is using it.
- **A reply shows `"state": "failed"`:** the agent's error is printed in the cell output above it.

## Disk space

| Item | Size |
| --- | --- |
| `uv` | 38 MB |
| Lesson 1 environment (`google-genai` 47, `ipykernel` 54, `PyPDF2` 1, `python-dotenv` 0.1) | 116 MB installed |
| Lesson 2 environment (`google-genai` 47, `ipykernel` 54, `mcp` 39, `python-dotenv` 0.1) | 123 MB installed |
| Lesson 3 environment (adds `google-adk` and `a2a-sdk`) | 181 MB installed |

Package figures include their dependencies, which overlap, so they add up to more than the environment.

## What I learned

- **MCP replaces custom integrations.** Without a standard, 5 apps and 2 systems need 5 × 2 = 10 integrations. With MCP they need 5 + 2 = 7.
- **Tool use moves the work to the data.** The model picks the tool, and Box AI extracts the fields on Box's side, so the app doesn't download or parse the files.
- **Filtering tools keeps each agent focused.** The model or agent only sees the tools its job needs.
- **Small agents are easier to manage than one big one.** Each has a single job and can be tested or swapped on its own.
- **A2A lets agents find and call each other.** Each publishes an agent card describing its skills, and the orchestrator delegates to them.

## Built with Claude Code

The notebooks come from the course lessons. Claude Code split the project into lessons, installed `uv` and the lesson environments, moved lessons 2 and 3 to Box's hosted MCP server (the notebook changes and `box_oauth.py`), and wrote this README, including the project summary and a draft of "What I learned" from my study notes.
