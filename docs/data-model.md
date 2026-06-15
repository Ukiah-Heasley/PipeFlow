# Data Model

PipeFlow's native format is canonical JSON:

```json
{
  "schemaVersion": 2,
  "title": "Pipeline Overview",
  "nodes": [],
  "edges": [],
  "relationships": [],
  "boards": {}
}
```

Missing optional fields are normalized on import. Exported JSON is suitable for review, version control, and AI-assisted editing.

## Nodes

Supported node types:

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

Areas are visual or system boundaries. Cards are concrete systems, objects, or concepts.

Use area details for boundaries:

```json
{
  "type": "area",
  "details": {
    "boundaryKind": "warehouse",
    "platform": "snowflake",
    "scope": "database",
    "owner": "data-platform"
  }
}
```

Use card details for concrete objects:

```json
{
  "type": "table",
  "details": {
    "platform": "dbt",
    "objectKind": "model",
    "owner": "analytics-engineering"
  }
}
```

## Tables

Table cards may include:

- `columns`
- `grain`
- `primaryKey`
- `foreignKeys`
- `timestamps`
- `tests`

These fields are rendered in Docs mode and exported documentation.

## Edges

Edges represent visible movement, lineage, execution, or intentionally visible semantic relationships.

Valid movement edge kinds:

```text
flow, batch, stream, cdc, api, file, event, read, write, loads, publishes,
materializes, queries, serves, quarantine, replay
```

Valid control and semantic edge kinds:

```text
emits, triggers, schedules, depends, retries, alerts, restate, owns, runs,
builds, tests, monitors, governs, catalogs, secures, documents, contracts,
belongs, reconcile
```

Edges support:

- `direction`: `forward`, `both`, `none`
- `fromSide` / `toSide`: `auto`, `left`, `right`, `top`, `bottom`
- `labelPriority`: `none`, `normal`, `important`

Missing `labelPriority` is treated as `normal`. Use `important` only for labels that should stay visible in denser display modes.

## Relationships

Use `relationships` for non-visual meaning that would clutter the canvas:

- one monitor covering many tables
- one owner covering several models
- one contract governing multiple sources
- one quality gate blocking a model set
- one catalog policy covering a zone

Canonical relationship shape:

```json
{
  "id": "rel_quality_coverage",
  "kind": "tests",
  "from": "quality_gate",
  "targets": [{ "areaId": "area_marts" }],
  "label": "blocks publish",
  "notes": "",
  "display": {
    "mode": "rollup",
    "label": "blocks publish"
  }
}
```

Use edges for the main diagram story. Use relationships for coverage, ownership, monitoring, catalog, and policy semantics.

## Detail Boards

Nodes can own nested detail boards under `boards[nodeId]`.

Detail boards are self-contained:

- their nodes live inside that board
- their edges reference nodes inside that board
- promoted detail nodes can roll up to the overview

Opening a detail-capable object creates an empty board when none exists. Pattern insertion is explicit and user-triggered.

## Store Layers

Common `store.details.layer` values:

```text
source, raw-landing, accepted, quarantine, changelog, bronze, silver, gold,
metadata, features, raw, staging, mart
```

Use these values consistently so boards remain readable in Docs mode and examples remain easy to validate.
