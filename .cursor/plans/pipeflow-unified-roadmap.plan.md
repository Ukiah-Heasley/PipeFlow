---
name: PipeFlow Unified Agent Roadmap
overview: Interview-first roadmap — speed and expressiveness on the canvas, beautiful v3 diagrams, OpenMetadata-style catalog/wiki for reading complex designs. Agent contracts support brief intake; implementation handoff deferred until catalog + canvas experience is excellent.
todos:
  - id: m0-v3-shell
    content: "M0.5: Port locked UI v3 shell (orthogonal edges, rail cards, tabbed Build/Library/Session) into production"
    status: pending
  - id: m0-mockups
    content: "M0: Prompt-kit + Catalog Wiki + View Switcher mocks (lenses, L2/L3/L4 dim/highlight)"
    status: pending
  - id: m0-schemas
    content: "M0: contract/schema/ — prioritize PromptCatalog + DesignBundle; defer ImplementationSummary"
    status: pending
  - id: m1-contract-lib
    content: "M1: Implement contract/lib/{normalize,validate,intent,catalog,summary,diff,handoff}.mjs"
    status: pending
  - id: m1-contract-cli
    content: "M1: Add contract/cli/pipeflow.mjs (validate, intent, catalog, merge, diff, handoff, apply-summary)"
    status: pending
  - id: m1-migrate-validation
    content: "M1: Migrate scripts/board-validation.mjs to contract lib; wire contract:test into npm test"
    status: pending
  - id: m1-fixtures
    content: "M1: Add contract/fixtures/ golden + invalid examples; examples/prompt-catalogs/ interview fixture"
    status: pending
  - id: m2-agent-guides
    content: "M2: Write docs/agent-prompt-catalog.md + docs/agent-intent-handoff.md (minimal-token guides)"
    status: pending
  - id: m2-catalog-import
    content: "M2: Implement importPromptCatalog(), staged state, placeCatalogObject() in app.js"
    status: pending
  - id: m2-brief-library-ui
    content: "M2: Brief Library sidebar, import mode toggle, catalog inspector + repair"
    status: pending
  - id: m3-unified-handoff
    content: "M3: Unified AI Handoff panel — Brief/Catalog, Intent, Board Cleanup modes"
    status: pending
  - id: m3-intent-export
    content: "M3: Intent JSON export + Copy Intent Handoff using contract/lib/intent.mjs"
    status: pending
  - id: m4-view-system
    content: "M4: View System — abstraction levels L2/L3/L4 + focus lenses with dim/highlight on canvas"
    status: pending
  - id: m4-placement-polish
    content: "M4b: Cmd+K catalog actions, link suggestions, Place as flow + Clean Layout"
    status: pending
  - id: m5-catalog-wiki
    content: "M5: Catalog Wiki mode — entity browse/search, rich entity pages, lineage panel, glossary tags"
    status: pending
  - id: m6-interview-session
    content: "M6: Interview session mode — coverage tracker, checklist sync, timed debrief export"
    status: pending
  - id: m7-as-built
    content: "M7 (deferred): ImplementationSummary import, as-built overlay — only if coding-agent loop needed"
    status: pending
  - id: m8-optional
    content: "M8 (optional): JSON Patch, MCP, manifest suggesters"
    status: pending
isProject: false
---

# PipeFlow Unified Agent Platform — Plan & Roadmap

Merged from:

- [Prompt Catalog Import](prompt_catalog_import_6ddff2e3.plan.md) — interview brief → staged objects → selective placement
- [Agent Contract Layer](agent_contract_layer_1236f3df.plan.md) — token-efficient contracts, implementation handoff, as-built visualization

---

## Product north star (user-stated priorities)

**Primary use:** practice data/system design interviews and visualize complex pipelines.

**Priority order:**

1. **Speed** — get ideas on the board fast (Quick Add, Brief Library, keyboard shortcuts, Place-as-flow)
2. **Expressiveness** — rich semantic fields without slowing down (structured `details`, areas, relationships, L2–L4 depth)
3. **Beautiful diagrams** — production UI v3 ([`05-full-layout-v3.html`](samples/UI_Mock/05-full-layout-v3.html)): orthogonal edges, rail cards, area zones, pill halos
4. **Catalog/wiki richness** — OpenMetadata-style *reading* experience: entity pages, browse/search, lineage, owners, tiers, glossary tags — the board you drew becomes a browsable data catalog

**Design principle:** *fast to author, gorgeous and deep to read.* Interview mode optimizes the left hand (Build tab); Catalog Wiki optimizes the right hand (reading what you built).

---

## Vision

PipeFlow is a **design-and-documentation whiteboard** for interview practice and system design visualization. It never generates or runs pipeline code.

| Workflow | Priority | Human action | PipeFlow action |
|----------|----------|--------------|-----------------|
| **Fast sketch** | P0 | Quick Add, templates, Cmd+K | Nodes on canvas in seconds |
| **Interview intake** | P0 | Paste brief → agent → PromptCatalog | Brief Library; cherry-pick onto board |
| **Rich read-back** | P0 | Finish diagram; switch to Catalog Wiki | Entity pages, lineage, structured metadata |
| **Design authoring** | P0 | Draw L2–L4 on beautiful canvas | Save `DesignBundle`; export docs/Mermaid |
| **Implementation handoff** | P2 (deferred) | Copy intent for coding agent | IntentBundle + ImplementationSummary — after catalog/canvas excel |

**Hard rule:** the HTML artifact ([`src/app/app.js`](src/app/app.js)) never emits SQL, DAG Python, or dbt models.

**vs Duckle:** Duckle designs and **runs** pipelines. PipeFlow designs and **catalogs** intent — a whiteboard that becomes a wiki.

---

## Unified architecture: four JSON artifacts

Today everything is one bloated `DesignBundle` (~100KB+ per mature board; [`examples/ai-saas-daily-analytics-platform.json`](examples/ai-saas-daily-analytics-platform.json) is 3,600+ lines with layout on every node). Split into four artifacts under one schema family:

```mermaid
flowchart TB
  subgraph intake [Interview Intake]
    Brief[InterviewBrief_text]
    Brief --> AgentParse[ExternalAgent]
    AgentParse --> Catalog[PromptCatalog]
    Catalog --> Library[BriefLibrary_UI]
    Library --> Place[placeCatalogObject]
  end

  subgraph design [Design Loop]
    Place --> Design[DesignBundle]
    Design --> Intent[IntentBundle]
    Intent --> AgentImpl[ExternalAgent]
    AgentImpl --> Code[Airflow_dbt_SQL_in_repo]
    AgentImpl --> Summary[ImplementationSummary]
  end

  subgraph review [Review and Docs]
    Summary --> Verify[contract_CLI_verify]
    Verify --> AsBuilt[AsBuilt_overlay]
    Design --> AsBuilt
    AsBuilt --> Docs[Documentation_export]
  end

  Design <-->|extract_merge| Intent
```

### Artifact definitions

| Artifact | `kind` | Purpose | Has layout? | Primary consumer |
|----------|--------|---------|-------------|------------------|
| **DesignBundle** | _(implicit, `schemaVersion: 2`)_ | Canonical board — what PipeFlow saves today | Yes (`x`, `y`, `width`, `height`) | App, localStorage, examples |
| **PromptCatalog** | `promptCatalog` | Parse interview briefs into placeable object definitions | No | Brief Library → canvas placement |
| **IntentBundle** | `intentBundle` | Semantic graph for implementation agents | No | External coding agent |
| **ImplementationSummary** | `implementationSummary` | Bindings from design nodes to repo artifacts | N/A | As-built overlay + docs appendix |

### How PromptCatalog and IntentBundle differ

Both omit layout, but they serve **different lifecycle stages**:

- **PromptCatalog** — *upstream, pre-board.* Includes interview-specific `brief`, `groups`, `requirements[]`, optional suggested `areas`/`links`. Objects are **not yet on the canvas**. Optimized for parsing unstructured prompts.
- **IntentBundle** — *midstream, design-complete.* Full semantic graph: `nodes`, `edges`, `relationships`, nested `boards` — mirrors board semantics without coordinates. Optimized for handing a **designed pipeline** to an implementation agent.

**Conversion paths** (implemented in `contract/lib/`):

```
PromptCatalog  --catalogToIntent()-->  IntentBundle fragment
DesignBundle   --intent.extract()-->   IntentBundle
IntentBundle   --intent.merge()-->     DesignBundle (layout preserved or defaulted)
CatalogObject  --placeOnCanvas()-->    DesignBundle node
```

PromptCatalog is **not** a duplicate of IntentBundle — it is a lighter intake format that may never become a full intent graph until the user places and connects objects on the board.

---

## Shared contract package: `contract/`

Both plans proposed separate validation (`prompt-catalog-validation.js` vs `contract/lib/validate.mjs`). **Unify under one package** — single source of truth for CI, CLI, and browser pre-check.

```
contract/
  schema/
    design-bundle.schema.json
    intent-bundle.schema.json
    prompt-catalog.schema.json
    implementation-summary.schema.json
    vocabulary.json              # edgeKinds, nodeTypes, layers, objectKinds, boundaryKinds
  lib/
    normalize.mjs                # single normalize path (replaces app.js duplication)
    validate.mjs                 # strict validation per artifact kind
    intent.mjs                   # design ↔ intent extract/merge
    catalog.mjs                  # prompt catalog normalize, validate, catalogToIntent, catalogToQuickAdd
    summary.mjs                  # ImplementationSummary validate + attach
    diff.mjs                     # semantic diff (ignore layout jitter)
    handoff.mjs                  # build minimal-token prompts per mode
  cli/
    pipeflow.mjs                 # validate | intent | catalog | merge | diff | handoff | apply-summary
  fixtures/
    catalogs/                    # interview-five-sources.json
    intent/                      # round-trip golden pairs
    invalid/                     # negative tests
  test.mjs
```

Wire into [`package.json`](package.json):

```json
"scripts": {
  "contract:test": "node contract/test.mjs",
  "contract:validate": "node contract/cli/pipeflow.mjs validate examples/*.json",
  "test": "node scripts/test.mjs && npm run contract:test"
}
```

### Validation consolidation (critical)

Today validation is duplicated:

- [`scripts/board-validation.mjs`](scripts/board-validation.mjs) — CI structural checks
- [`src/data/validation.js`](src/data/validation.js) + [`src/app/app.js`](src/app/app.js) — parallel browser logic

**Plan:** `contract/lib/normalize.mjs` + `contract/lib/validate.mjs` become canonical. `board-validation.mjs` re-exports. Browser gets a thin pre-check at build time via [`scripts/build.mjs`](scripts/build.mjs) — not a second full validator in the interactive path.

### Error message standard

```
interview-five-sources: object src_orders type "sources" invalid; did you mean "source"?
ai-saas-daily-analytics: edge edge_42 kind "writes" invalid; did you mean "write"?
ai-saas-daily-analytics: summary binding nodeId "stg_orders" not found in board
```

---

## PromptCatalog schema (interview intake)

```json
{
  "schemaVersion": 1,
  "kind": "promptCatalog",
  "title": "Daily Revenue Dashboard — Interview Brief",
  "brief": "5 sources, 8am SLA, Looker consumer",
  "groups": [
    { "id": "sources", "label": "Data Sources", "objectIds": ["src_orders", "src_events"] },
    { "id": "consumer", "label": "Consumer", "objectIds": ["serve_looker"] },
    { "id": "slas", "label": "SLA Requirements", "objectIds": ["req_8am"] }
  ],
  "objects": [
    {
      "id": "src_orders",
      "label": "Orders PostgreSQL",
      "type": "source",
      "notes": "50GB/day, CDC-capable replica",
      "details": { "platform": "postgres", "objectKind": "replica", "freshness": "near-real-time" }
    }
  ],
  "areas": [
    { "id": "area_sources", "label": "Source Systems", "type": "area", "details": { "boundaryKind": "source", "scope": "domain" } }
  ],
  "links": [
    { "from": "src_orders", "to": "serve_looker", "kind": "batch", "label": "daily extract", "optional": true }
  ],
  "requirements": [
    { "id": "req_8am", "text": "Dashboard ready by 8:00 AM ET", "appliesTo": ["serve_looker"], "severity": "hard" }
  ]
}
```

**Rules:** no `x`/`y`/`width`/`height` on import (reject or strip with warning). Reuse `nodeTypes`, `edgeKinds`, `defaultDetails()` vocabulary from existing board model.

**Quick Add Manifest** (lighter alternative from Prompt Catalog plan): ship as **export view only** via `catalogToQuickAddLine()` — not a separate source-of-truth schema.

---

## IntentBundle schema (implementation handoff)

Semantic subset of DesignBundle — nodes, edges, relationships, detail `boards` — all layout stripped, empty defaults removed.

Encodes EL + modeling vocabulary explicitly:

| Concept | PipeFlow expression |
|---------|---------------------|
| EL boundary | `area` + `boundaryKind: ingestion` |
| Raw / landing | `store` + `details.layer: raw-landing` |
| dbt layer | `table` + `platform: dbt` + `objectKind: model` |
| Orchestration | `orchestrate` + `objectKind: dag` + `depends` edges |
| Modeling spine | `transform` area → `table` → `quality` → `serve` |

---

## ImplementationSummary schema (as-built return)

```json
{
  "schemaVersion": 1,
  "kind": "implementationSummary",
  "boardRef": "ai-saas-daily-analytics-platform",
  "generatedAt": "2026-06-09T12:00:00Z",
  "stack": { "orchestration": "airflow", "modeling": "dbt" },
  "bindings": [
    {
      "nodeId": "stg_orders",
      "status": "implemented",
      "artifacts": [
        { "kind": "dbt-model", "path": "models/staging/stg_orders.sql" }
      ],
      "summary": "Deduped on order_id; sources raw.orders"
    }
  ],
  "unmapped": []
}
```

Bindings reference **board node ids** from the IntentBundle/DesignBundle. v1: agent authors this JSON; CLI validates shape + `nodeId` existence. No manifest parser required.

---

## View System — toggle abstraction, lenses, and layout

Today PipeFlow has a **binary** display toggle: `interview` vs `docs` ([`setMode()`](src/app/app.js) — mostly badge count and `doc-meta` rows on cards). That is the seed of something bigger: **one board, many views**, same JSON.

This is the mechanism that unifies **speed** (hide noise), **expressiveness** (show the right fields), and **catalog richness** (read like a wiki) without duplicating data.

### Three orthogonal view axes

```mermaid
flowchart TB
  Board[DesignBundle_JSON]
  Board --> AxisA[Axis_A_Presentation]
  Board --> AxisB[Axis_B_Abstraction]
  Board --> AxisC[Axis_C_FocusLens]

  AxisA --> Canvas[Canvas_spatial]
  AxisA --> Catalog[Catalog_Wiki_browse]
  AxisA --> Lineage[Lineage_focus_graph]

  AxisB --> L2[L2_Spine]
  AxisB --> L3[L3_Objects]
  AxisB --> L4[L4_Schema_detail]

  AxisC --> All[All_neutral]
  AxisC --> SLA[SLA_Freshness]
  AxisC --> Own[Ownership]
  AxisC --> Qual[Quality_Gates]
  AxisC --> Fail[Failure_paths]
  AxisC --> Gov[Governance]
```

| Axis | What it controls | User intent |
|------|------------------|-------------|
| **Presentation** | Canvas vs Catalog Wiki vs (future) lineage-first layout | Sketch vs browse vs trace flow |
| **Abstraction** | L2 / L3 / L4 — what renders on cards and which nodes are visible | Interview opener vs deep-dive vs schema review |
| **Focus lens** | Dim/highlight by semantic concern — same graph, different emphasis | "Show me SLA story" / "Show failure paths" |

Axes compose: e.g. **Canvas + L2 + Lineage lens** = overview diagram with only movement edges emphasized.

### Abstraction levels (L2 / L3 / L4)

Stored on board as optional metadata: `board.abstractionDefault: 3`. View state overrides at runtime.

| Level | Canvas shows | Card chrome | Typical interview phase |
|-------|--------------|-------------|-------------------------|
| **L2 — Spine** | Areas + one representative card per area; collapse detail boards | Label + type stripe only | First 10 minutes: boxes and arrows |
| **L3 — Objects** | All cards; platform/layer/owner badges (today's interview mode++) | Badges from `details`; notes truncated | Middle: tools, layers, orchestration |
| **L4 — Detail** | All cards; schema rows, test lists, SLA fields on-card (today's docs mode++) | Full `doc-meta`; table column preview | Deep-dive: grain, PK, contracts, gates |

**Rules (no duplicate nodes):**

- L2 **collapses** via CSS + render filter — nodes still exist, hidden or replaced with area summary chips
- L4 never adds data — only reveals fields already in JSON
- Double-click drill-in still opens detail boards at any level; L2 dims detail-board owners until L3

### Focus lenses (highlight / dim)

Lenses are **non-destructive filters** over the same graph. Implementation: `viewLens` → `emphasisClasses` on nodes/edges at render time.

| Lens | Emphasizes (full opacity + ring) | Dims |
|------|----------------------------------|------|
| **All** | Everything neutral | — |
| **Lineage** | Movement edges (`flow`, `cdc`, `loads`, …); `source`, `ingest`, `store`, `transform`, `table`, `serve` | Semantic-only edges de-emphasized |
| **SLA & freshness** | `serve`, `monitor`, `orchestrate`; fields `freshness`, `sla`, `refreshSla`; catalog `requirements[]` | Unrelated cards |
| **Ownership** | `details.owner`; `catalog` cards; `relationships` kind `owns` | — |
| **Quality & gates** | `quality`, `contract`, `tests` edges; table `tests` field | — |
| **Ingest & CDC** | `source`, `ingest`; edges `cdc`, `batch`, `file`, `stream` | Transform/mart noise |
| **Failure & recovery** | `quarantine`, `replay`, `restate` edges; quarantine layers; policy cards | Happy-path only |
| **Governance** | `catalog`, `contract`, semantic edges (`governs`, `documents`, `secures`) | — |

**Edge behavior per lens:**

- Non-matching edges: `opacity: 0.2`, thinner stroke, or routed to lower lane only
- Matching edges: halo glow (reuse v3 label halo styling)
- Optional: **trace from selection** — pick a `serve` card → highlight upstream path only (single-click lineage trace)

### UI: View Switcher (topbar)

Add to v3 topbar (mock: `samples/prompt-kit/view-switcher.html`):

```
[ Interview ▾ ]  [ L2 | L3 | L4 ]  [ Lens: All ▾ ]  [ Catalog ]
```

- **Interview / Catalog** — presentation axis (replaces separate mode toggles over time)
- **L2/L3/L4** — segmented control; keys `1` `2` `3`
- **Lens dropdown** — focus axis; recent lenses in Cmd+K
- **Trace** button (when node selected): upstream / downstream / both

Persist in `state.ui.view: { presentation, abstraction, lens, traceFromId }` + localStorage.

### Relationship to existing modes

| Today | View System mapping |
|-------|---------------------|
| `interview` mode | L3 + lens All + presentation Canvas |
| `docs` mode | L4 + lens All + presentation Canvas |
| Presentation mode | Canvas + hide sidebars (orthogonal toggle) |
| Catalog Wiki (M5) | presentation Catalog + abstraction L4 for entity pages |
| Design Nudges | Active in L3; optional lens-aware nudges ("SLA lens: serve card missing refreshSla") |

Migrate with **no breaking change**: first ship maps `interview`→L3, `docs`→L4; old toggle delegates to abstraction control.

### Implementation sketch

```javascript
// src/data/view-rules.js (or contract-adjacent config)
const LENS_RULES = {
  lineage: {
    nodeTypes: new Set(["source", "ingest", "store", "transform", "table", "serve"]),
    edgeKinds: MOVEMENT_KINDS,
    detailKeys: ["layer", "platform"]
  },
  sla: {
    nodeTypes: new Set(["serve", "monitor", "orchestrate", "contract"]),
    detailKeys: ["freshness", "sla", "refreshSla", "schedule"]
  }
  // ...
};

function nodeViewState(node, view) {
  const level = view.abstraction;
  const lens = LENS_RULES[view.lens] || null;
  return {
    visible: levelVisibility(node, level),
    emphasized: !lens || lens.nodeTypes.has(node.type) || hasDetailKey(node, lens),
    badgeLimit: level === 2 ? 0 : level === 3 ? 3 : 8
  };
}
```

Render applies classes: `node.is-dimmed`, `node.is-emphasized`, `edge.is-lens-match`. CSS in v3 theme handles the visual polish.

### Mock to add (M0)

`view-switcher-canvas.html` — same CDC pipeline as v3 full layout, with 3–4 lens states side-by-side or toggled:

- All (neutral)
- Lineage (movement edges glow)
- SLA (serve + monitor emphasized)
- L2 (areas only + spine cards)

---

## Two faces of the app: Canvas vs Catalog Wiki

Presentation axis **Canvas** vs **Catalog** are two layouts on the same View System — not separate products:

```mermaid
flowchart LR
  subgraph author [Authoring — speed]
    QuickAdd[Quick Add]
    BriefLib[Brief Library]
    Canvas[v3 Canvas]
    QuickAdd --> Canvas
    BriefLib --> Canvas
  end

  subgraph read [Reading — richness]
    Browse[Entity browse / search]
    EntityPage[Entity detail page]
    Lineage[Lineage panel]
    Glossary[Glossary and tags]
    Canvas --> Browse
    Browse --> EntityPage
    EntityPage --> Lineage
  end
```

### Canvas mode (Interview / Build tab)

Locked v3 visual language from [`01-canvas-elements-v3.html`](samples/UI_Mock/01-canvas-elements-v3.html):

- Rail cards with type stripe + platform chip
- Area A+D zones with label + one-line scope
- Orthogonal movement edges (upper lane) + semantic edges (lower lane, dashed)
- Halo edge labels (no pill boxes on wires)

**Speed tactics** (non-negotiable for P0):

- Quick Add stays primary; Brief Library is second
- `Place as flow` chains selected catalog objects with one click
- Keyboard: `n`/`t`/`a`/`l`, Cmd+K, double-click area to drill in
- Clean Layout after bulk place — never require manual x/y during interviews

### Catalog Wiki mode (new — OpenMetadata-inspired)

Not a live OpenMetadata integration — a **local wiki rendered from board JSON**, inspired by entity pages in OpenMetadata / DataHub:

| OM / wiki pattern | PipeFlow equivalent |
|-------------------|---------------------|
| Browse → Tables, Dashboards, Pipelines | Filterable entity list by `type`, `platform`, `layer`, `boundaryKind` |
| Entity page header (name, tier, owner, domain) | Card/area header: label, type badge, `details.owner`, `details.platform`, tier chip |
| Schema tab (columns, types, PK) | Table `columns`, `grain`, `primaryKey`, `tests` as formatted table |
| Lineage tab (upstream/downstream) | Computed from edges + relationships; mini graph or bullet lineage |
| Tags / glossary terms | `details.classification`, custom `tags[]` on nodes (new optional field) |
| Related entities | Relationships rollup: owns, monitors, contracts |
| Data quality / tests | `quality` cards + table `tests` block |

**Entry points:**

- Top-level mode toggle: **Interview** | **Catalog** (extends v3 mock's Interview/Docs toggle)
- Or inspector **Catalog** tab when a node is selected → full entity page
- Cmd+K: "Go to entity: stg_orders"

**Mock to add (M0):** `samples/prompt-kit/catalog-wiki-entity.html` — single entity page for a `table` card with columns table, lineage sidebar, owner/tags header.

### App UI by milestone

**M0.5 — UI v3 shell** (before heavy feature work):

Port locked mocks into [`src/index.template.html`](src/index.template.html) + [`app.css`](src/styles/app.css):

- Tabbed sidebar: **Build** | **Library** | **Session** (from v3 mock)
- Action rail (+ Card, Table, Area, Link)
- Orthogonal edge renderer + v3 card/area components
- Theme switcher includes Slate Focus / Midnight Ops when ready

**M2 — Brief Library** (Library tab):

- PromptCatalog import + staged objects
- Search within brief objects
- Add / Add selected / Place as flow
- Coverage chips: placed vs not placed

**M3 — Agent handoff** (inspector Export tab — slimmed for interview-first):

| Mode | When | Output |
|------|------|--------|
| **Brief → Catalog** | Start of interview | PromptCatalog JSON |
| **Board Cleanup** | Tidying mid-session | DesignBundle JSON |
| **Design → Intent** | Deferred (M7+) | IntentBundle for coding agents |

**M5 — Catalog Wiki** (reading layer):

- Entity browse panel with search + type filters
- Rich entity detail view (structured fields, not flat inspector inputs)
- Lineage upstream/downstream for selected entity
- HTML/Markdown wiki export (static site from board — portfolio + study notes)

**M6 — Interview session** (Session tab):

- Checklist synced to PromptCatalog groups + standard interview spine
- Coverage tracker: requirements → placed → connected
- Debrief export: diagram + catalog pages + gaps

---

## Agent guides (minimal tokens)

Two focused docs — not one bloated prompt:

| Guide | Path | ~Lines | Attached to handoff? |
|-------|------|--------|----------------------|
| Prompt Catalog | [`docs/agent-prompt-catalog.md`](docs/agent-prompt-catalog.md) | ~80 | Brief mode only; no board JSON |
| Intent Handoff | [`docs/agent-intent-handoff.md`](docs/agent-intent-handoff.md) | ~60 | Intent mode; references `contract/schema/` + `vocabulary.json` |

Handoff prompts built by `contract/lib/handoff.mjs`:

```
Brief mode:
  Task: Parse this system-design brief into PromptCatalog JSON. No coordinates.
  Schema: contract/schema/prompt-catalog.schema.json
  Vocabulary: contract/schema/vocabulary.json
  Brief: {user text}

Intent mode:
  Task: Implement EL + modeling. Return code + ImplementationSummary JSON. No layout.
  Schemas: intent-bundle.schema.json, implementation-summary.schema.json
  IntentBundle: {extracted JSON}
```

Optional Cursor skill: [`.cursor/skills/pipeflow-prompt-catalog/SKILL.md`](.cursor/skills/pipeflow-prompt-catalog/SKILL.md)

### Token minimization

| Technique | Savings | Milestone |
|-----------|---------|-----------|
| PromptCatalog / IntentBundle instead of DesignBundle | 40–60% | M1 |
| Strip empty fields + defaults in normalize | 10–15% | M1 |
| Schema refs in prompt, not inline 30-line rules | 500–800 tokens/prompt | M2 |
| Semantic diff patches (JSON Patch) | Avoid full re-serialize | M6 |
| Quick Add as export shorthand | Compact incremental adds | M4 |

---

## Editable when JSON is wrong

Three-layer repair (applies to both Catalog and Summary import):

1. **Validation messages** — object-level errors in `#importErrors` with id + suggested fix
2. **Structured editor** — inspector fields for selected catalog object / binding
3. **Raw JSON sync** — Re-validate & Apply; keep last good state on failure

Forgiving normalizer (shared in `contract/lib/normalize.mjs`):

- Unknown `type` → infer from label
- Missing `details` → `defaultDetails(type)`
- Invalid `edge.kind` → closest match suggestion + optional downgrade
- Duplicate ids → auto-suffix with warning

Escape hatches:

- Export catalog / intent / summary JSON
- Export catalog as Quick Add lines
- Place All + Clean Layout (advanced)

---

## Phased roadmap (interview-first order)

```mermaid
gantt
  title PipeFlow Roadmap — speed beauty catalog
  dateFormat YYYY-MM-DD
  section M0_Design
    UI_v3_port           :m05, 2026-06-10, 10d
    Prompt_and_wiki_mocks :m0a, 2026-06-10, 5d
    Schema_PromptCatalog :m0b, 2026-06-10, 5d
  section M1_Contract
    contract_lib_slim    :m1, after m05, 8d
  section M2_Brief
    Brief_Library        :m2, after m1, 8d
  section M3_Speed
    Placement_polish     :m3, after m2, 5d
    Handoff_brief_only   :m3b, after m3, 3d
  section M4_Express
    Entity_metadata      :m4, after m3b, 6d
    Abstraction_filter   :m4b, after m4, 4d
  section M5_Wiki
    Catalog_Wiki_mode    :m5, after m4b, 10d
  section M6_Session
    Interview_session    :m6, after m5, 6d
  section M7_Deferred
    As_built_loop        :m7, after m6, 14d
```

### M0 — Design & schema (slim)

**Goal:** Lock visual direction + PromptCatalog contract; mock Catalog Wiki before building it.

- [ ] Prompt-kit mocks: brief library, import-repair, placement, brief handoff
- [ ] **New:** `catalog-wiki-entity.html` + `catalog-wiki-browse.html` (OpenMetadata-style read UI)
- [ ] `contract/schema/prompt-catalog.schema.json` + `design-bundle.schema.json` + `vocabulary.json`
- [ ] Defer `implementation-summary.schema.json` to M7
- [ ] Golden fixture: `examples/prompt-catalogs/interview-five-sources.json`

**Exit criteria:** Wiki mocks feel good enough to port; interview fixture validates.

---

### M0.5 — UI v3 production port (highest visual leverage)

**Goal:** Ship the locked canvas and shell before feature sprawl.

- [ ] Port v3 card, area, edge components from [`_canvas-v3-locked.css`](samples/UI_Mock/_canvas-v3-locked.css)
- [ ] Tabbed sidebar: Build / Library / Session
- [ ] Action rail, breadcrumb, orthogonal edges
- [ ] View Switcher chrome in topbar (L2/L3/L4 + lens dropdown); wire L3/L4 to existing interview/docs initially
- [ ] Interview / Catalog presentation toggle in header

**Exit criteria:** Existing boards render in v3 style; no regression on edit/drag/connect.

---

### M1 — Contract foundation (slim)

**Goal:** Validate boards + PromptCatalog; CLI for agent brief intake only.

- [ ] `contract/lib/{normalize,validate,catalog,handoff}.mjs` — **defer** `intent`, `summary`, `diff` to M7
- [ ] `contract/cli/pipeflow.mjs` — `validate`, `catalog validate`, `handoff brief`
- [ ] Migrate [`scripts/board-validation.mjs`](scripts/board-validation.mjs) to re-export contract lib
- [ ] `contract/test.mjs` — board + catalog fixtures, invalid cases

**Exit criteria:** `npm run contract:test` green; all `examples/*.json` still validate.

---

### M2 — Prompt Catalog pipeline

**Goal:** Interview workflow end-to-end — brief → catalog → staged library → place on board.

- [ ] `docs/agent-prompt-catalog.md`
- [ ] `importPromptCatalog()` + `state.promptCatalog` + localStorage persistence
- [ ] `placeCatalogObject()` / `catalogObjectToNode()` with `_catalogId` tracking
- [ ] Brief Library sidebar panel
- [ ] Import mode toggle (Board | Brief Catalog)
- [ ] Catalog inspector + raw JSON repair

**Exit criteria:** Paste interview fixture → see 5 sources grouped → Add 2 sources + consumer → nodes on canvas with correct `details`; board import unchanged.

---

### M3 — Speed polish

**Goal:** Sub-minute board bootstrap from interview brief.

- [ ] Cmd+K: "Add from brief: {object}"
- [ ] Place as flow + Clean Layout in one action
- [ ] Link suggestions from catalog `links[]`
- [ ] `buildBriefHandoffPrompt()` + `docs/agent-prompt-catalog.md`
- [ ] Board Cleanup handoff (existing flow, moved to Export tab)

**Exit criteria:** Brief → import → 5 sources on canvas as a left-to-right flow in under 60 seconds.

---

### M4 — View System + expressiveness

**Goal:** Toggle abstraction and focus lenses on the same board; rich metadata for Catalog Wiki.

**View System (core):**

- [ ] `src/data/view-rules.js` — lens definitions, L2/L3/L4 visibility rules
- [ ] `state.ui.view` + topbar View Switcher (L2/L3/L4, lens dropdown, trace-from-selection)
- [ ] Render: `is-dimmed` / `is-emphasized` classes on nodes and edges; lens-aware edge opacity
- [ ] Keyboard: `1`/`2`/`3` abstraction; Cmd+K lens commands
- [ ] Migrate `interview`/`docs` toggle → L3/L4 preset (backward compatible)
- [ ] Lens-aware nudges: "SLA lens: 2 serve cards missing refreshSla"
- [ ] Optional `board.abstractionDefault` in DesignBundle metadata

**Structured metadata (supports L4 + Catalog Wiki):**

- [ ] Optional `tags[]` and `tier` on nodes — OM-style
- [ ] Table column editor → wiki + L4 on-card preview as schema table
- [ ] Policy card type or expanded `contract.objectKind` per [findings/05](findings/05-pipeflow-product-recommendations.md)
- [ ] Publish-gate interview template spine

**Exit criteria:** Same board toggles L2→L4 without data loss; Lineage lens highlights CDC path on `clickstream-event-analytics.json`; SLA lens dims unrelated cards.

---

### M5 — Catalog Wiki mode

**Goal:** The board becomes a browsable local data catalog — the "wow" read experience.

- [ ] **Browse view:** searchable entity list, filters by type/platform/layer/domain
- [ ] **Entity page:** header (owner, tier, tags), properties, schema table, notes
- [ ] **Lineage panel:** upstream/downstream from edges + relationships
- [ ] **Glossary section:** aggregate `catalog` cards + glossary terms
- [ ] **Wiki export:** static HTML or Markdown site from board (study notes, portfolio)
- [ ] Click entity in browse → highlight on canvas (bi-directional navigation)

**Exit criteria:** Open `clickstream-event-analytics.json` → Catalog mode → browse 20+ entities → open `evt_stg` page with columns + lineage without touching inspector forms.

---

### M6 — Interview session mode

**Goal:** Practice loop with feedback, not just drawing.

- [ ] Session tab: timer, phase prompts, checklist
- [ ] Coverage tracker: catalog requirements vs placed vs connected
- [ ] Question packs: `examples/prompt-catalogs/*.json` as loadable practice briefs
- [ ] Debrief export: Mermaid + entity pages + gap list ("no quarantine path")

**Exit criteria:** Run a 45-min mock session from a question pack; debrief shows 3+ actionable gaps.

---

### M7 — As-built loop (deferred)

Only if you start handing designs to coding agents:

- IntentBundle extract/merge, ImplementationSummary import
- Design / As-built toggle, artifact chips
- `docs/agent-intent-handoff.md`

---

### M8 — Optional integrations

- JSON Patch, compact wire format, MCP wrapper
- Read-only dbt/Airflow parsers to suggest summaries
- No drift CI unless requested

---

## Testing matrix

| Test | Milestone | Purpose |
|------|-----------|---------|
| All `examples/*.json` pass DesignBundle schema | M1 | No regression |
| `interview-five-sources.json` passes PromptCatalog schema | M1 | Catalog fixture |
| Intent round-trip: `extract(merge(intent)) ≈ intent` | M1 | Layout/semantic separation |
| Catalog → place → node has `_catalogId` + valid details | M2 | Placement conversion |
| Intent output token bounds on golden boards | M1 | Token budget guard |
| Invalid fixtures produce actionable errors | M1 | Agent/debug UX |
| Semantic diff: layout-only change → empty diff | M1 | Diff correctness |
| Summary binding with bad `nodeId` → clear error | M5 | As-built validation |
| Generator scripts emit valid bundles | M1 | CI gate |

---

## Key files

| File | Milestone | Role |
|------|-----------|------|
| `contract/schema/*.json` | M0 | Artifact contracts |
| `contract/lib/*.mjs` | M1 | Canonical normalize/validate |
| `contract/cli/pipeflow.mjs` | M1 | Agent + CI interface |
| `contract/test.mjs` | M1 | Contract test suite |
| `examples/prompt-catalogs/*.json` | M0 | Catalog golden fixtures |
| `docs/agent-prompt-catalog.md` | M2 | Brief handoff guide |
| `docs/agent-intent-handoff.md` | M3 | Implementation handoff guide |
| `samples/prompt-kit/*.html` | M0 | UI mocks |
| `src/app/app.js` | M2–M5 | Import, place, handoff, as-built |
| `src/index.template.html` | M2–M5 | Brief Library, unified handoff, summary import |
| `src/styles/app.css` | M2–M5 | Library list, as-built chips |
| `scripts/board-validation.mjs` | M1 | Re-export contract lib |
| `scripts/build.mjs` | M1 | Optional thin validator bundle for browser |

---

## Success criteria (interview + catalog first)

### Speed (P0)

1. Blank board → 5-source pipeline sketch via Quick Add or Brief Library in under 2 minutes
2. Clean Layout produces readable left-to-right v3 diagram without manual positioning
3. Cmd+K and keyboard shortcuts cover 80% of actions during a mock interview

### Views (P0)

4. L2/L3/L4 toggle on canvas changes visible detail without editing JSON
5. At least 4 focus lenses (Lineage, SLA, Quality, Failure) dim non-relevant nodes/edges
6. Trace-from-selection highlights upstream path in one click
7. View state persists across reload; `interview`/`docs` maps cleanly to L3/L4

### Expressiveness (P0)

8. Table cards show grain, PK, tests in Catalog Wiki as structured schema — not a textarea wall
9. L4 on-card + entity page show full detail; L2 shows area spine only
10. Relationships visible in lineage panel and Lineage lens (owns, monitors, contracts)

### Beauty (P0)

11. v3 orthogonal edges + rail cards ship in production; lens emphasis uses halo/glow — not a separate ugly mode
12. Catalog Wiki entity pages feel comparable to reading a DataHub/OpenMetadata dataset page (locally, from your JSON)

### Interview practice (P0)

13. Question pack → Brief Library → place → **start L2, deep-dive to L4** during mock
14. Session checklist + coverage tracker; SLA lens verifies requirements before debrief

### Platform invariants

11. Full board import/export unchanged
12. HTML app never generates or executes pipeline code

### Deferred (M7+)

13. Intent handoff + ImplementationSummary as-built overlay

---

## Positioning (for README)

> **Duckle** designs and **runs** pipelines. **PipeFlow** is a local-first **design canvas and data catalog** for system design interviews — sketch fast on a beautiful board, then browse what you built like an OpenMetadata wiki. Parse interview briefs into a staged object library, place what you need, and export rich documentation. Never generates or executes code.

---

## Superseded plan notes

This roadmap **supersedes the phased sections** of the two source plans but preserves their intent:

- **Prompt Catalog Import** phases 1–4 → M0, M2, M4
- **Agent Contract Layer** phases 1–3 → M1, M3, M5, M6

Keep the original plan files as design history; track execution against this unified plan.
