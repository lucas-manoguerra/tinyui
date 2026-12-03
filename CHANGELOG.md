# Changelog

All notable changes to TinyUI are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project follows [Semantic Versioning](https://semver.org/).

## [0.1.0] - Unreleased

### Added

- Initial DOM primitives: `createElement`, `append`, `setAttributes`, `setStyles`, `listen`, `clear`, and `remove`.
- `cn()` for conditional class composition and Tailwind CSS v4 conflict resolution.
- Conditional `className` values in `createElement`.
- ESM and CommonJS builds with TypeScript declaration files.
- Automated tests, linting, formatting, CI, and npm publishing workflow.

### Dependencies

- Added `clsx` and `tailwind-merge` as production dependencies for class composition.
- Tailwind CSS remains a build-time dependency of consuming applications, not a TinyUI runtime dependency.
