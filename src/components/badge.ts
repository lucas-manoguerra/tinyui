import { cn } from "../utils/cn.js";
import { createElement } from "../create-element.js";
import { colors, radii } from "../tokens/index.js";
import type { TinyChild } from "../types.js";
import type { ComponentOptions } from "./shared.js";

export type BadgeVariant =
  "default" | "secondary" | "outline" | "destructive" | "success" | "warning";
export interface BadgeOptions extends ComponentOptions<HTMLSpanElement> {
  variant?: BadgeVariant;
}
const badgeVariants: Record<BadgeVariant, string> = {
  default: cn("border-transparent", colors.surface.strong, colors.text.inverse),
  secondary: cn("border-transparent", colors.surface.muted, colors.text.primary),
  outline: cn(colors.border.strong, colors.text.primary),
  destructive: cn(
    "border-transparent",
    colors.feedback.dangerSurface,
    colors.text.inverse,
  ),
  success: cn("border-transparent", colors.feedback.successSurface, colors.text.inverse),
  warning: cn(
    "border-transparent",
    colors.feedback.warningSurface,
    colors.feedback.warning,
  ),
};
const badgeBase = cn(
  "inline-flex w-fit shrink-0 items-center gap-1 overflow-hidden border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap transition-colors",
  radii.pill,
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2",
);

/** Creates a compact status or category badge. */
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
