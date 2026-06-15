# PipeFlow Examples

These JSON files are the curated public examples for PipeFlow v1. Import them through the Export panel's Import JSON section.

| File | Demonstrates |
|------|--------------|
| `ai-saas-daily-analytics-platform.json` | Full SaaS analytics platform with sources, warehouse layers, dbt modeling, metrics, serving, quality, and detail boards. |
| `partner-file-ingest-quarantine.json` | Partner file ingest with manifest checks, checksums, quarantine, warehouse load, and external reporting. |
| `cdc-postgres-snowflake.json` | CDC pipeline with changelog storage, replay, dedupe, reconciliation, monitoring, and finance serving. |
| `b2b-saas-daily-elt.json` | Classic daily ELT interview board with practical source-to-dashboard coverage. |

## Regeneration

Run:

```text
npm run generate:examples
```

The generator writes only the curated public examples. The test suite validates that no extra JSON files are present in `examples/`.
