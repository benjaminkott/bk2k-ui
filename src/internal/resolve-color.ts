import { isServer } from "lit";
import { APPEARANCE_CHANGE_EVENT } from "../appearance.js";
import { mutationObserver } from "./server.js";

/** One hidden probe for the page. It is in the tree of an element only while a colour is read. */
let probe: HTMLElement | undefined;

/**
 * Resolves a colour in the context of an element. The tokens of the library are `light-dark()` and relative colour
 * expressions, and a custom property keeps them unresolved: `getPropertyValue("--bk-accent-solid")` is not a colour.
 * This function gives the colour that the browser computes, in the scope of the element (`data-theme`,
 * `data-bk-scope`, the media queries). A canvas `fillStyle` accepts the result.
 *
 * `value` is a token name (`"--bk-accent-solid"`) or a CSS colour (`"var(--bk-line)"`, `"oklch(0.7 0.1 200)"`).
 * The result is an `rgb()`, `oklch()` or `color()` string, as the browser computes it. A token that does not exist
 * gives the colour of the element. During server rendering, the result is an empty string.
 *
 * A hidden probe element reads the colour. The function puts it into the shadow root of the element (or into the
 * element, if it has no open shadow root), so that it inherits from the element. It reads `color` and removes the
 * probe at once, so no node stays in the tree of the app and the function writes no attribute. One probe serves the
 * whole page.
 *
 * ```ts
 * const ctx = canvas.getContext("2d")!;
 * ctx.fillStyle = resolveColor(canvas, "--bk-accent-solid");
 * ctx.fillRect(0, 0, 40, 40);
 * ```
 */
export function resolveColor(el: Element, value: string): string {
  if (isServer || typeof document === "undefined" || !el.isConnected) return "";
  const probeEl = probe?.ownerDocument === el.ownerDocument ? probe : (probe = el.ownerDocument.createElement("span"));
  probeEl.style.cssText = `display: none; color: ${value.startsWith("--") ? `var(${value})` : value}`;
  (el.shadowRoot ?? el).appendChild(probeEl);
  const color = getComputedStyle(probeEl).color;
  probeEl.remove();
  return color;
}

const WATCHED = ["data-theme", "data-bk-scope", "class", "style"];

/**
 * Calls `callback` when the resolved colours of an element may have changed. That is the case when
 * `prefers-color-scheme` or `prefers-contrast` changes, when `data-theme`, `data-bk-scope`, `class` or `style` changes
 * on the root element or on an ancestor of the element, or when the appearance event of the library fires (palette
 * and text size, see `initAppearance`). The calls come at most once for each animation frame. It returns the function
 * that stops the observation. During server rendering, it does nothing.
 *
 * ```ts
 * const draw = () => { ctx.fillStyle = resolveColor(canvas, "--bk-accent-solid"); ctx.fillRect(0, 0, 40, 40); };
 * draw();
 * const stop = observeColors(canvas, draw); // call stop() when the canvas leaves the page
 * ```
 */
export function observeColors(el: Element, callback: () => void): () => void {
  if (isServer || typeof window === "undefined") return () => {};
  let frame = 0;
  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      callback();
    });
  };
  const queries = ["(prefers-color-scheme: dark)", "(prefers-contrast: more)"].map((q) => matchMedia(q));
  for (const q of queries) q.addEventListener("change", schedule);
  window.addEventListener(APPEARANCE_CHANGE_EVENT, schedule);
  const mo = mutationObserver(schedule);
  const seen = new Set<Node>();
  const watch = (n: Node | null) => {
    if (n && !seen.has(n) && n.nodeType === 1) {
      seen.add(n);
      mo.observe(n, { attributes: true, attributeFilter: WATCHED });
    }
  };
  watch(document.documentElement);
  for (let n: Node | null = el; n; n = n.parentNode ?? (n as ShadowRoot).host ?? null) watch(n);
  return () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    mo.disconnect();
    for (const q of queries) q.removeEventListener("change", schedule);
    window.removeEventListener(APPEARANCE_CHANGE_EVENT, schedule);
  };
}
