# Changelog

All notable changes to TinyUI are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project follows [Semantic Versioning](https://semver.org/).

## [0.1.0] - Unreleased

### Added

- Initial DOM primitives: `createElement`, `append`, `setAttributes`, `setStyles`, `listen`, `clear`, and `remove`.
- `cn()` for conditional class composition and Tailwind CSS v4 conflict resolution.
- Conditional `className` values in `createElement`.
- `Button` with default, secondary, outline, ghost, destructive, and link variants.
- `Input` with size variants and accessible invalid state.
- Composable `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, and `CardFooter`.
- `Badge` with default, secondary, outline, destructive, success, and warning variants.
- Public `tinyui/components` and `tinyui/utils` entry points.
- ESM and CommonJS builds with TypeScript declaration files.
- Automated tests, linting, formatting, CI, and npm publishing workflow.
- First-class typed ARIA attributes and roles in element and component options.
- `setAriaAttributes()` for applying validated ARIA attributes directly to DOM elements.
- `Textarea` with size variants and accessible invalid state.
- `Checkbox` as a native checkbox input with typed checked and disabled states.
- `Label` for native form-control association.
- `Separator` with horizontal/vertical orientation and decorative/semantic modes.
- `Skeleton` for decorative loading placeholders.
- Expanded TinyUI Studio catalog with live previews and reusable preset generation for all nine components.

### Dependencies

- `clsx` and `tailwind-merge` are runtime dependencies used by `cn()`.
- Tailwind CSS v4 is an optional peer dependency used by consuming applications to compile component utility classes.
