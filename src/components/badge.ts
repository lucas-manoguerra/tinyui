import { cn } from "../utils/cn.js";
import { createElement } from "../create-element.js";
import type { TinyChild } from "../types.js";
import type { ComponentOptions } from "./shared.js";

export type BadgeVariant =
  "default" | "secondary" | "outline" | "destructive" | "success" | "warning";

export interface BadgeOptions extends ComponentOptions<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const badgeVariants: Record<BadgeVariant, string> = {
  default: "border-transparent bg-slate-900 text-white",
  secondary: "border-transparent bg-slate-100 text-slate-900",
  outline: "border-slate-300 text-slate-900",
  destructive: "border-transparent bg-red-600 text-white",
  success: "border-transparent bg-emerald-600 text-white",
  warning: "border-transparent bg-amber-100 text-amber-950",
};

const badgeBase =
  "inline-flex w-fit shrink-0 items-center gap-1 overflow-hidden rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2";

/**
 * Creates a compact status or category badge.
 */
export function Badge(
  options: BadgeOptions = {},
  ...children: TinyChild[]
): HTMLSpanElement {
  const { variant = "default", className, attributes, ...elementOptions } = options;

  return createElement(
    "span",
    {
      ...elementOptions,
      className: cn(badgeBase, badgeVariants[variant], className),
      attributes: { "data-slot": "badge", "data-variant": variant, ...attributes },
    },
    ...children,
  );
}
