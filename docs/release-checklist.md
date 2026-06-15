# Release Checklist

Use this checklist before merging a public release branch into `main`.

## Local Checks

```text
npm test
npm run build
git diff --check
```

Confirm generated files are current:

```text
git status --short
```

Expected generated artifacts may include:

- `dist/pipeflow.html`
- generated files in `examples/`

## Public Tree Check

The public branch should not track:

- `.DS_Store`
- `.cursor/`
- `findings/`
- `_private/`
- `samples/`
- `docs/skills/`
- `docs/pipeflow-roadmap-ui-ai-quality.md`
- `docs/relationship-strategy.md`

The public `examples/` directory should contain only:

- `ai-saas-daily-analytics-platform.json`
- `partner-file-ingest-quarantine.json`
- `cdc-postgres-snowflake.json`
- `b2b-saas-daily-elt.json`
- `README.md`

Local copies may exist, but they should be ignored.

## Documentation Check

- README quick start works.
- README links resolve.
- `docs/data-model.md` reflects any schema changes.
- `examples/README.md` describes the strongest public examples.
- `CHANGELOG.md` includes the release date and notable changes.

## App Check

- Open `dist/pipeflow.html`.
- Import at least one curated example board.
- Switch display modes.
- Use Import JSON review with a valid board.
- Use Download HTML Bundle and confirm the exported JSON can be imported again.

## CI Check

GitHub Actions should pass on the release branch before merge.
