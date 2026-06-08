# Relationship Strategy

PipeFlow should not force every relationship to become a visible edge.

## Visual Edges

Use visual edges for the main story:

- data movement
- lineage
- orchestration dependencies
- major serving paths

These should stay readable on the overview board.

## Semantic Relationships

Use semantic relationships for dense or cross-cutting concepts:

- one monitor applies to many tables
- one owner owns many models
- one SLA covers a whole area
- one metric depends on several marts
- one dashboard consumes many metrics
- one data contract governs several producer tables or event types
- one quality gate blocks publishing for a selected model set
- one catalog policy covers a whole zone or classification

Future schema direction:

```json
{
  "relationships": [
    {
      "id": "rel_freshness_raw",
      "type": "monitors",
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
      }
    }
  ]
}
```

The overview can show one monitor card with a rollup such as `monitors 12 tables`, while the docs export can list exact targets.

The current app has first-class visual cards for `contract`, `orchestrate`, `quality`, and `catalog`. Those are intentionally still nodes because they help tell the architecture story. The next step is to let those nodes own semantic target lists without drawing an edge to every asset.

## View Modes

Good future views:

- Flow View: data movement and lineage.
- Quality View: freshness, tests, monitors, incident policy.
- Ownership View: teams, owners, SLAs, criticality.
- Modeling View: facts, dimensions, metrics, semantic definitions.
- Docs View: presentation-ready reference material.
