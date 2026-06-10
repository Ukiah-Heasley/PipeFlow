---
name: Agent Contract Layer
overview: Differentiate PipeFlow from Duckle by staying a design-and-documentation whiteboard that never generates or runs code. Extract a strict, testable contract package outside the HTML artifact for token-efficient agent handoff, verified JSON round-trips, and as-built visualization after an external agent implements EL + modeling work in Airflow/dbt style stacks.
todos:
  - id: contract-schemas
    content: Create contract/schema/ with DesignBundle, IntentBundle, ImplementationSummary JSON Schemas + vocabulary.json enums
    status: pending
  - id: contract-lib
    content: Implement contract/lib/{normalize,validate,intent,diff,handoff,summary}.mjs as canonical validation path
    status: pending
  - id: contract-cli
    content: Add contract/cli/pipeflow.mjs with validate | intent | merge | diff | handoff | apply-summary commands
    status: pending
  - id: contract-tests
    content: Add contract/test.mjs with example validation, round-trip, invalid fixtures, semantic diff tests
    status: pending
  - id: migrate-validation
    content: Refactor scripts/board-validation.mjs to re-export contract lib; wire into npm test CI
    status: pending
  - id: ui-handoff
    content: Update app handoff to IntentBundle + Import Implementation Summary; remove code-generation framing
    status: pending
  - id: as-built-ui
    content: "Phase 2: Design/As-built toggle and documentation export with artifact appendix"
    status: pending
isProject: false
---

# PipeFlow Agent Contract Layer (vs Duckle)

## What Duckle teaches us — and where PipeFlow diverges

[Duckle](https://github.com/SouravRoy-ETL/duckle) is a **local-first ETL studio** with a closed operational loop:

```mermaid
flowchart LR
  Canvas[Visual canvas] --> PipelineJSON["pipeline.json"]
  PipelineJSON --> Compiler[duckdb-engine compiles SQL]
  Compiler --> Run[Execute on DuckDB]
  Duckie[Duckie local AI] --> PipelineJSON
  MCP[MCP server] --> PipelineJSON
  MCP --> Validate[validate_pipeline]
  MCP --> Run
```

Strengths PipeFlow should **not compete on**: 313 executable node types, SQL compilation, live previews, run logs, connector catalog, bundled execution.

PipeFlow's differentiated loop (your stated flow):

```mermaid
flowchart LR
  Human[Human prototypes at abstraction L2-L4] --> Intent[Intent JSON contract]
  Intent --> Agent[External AI agent]
  Agent --> Code[Airflow / dbt / SQL in any repo]
  Agent --> Summary[ImplementationSummary JSON]
  Summary --> Verify[contract CLI verifies]
  Verify --> Board[Board renders as-built view]
  Board --> Docs[Rich documentation export]
```

**Hard product rule:** the HTML whiteboard ([`src/app/app.js`](src/app/app.js)) never emits SQL, DAG Python, dbt models, or runnable artifacts. It only exports/consumes **verified JSON contracts**.

| | Duckle | PipeFlow |
|---|---|---|
| Abstraction | Row-level transforms, connectors | EL boundaries, modeling layers, contracts, governance |
| AI role | Writes pipeline JSON into canvas | Receives intent JSON; codes elsewhere |
| Execution | Built-in DuckDB | None — agent picks stack |
| Feedback | Run previews + SQL tabs | **As-built visualization** for human review |
| Drift sync | N/A (single source: pipeline JSON) | **Out of scope for v1** — documentation fidelity, not CI drift police |

---

## Core architectural split: three JSON layers

Today everything is one bloated bundle (~100KB per mature board; [`examples/ai-saas-daily-analytics-platform.json`](examples/ai-saas-daily-analytics-platform.json) is 3,600+ lines with `x`/`y` on every node). Agents pay tokens for layout they do not need.

Split into three artifacts, all governed by one schema family:

### 1. `DesignBundle` (canonical, full fidelity)
What PipeFlow saves today: `schemaVersion`, `title`, `nodes`, `edges`, `relationships`, `boards` — includes layout (`x`, `y`, `width`, `height`, edge anchors).

### 2. `IntentBundle` (agent interchange — **primary handoff**)
Semantic graph only. Optimized for EL + data modeling thinking:

- **Nodes:** `id`, `label`, `type`, `details` (platform, objectKind, layer, grain, contract fields), table metadata (`columns`, `grain`, `primaryKey`, `tests`), `notes`
- **Edges + relationships:** unchanged semantics
- **Detail boards:** nested intent subgraphs keyed by owner node id
- **Stripped:** all layout, `subtype`, empty strings, default values
- **Optional:** `abstractionLevel: 2|3|4` board metadata (from [findings/05](findings/05-pipeflow-product-recommendations.md))

First-class vocabulary to encode in schema (not free-text notes):

| Concept | PipeFlow expression |
|---------|---------------------|
| EL boundary | `area` with `boundaryKind: ingestion` |
| Raw / landing | `store` + `details.layer: raw-landing` |
| dbt layer | `table` + `platform: dbt` + `objectKind: model` |
| Asset-aware orchestration | `orchestrate` + `objectKind: dag` / `task` + `depends` edges |
| Modeling spine | `transform` area → `table` cards → `quality` gates → `serve` |

### 3. `ImplementationSummary` (agent return — generic, Airflow/dbt-shaped)
Not a drift engine. A **review overlay** the board can render:

```json
{
  "schemaVersion": 1,
  "boardRef": "ai-saas-daily-analytics-platform",
  "generatedAt": "2026-06-09T12:00:00Z",
  "stack": { "orchestration": "airflow", "modeling": "dbt" },
  "bindings": [
    {
      "nodeId": "stg_orders",
      "status": "implemented",
      "artifacts": [
        { "kind": "dbt-model", "path": "models/staging/stg_orders.sql" },
        { "kind": "dbt-test", "path": "models/staging/schema.yml#stg_orders" }
      ],
      "summary": "Deduped on order_id; sources raw.orders"
    },
    {
      "nodeId": "dag_daily_elt",
      "status": "implemented",
      "artifacts": [
        { "kind": "airflow-dag", "path": "dags/daily_elt.py" },
        { "kind": "airflow-task", "path": "dags/daily_elt.py#extract_crm" }
      ],
      "summary": "TaskGroup extract → load → dbt trigger"
    }
  ],
  "unmapped": []
}
```

Bindings reference **board node ids** from the IntentBundle. No manifest parser required in v1 — agent authors this JSON; CLI only validates shape + that `nodeId` values exist in the referenced board.

**Board UX (later phase):** toggle `Design` vs `As-built` — cards gain artifact chips, path links, and short `summary` text. Final export merges both into documentation.

---

## New repo area: `contract/` (outside `dist/pipeflow.html`)

Keep Node built-ins + minimal deps (JSON Schema only). The HTML app stays a **client** of the contract; CI and agents use the CLI as source of truth.

```
contract/
  schema/
    design-bundle.schema.json      # full board
    intent-bundle.schema.json      # semantic subset
    implementation-summary.schema.json
    vocabulary.json                # enums: edgeKinds, nodeTypes, layers, objectKinds
  lib/
    validate.mjs                   # AJV or hand-rolled strict validator
    normalize.mjs                  # single normalize path (replace duplication)
    intent.mjs                     # design ↔ intent extract/merge
    compact.mjs                    # optional short-key wire format (phase 2)
    diff.mjs                       # semantic diff (ignore layout jitter)
    handoff.mjs                    # build agent prompt from schema refs
    summary.mjs                    # validate + attach summary to board
  cli/
    pipeflow.mjs                   # entry: validate | intent | merge | diff | handoff | apply-summary
  fixtures/
    invalid/                       # negative tests
    roundtrip/                     # golden intent ↔ design pairs
  test.mjs
```

Wire into root [`package.json`](package.json):

```json
"scripts": {
  "contract:test": "node contract/test.mjs",
  "contract:validate": "node contract/cli/pipeflow.mjs validate examples/*.json",
  "test": "node scripts/test.mjs && npm run contract:test"
}
```

### Consolidate validation (critical for reliability)

Today validation is **duplicated**:

- [`scripts/board-validation.mjs`](scripts/board-validation.mjs) — structural checks, used in CI
- [`src/app/app.js`](src/app/app.js) `validateImportedBoard` — parallel logic in browser

**Plan:** `contract/lib/normalize.mjs` + `contract/lib/validate.mjs` become canonical. [`scripts/board-validation.mjs`](scripts/board-validation.mjs) re-exports from contract. Browser gets a **thin pre-check** only (or a small bundled validator subset at build time via [`scripts/build.mjs`](scripts/build.mjs) — still not in the interactive HTML logic path).

---

## Token minimization strategy

| Technique | Est. savings | When |
|-----------|--------------|------|
| Hand off `IntentBundle` not `DesignBundle` | ~40–60% (drops x/y/width/height) | Phase 1 |
| Strip empty fields + defaults in normalize | ~10–15% | Phase 1 |
| Handoff prompt references `vocabulary.json` + schema URL, not inline 30-line rules | ~500–800 tokens per prompt | Phase 1 |
| Semantic diff patches (JSON Patch RFC 6902) for small agent edits | Avoid full re-serialize | Phase 2 |
| Quick Add line format as optional human/agent shorthand (already in app) | Compact for incremental adds | Phase 2 |
| Short-key compact wire format (`t`/`l`/`k`) | Extra ~20% on intent | Phase 2 — only if needed |

**Handoff prompt shape (replaces [`buildHandoffPrompt()`](src/app/app.js) prose):**

```
Task: Implement EL + modeling for this pipeline. Do NOT return board layout.
Output: (1) code in repo (2) ImplementationSummary JSON matching schema.

Schemas: contract/schema/intent-bundle.schema.json
         contract/schema/implementation-summary.schema.json
Vocabulary: contract/schema/vocabulary.json

IntentBundle:
{ ... compact JSON ... }
```

The HTML button becomes **"Copy Intent Handoff"** — calls `intent.extract(design)` inline or documents `npm run contract handoff`.

---

## Testing matrix (fast + reliable)

| Test | Purpose |
|------|---------|
| All [`examples/*.json`](examples/) pass `DesignBundle` schema + existing structural rules | No regression |
| Intent round-trip: `extract(merge(intent, layout)) ≈ intent` | Layout/semantic separation |
| Golden handoff fixtures: expected token count bounds on intent output | Token budget guard |
| Invalid fixtures: wrong edge kind, orphan edge, bad `nodeId` in summary | Actionable error messages with board id + node id |
| Semantic diff: two boards differing only in `x`/`y` → empty diff | Diff tool correctness |
| Generator scripts ([`scripts/generate-*.mjs`](scripts/generate-etl-lakehouse-board.mjs)) emit valid bundles | CI gate |

Error message standard (extend [findings/04](findings/04-iteration-backlog.md) P0):

```
ai-saas-daily-analytics-platform: edge edge_42 kind "writes" invalid; did you mean "write"?
ai-saas-daily-analytics-platform:saas_transform: node stg_orders missing required details.platform for type table
```

---

## HTML app changes (minimal, intentional)

In [`src/index.template.html`](src/index.template.html) / [`src/app/app.js`](src/app/app.js):

1. Rename **Copy AI Handoff** → **Copy Intent Handoff**; embed `IntentBundle` not full board
2. Add **Import Implementation Summary** — validates via shared normalize, renders as-built overlay
3. Export menu adds **Intent JSON** and **Documentation (design + as-built)** modes
4. Remove any language implying code generation ("ask Codex to return board JSON" stays for *board cleanup*, not implementation)
5. **Do not** bundle AJV or CLI into the single HTML file — document `npx`/local `npm run contract` workflow

---

## Documentation as the terminal state

After review, the board + summary export to Markdown/HTML (existing export paths in `app.js`) with:

- Overview diagram (Mermaid)
- Per-card semantic fields (Docs mode fields)
- **As-built appendix:** artifact paths and summaries per node
- Cross-cutting sections (orchestration, quality, governance) per [findings/05 §9](findings/05-pipeflow-product-recommendations.md)

No live wiki/catalog sync in v1 — exported docs *are* the wiki.

---

## Phased delivery

### Phase 1 — Contract foundation (highest leverage)
- `contract/schema/*` + `validate` + `normalize` + `intent.extract/merge`
- CLI: `validate`, `intent`, `merge`, `diff`, `handoff`
- `ImplementationSummary` schema + `apply-summary` CLI
- Migrate [`scripts/board-validation.mjs`](scripts/board-validation.mjs) to contract lib
- Update handoff UI to intent-only
- CI: `contract:test` + validate all examples

### Phase 2 — Agent ergonomics
- JSON Patch apply for incremental board updates
- Quick Add ↔ intent fragment converters
- Optional compact short-key format
- As-built overlay in board UI (Design / As-built toggle)
- Documentation export merges summary

### Phase 3 — Optional integrations (not core differentiation)
- MCP server wrapping CLI tools (`validate`, `handoff`, `apply-summary`)
- Read-only helpers: parse dbt `manifest.json` or Airflow DAG to *suggest* ImplementationSummary (agent still verifies)
- No automated drift CI unless explicitly requested later

---

## Positioning statement (for README)

> **Duckle** designs and **runs** pipelines. **PipeFlow** designs **intent** for data systems — EL boundaries, modeling layers, contracts, and governance — and hands a strict JSON contract to any AI agent or engineer. The agent implements in Airflow, dbt, or anything else. PipeFlow visualizes what was built and exports durable documentation. It never generates or executes code.
