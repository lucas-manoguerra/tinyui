import { cn } from "../utils/cn.js";
import { createElement } from "../create-element.js";
import type { ComponentOptions } from "./shared.js";
import { definedProperties } from "./shared.js";

export type InputSize = "default" | "sm" | "lg";
export type InputType =
  | "text"
  | "search"
  | "url"
  | "tel"
  | "email"
  | "password"
  | "date"
  | "month"
  | "week"
  | "time"
  | "datetime-local"
  | "number"
  | "range"
  | "color"
  | "checkbox"
  | "radio"
  | "file"
  | "hidden"
  | "submit"
  | "image"
  | "reset"
  | "button";

export interface InputOptions extends ComponentOptions<HTMLInputElement> {
  size?: InputSize;
  invalid?: boolean;
  type?: InputType;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  placeholder?: string;
  value?: string;
}

const inputSizes: Record<InputSize, string> = {
  default: "h-9 px-3 py-1 md:text-sm",
  sm: "h-8 px-2.5 text-xs",
  lg: "h-10 px-3",
};

const inputBase =
  "flex w-full min-w-0 rounded-md border border-slate-300 bg-white text-base shadow-sm transition-colors outline-none placeholder:text-slate-400 focus-visible:border-slate-500 focus-visible:ring-2 focus-visible:ring-slate-200 disabled:cursor-not-allowed disabled:opacity-50";

/**
 * Creates a native input. Validation state is exposed through aria-invalid.
 */
export function Input(options: InputOptions = {}): HTMLInputElement {
  const {
    size = "default",
    invalid = false,
    type = "text",
    disabled,
    required,
    name,
    placeholder,
    value,
    className,
    properties,
    attributes,
    ...elementOptions
  } = options;

  return createElement("input", {
    ...elementOptions,
    className: cn(
      inputBase,
      inputSizes[size],
      invalid && "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-100",
      className,
    ),
    properties: definedProperties<HTMLInputElement>({
      ...properties,
      type,
      disabled,
      required,
      name,
      placeholder,
      value,
    }),
    attributes: {
      "data-slot": "input",
      "aria-invalid": invalid ? "true" : undefined,
      ...attributes,
    },
  });
}
