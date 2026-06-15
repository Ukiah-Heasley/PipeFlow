# PipeFlow

Local-first data engineering whiteboard for pipeline and system design diagrams.

PipeFlow is designed around two use cases:

- Fast reasoning during interviews or design sessions.
- Polished documentation for data systems, pipelines, models, metrics, and operational contracts.

The source is modular, but the usable artifact is still one portable HTML file:

```text
dist/pipeflow.html
```

For day-to-day use, run the local server and open the localhost URL. The built file is still portable and can be downloaded/shared as one HTML file, but the server workflow avoids browser `file://` edge cases while rebuilding.

## v1 Release State

PipeFlow v1 is a practical local-first release. It includes dense-board display modes, optional edge label priority, safer JSON import review, explicit detail-board pattern insertion, debug-gated performance timings, compact AI handoff, and portable HTML bundle export for embedding diagrams in other repos.

## Commands

```text
npm run build
npm run generate:examples
npm run serve
npm test
```

`npm test` regenerates committed example boards, builds `dist/pipeflow.html`, and validates starters, interview templates, and all `examples/*.json`.

The scripts use only Node built-ins.

Then open:

```text
http://127.0.0.1:4173/pipeflow.html
```

You can still open `dist/pipeflow.html` directly for offline sharing, but Safari can occasionally hold a stale `file://` handle if the artifact is rebuilt while the tab is open. Use `npm run serve` for active editing.

## Portable Repo Bundles

Use the Export panel's **Download HTML Bundle** action when a board should live inside another project repository. It downloads two files:

- `<board-slug>.pipeflow.html` — a standalone editable PipeFlow diagram with the current board embedded.
- `<board-slug>.pipeflow.json` — the canonical board JSON sidecar for review, diffs, and future import.

The portable HTML intentionally omits embedded starter-board data while keeping the app shell, validation, detail patterns, and current board. To persist edits back into another repo, regenerate the bundle or import the sidecar JSON into PipeFlow and export again.

## Project Shape

```text
src/
  index.template.html
  styles/app.css
  styles/themes.css
  data/starters.js
  data/interview-templates.js
  data/validation.js
  app/app.js
scripts/
  build.mjs
  board-factory.mjs
  board-validation.mjs
  generate-examples.mjs
  serve-dist.mjs
  test.mjs
dist/
  pipeflow.html
examples/
  *.json
samples/themes/
  *.html            # static theme previews (optional)
```

## Themes

Built-in themes in the Board sidebar:

| Theme | Style |
|-------|-------|
| **Campus Paper** | Default light — Berkeley blue on warm newsprint |
| **Stone Gallery** | Neutral light — museum catalog, minimal color |
| **Nord Canvas** | Dark — arctic palette tuned for dense graphs |

Choice persists in browser local storage. Static mocks remain in `samples/themes/` for comparison.

## Design Constraints

- Local only.
- Browser friendly.
- Single-file output for sharing and offline use.
- No heavy dependency chain.
- Fast builds.
- Durable JSON data model.
- Easy exports to Markdown, Mermaid, HTML docs, and wiki-style documentation.
- Forward-only schema evolution. The project does not optimize for backwards compatibility with old board shapes when the UI vocabulary changes.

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
- `compute`
- `orchestrate`
- `transform`
- `quality`
- `table`
- `metric`
- `catalog`
- `serve`
- `monitor`
- `area`

The data-engineering-specific cards carry documentation fields for source ownership, access method, volume, freshness, data contracts, compute/runtime details, orchestration schedules, retry/backfill policy, quality gates, semantic metrics, catalog coverage, classifications, and serving SLAs. Docs mode renders more of these fields directly on the cards, while the documentation export turns them into Markdown sections.

The UI taxonomy is intentionally generic-to-specific:

- Areas are boundaries. Set `type: "area"`, then classify with `details.boundaryKind`, `details.platform`, and `details.scope`.
- Cards are objects or concepts. Set a broad card role in `type`, then classify with `details.platform` and `details.objectKind`.
- `platform` is a common tool or ecosystem, such as Snowflake, dbt, Airflow, AWS, Postgres, Kafka, Fivetran, DataHub, Monte Carlo, Looker, Tableau, or Power BI.
- `objectKind` and `scope` describe the concrete thing inside that platform: table, model, snapshot, DAG, task, connector, catalog, policy, dashboard, metric, warehouse, database, schema, project, layer, or task group.

This keeps overview diagrams readable while still letting Docs mode and detailed boards capture first-class data-engineering concepts such as dbt models/tests/snapshots/metrics, Airflow DAG internals, Snowflake tables/tasks/Snowpipe, warehouse layers, semantic metrics, catalogs, governance policies, monitors, and contracts.

Areas are reserved for visual/system boundaries: domains, layers, ownership scopes, platforms, warehouses, lakehouses, orchestration scopes, governance scopes, and similar containers. Cards represent semantic or tooling objects. Semantic/tooling cards can own a nested detail board under `boards[nodeId]`, so a `contract`, `catalog`, `quality`, `metric`, `orchestrate`, Snowflake, dbt, AWS, or Iceberg card can stay compact on the overview while its internals live one layer down. Imported table-owned detail boards are preserved, but the UI keeps ordinary table cards focused on schema/grain.

Edges support both movement kinds and semantic relationship kinds. Use movement edges for lineage and execution paths, and semantic edges when you want to show ownership or coverage without implying data movement:

- movement: `flow`, `batch`, `stream`, `cdc`, `api`, `file`, `event`, `read`, `write`, `loads`, `publishes`, `materializes`, `queries`, `serves`, `quarantine`, `replay`, `emits`, `triggers`
- control and semantic: `schedules`, `depends`, `retries`, `alerts`, `restate`, `owns`, `runs`, `builds`, `tests`, `monitors`, `governs`, `catalogs`, `secures`, `documents`, `contracts`, `belongs`, `reconcile`

Detail boards are self-contained: edges reference nodes within the same board. Use overview rollup relationships or promoted nodes to connect detail work back to the overview.

Standard `store.details.layer` vocabulary: `raw-landing`, `accepted`, `quarantine`, `changelog`, `bronze`, `silver`, `gold`, and related values documented in the inspector layer field.

Visual edges also support `direction` (`forward`, `both`, `none`) and optional side anchors (`fromSide`, `toSide`: `auto`, `left`, `right`, `top`, `bottom`) so documentation diagrams can route cleanly from the nearest card side.

Edge labels are optional annotations. Use `labelPriority` when a few labels need to remain visible in denser display modes:

```json
{
  "id": "e_quality_publish",
  "from": "dbt_tests",
  "to": "published_mart",
  "kind": "tests",
  "label": "blocks publish",
  "labelPriority": "important"
}
```

Valid values are `none`, `normal`, and `important`. Missing values are treated as `normal`.

For AI-assisted cleanup, use **Copy Compact AI Handoff** when token size matters. It copies sparse canonical board JSON with empty optional fields and default edge fields removed; the Import JSON screen still expects normal PipeFlow board JSON, not a separate compact dialect.

The `relationships` collection is for non-visual relationships such as monitoring coverage, ownership, SLAs, test coverage, and semantic dependencies. Canonical relationship records use:

```json
{
  "id": "rel_dbt_owns_stg",
  "kind": "owns",
  "from": "dbt_project",
  "targets": [{ "nodeId": "stg_orders" }],
  "label": "owns staging model",
  "notes": "",
  "display": { "mode": "rollup", "label": "owns staging model" }
}
```

Relationship imports expect this canonical shape. Older relationship aliases are intentionally not maintained.

PipeFlow is opinionated but should not be tiring. Design Nudges support quiet, full, and off modes. Clean Layout tightens a board into area-aware pipeline stages, preserving user-created Areas where possible and using managed lanes only when there are no meaningful grouping Areas yet.

Selected objects can be duplicated, copied as object JSON, copied as Quick Add syntax, or saved as reusable patterns. Custom patterns preserve Areas, card detail boards, and nested relationships so dbt projects, metrics areas, contracts, governance cards, and Airflow DAGs remain reusable.

## Performance Notes

The app avoids storing starter boards in local storage. Starters are built into the HTML artifact, while Saved Boards stores only user snapshots.

Autosave and exports are debounced to avoid repeated full-board serialization during rapid edits. Minimap and edge redraws are scheduled with `requestAnimationFrame`. Undo history is capped by entry count and serialized byte size so long sessions do not retain unlimited board snapshots.
