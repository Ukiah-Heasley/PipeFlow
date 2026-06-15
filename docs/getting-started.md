# Getting Started

PipeFlow runs locally and builds to a single HTML file.

## Requirements

- Node.js 18 or newer.
- A modern browser.

No package install step is required because the project uses Node built-ins only.

## Run Locally

```text
npm test
npm run serve
```

Open:

```text
http://127.0.0.1:4173/pipeflow.html
```

Use the local server while editing. Opening `dist/pipeflow.html` directly works for offline review, but browser `file://` caching can be awkward during active rebuilds.

## First Board

1. Open PipeFlow.
2. Load a starter or import one of the JSON files from `examples/`.
3. Use Full Documentation mode while authoring.
4. Switch to Balanced or Presentation mode when reviewing dense boards.
5. Export JSON for version control or Markdown/Mermaid for documentation.

## Import An Example

1. Open the Export tab in the Inspector.
2. Paste an example JSON file into Import JSON.
3. Click Import JSON.
4. Review the import summary.
5. Click again to replace the current board.

## Build The Single-File App

```text
npm run build
```

The output is:

```text
dist/pipeflow.html
```

Commit the rebuilt artifact whenever source changes affect the app.
