# PipeFlow UI, AI, and Quality Roadmap

This roadmap turns the current design discussion into four implementation tracks. The north star is explicit: PipeFlow should document rich, real data-system complexity without becoming a simplified diagram toy. The UI should make dense information legible through craft, semantic color, visibility controls, and focus states. AI-first work should primarily happen through a generator/skill that produces importable JSON, not through new in-app AI surfaces.

## Current State As Of V1 Release Readiness

The schema/generator baseline from the original findings has landed: expanded edge kinds, store layer vocabulary, `serve.report`, validation suggestions, `board-factory.mjs`, `generate:examples`, and interview templates are present. The V0.3 readability work is also complete: display controls, optional label priority, inspector identity grouping, explicit detail-board pattern insertion, safer import review, and debug-gated performance instrumentation.

V1 readiness is now focused on practical release packaging: portable HTML + JSON bundle export for other repos, compact AI handoff for lower-token cleanup workflows, release docs/version cleanup, and small typography polish. Deeper modeling semantics, route/label collision work, lenses, and broad module refactors remain later work.

## Product Principles

- Preserve rich cards. Schemas, ownership, tests, schedules, freshness, contracts, failure modes, SLAs, and semantic definitions are the product, not clutter to delete.
- Make unlabeled edges excellent. Labels are optional user-authored annotations; routing, direction, color, and topology should carry meaning without requiring text on every connector.
- Use color as meaning. Role rails, area tints, edge classes, badge states, and selection color should be consistent enough that users can scan large boards quickly.
- Add visibility controls instead of dumbing down. Users should be able to switch between dense documentation, working design, and presentation/read modes.
- Keep default behavior lightweight. Detail boards should exist when users create or add them, not because opening a card silently seeds a large template.
- Make AI generation cheap and consistent outside the UI. Agents should produce sparse, valid board JSON with defaults inferred by PipeFlow where possible, then users can paste it into the existing Import JSON flow.

## Track 1: Canvas Clarity

### Goals

- Improve edges, areas, label handling, and right sizing of cards.
- Keep dense documentation available by default, but make busy layers controllable.
- Make the canvas look excellent before labels are added.

### Mockups

- Review `samples/UI_Mock/07-canvas-density-controls.html`.
- Pick edge style, area treatment, density controls, and card sizing behavior before touching production code.

### Phase 1A: Edge Craft

Implementation areas:

- `src/app/app.js`
  - `movementRoutePoints`
  - `semanticRoutePoints`
  - `edgeRoute`
  - `renderEdges`
- `src/styles/canvas-v3.css`

Plan:

1. Replace sharp miter elbows with rounded orthogonal routing.
   - Use `stroke-linecap: round` and `stroke-linejoin: round` as a quick win.
   - Then add a helper that converts orthogonal point lists into a single rounded SVG path where practical.
   - Preserve line gaps under labels.

2. Make routes lane-aware.
   - Avoid fixed `busY` offsets.
   - Pick lanes based on card bounds and available space.
   - Add deterministic per-edge lane offsets for parallel or nearby paths.
   - Prefer direct routes for simple adjacent cards.

3. Separate movement, semantic, control, and quality edges visually.
   - Movement: primary blue, medium weight, directional arrow.
   - Semantic/control: muted, lighter weight, quieter route.
   - Quality gate or blocking relationships: warning/focus accent, but only when important or selected.
   - Selected path: stronger stroke, glow, and neighborhood dimming.

4. Make unlabeled edges feel intentional.
   - Maintain direction markers, consistent anchors, and smooth routes.
   - Avoid placing tiny default text on every edge.
   - Edge labels should be annotations, not structural requirements.

Acceptance criteria:

- A dense board can be read from left to right without edge labels.
- Selected edge paths are unmistakable.
- Unselected semantic/control edges do not dominate the canvas.
- No obvious jagged right-angle clutter at normal zoom.

### Phase 1B: Label Handling

Plan:

1. Treat labels as collision-aware annotations.
   - Compute label candidates per route.
   - Reject positions intersecting cards with 8-12 px padding.
   - Reject positions intersecting already-placed labels with 6-8 px padding.
   - Prefer horizontal segments, then slight above/below offsets, then quarter positions.

2. Render labels after routes.
   - Refactor `renderEdges()` into route collection, collision resolution, and final render phases.
   - Selected edge label wins priority.
   - Long labels get wider halos and optional truncation at low zoom.

3. Add label visibility controls.
   - Show all labels.
   - Important labels only.
   - Selected/hover labels only.
   - Hide labels.

4. Add edge label priority.
   - Per edge: `none`, `normal`, `important`.
   - Important labels stay visible in Balanced/Presentation modes when they explain a critical handoff.
   - Normal labels obey the global display setting.
   - Unlabeled edges remain first-class and should never look unfinished.

Acceptance criteria:

- Labels avoid cards and each other whenever reasonable.
- If users add many labels, the board degrades gracefully.
- Label halos remain soft and readable across themes.
- Users can intentionally keep a few important labels visible without turning every edge label on.

### Phase 1C: Areas

Plan:

1. Make area containers quieter at overview scale.
   - Keep semantic tints and rails.
   - Hide resize handles until hover/selected.
   - Reduce visual weight of area rails when area is not active.
   - Keep area title and classification visible.

2. Add area visibility toggles.
   - Area tint on/off.
   - Area rails on/off.
   - Area labels only.
   - Area lock state.

3. Improve area/card relationships.
   - Child card rail can inherit or blend with parent area rail.
   - Preserve card role color even when inside an area.
   - Avoid area color overpowering card role color.

Acceptance criteria:

- Areas help large boards scan by stage/domain/platform without looking like stacked translucent boxes.
- Resize affordances stop appearing as visual noise.

### Phase 1D: Card Sizing and Density

Plan:

1. Do not collapse rich cards by default.
   - Improve row clipping, typography, and internal hierarchy.
   - Keep rich fields available on-card.

2. Add density controls.
   - Full documentation.
   - Balanced.
   - Presentation.
   - Custom toggles for badges, schema rows, metadata rows, tests, and mini facts.

3. Add smart right-sizing.
   - Manual presets stay available.
   - Add "fit content", "fit selected", and "normalize selected type" actions.
   - Cap overly tall cards with internal fade/scroll only where necessary.

Acceptance criteria:

- Dense cards feel intentionally designed, not cramped.
- Overview boards can remain rich without every card becoming unreadable at normal zoom.

## Track 2: App Aesthetics and Usability

### Goals

- Improve the entire working experience, not just the canvas.
- Make the Inspector faster for data-system authoring.
- Keep color, hierarchy, and interaction language consistent.

### Mockups

- Review `samples/UI_Mock/08-inspector-ai-first.html`.
- This mock covers Inspector grouping, field ordering, visibility toggles, and faster access to rich documentation fields. The filename is historical; it should not imply an in-Inspector AI product surface.

### Phase 2A: Inspector Reorganization

Implementation areas:

- `src/index.template.html`
- `src/app/app.js`
  - `renderEditor`
  - `renderIdentityEditor`
  - `renderDetailsEditor`
  - `detailFields`
  - `classificationDetailFields`
- `src/styles/app.css`

Plan:

1. Put identity fields first and make them fast.
   - For areas: Boundary kind, Platform, Scope, Owner.
   - For cards: Role, Platform, Object kind, Owner where relevant.
   - Use compact grouped sections instead of a long undifferentiated stack.

2. Sort and group fields by task.
   - Identity: role, boundary/platform/scope/object kind.
   - Documentation: notes, owner, freshness/SLA, criticality.
   - Technical fields: schedule, retry, idempotency, partitioning, materialization.
   - Table schema: grain, keys, timestamps, tests, columns.
   - Advanced: dimensions, resize, IDs, raw JSON.

3. Add search or quick jump.
   - Inspector field search for "owner", "scope", "sla", "platform", etc.
   - Sticky selected-object header with object type, color rail, and ID copy.

4. Fix the area identity pain point.
   - Boundary / Platform / Scope should be visible immediately for an area.
   - Use a two-column compact layout for those selects when width allows.

Acceptance criteria:

- Selecting an area makes Boundary, Platform, Scope findable within one glance.
- Selecting a table makes schema and tests easy to reach without losing identity fields.
- No field grouping requires the user to remember implementation vocabulary.

### Phase 2B: Visibility and Focus Controls

Plan:

1. Add a canvas display menu near zoom controls.
   - Labels.
   - Semantic/control edges.
   - Area tint/rails.
   - Card detail density.
   - Presentation mode.
   - Saved board display presets: Full Docs, Working, Presentation, Debug.

2. Add selected-neighborhood focus.
   - On selection, show immediate upstream/downstream plus related area.
   - Dim unrelated edges/cards more strongly.
   - Provide a "pin focus" option.

3. Improve edge editing.
   - Edge Inspector should show from/to object names.
   - Anchor side controls should be visual enough to understand quickly.
   - Label field should be clearly optional.
   - Add label priority controls: none, normal, important.

Acceptance criteria:

- Dense boards can be scanned without deleting information.
- Users can switch from "document everything" to "present the flow" in seconds.

### Phase 2C: Complexity Lenses

Plan:

1. Add board-level lenses.
   - Data Flow.
   - Quality.
   - Ownership.
   - Serving.
   - Ops.
   - Security/Governance later if the board vocabulary supports it well.

2. Lenses should emphasize, not delete.
   - Highlight relevant card roles, area types, edge kinds, labels, and badges.
   - Quiet unrelated elements with opacity and reduced label visibility.
   - Preserve the full board context so users do not lose orientation.

3. Make lenses semantic-color aware.
   - Data Flow emphasizes movement edges and storage/transform cards.
   - Quality emphasizes tests, monitors, gates, freshness, severity, and blocking paths.
   - Ownership emphasizes owner badges, areas, contracts, catalogs, and responsibility relationships.
   - Serving emphasizes metrics, marts, dashboards, consumers, and SLAs.
   - Ops emphasizes schedules, retries, failure modes, alerts, backfills, and incidents.

4. Add a clickable semantic legend.
   - Show role colors, edge classes, and area tint meanings.
   - Clicking a legend item temporarily highlights that class.
   - Keep it collapsible so it does not compete with the canvas.

Acceptance criteria:

- The same rich board can answer different questions without duplicating diagrams.
- Color becomes a navigational tool, not just decoration.
- Users can quickly find quality, ownership, serving, or ops concerns in large systems.

### Phase 2D: Inspector Pins and Faster Editing

Plan:

1. Add pinned fields.
   - Users can pin fields such as Owner, Platform, Scope, Freshness, SLA, Gate, Severity, or Schedule.
   - Pinned fields appear near the top for every object where they apply.
   - Pins should be local UI preference, not board schema data.

2. Improve edge Inspector controls.
   - Show clear `From` and `To` object names.
   - Use visual anchor-side buttons for left, right, top, bottom instead of dropdown-only controls.
   - Make label text read as an optional annotation.

3. Keep object identity always visible.
   - Sticky header with role/area color rail, label, type, and copyable ID.
   - Area identity fields remain first-class: Boundary, Platform, Scope, Owner.

Acceptance criteria:

- Frequently edited fields become one-click reachable.
- Edge editing feels visual and understandable.
- Area metadata stops feeling buried.

## Track 3: AI-First Board Generation

### Goals

- Let a user describe a data system to an agent and receive rich, valid PipeFlow board JSON using minimal tokens.
- Keep outputs consistent with PipeFlow design and data-system best practices.
- Make generated boards useful immediately, not just syntactically valid.
- Keep this out of the primary product UI for now. The workflow is: describe board to agent -> agent/generator returns JSON -> user pastes JSON into Import.

### Artifacts

- Draft skill: `docs/skills/pipeflow-board-json/SKILL.md`
- Future generator/helper candidate: `scripts/pipeflow_generate_board.py` or a small JS module. Do not build a dedicated AI UI until the generator workflow proves itself.

### Phase 3A: Sparse App-Compatible JSON

Current import behavior already normalizes missing optional fields in `normalizeBoard()`. Use that immediately.

Plan:

1. Teach agents to output sparse JSON.
   - Include `schemaVersion`, `title`, `nodes`, `edges`, `relationships`, and `boards`.
   - For nodes, include only meaningful fields plus `id`, `label`, `type`, `x`, `y`, and key dimensions when needed.
   - Omit empty strings.
   - Omit default edge direction unless non-forward.
   - Put rich information in `details` only when it adds meaning.

2. Prefer compact detail values.
   - Use concise field values: `daily`, `fail critical`, `owner team`, `merge on updated_at`.
   - Avoid prose paragraphs inside fields unless notes need it.

3. Use consistent IDs.
   - Short semantic IDs: `src_pg`, `ing_airflow`, `raw_orders`, `dbt_proj`, `fct_revenue`.
   - Stable enough for edges and relationships.

4. Generate layout intentionally.
   - Areas first, left-to-right stages.
   - Cards within area bounds.
   - Keep enough whitespace for edges.
   - Use unlabeled edges for obvious movement; label only important transformations.

Acceptance criteria:

- Generated JSON imports without repair.
- Token count is meaningfully lower than full exported JSON.
- Boards retain rich data-system semantics.

### Phase 3B: Generator Object / Helper

Plan:

1. Define a tiny authoring object that is cheap for agents to produce.
   - It can be Python-friendly, JSON-friendly, or JS-friendly.
   - It should reduce repeated keys while still expanding to canonical PipeFlow JSON.
   - Example conceptual shape: `areas`, `cards`, `edges`, `rels`, with short semantic IDs and defaults.

2. Add a generator/helper that expands the compact object to canonical JSON.
   - Candidate: `scripts/pipeflow_generate_board.py`.
   - Alternative: `src/data/compact-board.js` if we want browser-side import support later.
   - The helper should fill defaults, normalize types/details, lay out stages, and emit app-compatible JSON.

3. Validate generator output with existing board validation.
   - Generated output should be paste-ready for the current Import JSON screen.
   - No dedicated AI import tab is required for this phase.

4. Keep compact dialect optional.
   - The app should continue to store and export canonical JSON.
   - Agents can still output sparse canonical JSON directly when that is simpler.

Acceptance criteria:

- Agents can use compact form for very large boards.
- The app still stores and exports canonical JSON.
- The user can paste generated JSON into the current Import screen.

### Phase 3C: Skill and Prompt Workflow

Plan:

1. Finalize and install the PipeFlow board JSON skill after review.
2. Add examples:
   - Daily SaaS ELT.
   - CDC warehouse to dbt marts.
   - Streaming/lakehouse.
   - Governance/observability overlay.
3. Create a reusable prompt/generator contract that includes:
   - User intent.
   - Optional current board context if editing.
   - Generation rules.
   - Valid edge/type vocabulary.
   - Output format rules.
   - Instruction to return only sparse canonical JSON or the compact generator object, depending on the requested mode.

Acceptance criteria:

- Agent-generated boards are consistent across runs.
- Rich fields are populated without wasting tokens on empty defaults.
- The skill nudges agents toward good data-system modeling.

### Phase 3D: Import JSON Review

Plan:

1. Keep generation outside the primary UI.
   - Users describe a board to an agent or generator.
   - The agent/generator returns sparse canonical JSON.
   - Users paste the result into the existing Import JSON flow.

2. Improve the Import JSON screen.
   - Validate before import.
   - Show title, node count, edge count, relationship count, and detail board count.
   - Show unresolved references, invalid types, orphan detail boards, and duplicate IDs with actionable messages.
   - Preview whether the import will replace the current board.

3. Add optional repair affordances later.
   - Copy validation errors.
   - Copy a repair prompt for the external agent.
   - Do not add a chat/generation surface in this phase.

Acceptance criteria:

- External AI/generator output is easy to trust before importing.
- Bad JSON fails clearly without damaging the current board.
- The UI supports AI-generated JSON without becoming an AI-first chat product.

## Track 4: Code Quality, Performance, and Tech Debt

### Goals

- Review performance and old code.
- Remove automatic default detail board scaffolding.
- Keep starter patterns as explicit addable assets.

### Phase 4A: Remove Default Detail Board Auto-Scaffolding

Implementation areas:

- `src/app/app.js`
  - `enterDetailBoard`
  - `boardForDetailOwner`
  - `scaffoldAreaDetail`
  - `areaDetailTemplate`
  - `shouldShowDetailEditor`
- `src/index.template.html`
  - Starter/detail pattern controls
- `src/data/starters.js`

Plan:

1. Stop auto-populating detail boards when opening a detail-capable object.
   - Keep nested boards as a concept.
   - Opening an empty detail board should show an empty board with suggestions.
   - Suggestions should be explicit actions: Add warehouse detail pattern, Add Airflow DAG pattern, Add quality pattern, etc.
   - Suggestions should be contextual but user-triggered, never automatic scaffolding.

2. Keep starter/detail patterns as insertable templates.
   - Detail templates should move from implicit `scaffoldAreaDetail()` behavior to user-triggered actions.
   - Users can add them to any board, not only a matching auto-detected area.
   - Empty detail boards should expose the same patterns in-canvas and in the Tools panel.

3. Preserve existing imported boards.
   - Do not delete existing `boards` data.
   - Only change future default behavior.

Acceptance criteria:

- Double-clicking an area/card does not surprise-create a large default board.
- Users can still add the same rich patterns quickly.
- Existing starter boards continue to validate.
- Empty detail boards feel useful immediately without being prefilled.

### Phase 4B: Performance Review

Likely hotspots:

- `render()` and `renderEdges()` on drag/resize.
- Repeated full DOM replacement in Inspector and board.
- Export updates during frequent input.
- Large `toBoardJson()` snapshots in history.
- Edge label sizing via `getBBox()`.
- Local storage writes for large boards.

Performance rule:

New visual features must be implemented as view modes, cached calculations, or CSS classes whenever possible. Avoid storing derived display state on every object or triggering full-board re-renders for local edits.

Plan:

1. Add lightweight instrumentation.
   - Measure render time, edge render time, minimap render time, export update time.
   - Log only behind a debug flag.

2. Optimize drag/resize.
   - Keep requestAnimationFrame scheduling for edges.
   - Avoid full renders while dragging when DOM position updates are enough.
   - Batch save/export work after interaction ends.

3. Split rendering responsibilities.
   - Canvas nodes.
   - Edges.
   - Inspector.
   - Minimap.
   - Export.
   Each should update only when relevant state changes.

4. Reduce history weight.
   - Consider storing diffs or lower-frequency snapshots later.
   - Short term: avoid pushing history for noisy field updates.

5. Add level-of-detail rendering.
   - Low zoom: render card shell, rail, title, and type only.
   - Mid zoom: render summary and key badges.
   - High zoom: render schema rows, dense metadata, tests, and operational fields.
   - Offscreen cards can render less detail or skip expensive internals until visible.

6. Cache measurements and route inputs.
   - Cache node bounds and invalidate only when x/y/width/height changes.
   - Cache edge label sizes and avoid repeated `getBBox()` calls inside full loops.
   - Cap collision-resolution attempts per edge so dense boards do not create frame spikes.

7. Make display features class-driven.
   - Density, lenses, label visibility, semantic-edge visibility, and area tint should mostly be root CSS classes.
   - Avoid mutating every node/edge to express a view mode.
   - Keep derived visibility out of saved board JSON.

8. Generate exports and saves lazily.
   - Save after idle or interaction end.
   - Generate export text when the Export tab is visible or on explicit copy/download.
   - Avoid regenerating full JSON during drag, resize, pan, zoom, and rapid typing.

9. Keep UI state centralized.
   - Store lenses, density, pinned fields, label display, and focus mode in one UI state object.
   - Do not duplicate derived flags across nodes and edges.

Acceptance criteria:

- Dragging dense boards stays smooth.
- Editing inspector fields does not trigger unrelated expensive work.
- Large boards remain usable.
- Rich visual modes do not inflate board JSON or memory per object.
- Target budget: 200 nodes and 300 edges remain usable on a typical laptop.

### Phase 4C: Old Code and Architecture

Plan:

1. Split `src/app/app.js`.
   - Board state and normalization.
   - Rendering.
   - Edge routing.
   - Inspector.
   - Import/export.
   - Starters/pattern insertion.

2. Keep plain JS if desired, but create module boundaries.
   - No framework migration needed before product direction stabilizes.
   - Extract functions first; add tests around pure modules.

3. Strengthen validation.
   - Validate compact/sparse imports.
   - Detect orphan detail boards.
   - Warn about edges crossing many cards if route quality metrics are added.

4. Add focused tests.
   - Import sparse JSON.
   - Preserve rich details.
   - Do not auto-scaffold detail boards.
   - Edge route/label collision helper tests.
   - Display toggles/lenses do not mutate saved node/edge data.

Acceptance criteria:

- The next large UI change does not require editing a 6k-line file blindly.
- AI-generated imports can be trusted.
- Rich nested boards remain stable.

## Suggested Implementation Order

### Done

1. Review mock HTML and choose visual direction.
2. Add schema/generator baseline from findings: expanded edge kinds, store layers, validation suggestions, `board-factory.mjs`, `generate:examples`, and interview templates.
3. Add board display controls, edge label priority, and density modes using UI state and CSS classes.
4. Implement Inspector identity grouping and clearer edge editing.
5. Implement edge styling quick wins: rounded caps/joins, quieter semantics, hidden resize handles, and selected-neighborhood focus.
6. Improve Import JSON review for externally generated sparse JSON.
7. Remove auto-scaffolded detail boards and expose detail patterns as explicit actions.
8. Add debug-gated performance instrumentation, cached bounds/label measurements, and lazy export generation.

### V1

1. Add portable HTML + JSON bundle export for embedding PipeFlow boards in other repos.
2. Strip embedded starter-board data from portable exports while keeping validation, detail patterns, and the current board.
3. Add compact AI handoff that uses sparse canonical JSON without introducing a compact import dialect.
4. Update tracked release docs, ignored findings notes, and package version to `1.0.0`.
5. Apply a small typography polish pass and rebuild `dist/pipeflow.html`.

### Later

1. Add label collision, route-lane improvements, and complexity lenses with cached bounds and capped collision work.
2. Add richer policy/contract/cross-board relationship semantics.
3. Consider compact import support only if the handoff-only workflow proves insufficient.
4. Refactor app modules further and add level-of-detail rendering.

## Open Decisions

- V0.3 decision: density defaults to Full Documentation on load/import.
- V0.3 decision: edge labels support global visibility and per-edge `none` / `normal` / `important` priority.
- V1 decision: compact AI output remains sparse canonical JSON; compact generator/import dialect support is later.
- V1 decision: portable repo bundles are exported from the UI as HTML plus canonical JSON sidecar.
- V0.3 decision: detail pattern insertion lives in both the left Tools panel and empty detail-board suggestions.
- Should semantic color be theme-specific but role-stable, or exactly the same hue family across themes?
- Which complexity lenses should ship first: Data Flow, Quality, Ownership, Serving, or Ops?
- Should pinned Inspector fields be global user preferences or board-specific view preferences?
- V1 target performance budget: 200 nodes / 300 edges remains usable on a typical laptop.
- V0.3 decision: export generation is lazy and runs when the Export tab is visible or a user copies/downloads.
