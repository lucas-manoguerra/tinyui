import type { ClassValue } from "clsx";
import type { ElementOptions, TinyChild } from "../types.js";

export type ComponentOptions<T extends HTMLElement> = Omit<
  ElementOptions<T>,
  "className"
> & {
  className?: ClassValue;
  /** JSX children are forwarded as native DOM nodes. */
  children?: TinyChild;
  onClick?: (event: MouseEvent) => void;
  onInput?: (event: Event) => void;
  onKeyDown?: (event: KeyboardEvent) => void;
  onFocus?: (event: FocusEvent) => void;
  onBlur?: (event: FocusEvent) => void;
};

export function definedProperties<T extends object>(values: Partial<T>): Partial<T> {
  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== undefined),
  ) as Partial<T>;
}
