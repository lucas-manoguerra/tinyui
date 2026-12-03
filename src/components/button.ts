import { cn } from "../utils/cn.js";
import { createElement } from "../create-element.js";
import type { TinyChild } from "../types.js";
import type { ComponentOptions } from "./shared.js";

export type ButtonVariant =
  "default" | "secondary" | "outline" | "ghost" | "destructive" | "link";

export type ButtonSize = "default" | "sm" | "lg" | "icon";

export interface ButtonOptions extends ComponentOptions<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}

const buttonVariants: Record<ButtonVariant, string> = {
  default: "bg-slate-900 text-white shadow-sm hover:bg-slate-800",
  secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200",
  outline:
    "border border-slate-300 bg-white shadow-sm hover:bg-slate-50 hover:text-slate-950",
  ghost: "hover:bg-slate-100 hover:text-slate-900",
  destructive: "bg-red-600 text-white shadow-sm hover:bg-red-500",
  link: "text-slate-900 underline-offset-4 hover:underline",
};

const buttonSizes: Record<ButtonSize, string> = {
  default: "h-9 rounded-md px-4 py-2",
  sm: "h-8 rounded-md px-3 text-xs",
  lg: "h-10 rounded-md px-8",
  icon: "size-9",
};

const buttonBase =
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0";

/**
 * Creates a native button with typed visual variants and Tailwind class merging.
 */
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
      attributes: { "data-slot": "button", ...attributes },
    },
    ...children,
  );
}
