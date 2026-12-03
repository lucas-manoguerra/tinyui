import type { ClassValue } from "clsx";
import type { ElementOptions } from "../types.js";

export type ComponentOptions<T extends HTMLElement> = Omit<
  ElementOptions<T>,
  "className"
> & {
  className?: ClassValue;
};

export function definedProperties<T extends object>(values: Partial<T>): Partial<T> {
  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== undefined),
  ) as Partial<T>;
}
