# Contributing to TinyUI

Contributions are welcome. Keep TinyUI small, predictable, accessible, and dependency-free at runtime.

## Before opening a pull request

1. Check existing issues and discussions for related work.
2. Keep changes focused and explain the problem they solve.
3. Add or update tests for behavior changes.
4. Update README/API documentation and `CHANGELOG.md` when appropriate.
5. Run `npm run check` and ensure it passes.

## API design principles

- Prefer native browser APIs over custom abstractions.
- Keep public types strict and useful; avoid `any`.
- Do not add runtime dependencies.
- Do not add APIs that evaluate HTML strings or execute inline event attributes.
- Preserve tree-shakeability and avoid module-level side effects.
- Discuss breaking public API changes before implementing them.

## Pull requests

Use the pull request template. A change may be revised before merge to keep naming, behavior, documentation, and tests consistent with the project.
