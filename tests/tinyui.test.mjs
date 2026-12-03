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

test("publishes matching ESM and CommonJS entry points", () => {
  assert.deepEqual(Object.keys(TinyUICJS).sort(), Object.keys(TinyUI).sort());
  assert.equal(typeof TinyUI.createElement, "function");
  assert.equal(typeof TinyUI.cn, "function");
});

test("public component and utility subpaths work in ESM and CommonJS", () => {
  assert.equal(typeof ComponentSubpath.Button, "function");
  assert.equal(typeof ComponentSubpath.Card, "function");
  assert.equal(typeof ComponentsCJS.Input, "function");
  assert.equal(typeof ComponentsCJS.Badge, "function");
  assert.equal(cnFromUtilsSubpath("px-2", "px-4"), "px-4");
  assert.equal(UtilsCJS.cn("py-2", "py-4"), "py-4");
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
