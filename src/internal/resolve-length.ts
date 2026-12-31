import { isServer } from "lit";

/** One hidden probe for the page. It is in the tree of an element only while a length is read. */
let probe: HTMLElement | undefined;

/** The lengths that an element read, with the box that is as wide as each of them. */
interface Kept { box: HTMLElement; lengths: Map<string, { px: number; ruler: HTMLElement }> }
const kept = new WeakMap<Element, Kept>();
const owners = new WeakMap<Element, { lengths: Kept["lengths"]; value: string }>();

/**
 * Tells when a kept length is not correct any more: a token, the root font size or a media query changed the width of
 * its ruler. The module makes this observer before an element makes its own, so it runs first in a frame.
 */
const rulers: ResizeObserver | undefined = isServer || typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver((entries) => {
  for (const { target, contentRect } of entries) {
    const owner = owners.get(target);
    if (!target.isConnected) {
      // The element left the page: this observer must not keep it. The next read makes a new ruler.
      rulers!.unobserve(target);
      owner?.lengths.delete(owner.value);
      target.remove();
      continue;
    }
    const entry = owner?.lengths.get(owner.value);
    if (entry && Math.abs(entry.px - contentRect.width) > 0.1) entry.px = NaN;
  }
});

/**
 * The px of a token text that depends only on the root font size, for all elements. The width scale is the same almost
 * everywhere, so many elements that start together need one probe and not one each.
 */
const shared = new Map<string, number>();
const SHARED_WORDS = new Set(["calc", "min", "max", "round", "clamp", "up", "down", "nearest", "px", "rem"]);

const rootSize = (el: Element) => getComputedStyle(el.ownerDocument.documentElement).fontSize;

/** The key of a length in `shared`, or `undefined` for one that depends on more than the root font size (`em`, `%`, `cqi`). */
function sharedKey(el: Element, value: string): string | undefined {
  const [, name, other] = /^var\((--[\w-]+)(?:,([^]*))?\)$/.exec(value.startsWith("--") ? `var(${value})` : value) ?? [];
  if (!name) return undefined;
  return textKey((getComputedStyle(el).getPropertyValue(name) || other || "").trim(), rootSize(el));
}

function textKey(text: string, fontSize: string): string | undefined {
  if (!text || /[^\w\s.,()*/+-]/.test(text) || (text.match(/[a-z]+/gi) ?? []).some((word) => !SHARED_WORDS.has(word))) return undefined;
  return `${text}|${fontSize}`;
}

/** The rulers of this frame. They go into the page together: each new node makes the next read force the styles again. */
let waiting: (() => void)[] = [];
function attach(ruler: () => void) {
  if (!waiting.length) requestAnimationFrame(() => {
    const all = waiting;
    waiting = [];
    for (const run of all) run();
  });
  waiting.push(ruler);
}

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

/**
 * `resolveLength()` for code that runs on each step of a resize. The first read forces the styles of the page; the next
 * ones do not. A hidden ruler in the shadow root has the length as its width, and an observer drops the kept value when
 * the ruler changes. An element without a shadow root reads each time: the library adds nothing to the DOM of the app.
 */
export function keptLength(el: Element, value: string, fallback = 0): number {
  if (!rulers || !el.shadowRoot || !el.isConnected) return resolveLength(el, value, fallback);
  let all = kept.get(el);
  const known = all?.lengths.get(value);
  if (known && !Number.isNaN(known.px)) return known.px;
  const key = sharedKey(el, value);
  const px = (key === undefined ? undefined : shared.get(key)) ?? resolveLength(el, value, NaN);
  if (Number.isNaN(px)) return fallback;
  if (key !== undefined) shared.set(key, px);
  if (known) {
    known.px = px;
    return px;
  }
  if (!all) {
    const box = el.ownerDocument.createElement("span");
    box.style.cssText = "position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: 0; block-size: 0; contain: strict; visibility: hidden; pointer-events: none";
    box.ariaHidden = "true";
    const root = el.shadowRoot;
    kept.set(el, (all = { box, lengths: new Map() }));
    attach(() => root.append(box));
  }
  const ruler = el.ownerDocument.createElement("span");
  ruler.style.cssText = `position: absolute; box-sizing: content-box; block-size: 0; width: ${value.startsWith("--") ? `var(${value})` : value}`;
  const { box } = all;
  all.lengths.set(value, { px, ruler });
  owners.set(ruler, { lengths: all.lengths, value });
  attach(() => {
    box.append(ruler);
    rulers.observe(ruler);
  });
  return px;
}

/**
 * `resolveLength()` for a read now and then, for example when a popup opens. It always gives the value of this moment.
 * A length that depends only on the root font size (almost each token) needs no probe after the first read.
 */
export function currentLength(el: Element, value: string, fallback = 0): number {
  if (isServer || !el.isConnected) return fallback;
  const key = sharedKey(el, value);
  const px = (key === undefined ? undefined : shared.get(key)) ?? resolveLength(el, value, NaN);
  if (Number.isNaN(px)) return fallback;
  if (key !== undefined) shared.set(key, px);
  return px;
}

/**
 * Many tokens of an element in px, each with the value that it has when no style sets it. The elements of a page share
 * the lengths that they know. One probe reads all others, so the browser calculates the styles once and not for each token.
 */
export function currentLengths<K extends string>(el: Element, tokens: Record<K, number>): Record<K, number> {
  const out = { ...tokens };
  if (isServer || !el.isConnected) return out;
  const style = getComputedStyle(el), fontSize = rootSize(el), open: { name: K; key?: string; part: HTMLElement }[] = [];
  for (const name of Object.keys(tokens) as K[]) {
    const text = style.getPropertyValue(name).trim();
    if (!text) continue;
    const key = textKey(text, fontSize), known = key === undefined ? undefined : shared.get(key);
    if (known !== undefined) { out[name] = known; continue; }
    const part = el.ownerDocument.createElement("span");
    part.style.marginLeft = `var(${name})`;
    open.push({ name, key, part });
  }
  if (!open.length) return out;
  const box = el.ownerDocument.createElement("span");
  box.style.cssText = "position: absolute; visibility: hidden; pointer-events: none";
  box.append(...open.map((o) => o.part));
  (el.shadowRoot ?? el).appendChild(box);
  for (const { name, key, part } of open) {
    const px = parseFloat(getComputedStyle(part).marginLeft);
    if (!Number.isFinite(px)) continue;
    out[name] = px;
    if (key !== undefined) shared.set(key, px);
  }
  box.remove();
  return out;
}

/** A step of the width scale in px (`md` → `--bk-width-md`), resolved in the context of the element. */
export function widthStep(el: Element, step: WidthStep, fallback = 0): number {
  return keptLength(el, `--bk-width-${step}`, fallback);
}

/** A step of the breakpoint scale in px (`md` → `--bk-breakpoint-md`), resolved in the context of the element. */
export function breakpointStep(el: Element, step: BreakpointStep, fallback = 0): number {
  return keptLength(el, `--bk-breakpoint-${step}`, fallback);
}
