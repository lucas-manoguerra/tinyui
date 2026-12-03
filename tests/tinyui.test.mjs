import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import * as TinyUI from "../dist/esm/index.js";
import { MockDocument, MockElement, MockNode } from "./helpers.mjs";

const require = createRequire(import.meta.url);
const TinyUICJS = require("../dist/cjs/index.js");
const document = new MockDocument();
globalThis.document = document;

test("publishes matching ESM and CommonJS entry points", () => {
  assert.deepEqual(Object.keys(TinyUICJS).sort(), Object.keys(TinyUI).sort());
  assert.equal(typeof TinyUI.createElement, "function");
  assert.equal(typeof TinyUI.cn, "function");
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
