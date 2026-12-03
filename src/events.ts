import type { Unsubscribe } from "./types.js";

export function listen<K extends keyof HTMLElementEventMap>(
  target: HTMLElement,
  type: K,
  handler: (event: HTMLElementEventMap[K]) => void,
  options?: boolean | AddEventListenerOptions,
): Unsubscribe;
export function listen(
  target: EventTarget,
  type: string,
  handler: (event: Event) => void,
  options?: boolean | AddEventListenerOptions,
): Unsubscribe;
export function listen(
  target: EventTarget,
  type: string,
  handler: (event: Event) => void,
  options?: boolean | AddEventListenerOptions,
): Unsubscribe {
  const listener: EventListener = (event) => handler(event);
  target.addEventListener(type, listener, options);
  return () => target.removeEventListener(type, listener, options);
}
