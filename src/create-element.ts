import { append } from "./append.js";
import { setAriaAttributes, setAttributes } from "./attributes.js";
import { setStyles } from "./styles.js";
import { cn } from "./utils/cn.js";
import type { ElementOptions, TinyChild } from "./types.js";

export function createElement<K extends keyof HTMLElementTagNameMap>(
  tagName: K,
  options: ElementOptions<HTMLElementTagNameMap[K]> = {},
  ...children: TinyChild[]
): HTMLElementTagNameMap[K] {
  const ownerDocument = options.document ?? globalThis.document;
  if (!ownerDocument) {
    throw new Error(
      "TinyUI: a DOM Document is required. Pass options.document when running outside a browser context.",
    );
  }
  const element = ownerDocument.createElement(tagName);
  if (options.properties) Object.assign(element, options.properties);
  if (options.className !== undefined) element.className = cn(options.className);

  const attributes = {
    ...options.attributes,
    ...(options.role === undefined ? {} : { role: options.role }),
  };
  if (Object.keys(attributes).length > 0) setAttributes(element, attributes);
  if (options.aria) setAriaAttributes(element, options.aria);

  if (options.style) setStyles(element, options.style);
  if (options.events) {
    for (const [eventType, handler] of Object.entries(options.events)) {
      if (handler) element.addEventListener(eventType, handler as EventListener);
    }
  }
  return append(element, ...children);
}
