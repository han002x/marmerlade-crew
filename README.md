# Marmerlade for Kiro Crew

[Marmerlade](https://github.com/han002x/marmerlade) as a [Kiro Crew](https://kiro.dev/docs/crew.md) app. Your Crew agents build diagrams, wiki pages and slide decks through MCP. You fold, style and present them in the editor, inside Crew.

![Marmerlade in Kiro Crew](assets/kirocrew-app.png)

## Install

Needs Kiro Crew 0.14.0 or newer and Node.js 22.12 or newer.

```bash
kirocrew app install https://github.com/han002x/marmerlade-crew.git
```

Then open **Apps → Library → Marmerlade**, review the permissions and enable it. Third-party apps are off until you do.

Open **Marmerlade** in the sidebar for the editor. Ask an agent to map a codebase, trace a request, or plan a feature. The canvas updates as it works.

## How it works

The app runs one `marmerlade serve` process. It owns the workspace file and serves two things on loopback:

- the editor, which Crew shows on the app's own origin (`marmerlade.apps.localhost`)
- the MCP endpoint at `/mcp`, which Crew registers for every agent session

One owner means any number of sessions and the editor share one live workspace.

The `/mcp` endpoint is open to any program on this machine, but refuses browsers.

## Workspace file

The default is `~/.kiro/crew/apps/marmerlade/data/docs.marmerlade.json`. To keep it in a project, set `workspaceFile` to an absolute path in the app settings and restart the app. Commit the file with your code.

## Develop

```bash
npm install
npm run check        # validates app.json, paths and skills
npm run sync-skills  # refreshes skills from the pinned marmerlade package
```

The app pins an exact `marmerlade` version in `package.json`. Skills come from that package, so they match its tools.

To try a local change, copy this folder, point `marmerlade` at a packed tarball (`file:/path/marmerlade-x.y.z.tgz`), and run `kirocrew app install <copy>`.

### Release checklist

1. Publish the new `marmerlade` version.
2. Set it in `package.json`, then run `npm install` and `npm run sync-skills`.
3. Bump `version` in `app.json` and `package.json`.
4. Run `npm run check`.
5. Commit, push, and update the installed app with `kirocrew app update marmerlade`.

## License

[MIT](LICENSE)
