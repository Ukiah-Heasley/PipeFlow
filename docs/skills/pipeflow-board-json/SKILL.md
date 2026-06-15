---
name: pipeflow-board-json
description: Generate rich, valid PipeFlow board JSON from short natural-language descriptions, using sparse app-compatible JSON that minimizes tokens while preserving data-system semantics, layout, edge meaning, card roles, areas, and documentation best practices.
---

# PipeFlow Board JSON

Use this skill when a user asks an agent to create, extend, clean up, or repair a PipeFlow board JSON object.

Primary workflow:

1. User describes a board to an agent.
2. Agent returns sparse canonical PipeFlow JSON, or a compact generator object if explicitly requested.
3. User pastes the expanded canonical JSON into PipeFlow's existing Import JSON screen.

Do not assume PipeFlow has or needs a dedicated in-app AI generation surface.

PipeFlow v1 also has a `Copy Compact AI Handoff` action. It provides sparse canonical JSON with defaults and empty optional fields removed. Continue returning importable canonical PipeFlow JSON unless the user explicitly asks for a compact generator object.

## Output Contract

Return one JSON object first. Do not wrap it in Markdown unless the user asks.

Use sparse app-compatible JSON:

```json
{
  "schemaVersion": 2,
  "title": "Board title",
  "nodes": [],
  "edges": [],
  "relationships": [],
  "boards": {}
}
```

Omit empty fields. PipeFlow normalizes missing optional fields on import.

## Node Rules

Required node fields:

- `id`
- `label`
- `type`
- `x`
- `y`

Optional when meaningful:

- `width`
- `height`
- `parentId`
- `notes`
- table fields: `columns`, `grain`, `primaryKey`, `foreignKeys`, `timestamps`, `tests`
- `details`

Valid node types:

`source`, `contract`, `ingest`, `store`, `compute`, `orchestrate`, `transform`, `quality`, `table`, `metric`, `catalog`, `serve`, `monitor`, `area`

Use areas for boundaries, not concrete objects:

- source domains
- ingestion systems
- raw/bronze/silver/gold layers
- warehouses/lakehouses
- orchestration scopes
- dbt projects/layers
- semantic/serving/governance/observability zones

Area `details` should prefer:

```json
{"boundaryKind":"warehouse","platform":"snowflake","scope":"database","owner":"data-platform"}
```

Card `details` should prefer:

```json
{"platform":"dbt","objectKind":"model","owner":"analytics-engineering"}
```

## Edge Rules

Required edge fields:

- `id`
- `from`
- `to`

Optional:

- `kind`
- `label`
- `direction`
- `fromSide`
- `toSide`
- `labelPriority`

Use unlabeled edges when the topology is obvious. Add labels only when they clarify meaning.

Use `labelPriority` only when label visibility matters:

- omit it for normal labels
- `none` hides the label unless the edge is selected
- `important` keeps the label visible in denser display modes

Valid movement edge kinds:

`flow`, `batch`, `stream`, `cdc`, `api`, `file`, `event`, `read`, `write`, `loads`, `publishes`, `materializes`, `queries`, `serves`, `quarantine`, `replay`

Valid control/semantic edge kinds:

`emits`, `triggers`, `schedules`, `depends`, `retries`, `alerts`, `restate`, `owns`, `runs`, `builds`, `tests`, `monitors`, `governs`, `catalogs`, `secures`, `documents`, `contracts`, `belongs`, `reconcile`

Default direction is forward. Use `direction: "none"` for non-flow relationships such as tests, ownership, documentation, or governance links when an arrow would mislead. Default `labelPriority` is `normal`.

## Relationships

Use `relationships` for non-visual meaning that would clutter the canvas:

```json
{
  "id": "rel_quality_coverage",
  "kind": "tests",
  "from": "quality_gate",
  "targets": [{"areaId": "area_marts"}],
  "label": "blocks publish"
}
```

Use edges for visible movement, lineage, and execution paths. Use relationships for ownership, catalog coverage, monitoring coverage, policy, and broad semantic dependencies.

## Layout Rules

Use a left-to-right pipeline by default:

1. Sources
2. Ingest/orchestration
3. Raw/storage
4. Transform/dbt
5. Marts/semantic
6. Serving/ops

Recommended coordinates:

- Area `x`: 40, 420, 820, 1240, 1660, 2060
- Area `y`: 80
- Area width: 340-760 depending on density
- Area height: 560-760
- Cards inside areas should leave edge lanes between columns.

Do not overlap cards. Leave at least 28 px between cards and 60 px between major stages.

## Richness Rules

Capture data-system richness with concise fields:

- Sources: owner, access, volume, freshness, schema drift, sensitivity
- Ingest: schedule, retry policy, replay, idempotency, failure mode
- Tables/models: grain, keys, timestamps, tests, columns, materialization, load pattern
- Quality: checks, gate, severity, target scope, action
- Metrics: definition, measure/numerator, dimensions, time grain, owner
- Serve: audience, access, refresh SLA, criticality, owner
- Catalog/governance: coverage, lineage, classification, access policy

Prefer compact values:

- Good: `"daily 06:00"`, `"merge on updated_at"`, `"fail critical, warn exploratory"`
- Avoid: long paragraphs in every field

## Token Discipline

Minimize tokens without losing meaning:

- Omit empty string fields.
- Omit defaults that PipeFlow can infer.
- Keep IDs short and semantic.
- Reuse terms consistently.
- Avoid repeating platform/owner on every child when an area already carries it, unless ownership differs.
- Use `relationships` for broad coverage instead of many duplicate visual edges.

## Compact Generator Object

When the user explicitly asks for a smaller intermediate object, return a compact authoring object plus, if requested, expanded canonical JSON.

Recommended compact keys:

- `title`
- `areas`
- `cards`
- `edges`
- `rels`
- `defaults`

Example compact shape:

```json
{
  "title": "Daily Revenue ELT",
  "defaults": {"owner": "analytics-engineering"},
  "areas": [
    ["src", "Sources", "source", "", "domain"],
    ["wh", "Snowflake RAW", "warehouse", "snowflake", "database"],
    ["dbt", "dbt Project", "transformation", "dbt", "project"]
  ],
  "cards": [
    ["src_pg", "App Postgres", "source", "src", {"platform": "postgres", "access": "read replica", "freshness": "hourly"}],
    ["raw_orders", "raw_orders", "table", "wh", {"layer": "raw", "grain": "one row per order change"}],
    ["fct_revenue", "fct_revenue", "table", "dbt", {"objectKind": "model", "materialization": "incremental"}]
  ],
  "edges": [
    ["src_pg", "raw_orders", "cdc"],
    ["raw_orders", "fct_revenue", "builds", "dedupe + model"]
  ]
}
```

The compact object is not the PipeFlow storage schema. It must be expanded into canonical JSON before app import unless the app later gains compact import support.

## Detail Boards

Only create `boards` entries when the user asks for nested detail boards or when a card clearly needs a separate drill-down.

Do not auto-create default detail boards just because a node is an area, dbt project, metric, quality gate, catalog, or DAG.

When creating a detail board:

- The key must match an overview node ID.
- Edges inside the detail board must reference nodes inside that detail board.
- Use promoted overview cards sparingly via `details.promotedToOverview: true`.

## Example

```json
{
  "schemaVersion": 2,
  "title": "Daily SaaS ELT",
  "nodes": [
    {"id":"area_src","label":"Sources","type":"area","x":40,"y":80,"width":340,"height":620,"details":{"boundaryKind":"source","scope":"domain"}},
    {"id":"area_dbt","label":"dbt Project","type":"area","x":820,"y":80,"width":620,"height":620,"details":{"boundaryKind":"transformation","platform":"dbt","scope":"project","owner":"analytics-engineering"}},
    {"id":"src_pg","label":"App Postgres","type":"source","x":80,"y":180,"notes":"orders, customers, subscriptions","details":{"platform":"postgres","objectKind":"replica","access":"read replica","freshness":"hourly","owner":"app-eng"}},
    {"id":"raw_orders","label":"raw_orders","type":"table","x":480,"y":180,"grain":"one row per order change","primaryKey":"order_id, _loaded_at","timestamps":"updated_at, _loaded_at","details":{"platform":"snowflake","objectKind":"table","layer":"raw","loadPattern":"append"}},
    {"id":"fct_revenue","label":"fct_revenue","type":"table","x":1060,"y":210,"grain":"one row per customer per day","primaryKey":"revenue_date, customer_id","tests":"not_null keys; reconcile invoices","details":{"platform":"dbt","objectKind":"model","materialization":"incremental","owner":"analytics-engineering"}}
  ],
  "edges": [
    {"id":"e_pg_raw","from":"src_pg","to":"raw_orders","kind":"cdc"},
    {"id":"e_raw_fct","from":"raw_orders","to":"fct_revenue","kind":"builds","label":"dedupe + model"}
  ],
  "relationships": [],
  "boards": {}
}
```

## Final Checklist

Before returning JSON:

- Every edge references existing nodes.
- Every node has a valid type.
- Area nodes have `boundaryKind`; cards use `objectKind` when concrete.
- Obvious edges can remain unlabeled.
- Rich details are concise and meaningful.
- `boards` is `{}` unless nested detail boards are intentional.
