import { cn } from "../utils/cn.js";
import { createElement } from "../create-element.js";
import type { ComponentOptions } from "./shared.js";

export type SeparatorOrientation = "horizontal" | "vertical";

export interface SeparatorOptions extends ComponentOptions<HTMLDivElement> {
  orientation?: SeparatorOrientation;
  decorative?: boolean;
}

/** Creates a visual separator or an accessible ARIA separator. */
export function Separator(options: SeparatorOptions = {}): HTMLDivElement {
  const {
    orientation = "horizontal",
    decorative = true,
    className,
    attributes,
    aria,
    ...elementOptions
  } = options;

  return createElement("div", {
    ...elementOptions,
    role: decorative ? null : "separator",
    className: cn(
      "shrink-0 bg-slate-200",
      orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
      className,
    ),
    attributes: { "data-slot": "separator", ...attributes },
    aria: {
      ...aria,
      ...(decorative ? { "aria-hidden": true } : { "aria-orientation": orientation }),
    },
  });
}
