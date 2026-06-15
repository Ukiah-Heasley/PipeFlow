# Security

PipeFlow is a local-first browser app with no backend service and no network calls in the core runtime.

## Supported Version

The public `main` branch is the supported version.

## Reporting Issues

If you find a security issue, please avoid posting exploit details publicly. Open a private report through GitHub security advisories if available, or contact the repository owner directly.

## Data Handling

- Board data is stored in browser local storage for normal app use.
- Portable HTML exports embed the selected board JSON in the generated HTML file.
- Do not export boards containing credentials, secrets, production connection strings, or sensitive personal data.
- AI handoff prompts include board JSON. Review the payload before pasting it into an external AI tool.

## Dependency Surface

The build, test, and serve scripts use Node built-ins only. If dependencies are added later, they should be reviewed for supply-chain risk before release.
