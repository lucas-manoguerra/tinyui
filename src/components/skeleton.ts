import { cn } from "../utils/cn.js";
import { createElement } from "../create-element.js";
import type { TinyChild } from "../types.js";
import type { ComponentOptions } from "./shared.js";

export type SkeletonOptions = ComponentOptions<HTMLDivElement>;

/** Creates a decorative placeholder surface for loading content. */
export function Skeleton(
  options: SkeletonOptions = {},
  ...children: TinyChild[]
): HTMLDivElement {
  const { className, attributes, aria, ...elementOptions } = options;

  return createElement(
    "div",
    {
      ...elementOptions,
      className: cn("animate-pulse rounded-md bg-slate-200", className),
      attributes: { "data-slot": "skeleton", ...attributes },
      aria: { ...aria, "aria-hidden": true },
    },
    ...children,
  );
}
