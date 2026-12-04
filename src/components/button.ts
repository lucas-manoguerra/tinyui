import { cn } from "../utils/cn.js";
import { createElement } from "../create-element.js";
import { colors, interaction, radii, shadows, typography } from "../tokens/index.js";
import type { TinyChild } from "../types.js";
import type { ComponentOptions } from "./shared.js";

export type ButtonVariant =
  | "default"
  | "primary"
  | "secondary"
  | "tertiary"
  | "outline"
  | "ghost"
  | "danger"
  | "destructive"
  | "warning"
  | "cancel"
  | "link";
export type ButtonSize = "default" | "sm" | "lg" | "icon";

export interface ButtonOptions extends ComponentOptions<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}

const buttonVariants: Record<ButtonVariant, string> = {
  default: cn(
    colors.surface.strong,
    colors.text.inverse,
    shadows.control,
    "hover:bg-slate-800",
  ),
  primary: cn(
    colors.surface.strong,
    colors.text.inverse,
    shadows.control,
    "hover:bg-slate-800",
  ),
  secondary: cn(colors.surface.muted, colors.text.primary, "hover:bg-slate-200"),
  tertiary: cn(
    "bg-transparent",
    colors.text.secondary,
    "hover:bg-slate-100 hover:text-slate-950",
  ),
  outline: cn(
    "border",
    colors.border.strong,
    colors.surface.default,
    shadows.control,
    "hover:bg-slate-50 hover:text-slate-950",
  ),
  ghost: cn(
    "bg-transparent",
    colors.text.secondary,
    "hover:bg-slate-100 hover:text-slate-950",
  ),
  danger: cn(
    colors.feedback.dangerSurface,
    colors.text.inverse,
    shadows.control,
    "hover:bg-red-500",
  ),
  destructive: cn(
    colors.feedback.dangerSurface,
    colors.text.inverse,
    shadows.control,
    "hover:bg-red-500",
  ),
  warning: cn(
    colors.feedback.warningSurface,
    colors.feedback.warning,
    "hover:bg-amber-200",
  ),
  cancel: cn(
    "border",
    colors.border.strong,
    colors.surface.default,
    colors.text.secondary,
    shadows.control,
    "hover:bg-slate-100",
  ),
  link: cn(colors.text.primary, "underline-offset-4 hover:underline"),
};
const buttonSizes: Record<ButtonSize, string> = {
  default: "h-9 rounded-md px-4 py-2",
  sm: "h-8 rounded-md px-3 text-xs",
  lg: "h-10 rounded-md px-8",
  icon: "size-9",
};
const buttonBase = cn(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-medium",
  typography.body,
  radii.control,
  interaction.transition,
  interaction.focus,
  interaction.disabledButton,
  "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
);

/** Creates a native button with semantic variants and Tailwind class merging. */
export function Button(
  options: ButtonOptions = {},
  ...children: TinyChild[]
): HTMLButtonElement {
  const {
    variant = "default",
    size = "default",
    type = "button",
    disabled,
    className,
    properties,
    attributes,
    ...elementOptions
  } = options;
  return createElement(
    "button",
    {
      ...elementOptions,
      className: cn(buttonBase, buttonVariants[variant], buttonSizes[size], className),
      properties: {
        ...properties,
        type,
        ...(disabled === undefined ? {} : { disabled }),
      },
      attributes: { "data-slot": "button", "data-variant": variant, ...attributes },
    },
    ...children,
  );
}
