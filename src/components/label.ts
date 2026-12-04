import { cn } from "../utils/cn.js";
import { createElement } from "../create-element.js";
import type { TinyChild } from "../types.js";
import type { ComponentOptions } from "./shared.js";

export type LabelOptions = ComponentOptions<HTMLLabelElement>;

/** Creates a native label associated with a form control. */
export function Label(
  options: LabelOptions = {},
  ...children: TinyChild[]
): HTMLLabelElement {
  const { className, attributes, ...elementOptions } = options;

  return createElement(
    "label",
    {
      ...elementOptions,
      className: cn(
        "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
        className,
      ),
      attributes: { "data-slot": "label", ...attributes },
    },
    ...children,
  );
}
