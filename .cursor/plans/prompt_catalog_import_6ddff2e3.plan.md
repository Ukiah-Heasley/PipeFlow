---
name: Prompt Catalog Import
overview: Introduce a new "Prompt Catalog" JSON contract—separate from full board JSON—that AI agents populate from interview briefs. Import stages objects into a sidebar library; users selectively place Nodes/Areas via a picker UI. Deliver mockups, dual-side validation, a minimal-token agent guide, and an editable repair workflow.
todos:
  - id: contract-validation
    content: Define Prompt Catalog schema in src/data/prompt-catalog-validation.js + golden fixtures in examples/prompt-catalogs/
    status: pending
  - id: ui-mockups
    content: Create 4 static HTML mocks in samples/prompt-kit/ (library, import-repair, placement, handoff-v2)
    status: pending
  - id: agent-guide
    content: Write docs/agent-prompt-catalog.md with minimal-token rules and interview golden example
    status: pending
  - id: import-place-flow
    content: Implement importPromptCatalog(), staged state, and placeCatalogObject() in app.js
    status: pending
  - id: brief-library-ui
    content: Add Brief Library sidebar panel, import mode toggle, and buildBriefHandoffPrompt()
    status: pending
  - id: repair-editing
    content: Add catalog inspector editing, raw JSON re-validate, and Quick Add export escape hatch
    status: pending
isProject: false
---

# Prompt Catalog: AI Brief → Staged Objects → Selective Board Placement

## Problem and opportunity

Today, [`buildHandoffPrompt()`](src/app/app.js) asks agents for **full board JSON** (coordinates, edges, layout) and [`importBoardJson()`](src/app/app.js) **replaces the entire canvas**. That is the wrong shape for the interview workflow you described:

> Interviewer gives 5 sources + SLA requirements + a consumer → you want **definitions you can cherry-pick onto the board**, not a pre-rendered diagram.

PipeFlow already has adjacent primitives to build on:

- **Quick Add** — expressive text syntax for placing nodes/flows ([`parseFlowLine`](src/app/app.js))
- **Save Pattern** — relative-position component snapshots ([`saveSelectedComponentPattern`](src/app/app.js))
- **Interview Templates** — pre-built area spines ([`interview-templates.js`](src/data/interview-templates.js))
- **AI Handoff** — clipboard prompt + import panel ([`index.template.html`](src/index.template.html))

The gap is a **staging layer** between agent output and canvas placement, with a **smaller contract** than schema v2 boards.

---

## Two brainstormed approaches

### Idea A — Prompt Catalog (recommended)

A new document kind: `kind: "promptCatalog"` with **object definitions only** (no `x`/`y`, optional suggested `links` and `areas`).

```mermaid
flowchart LR
  brief[InterviewBrief_text] --> agent[ExternalAgent]
  agent --> catalogJSON[PromptCatalog_JSON]
  catalogJSON --> import[importPromptCatalog]
  import --> library[SidebarLibrary_state]
  library --> picker[QuickPick_UI]
  picker --> place[placeOnCanvas]
  place --> board[ExistingBoard_state]
```

**Why this fits best**

- Matches your goal: import **instantiates definitions**, not a rendered board
- Reuses existing node `type` + `details` vocabulary from [`validation.js`](src/data/validation.js) and [`defaultDetails()`](src/app/app.js)
- SLA/requirements can live as first-class `requirements[]` without forcing layout
- Contract can be ~10× smaller than board JSON for agents (no coordinates, no edge IDs, no nested `boards` unless user later promotes)

**Interview example output (conceptual)**

```json
{
  "schemaVersion": 1,
  "kind": "promptCatalog",
  "title": "Daily Revenue Dashboard — Interview Brief",
  "brief": "5 sources, 8am SLA, Looker consumer",
  "groups": [
    { "id": "sources", "label": "Data Sources", "objectIds": ["src_orders", "src_events", "src_billing", "src_crm", "src_files"] },
    { "id": "consumer", "label": "Consumer", "objectIds": ["serve_looker"] },
    { "id": "slas", "label": "SLA Requirements", "objectIds": ["req_8am"] }
  ],
  "objects": [
    {
      "id": "src_orders",
      "label": "Orders PostgreSQL",
      "type": "source",
      "notes": "50GB/day, CDC-capable replica",
      "details": { "platform": "postgres", "objectKind": "replica", "freshness": "near-real-time", "volume": "50GB/day" }
    }
  ],
  "areas": [
    { "id": "area_sources", "label": "Source Systems", "type": "area", "notes": "", "details": { "boundaryKind": "source", "scope": "domain" } }
  ],
  "links": [
    { "from": "src_orders", "to": "serve_looker", "kind": "batch", "label": "daily extract", "optional": true }
  ],
  "requirements": [
    { "id": "req_8am", "text": "Dashboard ready by 8:00 AM ET", "appliesTo": ["serve_looker"], "severity": "hard" }
  ]
}
```

---

### Idea B — Quick Add Manifest (lighter alternative)

Agent outputs a **manifest of Quick Add lines** plus a tiny metadata sidecar:

```json
{
  "schemaVersion": 1,
  "kind": "quickAddManifest",
  "title": "Revenue Dashboard Brief",
  "lines": [
    "Orders PostgreSQL[source|postgres|replica]",
    "Product Events[Kafka topic][source|kafka|topic]",
    "Looker Dashboard[serve|looker|dashboard]"
  ],
  "requirements": [{ "text": "8am SLA", "appliesToLine": 2 }]
}
```

**Pros:** Minimal new code — reuse [`quickAdd`](src/app/app.js) parser directly; smallest agent prompt.

**Cons:** Weak structure for SLAs, nested `details`, areas, and relationships; harder to validate richly; editing malformed syntax is painful.

**Recommendation:** Ship Idea A as the primary contract. Optionally **derive** Quick Add lines from catalog objects for power users (`catalogToQuickAddLine(object)`), giving you Idea B as an export/view—not the source of truth.

---

## 1. UI designs with mockups

Create static HTML mocks under [`samples/prompt-kit/`](samples/prompt-kit/) using the same pattern as [`samples/themes/_shared-mock.css`](samples/themes/_shared-mock.css) — no JS, theme tokens from Campus Paper.

### Mock A — Brief Library sidebar (`brief-library.html`)

New left-sidebar panel **above or beside Quick Add**:

| Element | Behavior |
|---------|----------|
| Brief title + source prompt echo | Read-only header from `catalog.title` / `catalog.brief` |
| Group sections | Collapsible: Sources, Consumer, SLAs, Suggested Areas |
| Object row | Type-color swatch, label, platform chip, checkbox, **Add** button |
| Bulk actions | "Add selected", "Add group", "Clear library" |
| Empty state | "Paste catalog JSON or build agent prompt" |

Visual reference: reuse `.starter-card`, `.pill`, `.card-legend-swatch` patterns from [`app.css`](src/styles/app.css).

### Mock B — Import + validation panel (`import-repair.html`)

Right-inspector flow (extends current Import section):

- Toggle: **Import Board** vs **Import Brief Catalog**
- Textarea for catalog JSON
- Validation result list: errors with line/object id + "Jump to object" link
- **Repair mode**: split view — raw JSON left, friendly object cards right

### Mock C — Placement picker (`place-from-brief.html`)

Canvas overlay when adding from library:

- Ghost preview at cursor / last click position
- Optional **parent area** dropdown (from catalog `areas` or existing board areas)
- Toggle: "Also add suggested links to existing nodes"
- Placement modes: single card, into area, or mini-flow (selected objects chained left-to-right)

### Mock D — Agent handoff refresh (`agent-handoff-v2.html`)

Replace/extend current AI Handoff section mock:

- **Brief mode** (default for interviews): "Parse this prompt into a Prompt Catalog JSON. Do not include coordinates."
- **Board mode** (existing): full board cleanup
- Copy prompt button + example brief textarea

Link all mocks from [`samples/themes/index.html`](samples/themes/index.html).

---

## 2. Contract enforced on both sides

### New schema module

Add [`src/data/prompt-catalog-validation.js`](src/data/prompt-catalog-validation.js) (parallel to [`validation.js`](src/data/validation.js)):

**Required top-level**

- `schemaVersion: 1`
- `kind: "promptCatalog"`
- `title: string`
- `objects: CatalogObject[]` (min 1)

**CatalogObject** — subset of board Node:

- Required: `id`, `label`, `type` (reuse `nodeTypes` from validation)
- Optional: `notes`, `details` (validated via shared `defaultDetails` normalization)
- Forbidden on import: `x`, `y`, `width`, `height` (reject or strip with warning)

**Optional sections**

- `groups[]` — `{ id, label, objectIds[] }` for UI organization
- `areas[]` — same shape as objects but `type: "area"` only
- `links[]` — `{ from, to, kind, label?, optional? }` — validated against `edgeKinds`, endpoints must exist in `objects` + `areas`
- `requirements[]` — `{ id, text, appliesTo[], severity? }`

**Shared enforcement**

| Side | Location | What runs |
|------|----------|-----------|
| Import (browser) | `importPromptCatalog()` in [`app.js`](src/app/app.js) | parse → normalize → `validatePromptCatalog()` |
| Generation (agent) | [`docs/agent-prompt-catalog.md`](docs/agent-prompt-catalog.md) | rules + 2 golden examples |
| CI | [`scripts/test.mjs`](scripts/test.mjs) | validate `examples/prompt-catalogs/*.json` fixtures |
| Optional | [`schemas/prompt-catalog.schema.json`](schemas/prompt-catalog.schema.json) | JSON Schema for external tooling / IDE |

**Placement conversion** (catalog → board node):

```javascript
function catalogObjectToNode(obj, { x, y, parentId }) {
  return normalizeNode({
    id: uid(obj.type),           // new board id; preserve catalog id in details._catalogId
    label: obj.label,
    type: obj.type,
    notes: obj.notes || "",
    x, y,
    parentId: parentId || "",
    details: { ...obj.details, _catalogId: obj.id }
  });
}
```

Keep **board import** and **catalog import** as separate code paths to avoid accidentally replacing the canvas.

---

## 3. Minimal-token agent guide

Add [`docs/agent-prompt-catalog.md`](docs/agent-prompt-catalog.md) — designed to paste into any agent with **no current board JSON attached**.

**Structure (~80 lines, not ~500)**

1. One-paragraph role: "Convert a system-design brief into PipeFlow Prompt Catalog JSON"
2. Output rules: JSON only, `kind: "promptCatalog"`, no coordinates
3. Compact type vocabulary table (14 node types + common `details` fields per type)
4. Grouping convention: always create `groups` for sources / ingest / consumer / governance / SLAs when present in brief
5. Two golden examples:
   - **Interview brief** (5 sources + SLA + consumer) — your primary use case
   - **Minimal brief** (2 sources + 1 dashboard)
6. Common mistakes list: don't invent tools not in brief, don't output board `edges` array, use stable snake_case ids

**Handoff builder in app**

New `buildBriefHandoffPrompt()` alongside existing `buildHandoffPrompt()`:

- Input: user pastes interview question into `#briefInstruction` (new textarea)
- Output: instruction + link to guide + "Return only Prompt Catalog JSON"
- Does **not** append `toBoardJson()` — saves tokens

Optional: ship as a Cursor skill at [`.cursor/skills/pipeflow-prompt-catalog/SKILL.md`](.cursor/skills/pipeflow-prompt-catalog/SKILL.md) for repeatable agent sessions.

---

## 4. Generic, easily editable when JSON is wrong

### Staged state, not destructive import

```javascript
state.promptCatalog = null;  // { catalog, placedIds: Set, editedAt }
```

- Import writes to `state.promptCatalog`, persists to `localStorage` key `pipeflowPromptCatalog`
- Canvas unchanged until user clicks Add
- Track `placedIds` to show checkmarks / "already on board"

### Repair UX (three layers)

1. **Validation messages** — object-level errors in `#importErrors` (existing pattern)
2. **Catalog editor** — inspector panel when library active: edit selected object's label/notes/details via existing `renderEditor` field helpers
3. **Raw JSON sync** — "Edit catalog JSON" textarea with **Re-validate & Apply** button; on failure, keep last good catalog in memory

### Forgiving normalizer

- Unknown `type` → infer from label (reuse board import inference)
- Missing `details` → `defaultDetails(type)`
- Unknown `edge.kind` → suggest closest + downgrade link to `optional: true` with warning
- Duplicate ids → auto-suffix `__2` with warning

### Escape hatches

- **Export catalog** — copy/download current (possibly user-edited) catalog JSON
- **Export as Quick Add** — generate lines for manual paste into Quick Add
- **Promote to board** — advanced: "Place all + Clean Layout" for users who want full auto-layout after review

---

## Implementation phases

### Phase 1 — Contract + fixtures (no UI)

- `prompt-catalog-validation.js` + 2 example fixtures in `examples/prompt-catalogs/`
- `importPromptCatalog()` stub + unit tests in `scripts/test.mjs`
- Agent guide markdown

### Phase 2 — Static mockups

- 4 HTML mocks in `samples/prompt-kit/`
- Index link + README with porting notes

### Phase 3 — Brief Library UI

- Sidebar panel, import toggle, validation display
- Single-object and bulk placement
- `buildBriefHandoffPrompt()`

### Phase 4 — Polish

- Cmd+K actions: "Add from brief: {object}"
- Link suggestions on place
- Catalog inspector editing + raw JSON repair

---

## Key files to touch

| File | Change |
|------|--------|
| [`src/data/prompt-catalog-validation.js`](src/data/prompt-catalog-validation.js) | New contract + validator |
| [`src/app/app.js`](src/app/app.js) | `importPromptCatalog`, `placeCatalogObject`, state, handoff |
| [`src/index.template.html`](src/index.template.html) | Brief Library panel, import mode toggle |
| [`src/styles/app.css`](src/styles/app.css) | Library list, placement overlay |
| [`docs/agent-prompt-catalog.md`](docs/agent-prompt-catalog.md) | Agent guide |
| [`examples/prompt-catalogs/interview-five-sources.json`](examples/prompt-catalogs/interview-five-sources.json) | Golden fixture |
| [`samples/prompt-kit/*.html`](samples/prompt-kit/) | UI mockups |
| [`scripts/test.mjs`](scripts/test.mjs) | CI validation for catalog fixtures |

---

## Success criteria for your interview workflow

1. Paste interview question → copy brief handoff prompt → agent returns catalog JSON (~2–5KB, not 50KB board)
2. Import catalog → see 5 sources, 1 consumer, SLA requirements grouped in sidebar
3. Select 2 sources + consumer → Add → nodes appear on canvas with correct `details` (platform, freshness, SLA fields)
4. Fix a wrong platform in catalog inspector → re-place without re-running agent
5. Existing full board import/export unchanged
