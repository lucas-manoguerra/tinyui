import { cn } from "../utils/cn.js";
import { createElement } from "../create-element.js";
import { componentStyles, radii, spacing, typography } from "../tokens/index.js";
import type { TinyChild } from "../types.js";
import type { ComponentOptions } from "./shared.js";

export type CardOptions = ComponentOptions<HTMLDivElement>;
export type CardTitleOptions = ComponentOptions<HTMLHeadingElement>;
export type CardDescriptionOptions = ComponentOptions<HTMLParagraphElement>;

export function Card(
  options: CardOptions = {},
  ...children: TinyChild[]
): HTMLDivElement {
  const { className, attributes, ...elementOptions } = options;
  return createElement(
    "div",
    {
      ...elementOptions,
      className: cn(componentStyles.card, radii.surface, className),
      attributes: { "data-slot": "card", ...attributes },
    },
    ...children,
  );
}
export function CardHeader(
  options: CardOptions = {},
  ...children: TinyChild[]
): HTMLDivElement {
  const { className, attributes, ...elementOptions } = options;
  return createElement(
    "div",
    {
      ...elementOptions,
      className: cn("flex flex-col space-y-1.5", spacing.card, className),
      attributes: { "data-slot": "card-header", ...attributes },
    },
    ...children,
  );
}
export function CardTitle(
  options: CardTitleOptions = {},
  ...children: TinyChild[]
): HTMLHeadingElement {
  const { className, attributes, ...elementOptions } = options;
  return createElement(
    "h3",
    {
      ...elementOptions,
      className: cn(typography.heading, className),
      attributes: { "data-slot": "card-title", ...attributes },
    },
    ...children,
  );
}
export function CardDescription(
  options: CardDescriptionOptions = {},
  ...children: TinyChild[]
): HTMLParagraphElement {
  const { className, attributes, ...elementOptions } = options;
  return createElement(
    "p",
    {
      ...elementOptions,
      className: cn("text-sm text-slate-500", className),
      attributes: { "data-slot": "card-description", ...attributes },
    },
    ...children,
  );
}
export function CardContent(
  options: CardOptions = {},
  ...children: TinyChild[]
): HTMLDivElement {
  const { className, attributes, ...elementOptions } = options;
  return createElement(
    "div",
    {
      ...elementOptions,
      className: cn("p-6 pt-0", className),
      attributes: { "data-slot": "card-content", ...attributes },
    },
    ...children,
  );
}
export function CardFooter(
  options: CardOptions = {},
  ...children: TinyChild[]
): HTMLDivElement {
  const { className, attributes, ...elementOptions } = options;
  return createElement(
    "div",
    {
      ...elementOptions,
      className: cn("flex items-center p-6 pt-0", className),
      attributes: { "data-slot": "card-footer", ...attributes },
    },
    ...children,
  );
}
