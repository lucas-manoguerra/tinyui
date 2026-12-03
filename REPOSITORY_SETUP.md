# Repository setup

This repository is maintained at https://github.com/lucas-manoguerra/tinyui.

## Local development

```bash
npm ci
npm run check
npm run build
```

## npm publishing

The release workflow is `.github/workflows/publish.yml`. It expects a GitHub-hosted runner, Node.js 24, and the GitHub Actions OIDC permission already declared in the workflow.

Configure npm Trusted Publisher with:

- Provider: GitHub Actions
- Owner: lucas-manoguerra
- Repository: tinyui
- Workflow filename: publish.yml
- Environment: npm

Grant that publisher permission for direct `npm publish`, then create a GitHub Release to run the workflow. npm requires a compatible CLI (11.5.1+) and Node.js 22.14.0+ for trusted publishing. Public GitHub repositories publishing public packages through OIDC receive automatic provenance attestations.

See [npm's trusted publishing documentation](https://docs.npmjs.com/trusted-publishers/).
