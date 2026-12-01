# KM UX Improvements · Q4 2026

Standalone React prototype for the CxPortal Knowledge Management improvements. Includes Articles List/Card, Create/Edit, Markdown and PDF views, version history/comparison, Knowledge Bases List/Card, KB review workspaces, calendar date ranges, Sync Activity and the sliding Test Agent drawer.

## Run locally

Requires Node.js 22.x (22.12 or newer) and npm 10 or newer.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5185/km-prototype.html/articles. No environment variables, credentials or backend access are required. If the port is occupied, use `npm run dev -- --port 5186`.

## Validate and build

```sh
npm test
npm run lint
npm run typecheck
npm run build
npm run preview
```

Build output is written to `dist-km-prototype/`. Preview supports the prototype's nested routes. For other static hosts, rewrite `/km-prototype.html/*` to `/km-prototype.html`.

## Prototype behavior

- Sample article, KB and activity data persist in browser local storage. Use **Prototype controls → Reset sample data** to restore fixtures.
- Roles, approvals, schedules, summaries, analytics, agent conversations and sync outcomes are simulated. No live Amazon Connect, QIC or GRACL requests are made.
- Query analytics use a fixed sample-data cutoff of 24 November 2026; later date ranges have no telemetry.
- Uploaded binary files are retained in browser memory for the session; after a refresh, original file previews/downloads may be unavailable. A bundled sample PDF is available.
- Summary generation requires at least 500 saved characters.

## Design and source

[Figma design reference](https://www.figma.com/design/QJU6GQyFjpurCmJ1vKvrb3/Knowledge-Management---Phase-2).

The prototype preserves its CxPortal shared UI components and tokens in this repository. Only the source and local assets needed by this prototype were extracted; the parent application's Git history, production clients and environment configuration are excluded. The small change-request metadata type is local-only.

See [prototype details](docs/km-prototype.md) and [review notes](docs/km-figma-review-2026-11-25.md). Historical notes describe the original integration workspace.

## Hosting

### GitHub Pages

The Pages workflow publishes `main` automatically to https://rod-seoane.github.io/km-ux-improvements-Q42026/. It builds with the repository asset prefix and hash-based navigation so shared page links and refreshes work on GitHub Pages.

### Vercel

Import this repository and deploy `main`. The committed `vercel.json` sets `npm ci`, `npm run build`, the `dist-km-prototype` output directory and article/workspace route rewrites. Node is pinned to the 22.x release line. No environment variables are needed; leave `BASE_PATH` and `VITE_ROUTER_MODE` unset on Vercel.

Dependency deprecation messages are warnings. If a deployment fails, inspect the final error after the build command rather than the installation warnings.
