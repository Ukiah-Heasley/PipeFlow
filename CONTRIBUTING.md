# Contributing

PipeFlow is a small local-first app. Contributions should keep the project easy to run, inspect, and ship as a single HTML artifact.

## Local Checks

Run these before opening a pull request:

```text
npm test
npm run build
git diff --check
```

`npm test` regenerates example boards, rebuilds `dist/pipeflow.html`, and validates the generated artifacts. If the command changes files, include those generated changes in the same commit.

## Development Notes

- Keep runtime dependencies at zero unless there is a strong reason to add one.
- Keep board JSON backward-compatible when possible.
- Prefer sparse canonical JSON for examples and AI workflows.
- Keep display-only state out of saved board JSON.
- Do not commit local planning notes, mock UI explorations, `.DS_Store`, or private research files.

## Pull Request Checklist

- The README or docs explain any user-facing behavior change.
- Examples still validate.
- `dist/pipeflow.html` is rebuilt when source files change.
- New schema fields are documented in `docs/data-model.md`.
- GitHub Actions pass.
