import { isServer } from "lit";
import { adoptTokens } from "../tokens.js";
import { libraryTags } from "./elements.js";
import { renderOverServerHtml } from "./server.js";

/**
 * Registers a custom element once. Two copies of the library on one page (or HMR) must not throw,
 * so an existing definition wins. Also makes sure the design tokens are in the document, and that an
 * element renders over the HTML of the server (see `renderOverServerHtml`).
 * In the browser, each call also schedules the check for elements of the library that no code defines.
 */
export function define(tag: string, ctor: CustomElementConstructor) {
  adoptTokens();
  if (!isServer) scheduleCheck();
  if (customElements.get(tag)) return;
  if (!isServer) renderOverServerHtml(ctor);
  customElements.define(tag, ctor);
}

// The check for undefined elements of the library.
//
// An app imports each element that it uses. Without the import, the browser shows the tag as an unknown element,
// and its content can disappear without an error. After the page loads, the check looks for tags of the library
// that no code defines, and shows a warning for each tag. It waits CHECK_DELAY after the last define() call and
// then for an idle period: the app can import its elements, and late loads (internal/late.ts) can end first.
// A later define() (an app that loads a page later) schedules the check again.

/** The time in ms after the last define() call before the check waits for an idle period. */
const CHECK_DELAY = 2000;

/** The tags that showed a warning. Each tag shows one warning (also the warning of internal/late.ts). */
export const warnedTags = new Set<string>();

/**
 * The tags that a component of the library loads late by itself (internal/late.ts, a loader exists). In a shadow root of
 * the library such a tag stays undefined until its feature is in use: the check shows no warning for it.
 */
export const lateTags = new Set<string>();

let known: Set<string> | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;
let queued = false;

function scheduleCheck() {
  // A check that waits for an idle period includes the elements of this call.
  if (queued || typeof document === "undefined") return;
  clearTimeout(timer);
  timer = setTimeout(queueCheck, CHECK_DELAY);
}

function queueCheck() {
  // The page still loads: wait again.
  if (document.readyState !== "complete") {
    timer = setTimeout(queueCheck, CHECK_DELAY);
    return;
  }
  queued = true;
  const run = () => {
    queued = false;
    reportUndefinedElements();
  };
  if (typeof requestIdleCallback === "function") requestIdleCallback(run, { timeout: CHECK_DELAY });
  else setTimeout(run, 0);
}

/**
 * Shows a warning for each element of the library in `root` that no code defines, with the first such element. It also looks into the open
 * shadow root of each defined element of the library: a part that a component renders but that did not load. There it
 * skips a tag that the component loads late by itself (`lateTags`): the component loads it when its feature is in use.
 * Internal: define() calls it when the browser is idle. Tests call it directly.
 */
export function reportUndefinedElements(root: Document | ShadowRoot = document): void {
  known ??= new Set(libraryTags.split(" ").map((name) => `bk-${name}`));
  for (const el of root.querySelectorAll("*")) {
    const tag = el.localName;
    if (!tag.startsWith("bk-") || !known.has(tag)) continue;
    if (!customElements.get(tag)) {
      if (warnedTags.has(tag) || (root !== document && lateTags.has(tag))) continue;
      warnedTags.add(tag);
      console.warn(`@bk2k/ui: <${tag}> is in the page, but no code defines it. Add: import "@bk2k/ui/${tag}.js";`, el);
    } else if (el.shadowRoot) reportUndefinedElements(el.shadowRoot);
  }
}
