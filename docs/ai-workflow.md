# AI Workflow

PipeFlow uses AI as an external authoring workflow rather than an embedded chat product.

## Recommended Loop

1. Build or import a board.
2. Open the Export tab.
3. Use **Copy AI Handoff** for maximum context or **Copy Compact Handoff** when token size matters.
4. Ask an agent to clean up, extend, or repair the board.
5. Require the agent to return canonical PipeFlow JSON first.
6. Paste the JSON into Import JSON.
7. Review validation results before replacing the current board.

## Compact Handoff

Compact handoff uses sparse canonical JSON:

- Empty optional fields are removed.
- Default edge values are omitted.
- Missing `kind` means `flow`.
- Missing `direction` means `forward`.
- Missing `labelPriority` means `normal`.

The Import JSON screen still expects normal PipeFlow board JSON. PipeFlow v1 does not introduce a separate compact import dialect.

## Good AI Requests

Use direct, bounded instructions:

```text
Clean this board into a left-to-right daily SaaS analytics pipeline.
Preserve existing labels unless a rename is obvious.
Add observability only where the current board implies it.
Return updated PipeFlow JSON first.
```

Avoid vague requests that invite the agent to invent requirements:

```text
Make this architecture enterprise grade.
```

## Validation Expectations

AI-generated JSON should:

- include `schemaVersion`, `title`, `nodes`, `edges`, `relationships`, and `boards`
- keep edge references valid
- use valid node types and edge kinds
- keep detail-board edges self-contained
- omit empty strings and defaults where possible
- use `relationships` for broad semantic coverage instead of cluttering the canvas with many visual edges

For schema details, see [Data Model](data-model.md). For lower-token prompting, use the in-app **Copy Compact Handoff** action.
