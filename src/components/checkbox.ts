import { cn } from "../utils/cn.js";
import { createElement } from "../create-element.js";
import { componentStyles } from "../tokens/index.js";
import type { ComponentOptions } from "./shared.js";
import { definedProperties } from "./shared.js";

export interface CheckboxOptions extends ComponentOptions<HTMLInputElement> {
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  value?: string;
  invalid?: boolean;
}

/** Creates a native checkbox input with an explicit, typed checked state. */
export function Checkbox(options: CheckboxOptions = {}): HTMLInputElement {
  const {
    checked,
    defaultChecked,
    disabled,
    required,
    name,
    value,
    invalid = false,
    className,
    properties,
    attributes,
    aria,
    ...elementOptions
  } = options;
  return createElement("input", {
    ...elementOptions,
    className: cn(
      componentStyles.checkbox,
      invalid && componentStyles.invalidControl,
      className,
    ),
    properties: definedProperties<HTMLInputElement>({
      ...properties,
      type: "checkbox",
      checked,
      defaultChecked,
      disabled,
      required,
      name,
      value,
    }),
    attributes: { "data-slot": "checkbox", ...attributes },
    aria: { ...aria, ...(invalid ? { "aria-invalid": true } : {}) },
  });
}
