# PipeFlow

PipeFlow is a local-first whiteboard for data engineering pipeline diagrams. It is built for system design interviews, architecture reviews, and documentation work where the diagram needs to capture more than boxes and arrows: ownership, freshness, contracts, quality gates, orchestration, tables, metrics, and serving paths.

The app builds to one portable HTML file:

```text
dist/pipeflow.html
```

No backend is required. The scripts use Node built-ins only.

## Why It Exists

Most diagramming tools are either too generic for data systems or too heavy for quick interview-style reasoning. PipeFlow aims for the middle: fast enough to sketch live, structured enough to preserve the decisions behind the diagram, and portable enough to drop into another repo as project documentation.

## Highlights

- Local-first, single-file HTML app.
- Rich data-system cards for sources, ingest, stores, transforms, tables, metrics, quality, catalog, serving, and monitoring.
- Detail boards for contracts, DAGs, quality gates, warehouses, governance, and other drill-down views.
- Display modes for full documentation, balanced work, and presentation-style review.
- Safer JSON import review for AI-generated or hand-authored boards.
- Compact AI handoff for lower-token cleanup and extension workflows.
- Portable HTML bundle export for embedding diagrams in other repositories.

## Quick Start

```text
npm test
npm run serve
```

Open:

```text
http://127.0.0.1:4173/pipeflow.html
```

For a one-off offline view, open `dist/pipeflow.html` directly in a browser. During active editing, the local server avoids browser `file://` caching quirks.

## Screenshots

![PipeFlow overview](docs/assets/screenshots/overview.png)

![PipeFlow export panel](docs/assets/screenshots/export-panel.png)

## Public Examples

Curated examples live in `examples/`:

- `ai-saas-daily-analytics-platform.json` shows a full SaaS analytics platform with detail boards.
- `partner-file-ingest-quarantine.json` shows file ingest, manifest checks, quarantine, and partner reporting.
- `cdc-postgres-snowflake.json` shows CDC, changelog storage, replay, reconciliation, and warehouse modeling.
- `b2b-saas-daily-elt.json` shows a classic daily ELT interview board.

See [examples/README.md](examples/README.md) for the full sample index.

## Portable Repo Bundles

Use the Export panel's **Download HTML Bundle** action when a board should live inside another project repository. It downloads:

- `<board-slug>.pipeflow.html`: a standalone editable PipeFlow diagram with the current board embedded.
- `<board-slug>.pipeflow.json`: canonical board JSON for review, diffs, and future import.

The portable HTML omits starter-board data while keeping the app shell, validation, detail patterns, and the current board. See [docs/portable-bundles.md](docs/portable-bundles.md).

## AI Workflow

PipeFlow does not include a chat surface. Instead, it treats AI as an external authoring partner:

1. Copy a full or compact AI handoff from the Export panel.
2. Ask an agent to clean up or extend the board.
3. Paste the returned canonical JSON into Import JSON.
4. Review validation results before replacing the board.

See [docs/ai-workflow.md](docs/ai-workflow.md).

## Project Layout

```text
/
  README.md
  LICENSE
  CHANGELOG.md
  CONTRIBUTING.md
  SECURITY.md
  package.json

  .github/
    workflows/
      ci.yml
      pages.yml

  dist/
    pipeflow.html

  docs/
    getting-started.md
    portable-bundles.md
    ai-workflow.md
    data-model.md
    release-checklist.md
    assets/
      screenshots/
        overview.png
        export-panel.png

  examples/
    README.md
    ai-saas-daily-analytics-platform.json
    partner-file-ingest-quarantine.json
    cdc-postgres-snowflake.json
    b2b-saas-daily-elt.json

  scripts/
    build.mjs
    test.mjs
    serve-dist.mjs
    board-validation.mjs
    board-factory.mjs
    generate-examples.mjs
    generate-*.mjs

  src/
    app/
    data/
    styles/
    index.template.html
```

Internal planning notes, mock UI explorations, and local research folders are intentionally ignored by Git.

## Commands

```text
npm run build          # rebuild dist/pipeflow.html
npm run generate:examples
npm run serve          # serve dist/ locally
npm test               # generate examples, build, and validate fixtures
```

`npm test` validates starters, interview templates, generated examples, import edge cases, portable bundle markers, and the compact AI handoff path.

## Documentation

- [Getting Started](docs/getting-started.md)
- [Data Model](docs/data-model.md)
- [Portable Bundles](docs/portable-bundles.md)
- [AI Workflow](docs/ai-workflow.md)
- [Release Checklist](docs/release-checklist.md)

## Status

PipeFlow v1 is a practical public release: dense-board readability, import safety, explicit detail-board patterns, compact AI handoff, and portable repo bundle export are in place. Later work can focus on richer policy semantics, lane-aware routing, collision-aware labels, lenses, and module refactoring.

## License

MIT. See [LICENSE](LICENSE).
