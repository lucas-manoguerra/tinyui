import { append } from "./append.js";
import { setAttributes } from "./attributes.js";
import { setStyles } from "./styles.js";
import type { TinyChild } from "./types.js";

export type JSXType = keyof HTMLElementTagNameMap | ((...args: never[]) => unknown);

export interface JSXProps {
  children?: TinyChild;
  key?: string | number;
  ref?: ((node: Node) => void) | { current: Node | null };
  [name: string]: unknown;
}

export function jsx(type: JSXType, props: JSXProps | null, _key?: string): Node {
  void _key;
  const input = props ?? {};
  const { children, ref, ...attributes } = input;
  delete attributes.key;

  if (typeof type === "function") {
    const componentProps: Record<string, unknown> = { ...attributes };
    const componentEvents: Record<string, EventListener> = {};
    for (const [name, value] of Object.entries(componentProps)) {
      const match = /^on([A-Z].*)$/.exec(name);
      if (
        match &&
        match[1] !== "Change" &&
        match[1] !== "Select" &&
        typeof value === "function"
      ) {
        componentEvents[match[1]!.toLowerCase()] = value as EventListener;
        delete componentProps[name];
      }
    }
    if (Object.keys(componentEvents).length) {
      componentProps.events = {
        ...((componentProps.events as object | undefined) ?? {}),
        ...componentEvents,
      };
    }
    const component = type as (
      props: Record<string, unknown>,
      ...children: TinyChild[]
    ) => unknown;
    const result = component(
      { ...componentProps, ...(children === undefined ? {} : { children }) },
      ...(children === undefined ? [] : [children as TinyChild]),
    );
    if (result && typeof result === "object" && "nodeType" in result) {
      assignRef(ref, result as Node);
      return result as Node;
    }
    throw new TypeError("TinyUI JSX: function components must return a DOM Node.");
  }

  const doc = globalThis.document;
  if (!doc) {
    throw new Error(
      "TinyUI JSX: a DOM Document is required to create intrinsic elements.",
    );
  }

  const element = doc.createElement(type);
  const nativeProperties: Record<string, unknown> = {};
  const htmlAttributes: Record<string, string | number | boolean | null | undefined> = {};
  const eventPattern = /^on([A-Z].*)$/;

  for (const [name, value] of Object.entries(attributes)) {
    if (
      name === "children" ||
      name === "key" ||
      name === "ref" ||
      value === undefined ||
      value === null
    )
      continue;
    const eventMatch = eventPattern.exec(name);
    if (eventMatch && typeof value === "function") {
      element.addEventListener(eventMatch[1]!.toLowerCase(), value as EventListener);
    } else if (name === "style" && typeof value === "object") {
      setStyles(element, value as Partial<CSSStyleDeclaration>);
    } else if (name === "className") {
      element.setAttribute("class", String(value));
    } else if (
      name in element &&
      !name.startsWith("aria-") &&
      !name.startsWith("data-")
    ) {
      nativeProperties[name] = value;
    } else if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    ) {
      htmlAttributes[name] = value;
    }
  }

  Object.assign(element, nativeProperties);
  if (Object.keys(htmlAttributes).length) setAttributes(element, htmlAttributes);
  if (children !== undefined) append(element, children as TinyChild);
  assignRef(ref, element);
  return element;
}

export function jsxs(type: JSXType, props: JSXProps | null, key?: string): Node {
  return jsx(type, props, key);
}

export function Fragment(props: { children?: TinyChild }): DocumentFragment {
  const doc = globalThis.document;
  if (!doc)
    throw new Error("TinyUI JSX: a DOM Document is required to create a Fragment.");
  const fragment = doc.createDocumentFragment();
  if (props.children !== undefined) append(fragment, props.children);
  return fragment;
}

function assignRef(ref: JSXProps["ref"] | undefined, node: Node): void {
  if (typeof ref === "function") ref(node);
  else if (ref && typeof ref === "object") ref.current = node;
}

/** TypeScript JSX namespace for the automatic TinyUI runtime. */
// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace JSX {
  export type Element = Node;
  export interface ElementChildrenAttribute {
    children: unknown;
  }
  export interface IntrinsicAttributes {
    key?: string | number;
    ref?: ((node: Node) => void) | { current: Node | null };
  }
  export interface IntrinsicElements {
    [elementName: string]: Record<string, unknown>;
  }
}
