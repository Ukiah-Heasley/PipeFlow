# PipeFlow theme previews

Static HTML mocks for side-by-side comparison. **Production themes** live in [`src/styles/themes.css`](../../src/styles/themes.css) and ship in `dist/pipeflow.html` (Campus Paper, Stone Gallery, Nord Canvas).

## View locally

After `npm run build && npm run serve`:

```text
http://127.0.0.1:4173/samples/themes/
```

Or open the HTML files directly in a browser (`file://` works for these standalone pages).

## Themes

| File | Direction | Best for |
|------|-----------|----------|
| `theme-campus-paper.html` | Berkeley blue + warm paper blend | Primary light default — interviews & docs |
| `theme-stone-gallery.html` | Neutral stone/gray, no grid | Minimal distraction, type-first |
| `theme-slate-focus.html` | Zinc dark, elevated cards, soft blue edges | Modern professional graphs, dense boards |
| `theme-nord-canvas.html` | Nordic arctic palette, subtle grid | Long sessions, balanced categorical color |
| `theme-midnight-ops.html` | Deep navy, teal accents, dot grid | Ops/NOC terminal aesthetic |

## Graph display conventions (dark themes)

- **Canvas darker than nodes** — cards lift off the background so edges read clearly
- **Movement vs semantic** — solid bright stroke for data flow; dashed muted stroke for governance
- **Edge labels** — halo stroke behind text so labels stay legible over paths
- **Categorical stripes** — four node types at similar luminance, distinguishable hue
- **No pure black** — `#111113` / `#2e3440` bases reduce eye strain vs `#000`

## What each mock includes

- Same 3-column shell as production (sidebar, canvas, inspector)
- Sample area + 4 card types (`source`, `ingest`, `store`, `transform`)
- Movement edge + semantic `contracts` edge
- Card-type color legend snippet
- CSS variables at `:root` — port winners into `app.css` when ready
