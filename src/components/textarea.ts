import { cn } from "../utils/cn.js";
import { createElement } from "../create-element.js";
import { componentStyles } from "../tokens/index.js";
import type { ComponentOptions } from "./shared.js";
import { definedProperties } from "./shared.js";

export type TextareaSize = "default" | "sm" | "lg";
export interface TextareaOptions extends ComponentOptions<HTMLTextAreaElement> {
  size?: TextareaSize;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  readOnly?: boolean;
  name?: string;
  placeholder?: string;
  value?: string;
  rows?: number;
}
const textareaSizes: Record<TextareaSize, string> = {
  default: "min-h-20 px-3 py-2 text-sm",
  sm: "min-h-16 px-2.5 py-1.5 text-xs",
  lg: "min-h-28 px-3 py-2.5 text-base",
};

/** Creates a native textarea and synchronizes invalid styling with aria-invalid. */
export function Textarea(options: TextareaOptions = {}): HTMLTextAreaElement {
  const {
    size = "default",
    invalid = false,
    disabled,
    required,
    readOnly,
    name,
    placeholder,
    value,
    rows,
    className,
    properties,
    attributes,
    aria,
    ...elementOptions
  } = options;
  return createElement("textarea", {
    ...elementOptions,
    className: cn(
      componentStyles.control,
      textareaSizes[size],
      invalid && componentStyles.invalidControl,
      className,
    ),
    properties: definedProperties<HTMLTextAreaElement>({
      ...properties,
      disabled,
      required,
      readOnly,
      name,
      placeholder,
      value,
      rows,
    }),
    attributes: { "data-slot": "textarea", ...attributes },
    aria: { ...aria, ...(invalid ? { "aria-invalid": true } : {}) },
  });
}
