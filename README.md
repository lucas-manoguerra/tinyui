# TinyUI

**Minimal UI primitives. Native TypeScript. Zero runtime dependencies.**

TinyUI is a small collection of strongly typed helpers for building browser interfaces directly with the DOM. It is framework-agnostic and intentionally avoids a virtual DOM, runtime dependencies, HTML-string parsing, and hidden abstractions.

> TinyUI is currently in its `0.x` development phase. The public API may evolve before `1.0.0`.

## Features

- Written in strict TypeScript.
- Zero runtime dependencies.
- Native DOM elements and browser events.
- ESM and CommonJS distributions.
- TypeScript declaration files for both module systems.
- Safe text-node rendering; no `innerHTML` helper.
- Small, composable functions with no global state.

## Installation

```bash
npm install tinyui
```

## Quick start

```ts
import { append, createElement, listen, remove } from "tinyui";

const counter = createElement(
  "button",
  {
    className: "counter",
    attributes: { type: "button", "aria-live": "polite" },
    style: { padding: "0.5rem 0.75rem", cursor: "pointer" },
  },
  "Count: ",
  0,
);

let count = 0;
const unsubscribe = listen(counter, "click", () => {
  count += 1;
  counter.textContent = `Count: ${count}`;
});

append(document.body, counter);

// Later, when the component is no longer needed:
unsubscribe();
remove(counter);
```

## API

### `createElement(tagName, options?, ...children)`

Creates a native element using `document.createElement`. Options support:

- `className`: CSS class string.
- `attributes`: HTML, ARIA, and data attributes.
- `properties`: native DOM properties, such as `disabled`, `type`, or `value`.
- `style`: a partial `CSSStyleDeclaration` object.
- `events`: event handlers keyed by standard `HTMLElementEventMap` names.
- `document`: an alternate `Document`, useful for iframe content.

Children can be DOM nodes, strings, numbers, nested arrays, booleans, `null`, or `undefined`. Strings and numbers are added as text nodes. Boolean and nullish children are ignored.

### `append(parent, ...children)`

Appends children to a DOM node, flattens nested arrays, and returns the parent. Text is inserted as text nodes, never parsed as HTML.

### `setAttributes(element, attributes)`

Sets multiple attributes. `null` and `undefined` remove attributes. Boolean HTML attributes use presence semantics (`true` adds, `false` removes); boolean `aria-*` and `data-*` values are serialized as strings.

Inline event attributes such as `onclick` are rejected. Use `events` in `createElement` or `listen` instead.

### `setStyles(element, styles)`

Assigns CSS properties using `CSSStyleDeclaration` property names, for example `backgroundColor` or `marginTop`.

### `listen(target, type, handler, options?)`

Registers an event listener and returns an `Unsubscribe` function. Standard `HTMLElement` events are strongly typed. The generic `EventTarget` overload supports custom events.

### `clear(parent)` and `remove(node)`

`clear` removes all children from an element or document fragment. `remove` detaches a node from its current parent and is safe for an already-detached node.

## Runtime requirements

TinyUI targets browser DOM environments. Importing the package does not access `window` or `document`; DOM access happens only when a DOM helper is called. `createElement` can receive an explicit `Document` through `options.document`, which is useful for iframes and controlled environments.

## Package exports

The package provides conditional ESM and CommonJS entry points through `package.json` `exports`, plus matching TypeScript declarations. Internal build files are not part of the public API.

## Development

Requirements: Node.js 22 or newer and npm.

```bash
npm ci
npm run check
npm run build
```

Useful scripts:

| Script | Purpose |
| --- | --- |
| `npm run build` | Build ESM, CommonJS, and declarations |
| `npm run typecheck` | Strict TypeScript check |
| `npm test` | Build and run Node's test runner |
| `npm run lint` | Run ESLint |
| `npm run format:check` | Verify Prettier formatting |
| `npm run check` | Run all quality gates |

## Versioning and releases

TinyUI follows [Semantic Versioning](https://semver.org/). Changes to the public API should be documented in `CHANGELOG.md`. Releases are created as GitHub Releases; the publish workflow then runs tests and publishes to npm using trusted publishing (OIDC).

Before enabling the publish workflow:

1. Create the npm package and confirm the package name is available.
2. Configure npm **Trusted Publisher** for this repository and `.github/workflows/publish.yml`.
3. Create a GitHub environment named `npm` if deployment protection is desired.
4. Publish a GitHub Release to trigger the workflow.

Trusted publishing avoids storing a long-lived npm write token in GitHub Secrets. See [npm's trusted publishing documentation](https://docs.npmjs.com/trusted-publishers/).

## License

MIT © TinyUI contributors. See [LICENSE](./LICENSE).
