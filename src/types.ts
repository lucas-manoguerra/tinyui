import type { ClassValue } from "clsx";

export type AttributeValue = string | number | boolean | null | undefined;

export type TinyChild =
  Node | string | number | boolean | null | undefined | readonly TinyChild[];

export type TinyEventHandlers = Partial<{
  [K in keyof HTMLElementEventMap]: (event: HTMLElementEventMap[K]) => void;
}>;

export interface ElementOptions<T extends HTMLElement> {
  document?: Document;
  className?: ClassValue;
  attributes?: Readonly<Record<string, AttributeValue>>;
  properties?: Partial<T>;
  style?: Partial<CSSStyleDeclaration>;
  events?: TinyEventHandlers;
}

export type Unsubscribe = () => void;
