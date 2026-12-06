/**
 * Loads each element of the library when it first is in the page, for an app with a bundler that splits code
 * (Vite, Rollup, webpack, esbuild with `splitting`). The app imports one module instead of each element:
 *
 * ```ts
 * import "@bk2k/ui/autoload.js";
 * ```
 *
 * - The bundler makes one chunk for each element. The first load of a page contains only this module, the tokens and
 *   the elements that the page shows.
 * - The module looks at the document and at each shadow root that the app attaches after the import (the shadow roots
 *   of the components of the app). An element of the library loads the elements of its own shadow root itself.
 * - `tokens.css` (or the tokens that this module adds) hides an element until it is defined (`--bk-cloak-timeout`).
 *   Add `cloak` from `@bk2k/ui/base.js` to the styles of a component of the app.
 * - An app can still import an element itself, for example the elements of the first screen: then they are in the
 *   first load and show without a wait. A function of the library (`toast()`, `confirmDialog()`) needs its import.
 * - With the condition `bk-static` (a bundle without code splitting) the module loads nothing and shows a warning.
 *   Import each element there.
 *
 * The standalone build has its own loader (`dist/standalone/auto.js`, USAGE.md, "Without a bundler").
 */
import { lateParts } from "#bk/internal/late/autoload.js";
import { adoptTokens } from "./tokens.js";

const asked = new Set<string>();
const watched = new WeakSet<Node>();
let observer: MutationObserver | undefined;

/** Loads the element of `tag` once. A tag that is not an element of the library does not count. */
function ask(tag: string) {
  if (asked.has(tag) || !tag.startsWith("bk-") || customElements.get(tag)) return;
  const load = lateParts[tag];
  if (!load) return;
  asked.add(tag);
  load().catch((error: unknown) => {
    asked.delete(tag);
    console.error(error);
  });
}

/** Loads each undefined element in `root`. */
function scan(root: ParentNode) {
  if (root instanceof Element && !customElements.get(root.localName)) ask(root.localName);
  for (const el of root.querySelectorAll(":not(:defined)")) ask(el.localName);
}

/** Looks at `root` now and at each element that comes into it later. */
function watch(root: Document | ShadowRoot) {
  if (watched.has(root)) return;
  watched.add(root);
  observer!.observe(root, { childList: true, subtree: true });
  scan(root);
}

function start() {
  if (Object.keys(lateParts).length === 0) {
    console.warn("@bk2k/ui: autoload.js loads nothing in a bundle with the condition bk-static. Import each element.");
    return;
  }
  adoptTokens();
  observer = new MutationObserver((records) => {
    for (const record of records) for (const node of record.addedNodes) if (node instanceof Element) scan(node);
  });
  watch(document);
  // The shadow roots that the server rendered (declarative shadow DOM) are there already.
  for (const el of document.querySelectorAll("*")) if (el.shadowRoot && !lateParts[el.localName]) watch(el.shadowRoot);
  // Each shadow root that the app attaches from now on. An element of the library imports its own parts.
  const attach = Element.prototype.attachShadow;
  Element.prototype.attachShadow = function (this: Element, init: ShadowRootInit) {
    const root = attach.call(this, init);
    if (!lateParts[this.localName]) watch(root);
    return root;
  };
}

if (typeof document !== "undefined") start();

export {};
