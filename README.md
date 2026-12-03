# TinyUI

**Minimal UI primitives. Native TypeScript. Tailwind-aware styling.**

TinyUI is a small collection of strongly typed helpers for building browser interfaces directly with the DOM. It is framework-agnostic, uses native browser APIs, and includes a focused class-name utility for conditional styling and Tailwind CSS conflict resolution.

> TinyUI is currently in its `0.x` development phase. The public API may evolve before `1.0.0`.

## Features

- Written in strict TypeScript.
- Native DOM elements and browser events.
- `cn()` combines conditional class values with `clsx` and resolves Tailwind CSS conflicts with `tailwind-merge`.
- ESM and CommonJS distributions.
- TypeScript declaration files for both module systems.
- Safe text-node rendering; no `innerHTML` helper.
- No framework requirement or Tailwind runtime. Tailwind CSS is compiled by the consuming application.

## Installation

Install TinyUI:

```bash
npm install tinyui
```

TinyUI currently targets Tailwind CSS v4 for class conflict resolution. Its class utility uses `clsx` and `tailwind-merge` as small production dependencies.

## Quick start

```ts
import { append, createElement, listen, remove } from "tinyui";

const counter = createElement(
  "button",
  {
    className: [
      "inline-flex items-center rounded-md px-3 py-2 text-sm font-medium",
      "bg-slate-900 text-white hover:bg-slate-700",
    ],
    attributes: { type: "button", "aria-live": "polite" },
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

## Styling with Tailwind CSS

Tailwind CSS is a build-time tool, not a runtime requirement of TinyUI. Install and configure it in the consuming application using the integration that matches your build tool.

For Vite, the current Tailwind v4 setup is:

```bash
npm install -D tailwindcss @tailwindcss/vite
```

```ts
// vite.config.ts
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss()],
});
```

```css
/* src/styles.css */
@import "tailwindcss";

/* Include TinyUI's published files when the library ships Tailwind classes. */
@source "../node_modules/tinyui";
```

For a PostCSS setup, install `tailwindcss`, `@tailwindcss/postcss`, and `postcss`, register `@tailwindcss/postcss` in `postcss.config.mjs`, and import `tailwindcss` in the application's CSS entry point. See the [official Tailwind installation guide](https://tailwindcss.com/docs/installation).

### The `cn(...inputs)` utility

`cn` accepts the same conditional value shapes as `clsx` (strings, numbers, arrays, and objects), then resolves conflicting Tailwind classes:

```ts
import { cn, createElement } from "tinyui";

const isActive = true;

const className = cn(
  "inline-flex rounded-md px-3 py-2 text-sm",
  isActive && "bg-blue-600 text-white",
  "px-4", // wins over the earlier px-3
);

const button = createElement("button", { className }, "Save");
```

`ElementOptions.className` accepts `clsx` values directly, so the same conditional syntax works without calling `cn` manually:

```ts
const button = createElement(
  "button",
  {
    className: [
      "rounded-md px-3 py-2",
      isActive && "bg-blue-600 text-white",
      { "opacity-50": isDisabled },
    ],
  },
  "Save",
);
```

Use complete, statically detectable Tailwind class names. Avoid constructing utility fragments dynamically (for example, `bg-${color}-500`); map values to complete class strings instead.

TinyUI's current `tailwind-merge` integration targets Tailwind CSS v4.0–v4.3. If your application still uses Tailwind CSS v3, use a v3-compatible `tailwind-merge` release or migrate the application before relying on `cn` for conflict resolution.

## Components

TinyUI components are factory functions that return real DOM elements. They do not depend on React or a virtual DOM. Each component accepts typed options and variadic children where appropriate.

| Component | Element             | Variants                                                                           |
| --------- | ------------------- | ---------------------------------------------------------------------------------- |
| `Button`  | `HTMLButtonElement` | default, secondary, outline, ghost, destructive, link; default, sm, lg, icon sizes |
| `Input`   | `HTMLInputElement`  | default, sm, lg sizes; invalid state                                               |
| `Card`    | `HTMLDivElement`    | Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter              |
| `Badge`   | `HTMLSpanElement`   | default, secondary, outline, destructive, success, warning                         |

### Button

```ts
import { Button } from "tinyui";

const saveButton = Button(
  {
    variant: "default",
    size: "lg",
    type: "submit",
    disabled: false,
    className: "w-full",
    events: {
      click: () => console.log("Save"),
    },
  },
  "Save changes",
);
```

### Input

```ts
import { Input } from "tinyui";

const emailInput = Input({
  type: "email",
  name: "email",
  placeholder: "you@example.com",
  required: true,
  invalid: false,
  attributes: { "aria-label": "Email address" },
});
```

### Card

Card is composable: each part is a separate native element. This keeps layout decisions in the consumer instead of hiding them inside a large component.

```ts
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Button,
} from "tinyui";

const accountCard = Card(
  {},
  CardHeader(
    {},
    CardTitle({}, "Account"),
    CardDescription({}, "Manage your account settings."),
  ),
  CardContent({}, "Account details go here."),
  CardFooter({}, Button({ variant: "outline" }, "Cancel"), Button({}, "Save")),
);
```

### Badge

```ts
import { Badge } from "tinyui";

const status = Badge({ variant: "success" }, "Active");
const draft = Badge({ variant: "secondary" }, "Draft");
```

Component classes are built from complete, statically detectable Tailwind utility strings. The `className` option accepts strings, arrays, objects, and conditional values supported by `clsx`; `cn` resolves utility conflicts so consumer classes can override defaults.

## API

### `createElement(tagName, options?, ...children)`

Creates a native element using `document.createElement`. Options support:

- `className`: any `clsx` class value (string, array, object, boolean, or nullish value).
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

### `cn(...inputs)`

Combines conditional class values with `clsx` and resolves conflicting Tailwind CSS v4 utility classes with `tailwind-merge`.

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

| Script                 | Purpose                               |
| ---------------------- | ------------------------------------- |
| `npm run build`        | Build ESM, CommonJS, and declarations |
| `npm run typecheck`    | Strict TypeScript check               |
| `npm test`             | Build and run Node's test runner      |
| `npm run lint`         | Run ESLint                            |
| `npm run format:check` | Verify Prettier formatting            |
| `npm run check`        | Run all quality gates                 |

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
