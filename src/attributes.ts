import type { AriaAttributes, AttributeValue } from "./types.js";

export function setAttributes(
  element: Element,
  attributes: Readonly<Record<string, AttributeValue>>,
): void {
  for (const [name, value] of Object.entries(attributes)) {
    if (/^on/i.test(name)) {
      throw new TypeError(
        `TinyUI: inline event attribute "${name}" is not supported. Use an event handler instead.`,
      );
    }
    if (value === null || value === undefined) {
      element.removeAttribute(name);
      continue;
    }
    if (typeof value === "boolean") {
      if (name.startsWith("aria-") || name.startsWith("data-")) {
        element.setAttribute(name, String(value));
      } else if (value) {
        element.setAttribute(name, "");
      } else {
        element.removeAttribute(name);
      }
      continue;
    }
    element.setAttribute(name, String(value));
  }
}

/** Applies only aria-* attributes and rejects accidental HTML attribute names. */
export function setAriaAttributes(element: Element, attributes: AriaAttributes): void {
  for (const name of Object.keys(attributes)) {
    if (!/^aria-[a-z][a-z0-9-]*$/.test(name)) {
      throw new TypeError(`TinyUI: "${name}" is not a valid aria-* attribute name.`);
    }
  }

  const normalized = Object.fromEntries(Object.entries(attributes)) as Record<
    string,
    AttributeValue
  >;
  setAttributes(element, normalized);
}
