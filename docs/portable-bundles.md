# Portable Bundles

Portable bundles let a PipeFlow diagram live inside another project repository without requiring that project to install PipeFlow.

## Export Workflow

1. Build or import a board in PipeFlow.
2. Open the Export tab.
3. Click **Download HTML Bundle**.
4. Add both downloaded files to the target repository:
   - `<board-slug>.pipeflow.html`
   - `<board-slug>.pipeflow.json`

The HTML file is self-contained and editable. The JSON sidecar is the canonical source for diffs, review, and future import.

## What The HTML Contains

The portable HTML includes:

- the PipeFlow app shell
- validation helpers
- detail pattern actions
- the current board embedded as JSON

The portable HTML omits embedded starter boards, so repo-local diagrams do not carry unnecessary sample data.

## Embedded Board Contract

Portable files embed board JSON in:

```html
<script id="pipeflow-embedded-board" type="application/json">
  { "schemaVersion": 2, "title": "..." }
</script>
```

The root element is marked with:

```html
<html data-pipeflow-portable="true">
```

On load, embedded board JSON takes precedence over browser local storage and resets display controls to Full Documentation.

## Recommended Repo Pattern

```text
docs/
  diagrams/
    daily-analytics.pipeflow.html
    daily-analytics.pipeflow.json
```

Use the JSON sidecar for review. Open the HTML file for reading or quick local edits.

## Persisting Changes

If you edit a portable HTML file in the browser, export a fresh bundle when you want to save those changes back to the target repository. Treat the generated files as artifacts, not a synchronized database.
