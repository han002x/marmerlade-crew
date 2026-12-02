---
name: marmerlade-crew
description: Use Marmerlade inside Kiro Crew, where the workspace, the editor and the MCP tools are already running. Read first for any diagram, wiki page or slide deck task.
triggers: [marmerlade, diagram, flowchart, mermaid, sequence diagram, wiki, slides, deck]
---

# Marmerlade in Crew

The Marmerlade app runs one server. It owns the workspace file and serves the
editor and the `marmerlade` MCP tools to every session. Edits you make show up
live in the user's editor.

- Start with `get_workspace`. Keep its `revision` and follow the director skill
  from there.
- Do not run `marmerlade serve`, `call` or `setup`, and do not start another
  MCP server for the file. The running server holds its lock, so a second
  process fails.
- The user views the workspace in the **Marmerlade** page in the Crew sidebar.
  Tell them to open it. Use `open_workspace` only if they ask for a separate
  browser tab.
- The workspace file is the `file` that `get_workspace` returns. Do not edit it
  directly while the app runs.
- If `render_preview` or an export reports a missing browser or dependency, run
  `diagnose_environment` and follow what it says.

The `marmerlade-setup` skill is not installed. The app replaces its steps.
