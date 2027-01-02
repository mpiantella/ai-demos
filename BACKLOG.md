# Backlog

Follow-ups for later. Not a current priority.

## Demos

### Box MCP Invoice Agent

- [ ] Update the structure for the demo. Original note from the project README:

  > The repo holds the files and folder used to complete the course, but running the python notebooks locally gave me the experience needed to set them up and execute them. As it turns out the code was outdated. The course today points at cloning the repe while Box has moved to integrations configuded from the developer dashboards and the Tools used have been renamed.
  >
  > All the this was done and tested and executed. Maybe a run of the notebooks could be attached to the rendering page and a walktrhough of what was done to complete the certification with a summary of learnings and an example of how this can be put to use in other domains.

### Model Context Protocol

- [ ] Record the demo. Original note from the project README:

  > **TODO: record the demo** for Introduction to Model Context Protocol, when prepping the portfolio demos.
  > Record myself using the MCP client against the MCP server, with the [flow diagrams](projects/model-context-protocol/01-introduction-to-mcp/mcp-basics/README.md#client-to-server-flow), and show:
  >
  > - the MCP Inspector
  > - the tools, resources and prompt I added, working in the running app
  > - the adjustments made to the code to make it work

- [ ] Write "What I learned" in the [project README](projects/model-context-protocol/README.md), then decide whether the project is complete.
- [ ] Write the summarize prompt left as a TODO in [mcp_server.py](projects/model-context-protocol/01-introduction-to-mcp/mcp-basics/mcp_server.py).

## Courses

- [ ] Generative AI for Software Development, course 2: not followed through. It's a very loaded course that I wasn't getting much out of, so I may not continue it.

## Site and repo

- [ ] Add cover images; project cards show a single letter.
- [ ] Fix `npm run check -w site`, which asks to install `@astrojs/check`: add it or remove the script.
- [ ] Review `npm audit` (don't use `--force`: it proposes breaking downgrades).
- [ ] Review the old remote branches with unmerged commits, then delete them: `copilot/setup-multiple-demos-structure`, `ingestin-pipeline`, `ingestion-pipeline`, `ingestion-pipeline-aws`, `todo-list`.
- [ ] Find out why the `weather` MCP server failed to connect in Claude Code.
