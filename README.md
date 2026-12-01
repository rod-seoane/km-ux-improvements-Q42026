# KM UX Improvements · Q4 2026

Standalone React prototype for the CxPortal Knowledge Management improvements. Includes Articles List/Card, Create/Edit, Markdown and PDF views, version history/comparison, Knowledge Bases List/Card, KB review workspaces, calendar date ranges, Sync Activity and the sliding Test Agent drawer.

## Run locally

Requires Node.js 22.12 or newer and npm 10 or newer.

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
