import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import * as TinyUI from "../dist/esm/index.js";
import * as ComponentSubpath from "tinyui/components";
import { cn as cnFromUtilsSubpath } from "tinyui/utils";
import { MockDocument, MockElement, MockNode } from "./helpers.mjs";

const require = createRequire(import.meta.url);
const TinyUICJS = require("../dist/cjs/index.js");
const ComponentsCJS = require("tinyui/components");
const UtilsCJS = require("tinyui/utils");
const document = new MockDocument();
globalThis.document = document;

test("publishes matching ESM and CommonJS entry points", async () => {
  assert.deepEqual(Object.keys(TinyUICJS).sort(), Object.keys(TinyUI).sort());
  assert.equal(typeof TinyUI.createElement, "function");
  assert.equal(typeof TinyUI.cn, "function");
  assert.equal(typeof (await import("tinyui/jsx-runtime")).jsx, "function");
  assert.equal(typeof require("tinyui/jsx-runtime").jsx, "function");
});

test("public component and utility subpaths work in ESM and CommonJS", () => {
  assert.equal(typeof ComponentSubpath.Button, "function");
  assert.equal(typeof ComponentSubpath.Card, "function");
  assert.equal(typeof ComponentSubpath.Checkbox, "function");
  assert.equal(typeof ComponentSubpath.Select, "function");
  assert.equal(typeof ComponentSubpath.Textarea, "function");
  assert.equal(typeof ComponentsCJS.Input, "function");
  assert.equal(typeof ComponentsCJS.Badge, "function");
  assert.equal(typeof ComponentsCJS.Separator, "function");
  assert.equal(typeof ComponentsCJS.Select, "function");
  assert.equal(typeof ComponentsCJS.Skeleton, "function");
  assert.equal(cnFromUtilsSubpath("px-2", "px-4"), "px-4");
  assert.equal(UtilsCJS.cn("py-2", "py-4"), "py-4");
});

test("automatic JSX runtime creates native DOM nodes and composes components", async () => {
  const runtime = await import("../dist/esm/jsx-runtime.js");
  const button = runtime.jsx(TinyUI.Button, { variant: "primary", children: "Save" });
  assert.equal(button.tagName, "BUTTON");
  assert.equal(button.childNodes[0]?.textContent, "Save");
  let componentClicks = 0;
  const interactiveButton = runtime.jsx(TinyUI.Button, {
    onClick: () => {
      componentClicks += 1;
    },
    children: "Run",
  });
  interactiveButton.dispatchEvent(new Event("click"));
  assert.equal(componentClicks, 1);

  const section = runtime.jsxs("section", {
    className: "layout",
    children: [
      runtime.jsx("h2", { children: "Title" }),
      runtime.jsx("p", { children: "Content" }),
    ],
  });
  assert.equal(section.tagName, "SECTION");
  assert.equal(section.getAttribute("class"), "layout");
  assert.equal(section.childNodes.length, 2);

  const fragment = runtime.jsx(runtime.Fragment, {
    children: [
      runtime.jsx("span", { children: "A" }),
      runtime.jsx("span", { children: "B" }),
    ],
  });
  assert.equal(fragment.nodeType, 11);
  assert.equal(fragment.childNodes.length, 2);
});

test("cn composes conditional classes and resolves Tailwind conflicts", () => {
  assert.equal(
    TinyUI.cn(
      "p-2",
      ["px-4", true && "bg-red-500"],
      { "font-bold": true, hidden: false },
      false,
      "p-4",
    ),
    "bg-red-500 font-bold p-4",
  );
  assert.equal(TinyUI.cn("text-sm", null, undefined, false), "text-sm");
});

test("createElement applies native properties, attributes, styles, events and children", () => {
  let clicked = 0;
  const button = TinyUI.createElement(
    "button",
    {
      className: ["action", { "action-primary": true }, false && "hidden"],
      properties: { type: "button", disabled: false },
      attributes: { "aria-pressed": false, title: "Run" },
      style: { display: "inline-flex", gap: "4px" },
      events: {
        click: () => {
          clicked += 1;
        },
      },
    },
    "Run ",
    3,
    null,
    false,
    [" times"],
  );

  assert.equal(button.tagName, "BUTTON");
  assert.equal(button.className, "action action-primary");
  assert.equal(button.getAttribute("aria-pressed"), "false");
  assert.equal(button.getAttribute("title"), "Run");
  assert.equal(button.style.display, "inline-flex");
  assert.equal(button.childNodes.map((node) => node.textContent).join(""), "Run 3 times");
  button.dispatchEvent(new Event("click"));
  assert.equal(clicked, 1);
});

test("append flattens nested children and ignores booleans and nullish values", () => {
  const parent = new MockElement(document, "div");
  const existing = new MockNode(document, 1);
  const result = TinyUI.append(
    parent,
    "a",
    [1, [existing, null]],
    undefined,
    false,
    true,
    "b",
  );

  assert.equal(result, parent);
  assert.deepEqual(
    parent.childNodes.map((node) => node.textContent ?? "node"),
    ["a", "1", "node", "b"],
  );
});

test("setAttributes follows HTML and ARIA boolean semantics", () => {
  const element = new MockElement(document, "input");
  TinyUI.setAttributes(element, {
    disabled: true,
    required: false,
    "aria-expanded": false,
    "data-active": true,
    title: 12,
  });

  assert.equal(element.getAttribute("disabled"), "");
  assert.equal(element.getAttribute("required"), null);
  assert.equal(element.getAttribute("aria-expanded"), "false");
  assert.equal(element.getAttribute("data-active"), "true");
  assert.equal(element.getAttribute("title"), "12");
  assert.throws(
    () => TinyUI.setAttributes(element, { onclick: "alert(1)" }),
    /inline event attribute/,
  );
});

test("listen returns a cleanup function", () => {
  const target = new EventTarget();
  let count = 0;
  const unsubscribe = TinyUI.listen(target, "tiny-event", () => {
    count += 1;
  });

  target.dispatchEvent(new Event("tiny-event"));
  unsubscribe();
  target.dispatchEvent(new Event("tiny-event"));
  assert.equal(count, 1);
});

test("setStyles, clear and remove update native nodes", () => {
  const parent = new MockElement(document, "div");
  const child = new MockNode(document, 1);
  parent.appendChild(child);
  TinyUI.setStyles(parent, { display: "grid", padding: "8px" });
  assert.equal(parent.style.display, "grid");
  TinyUI.remove(child);
  assert.equal(parent.childNodes.length, 0);
  parent.appendChild(child);
  TinyUI.clear(parent);
  assert.equal(parent.childNodes.length, 0);
});

test("Button creates a native button with variant, size and disabled state", () => {
  const button = TinyUI.Button(
    {
      variant: "outline",
      size: "sm",
      disabled: true,
      attributes: { "aria-label": "Save item" },
    },
    "Save",
  );

  assert.equal(button.tagName, "BUTTON");
  assert.equal(button.type, "button");
  assert.equal(button.disabled, true);
  assert.equal(button.childNodes[0]?.textContent, "Save");
  assert.equal(button.getAttribute("data-slot"), "button");
  assert.equal(button.getAttribute("aria-label"), "Save item");
  assert.match(button.className, /border/);
  assert.match(button.className, /h-8/);
});

test("Button exposes semantic variants and keeps disabled as a native state", () => {
  const variants = [
    "default",
    "primary",
    "secondary",
    "tertiary",
    "outline",
    "ghost",
    "danger",
    "warning",
    "cancel",
    "destructive",
    "link",
  ];
  for (const variant of variants) {
    const button = TinyUI.Button({ variant: /** @type {any} */ (variant) }, "Action");
    assert.equal(button.getAttribute("data-variant"), variant);
    assert.ok(button.className.length > 0);
  }

  const disabled = TinyUI.Button({ variant: "primary", disabled: true }, "Unavailable");
  assert.equal(disabled.disabled, true);
  assert.match(disabled.className, /disabled:opacity-50/);
});

test("Tailwind design tokens are exported from the package root", () => {
  assert.equal(TinyUI.colors.text.primary, "text-slate-950");
  assert.equal(TinyUI.radii.control, "rounded-md");
  assert.match(TinyUI.componentStyles.control, /focus-visible:ring-2/);
});

test("Select creates an accessible custom combobox and synchronized native form control", async () => {
  const select = TinyUI.Select({
    options: [
      { value: "design", label: "Design" },
      { value: "engineering", label: "Engineering", disabled: true },
    ],
    placeholder: "Choose a department",
    defaultValue: "design",
    size: "lg",
    name: "department",
    required: true,
    invalid: true,
    className: "rounded-xl",
    aria: { "aria-describedby": "department-help" },
  });

  assert.equal(select.tagName, "DIV");
  assert.equal(select.getAttribute("data-slot"), "select-wrapper");
  assert.equal(select.childNodes.length, 4);

  const control = select.control;
  assert.equal(control.tagName, "SELECT");
  assert.equal(control.name, "department");
  assert.equal(control.required, true);
  assert.equal(control.getAttribute("data-slot"), "select-native-control");
  assert.equal(control.getAttribute("aria-hidden"), "true");
  assert.equal(control.value, "design");
  assert.equal(control.childNodes.length, 3);
  assert.equal(control.childNodes[0].value, "");
  assert.equal(control.childNodes[1].value, "design");
  assert.equal(control.childNodes[2].disabled, true);

  assert.equal(select.trigger.tagName, "BUTTON");
  assert.equal(select.trigger.getAttribute("role"), "combobox");
  assert.equal(select.trigger.getAttribute("aria-haspopup"), "listbox");
  assert.equal(select.trigger.getAttribute("aria-expanded"), "false");
  assert.equal(select.trigger.getAttribute("aria-invalid"), "true");
  assert.equal(select.trigger.getAttribute("aria-describedby"), "department-help");
  assert.match(select.trigger.className, /min-h-12/);
  assert.match(select.trigger.className, /bg-white/);
  assert.match(select.className, /rounded-xl/);
  assert.equal(select.listbox.getAttribute("role"), "listbox");
  assert.equal(select.listbox.hidden, true);
  assert.equal(select.listbox.childNodes.length, 2);
  assert.equal(select.listbox.childNodes[0].getAttribute("aria-selected"), "true");
  assert.equal(select.listbox.childNodes[1].getAttribute("aria-disabled"), "true");

  let changedValue = "";
  select.addEventListener("change", (event) => {
    changedValue = event.detail.value;
  });
  select.open();
  assert.equal(select.listbox.hidden, false);
  assert.equal(select.trigger.getAttribute("aria-expanded"), "true");
  assert.equal(
    select.trigger.getAttribute("aria-activedescendant"),
    select.listbox.childNodes[0].getAttribute("id"),
  );
  select.close();
  assert.equal(select.listbox.hidden, false);
  assert.equal(select.listbox.getAttribute("data-state"), "closing");
  assert.equal(select.trigger.getAttribute("aria-expanded"), "false");
  await new Promise((resolve) => setTimeout(resolve, 170));
  assert.equal(select.listbox.hidden, true);

  assert.equal(select.value, "design");
  select.value = "engineering";
  assert.equal(select.control.value, "engineering");
  assert.equal(select.value, "engineering");
  assert.equal(changedValue, "");

  const controlled = TinyUI.Select({
    options: [{ value: "active", label: "Active" }],
    value: "active",
    disabled: true,
  });
  assert.equal(controlled.control.value, "active");
  assert.equal(controlled.control.disabled, true);
  assert.equal(controlled.trigger.disabled, true);
});

test("Select compact size reduces trigger, option and popup density", () => {
  const select = TinyUI.Select({
    size: "sm",
    options: [{ value: "design", label: "Design" }],
  });

  assert.match(select.trigger.className, /min-h-8/);
  assert.match(select.trigger.className, /px-2\.5/);
  assert.match(select.listbox.className, /p-1/);
  assert.match(select.listbox.childNodes[0].className, /min-h-7/);
  assert.match(select.listbox.childNodes[0].className, /py-0\.5/);
  assert.match(select.listbox.childNodes[0].className, /text-xs/);
  select.destroy();
});

test("Select.destroy releases its portaled listbox and is idempotent", () => {
  const select = TinyUI.Select({ options: [{ value: "ar", label: "Argentina" }] });
  const popup = select.listbox;

  assert.ok(popup.parentNode);
  select.open();
  assert.equal(popup.hidden, false);

  select.destroy();
  assert.equal(popup.parentNode, null);
  select.destroy();
  select.open();
  assert.equal(popup.parentNode, null);
});

test("Select supports declarative compound JSX children", async () => {
  const runtime = await import("../dist/esm/jsx-runtime.js");
  const { Select } = TinyUI;
  const select = runtime.jsx(Select, {
    name: "country",
    placeholder: "Choose a country",
    defaultValue: "uy",
    children: [
      runtime.jsx(Select.Trigger, {
        className: "h-14 border-purple-500",
        children: [
          runtime.jsx(Select.Value, { className: "font-semibold text-blue-700" }),
          runtime.jsx(Select.Icon, { className: "right-5 size-3" }),
        ],
      }),
      runtime.jsxs(Select.Options, {
        className: "max-h-40 rounded-xl bg-slate-50",
        children: [
          runtime.jsx(Select.Option, {
            value: "ar",
            className: "px-5 text-blue-700",
            children: "Argentina",
          }),
          runtime.jsx(Select.Option, {
            value: "uy",
            className: "rounded-full",
            children: "Uruguay",
          }),
          runtime.jsx(Select.Option, {
            value: "br",
            disabled: true,
            children: "Brasil",
          }),
        ],
      }),
    ],
  });

  assert.equal(select.tagName, "DIV");
  assert.equal(select.value, "uy");
  assert.equal(select.control.name, "country");
  assert.equal(select.trigger.getAttribute("role"), "combobox");
  assert.match(select.trigger.className, /h-14/);
  assert.match(select.trigger.className, /border-purple-500/);
  assert.match(select.trigger.childNodes[0].className, /font-semibold/);
  assert.match(select.trigger.childNodes[0].className, /text-blue-700/);
  assert.equal(select.trigger.childNodes[0].getAttribute("data-slot"), "select-value");
  assert.equal(select.trigger.childNodes[1].getAttribute("data-slot"), "select-chevron");
  assert.equal(select.listbox.childNodes.length, 3);
  assert.match(select.listbox.className, /max-h-40/);
  assert.match(select.listbox.childNodes[0].className, /px-5/);
  assert.match(select.listbox.childNodes[0].className, /text-blue-700/);
  assert.match(select.listbox.childNodes[1].className, /rounded-full/);
  assert.equal(select.listbox.childNodes[0].childNodes[0].textContent, "Argentina");
  assert.equal(select.listbox.childNodes[2].getAttribute("aria-disabled"), "true");
});

test("Select supports trigger and option icons plus centralized selection events", async () => {
  const runtime = await import("../dist/esm/jsx-runtime.js");
  const { Select } = TinyUI;
  const startIcon = document.createElement("span");
  startIcon.textContent = "★";
  const optionStartIcon = document.createElement("span");
  optionStartIcon.textContent = "A";
  const optionEndIcon = document.createElement("span");
  optionEndIcon.textContent = "✓";
  let selectedByCallback = 0;
  let changedByCallback = 0;
  let selectedByEvent = 0;
  let lastSelectionEvent;

  const select = runtime.jsx(Select, {
    startIcon,
    onSelect: (value, option, event) => {
      selectedByCallback += 1;
      assert.equal(value, "alpha");
      assert.equal(option?.label, "Alpha");
      lastSelectionEvent = event;
    },
    onChange: () => {
      changedByCallback += 1;
    },
    children: runtime.jsx(Select.Options, {
      children: runtime.jsx(Select.Option, {
        value: "alpha",
        startIcon: optionStartIcon,
        endIcon: optionEndIcon,
        events: {
          focus: () => {
            selectedByEvent += 1;
          },
        },
        children: "Alpha",
      }),
    }),
  });
  select.addEventListener("select", (event) => {
    selectedByEvent += 1;
    assert.equal(event.detail.value, "alpha");
    assert.equal(event.detail.option.label, "Alpha");
  });

  assert.equal(
    select.trigger.childNodes[0].getAttribute("data-slot"),
    "select-start-icon",
  );
  assert.equal(select.trigger.childNodes[0].childNodes[0], startIcon);
  const option = select.listbox.childNodes[0];
  assert.equal(
    option.childNodes[0].getAttribute("data-slot"),
    "select-option-start-icon",
  );
  assert.equal(option.childNodes[0].childNodes[0], optionStartIcon);
  assert.equal(option.childNodes[1].textContent, "Alpha");
  assert.equal(option.childNodes[2].getAttribute("data-slot"), "select-option-end-icon");
  assert.equal(option.childNodes[2].childNodes[0], optionEndIcon);

  select.open();
  option.dispatchEvent(new Event("focus"));
  option.dispatchEvent(new Event("click"));
  assert.equal(select.value, "alpha");
  assert.equal(selectedByCallback, 1);
  assert.equal(changedByCallback, 1);
  assert.equal(selectedByEvent, 2);
  assert.equal(lastSelectionEvent.type, "select");
  assert.equal(lastSelectionEvent.bubbles, true);

  select.open();
  option.dispatchEvent(new Event("click"));
  assert.equal(selectedByCallback, 2);
  assert.equal(changedByCallback, 1);
  assert.equal(selectedByEvent, 3);

  select.open();
  const enterEvent = new Event("keydown");
  Object.defineProperty(enterEvent, "key", { value: "Enter" });
  select.trigger.dispatchEvent(enterEvent);
  assert.equal(selectedByCallback, 3);
  assert.equal(changedByCallback, 1);
  assert.equal(selectedByEvent, 4);
});

test("Select.Icon accepts a custom native DOM icon", async () => {
  const runtime = await import("../dist/esm/jsx-runtime.js");
  const { Select } = TinyUI;
  const icon = document.createElement("span");
  icon.setAttribute("data-testid", "custom-select-icon");
  const select = runtime.jsx(Select, {
    children: runtime.jsx(Select.Trigger, {
      children: [
        runtime.jsx(Select.Value, {}),
        runtime.jsx(Select.Icon, { icon, className: "size-8 text-red-500" }),
      ],
    }),
  });

  const iconWrapper = select.trigger.childNodes[1];
  assert.equal(iconWrapper.getAttribute("data-slot"), "select-icon-template");
  assert.equal(iconWrapper.getAttribute("aria-hidden"), "true");
  assert.equal(iconWrapper.childNodes[0], icon);
  assert.equal(iconWrapper.getAttribute("data-custom-icon"), "true");
  assert.match(iconWrapper.className, /size-8/);
  assert.match(iconWrapper.className, /text-red-500/);
  assert.doesNotMatch(iconWrapper.className, /size-5/);
  select.open();
  assert.equal(iconWrapper.childNodes[0], icon);
  select.close();
});

test("Input exposes native properties and accessible invalid state", () => {
  const input = TinyUI.Input({
    type: "email",
    size: "lg",
    name: "email",
    placeholder: "you@example.com",
    required: true,
    invalid: true,
  });

  assert.equal(input.tagName, "INPUT");
  assert.equal(input.type, "email");
  assert.equal(input.name, "email");
  assert.equal(input.placeholder, "you@example.com");
  assert.equal(input.required, true);
  assert.equal(input.getAttribute("aria-invalid"), "true");
  assert.equal(input.getAttribute("data-slot"), "input");
  assert.match(input.className, /border-red-500/);
  assert.match(input.className, /h-10/);
});

test("Card family creates semantic native elements and stable data slots", () => {
  const title = TinyUI.CardTitle({}, "Account");
  const description = TinyUI.CardDescription({}, "Manage your account");
  const header = TinyUI.CardHeader({}, title, description);
  const content = TinyUI.CardContent({}, "Card body");
  const footer = TinyUI.CardFooter({}, "Card actions");
  const card = TinyUI.Card({}, header, content, footer);

  assert.equal(card.tagName, "DIV");
  assert.equal(card.getAttribute("data-slot"), "card");
  assert.equal(header.getAttribute("data-slot"), "card-header");
  assert.equal(title.tagName, "H3");
  assert.equal(title.getAttribute("data-slot"), "card-title");
  assert.equal(description.tagName, "P");
  assert.equal(description.getAttribute("data-slot"), "card-description");
  assert.equal(content.getAttribute("data-slot"), "card-content");
  assert.equal(footer.getAttribute("data-slot"), "card-footer");
  assert.equal(card.childNodes.length, 3);
});

test("Badge applies a semantic variant and supports custom class overrides", () => {
  const badge = TinyUI.Badge(
    { variant: "success", className: "rounded-md px-4" },
    "Active",
  );

  assert.equal(badge.tagName, "SPAN");
  assert.equal(badge.childNodes[0]?.textContent, "Active");
  assert.equal(badge.getAttribute("data-slot"), "badge");
  assert.equal(badge.getAttribute("data-variant"), "success");
  assert.match(badge.className, /bg-emerald-600/);
  assert.match(badge.className, /rounded-md/);
  assert.match(badge.className, /px-4/);
});

test("createElement applies typed roles and ARIA attributes with predictable precedence", () => {
  const button = TinyUI.createElement(
    "button",
    {
      role: "switch",
      attributes: { "aria-label": "Fallback label", title: "Notifications" },
      aria: {
        "aria-label": "Enable notifications",
        "aria-checked": true,
        "aria-describedby": "notifications-help",
      },
    },
    "Notifications",
  );

  assert.equal(button.getAttribute("role"), "switch");
  assert.equal(button.getAttribute("aria-label"), "Enable notifications");
  assert.equal(button.getAttribute("aria-checked"), "true");
  assert.equal(button.getAttribute("aria-describedby"), "notifications-help");
  assert.equal(button.getAttribute("title"), "Notifications");
  assert.throws(
    () => TinyUI.createElement("div", { aria: { title: "not aria" } }),
    /not a valid aria-/,
  );
});

test("setAriaAttributes serializes boolean states, removes nullish values and validates names", () => {
  const element = new MockElement(document, "div");
  TinyUI.setAriaAttributes(element, {
    "aria-hidden": false,
    "aria-live": "polite",
    "aria-label": null,
  });

  assert.equal(element.getAttribute("aria-hidden"), "false");
  assert.equal(element.getAttribute("aria-live"), "polite");
  assert.equal(element.getAttribute("aria-label"), null);
  assert.throws(
    () => TinyUI.setAriaAttributes(element, { title: "not aria" }),
    /not a valid aria-/,
  );
});

test("Input synchronizes invalid state with aria-invalid without discarding other ARIA attributes", () => {
  const input = TinyUI.Input({
    invalid: true,
    aria: {
      "aria-invalid": false,
      "aria-describedby": "email-error",
    },
  });

  assert.equal(input.getAttribute("aria-invalid"), "true");
  assert.equal(input.getAttribute("aria-describedby"), "email-error");
});

test("Textarea creates a native multi-line control with invalid ARIA state", () => {
  const textarea = TinyUI.Textarea({
    size: "lg",
    rows: 5,
    name: "message",
    placeholder: "Write a message",
    invalid: true,
  });

  assert.equal(textarea.tagName, "TEXTAREA");
  assert.equal(textarea.rows, 5);
  assert.equal(textarea.name, "message");
  assert.equal(textarea.getAttribute("aria-invalid"), "true");
  assert.equal(textarea.getAttribute("data-slot"), "textarea");
  assert.match(textarea.className, /min-h-28/);
  assert.match(textarea.className, /border-red-500/);
});

test("Checkbox uses a native checkbox input and preserves native state", () => {
  const checkbox = TinyUI.Checkbox({
    checked: true,
    disabled: true,
    required: true,
    name: "terms",
    value: "accepted",
  });

  assert.equal(checkbox.tagName, "INPUT");
  assert.equal(checkbox.type, "checkbox");
  assert.equal(checkbox.checked, true);
  assert.equal(checkbox.disabled, true);
  assert.equal(checkbox.required, true);
  assert.equal(checkbox.name, "terms");
  assert.equal(checkbox.value, "accepted");
  assert.equal(checkbox.getAttribute("data-slot"), "checkbox");

  const invalidCheckbox = TinyUI.Checkbox({ invalid: true });
  assert.equal(invalidCheckbox.getAttribute("aria-invalid"), "true");
});

test("Label, Separator and Skeleton expose native semantics and stable slots", () => {
  const label = TinyUI.Label({ properties: { htmlFor: "email" } }, "Email");
  const separator = TinyUI.Separator({ decorative: false, orientation: "vertical" });
  const decorativeSeparator = TinyUI.Separator();
  const skeleton = TinyUI.Skeleton({ className: "h-4 w-24" });

  assert.equal(label.tagName, "LABEL");
  assert.equal(label.htmlFor, "email");
  assert.equal(label.getAttribute("data-slot"), "label");
  assert.equal(separator.getAttribute("role"), "separator");
  assert.equal(separator.getAttribute("aria-orientation"), "vertical");
  assert.equal(separator.getAttribute("data-slot"), "separator");
  assert.equal(decorativeSeparator.getAttribute("aria-hidden"), "true");
  assert.equal(decorativeSeparator.getAttribute("role"), null);
  assert.equal(skeleton.getAttribute("aria-hidden"), "true");
  assert.equal(skeleton.getAttribute("data-slot"), "skeleton");
  assert.match(skeleton.className, /animate-pulse/);
});

test("multiple Select instances keep their state and selection events isolated", () => {
  const selections = [0, 0, 0];
  const changes = [0, 0, 0];
  const values = ["one", "two", "three"];
  const selects = values.map((value, index) =>
    TinyUI.Select({
      defaultValue: value,
      options: [
        { value, label: `Initial ${index + 1}` },
        { value: `next-${index + 1}`, label: `Next ${index + 1}` },
      ],
      onSelect: (selectedValue) => {
        selections[index] += 1;
        assert.equal(selectedValue, `next-${index + 1}`);
      },
      onChange: (selectedValue) => {
        changes[index] += 1;
        assert.equal(selectedValue, `next-${index + 1}`);
      },
    }),
  );

  assert.equal(
    new Set(selects.map((select) => select.trigger.getAttribute("id"))).size,
    3,
  );
  assert.equal(
    new Set(selects.map((select) => select.listbox.getAttribute("id"))).size,
    3,
  );

  selects.forEach((select) => select.open());
  assert.deepEqual(
    selects.map((select) => select.value),
    values,
  );
  assert.deepEqual(
    selects.map((select) => select.listbox.hidden),
    [false, false, false],
  );

  selects[1].listbox.childNodes[1].dispatchEvent(new Event("click"));
  assert.deepEqual(
    selects.map((select) => select.value),
    ["one", "next-2", "three"],
  );
  assert.deepEqual(selections, [0, 1, 0]);
  assert.deepEqual(changes, [0, 1, 0]);

  selects[2].listbox.childNodes[1].dispatchEvent(new Event("click"));
  assert.deepEqual(
    selects.map((select) => select.value),
    ["one", "next-2", "next-3"],
  );
  assert.deepEqual(selections, [0, 1, 1]);
  assert.deepEqual(changes, [0, 1, 1]);

  selects[0].listbox.childNodes[1].dispatchEvent(new Event("click"));
  assert.deepEqual(
    selects.map((select) => select.value),
    ["next-1", "next-2", "next-3"],
  );
  assert.deepEqual(selections, [1, 1, 1]);
  assert.deepEqual(changes, [1, 1, 1]);
});

test("Select.Trigger and Select.Option forward native JSX events to their final DOM nodes", async () => {
  const runtime = await import("../dist/esm/jsx-runtime.js");
  const { Select } = TinyUI;
  let triggerClicks = 0;
  let optionClicks = 0;
  const select = runtime.jsx(Select, {
    children: [
      runtime.jsx(Select.Trigger, {
        onClick: () => {
          triggerClicks += 1;
        },
        children: [runtime.jsx(Select.Value, {}), runtime.jsx(Select.Icon, {})],
      }),
      runtime.jsx(Select.Options, {
        children: runtime.jsx(Select.Option, {
          value: "one",
          onClick: () => {
            optionClicks += 1;
          },
          children: "One",
        }),
      }),
    ],
  });

  select.trigger.dispatchEvent(new Event("click"));
  assert.equal(triggerClicks, 1);
  select.listbox.childNodes[0].dispatchEvent(new Event("click"));
  assert.equal(optionClicks, 1);
  assert.equal(select.value, "one");
});

test("Select legacy options render their optional leading and trailing icons", () => {
  const startIcon = document.createElement("span");
  const endIcon = document.createElement("span");
  const select = TinyUI.Select({
    options: [{ value: "one", label: "One", startIcon, endIcon }],
  });

  assert.equal(
    select.listbox.childNodes[0].childNodes[0].getAttribute("data-slot"),
    "select-option-start-icon",
  );
  assert.equal(select.listbox.childNodes[0].childNodes[0].childNodes[0], startIcon);
  assert.equal(
    select.listbox.childNodes[0].childNodes[2].getAttribute("data-slot"),
    "select-option-end-icon",
  );
  assert.equal(select.listbox.childNodes[0].childNodes[2].childNodes[0], endIcon);
});
