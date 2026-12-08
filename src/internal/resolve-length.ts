import { isServer } from "lit";

/** One hidden probe for the page. It is in the tree of an element only while a length is read. */
let probe: HTMLElement | undefined;

/** The names of the width scale (`--bk-width-*`) and of the breakpoint scale (`--bk-breakpoint-*`). */
export type WidthStep = "2xs" | "xs" | "sm" | "md" | "lg" | "xl";
export type BreakpointStep = "sm" | "md" | "lg" | "xl";

/** Whether a value is a step of the width scale. */
export function isWidthStep(value: unknown): value is WidthStep {
  return value === "2xs" || value === "xs" || value === "sm" || value === "md" || value === "lg" || value === "xl";
}

/** Whether a value is a step of the breakpoint scale. */
export function isBreakpointStep(value: unknown): value is BreakpointStep {
  return value === "sm" || value === "md" || value === "lg" || value === "xl";
}

/**
 * Resolves a length in the context of an element, in px. A token is a `calc()` or a `rem` expression, and a custom
 * property keeps it unresolved. A hidden probe takes the value as a margin, and its computed margin is the length in px.
 * `value` is a token name (`"--bk-width-md"`) or a CSS length (`"var(--bk-app-breakpoint, 900px)"`). The result is
 * `fallback` during server rendering, for an element that is not connected, and for a value that does not resolve.
 */
export function resolveLength(el: Element, value: string, fallback = 0): number {
  if (isServer || typeof document === "undefined" || !el.isConnected) return fallback;
  const probeEl = probe?.ownerDocument === el.ownerDocument ? probe : (probe = el.ownerDocument.createElement("span"));
  probeEl.style.cssText = `position: absolute; visibility: hidden; pointer-events: none; margin-left: ${value.startsWith("--") ? `var(${value})` : value}`;
  (el.shadowRoot ?? el).appendChild(probeEl);
  const px = parseFloat(getComputedStyle(probeEl).marginLeft);
  probeEl.remove();
  return Number.isFinite(px) ? px : fallback;
}

/** A step of the width scale in px (`md` → `--bk-width-md`), resolved in the context of the element. */
export function widthStep(el: Element, step: WidthStep, fallback = 0): number {
  return resolveLength(el, `--bk-width-${step}`, fallback);
}

/** A step of the breakpoint scale in px (`md` → `--bk-breakpoint-md`), resolved in the context of the element. */
export function breakpointStep(el: Element, step: BreakpointStep, fallback = 0): number {
  return resolveLength(el, `--bk-breakpoint-${step}`, fallback);
}
