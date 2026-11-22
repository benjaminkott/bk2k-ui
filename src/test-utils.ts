/**
 * Shared helpers for the browser tests (not part of the library).
 * They wait for a known condition, never for a fixed time.
 */

type Updating = Element & { updateComplete?: Promise<unknown> };

/** Resolves after `n` animation frames (layout, ResizeObserver and rAF callbacks ran). */
export function frames(n = 2): Promise<void> {
  return new Promise((resolve) => {
    const step = (left: number) => (left <= 0 ? resolve() : requestAnimationFrame(() => step(left - 1)));
    step(n);
  });
}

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

/**
 * Resolves when every custom element below `root` (also in shadow roots) is defined and has
 * finished its Lit update, and the next frame ran. Repeats while an update starts new ones.
 */
export async function settled(root: ParentNode = document.body): Promise<void> {
  await document.fonts.ready;
  for (let round = 0; round < 10; round++) {
    const els = deepElements(root);
    const undefinedTags = [...new Set(els.filter((el) => el.localName.includes("-") && !customElements.get(el.localName)).map((el) => el.localName))];
    // An import may still register the tag; do not block on tags that never register.
    await Promise.race([Promise.all(undefinedTags.map((t) => customElements.whenDefined(t))), frames(1)]);
    const results = await Promise.all(els.map((el) => el.updateComplete));
    await frames(1);
    // updateComplete resolves to false when another update is pending.
    if (results.every((r) => r !== false) && deepElements(root).length === els.length) return;
  }
}

/** Resolves when `event` fires on `target`. */
export function nextEvent(target: EventTarget, event: string): Promise<Event> {
  return new Promise((resolve) => target.addEventListener(event, resolve, { once: true }));
}

/** Resolves when every running animation inside `el` (also in its shadow root) has finished. */
export async function animationsDone(el: Element): Promise<void> {
  const all = [...el.getAnimations({ subtree: true }), ...(el.shadowRoot ? deepElements(el.shadowRoot).flatMap((n) => n.getAnimations()) : [])];
  await Promise.all(all.map((a) => a.finished.catch(() => undefined)));
}
