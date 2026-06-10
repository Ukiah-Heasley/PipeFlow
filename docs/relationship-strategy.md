# Relationship Strategy

PipeFlow should not force every relationship to become a visible edge.

## Visual Edges

Use visual edges for the main story:

- data movement
- lineage
- orchestration dependencies
- major serving paths

These should stay readable on the overview board. Visual edges can carry:

- `kind` for the relationship/movement semantics
- `direction` for `forward`, `both`, or `none`
- `fromSide` and `toSide` for optional card-side anchor control

Default routing chooses the nearest card sides automatically. Manual anchors are for docs-polish cases where a line needs to leave from the top, bottom, left, or right to avoid clutter.

## Semantic Relationships

Use semantic relationships for dense or cross-cutting concepts:

- one monitor applies to many tables
- one owner owns many models
- one SLA covers a whole area or detail-board owner
- one metric depends on several marts
- one dashboard consumes many metrics
- one data contract governs several producer tables or event types
- one quality gate blocks publishing for a selected model set
- one catalog policy covers a whole zone, detail board, or classification

Canonical schema:

```json
{
  "relationships": [
    {
      "id": "rel_freshness_raw",
      "kind": "monitors",
      "from": "monitor_freshness",
      "targets": [
        {
          "areaId": "warehouse_area",
          "selector": {
            "nodeType": "table",
            "layer": "raw"
          }
        }
      ],
      "display": {
        "mode": "rollup",
        "label": "monitors raw tables"
      },
      "label": "monitors raw tables",
      "notes": ""
    }
  ]
}
```

The overview can show one monitor card with a rollup such as `monitors 12 tables`, while the docs export can list exact targets.

The app has first-class visual cards for `contract`, `orchestrate`, `quality`, `catalog`, `compute`, `metric`, and `table`. Platform-specific concepts are expressed through `details.platform` plus `details.objectKind`, not a separate visible subtype field. Those are intentionally still cards because they help tell the architecture story.

Areas represent boundaries and scopes. Cards represent semantic or tooling objects. Semantic/tooling cards can own a detail board under `boards[nodeId]`, so a contract, governance, quality, catalog, Airflow DAG, dbt project, Snowflake object, AWS object, or Iceberg table can stay compact on the overview while its internals live one layer down.

## View Modes

Good future views:

- Flow View: data movement and lineage.
- Quality View: freshness, tests, monitors, incident policy.
- Ownership View: teams, owners, SLAs, criticality.
- Modeling View: facts, dimensions, metrics, semantic definitions.
- Docs View: presentation-ready reference material.
