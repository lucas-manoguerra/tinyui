import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combines conditional class values and resolves conflicting Tailwind CSS classes.
 *
 * Targets Tailwind CSS v4. Pass complete class names rather than dynamically
 * constructing utility fragments so Tailwind can detect them at build time.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
