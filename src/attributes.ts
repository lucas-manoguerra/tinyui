import type { AttributeValue } from "./types.js";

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
