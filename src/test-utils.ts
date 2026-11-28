/**
 * Shared helpers for the browser tests (not part of the library). The ones that apps need too
 * (`frames`, `settled`, `nextEvent`) live in testing.ts (`@bk2k/ui/testing.js`).
 * They wait for a known condition, never for a fixed time.
 */

import { frames, nextEvent, settled } from "./testing.js";

export { frames, nextEvent, settled };

type Updating = Element & { updateComplete?: Promise<unknown> };

/** All elements below `root`, also inside open shadow roots. */
function deepElements(root: ParentNode): Updating[] {
  const out: Updating[] = [];
  const walk = (node: ParentNode) => {
    for (const el of node.querySelectorAll<Updating>("*")) {
      out.push(el);
      if (el.shadowRoot) walk(el.shadowRoot);
    }
  };
  walk(root);
  return out;
}

/** Resolves when every running animation inside `el` (also in its shadow root) has finished. */
export async function animationsDone(el: Element): Promise<void> {
  const all = [...el.getAnimations({ subtree: true }), ...(el.shadowRoot ? deepElements(el.shadowRoot).flatMap((n) => n.getAnimations()) : [])];
  await Promise.all(all.map((a) => a.finished.catch(() => undefined)));
}
