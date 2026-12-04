# TinyUI

**Minimal UI primitives. Native TypeScript. Tailwind-first styling.**

TinyUI is a small collection of strongly typed helpers for building browser interfaces directly with the DOM. It is framework-agnostic, uses native browser APIs, and ships component styles as predefined Tailwind utility classes. Shared utility tokens keep colors, typography, radii, spacing, shadows, and interaction states consistent across components.

> TinyUI is currently in its `0.x` development phase. The public API may evolve before `1.0.0`.

## Features

- Written in strict TypeScript.
- Native DOM elements and browser events.
- First-class typed WAI-ARIA roles and attributes for accessible component APIs.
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

## JSX / TSX runtime

TinyUI ships an automatic JSX runtime that turns JSX templates directly into native DOM nodes. It does not create virtual elements, run reconciliation, or depend on React.

Configure TypeScript with:

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "tinyui"
  }
}
```

Then compose native TinyUI components in a `.tsx` file:

```tsx
import { append, Button, Card, CardContent } from "tinyui";

const view = (
  <Card className="w-full">
    <CardContent>
      <Button variant="primary" onClick={() => console.log("Saved")}>
        Save
      </Button>
    </CardContent>
  </Card>
);

// `view` is an actual HTMLDivElement, not a virtual node.
append(document.body, view);
```

The runtime is also available through `tinyui/jsx-runtime` and `tinyui/jsx-dev-runtime`. Intrinsic HTML tags, nested children, fragments, native event handlers, styles, and refs are supported. Component event props such as `onClick` are translated to TinyUI's native event-listener options.

The runtime is DOM-only and therefore must execute in a browser context. In Astro, create or mount TinyUI nodes from a client-side script rather than during server rendering. A JSX transform alone does not make DOM nodes valid React children: direct React rendering requires a separate framework adapter, which is intentionally not a dependency of TinyUI Core.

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

| Component   | Element                            | Variants / options                                                                                                                          |
| ----------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`    | `HTMLButtonElement`                | default, primary, secondary, tertiary, outline, ghost, danger, warning, cancel, destructive, link; default, sm, lg, icon sizes              |
| `Input`     | `HTMLInputElement`                 | default, sm, lg sizes; invalid state                                                                                                        |
| `Select`    | `SelectElement` (`HTMLDivElement`) | Custom accessible combobox/listbox; typed options, placeholder, default value, default, sm, lg sizes; disabled, required and invalid states |
| `Textarea`  | `HTMLTextAreaElement`              | default, sm, lg sizes; invalid state                                                                                                        |
| `Checkbox`  | `HTMLInputElement`                 | Native checked, disabled, required and invalid states                                                                                       |
| `Label`     | `HTMLLabelElement`                 | Native label association                                                                                                                    |
| `Card`      | `HTMLDivElement`                   | Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter                                                                       |
| `Badge`     | `HTMLSpanElement`                  | default, secondary, outline, destructive, success, warning                                                                                  |
| `Separator` | `HTMLDivElement`                   | horizontal or vertical; decorative or semantic                                                                                              |
| `Skeleton`  | `HTMLDivElement`                   | Customizable loading placeholder                                                                                                            |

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

### Select

`Select` is a compound component. Its JSX structure describes the trigger and options declaratively, while the returned value remains a native `HTMLDivElement`. The root manages popup state, active option, selection, outside-click handling, keyboard navigation and chevron animation. The trigger follows the accessible combobox pattern; options expose selected and disabled states. A visually hidden native `<select>` stays synchronized for form submission and required-field validation.

Keyboard support includes Arrow Up/Down, Home/End, Enter/Space, Escape and typeahead. The returned `SelectElement` exposes `.trigger`, `.listbox`, `.control`, `.value`, `.open()`, `.close()` and `.destroy()`. The popup is automatically disposed when a previously connected Select is removed from the document; call `.destroy()` explicitly when disposing a Select that was never mounted or when deterministic cleanup is needed. The root-level `onSelect(value, option, event)` callback and bubbling `select` CustomEvent fire whenever the user selects an option, including when the current value is selected again; the event exposes `{ value, option }` in `detail`. `onChange(value, option)` and the bubbling `change` event fire only when the selected value actually changes. The root accepts `startIcon` to render an icon before the selected value. Each `Select.Option` accepts `startIcon` and `endIcon` around its label. Native handlers can also be supplied through `events` on an option.

```tsx
import { Select } from "tinyui";

const department = (
  <Select
    className="w-72"
    name="department"
    placeholder="Choose a department"
    defaultValue="design"
    startIcon={<span aria-hidden="true">✦</span>}
    required
    aria={{ "aria-label": "Department" }}
    onSelect={(value, option, event) =>
      console.log("Selected:", value, option, event)
    }
    onChange={(value) => console.log("Department changed:", value)}
  >
    <Select.Trigger className="h-12 rounded-xl border-violet-300">
      <Select.Value className="font-medium text-slate-800" />
      <Select.Icon
        icon={
          <svg viewBox="0 0 24 24">
            <path d="M5 12h14" />
          </svg>
        }
      />
    </Select.Trigger>
    <Select.Options className="max-h-48 rounded-xl p-2">
      <Select.Option
        value="design"
        className="px-4 text-indigo-700"
        startIcon={<span aria-hidden="true">✦</span>}
        endIcon={<span aria-hidden="true">✓</span>}
      >
        Design
      </Select.Option>
      <Select.Option value="engineering" className="font-medium">
        Engineering
      </Select.Option>
      <Select.Option value="marketing" disabled className="opacity-50">
        Marketing
      </Select.Option>
    </Select.Options>
  </Select>
);

// `department` is a native HTMLDivElement.
document.body.append(department);
department.value = "engineering";
department.open();
department.close();
```

`Select.Icon` accepts an `icon` prop with any native DOM node (for example, an inline SVG). Use `className` to customize its size, color, spacing, or other Tailwind styles; `cn()` merges these with the defaults. If `icon` is omitted, TinyUI renders its default animated chevron, which also accepts `className`. Every visual part accepts its own `className`: the root `<Select>`, `Select.Trigger`, `Select.Value`, `Select.Icon`, `Select.Options`, and each `Select.Option`. Classes are merged with the defaults through `cn()`, so Tailwind utilities supplied by the consumer can override the predefined styles without affecting sibling parts. The root `className` styles the wrapper; `wrapperClassName` remains as a compatibility alias. For the legacy data-driven API, use `triggerClassName` to customize the button. The previous data-driven `Select({ options: [...] })` factory form remains supported for compatibility, but nested JSX is the recommended API.

### Textarea, Checkbox and Label

Form primitives use native HTML controls and keep labels explicit so the consuming application can choose its own form layout.

```ts
import { Checkbox, Label, Textarea } from "tinyui";

const terms = Checkbox({ name: "terms", required: true });
const termsLabel = Label({ properties: { htmlFor: "terms" } }, "I accept the terms");

const message = Textarea({
  name: "message",
  rows: 4,
  placeholder: "Write your message...",
  invalid: false,
  aria: { "aria-label": "Message" },
});
```

### Separator and Skeleton

```ts
import { Separator, Skeleton } from "tinyui";

const sectionDivider = Separator({ orientation: "horizontal", decorative: true });
const loadingTitle = Skeleton({ className: "h-5 w-40" });
const loadingAvatar = Skeleton({ className: "size-10 rounded-full" });
```

A decorative separator is hidden from assistive technology. Set `decorative: false` when the separator conveys a meaningful structural boundary. Skeletons are decorative and expose `aria-hidden="true"`; announce loading status separately when users need that information.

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

Component classes are built from complete, statically detectable Tailwind utility strings. The `className` option accepts strings, arrays, objects, and conditional values supported by `clsx`; `cn` resolves utility conflicts so consumer classes can override defaults. `Button` exposes semantic variants (`primary`, `secondary`, `tertiary`, `danger`, `warning`, `cancel`, and others). Disabled is a native state (`disabled: true`), styled with Tailwind disabled modifiers rather than treated as a visual variant.

### Design tokens

TinyUI exports shared Tailwind utility tokens from the package root. They are class recipes, not a parallel CSS-variable theme or runtime styling engine:

```ts
import { colors, createElement, radii, spacing, typography, interaction } from "tinyui";

const helperText = createElement(
  "p",
  {
    className: [typography.body, colors.text.muted, spacing.controlY],
  },
  "Supporting information",
);

const surfaceClass = [radii.surface, interaction.transition].join(" ");
```

Component defaults use the same shared recipes where appropriate. Consumers can override any defaults with `className`; `cn()` keeps conflicting Tailwind utilities predictable. All classes are complete string literals so Tailwind v4 can detect them during compilation.

## Accessibility

TinyUI uses native HTML semantics first and provides a typed ARIA layer for cases where additional accessible names, descriptions, roles, and widget states are required.

Every element and component options object accepts:

- `role`: a typed WAI-ARIA role.
- `aria`: typed `aria-*` attributes, including labels, descriptions, relationships, and states.
- `attributes`: general HTML and data attributes. When the same key appears in both `attributes` and `aria`, the dedicated `aria` option takes precedence.

```ts
import { Button, Input, setAriaAttributes } from "tinyui";

const notifications = Button(
  {
    role: "switch",
    aria: {
      "aria-label": "Enable notifications",
      "aria-checked": false,
      "aria-describedby": "notifications-help",
    },
  },
  "Notifications",
);

// Keep the accessible state synchronized with the actual widget state.
setAriaAttributes(notifications, { "aria-checked": true });

const email = Input({
  type: "email",
  invalid: true,
  aria: { "aria-describedby": "email-error" },
});
```

`Input({ invalid: true })` automatically exposes `aria-invalid="true"`. Other ARIA states remain under the control of the component or application and must be updated whenever the UI state changes.

Prefer native elements such as `button`, `input`, and `select` over recreating them with generic elements and ARIA roles. Adding a role does not add keyboard behavior or interaction logic. Interactive custom widgets must implement the keyboard patterns required by their role.

### `setAriaAttributes(element, attributes)`

Applies typed `aria-*` attributes to an existing element. Boolean values are serialized as strings (`false` becomes `aria-*="false"`), while `null` and `undefined` remove the attribute. Attribute names that do not start with a valid `aria-` name are rejected.

## API

### `createElement(tagName, options?, ...children)`

Creates a native element using `document.createElement`. Options support:

- `className`: any `clsx` class value (string, array, object, boolean, or nullish value).
- `attributes`: general HTML and data attributes.
- `role`: an optional typed WAI-ARIA role.
- `aria`: typed ARIA attributes, with precedence over duplicate keys in `attributes`.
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

The package provides conditional ESM and CommonJS entry points through `package.json` `exports`, plus matching TypeScript declarations. The automatic JSX runtime is exposed as `tinyui/jsx-runtime` and `tinyui/jsx-dev-runtime`. Internal build files are not part of the public API.

## TinyUI Studio

TinyUI includes a separate Astro application for browsing components, exploring visual presets, previewing live DOM output, and copying usage examples.

The Studio lives in `apps/studio` and is intentionally decoupled from the published core package. Astro is a development and documentation tool; it is not a TinyUI runtime dependency. Studio requires Node.js 22.23.4 or newer; the core library itself keeps its lower Node.js requirement.

```bash
# Install Studio dependencies once
cd apps/studio
npm install

# From the repository root
npm run studio:dev
npm run studio:check
npm run studio:build
```

Each component has a dedicated page with predefined variants, custom Tailwind classes, and browser-persisted named presets. Selecting a saved preset generates a reusable TypeScript wrapper that can be copied into an application. The playground renders the actual TinyUI component rather than a separate mock implementation.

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
