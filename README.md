# PipeFlow

Local-first data engineering whiteboard for pipeline and system design diagrams.

PipeFlow is designed around two use cases:

- Fast reasoning during interviews or design sessions.
- Polished documentation for data systems, pipelines, models, metrics, and operational contracts.

The source is modular, but the usable artifact is still one portable HTML file:

```text
dist/pipeflow.html
```

Open it in a browser. No server, backend, account, package install, or framework runtime required.

## Commands

```text
npm run build
npm test
```

The scripts use only Node built-ins.

## Project Shape

```text
src/
  index.template.html
  styles/app.css
  data/starters.js
  app/app.js
scripts/
  build.mjs
  test.mjs
dist/
  pipeflow.html
examples/
  *.json
```

## Design Constraints

- Local only.
- Browser friendly.
- Single-file output for sharing and offline use.
- No heavy dependency chain.
- Fast builds.
- Durable JSON data model.
- Easy exports to Markdown, Mermaid, HTML docs, and wiki-style documentation.

## Data Model

PipeFlow's native format is JSON with:

- `schemaVersion`
- `title`
- `nodes`
- `edges`
- `relationships`
- `boards`

Supported node types are:

- `source`
- `contract`
- `ingest`
- `store`
- `orchestrate`
- `transform`
- `quality`
- `table`
- `metric`
- `catalog`
- `serve`
- `monitor`
- `area`

The data-engineering-specific cards carry documentation fields for source ownership, access method, volume, freshness, data contracts, orchestration schedules, retry/backfill policy, quality gates, semantic metrics, catalog coverage, classifications, and serving SLAs. Docs mode renders more of these fields directly on the cards, while the documentation export turns them into Markdown sections.

Use broad `type` values for durability, then add data-engineering-specific `subtype` values for first-class workflow concepts. Current focused subtypes include:

- `dbt.project`
- `dbt.model`
- `dbt.snapshot`
- `dbt.seed`
- `dbt.source`
- `dbt.test`
- `dbt.metric`
- `airflow.dag`
- `airflow.task_group`
- `airflow.task`
- `airflow.sensor`

Edges support both movement kinds and semantic relationship kinds. Use movement edges for lineage and execution paths, and semantic edges when you want to show ownership or coverage without implying data movement:

- movement: `flow`, `batch`, `stream`, `cdc`, `api`, `file`, `event`
- semantic: `owns`, `runs`, `builds`, `tests`, `monitors`, `governs`, `belongs`

The `relationships` collection is for non-visual relationships such as monitoring coverage, ownership, SLAs, test coverage, and semantic dependencies.

PipeFlow is opinionated but should not be tiring. Design Nudges support quiet, full, and off modes. Clean Layout tightens a board into area-aware pipeline stages, preserving user-created Areas where possible and using managed lanes only when there are no meaningful grouping Areas yet.

Selected objects can be duplicated, copied as object JSON, copied as Quick Add syntax, or saved as reusable patterns. Custom patterns preserve Areas and Area detail boards so dbt projects, metrics areas, and Airflow DAGs remain reusable.

## Performance Notes

The app avoids storing starter boards in local storage. Starters are built into the HTML artifact, while Saved Boards stores only user snapshots.

Autosave is debounced to avoid repeated full-board serialization during rapid edits. Minimap rendering is scheduled with `requestAnimationFrame`.
