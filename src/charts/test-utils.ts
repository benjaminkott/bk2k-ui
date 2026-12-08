/** Shared helpers for the chart tests (not a component). */
export const settle = () => new Promise((r) => setTimeout(r, 0));

/** Waits until `fn` returns something truthy (ResizeObserver renders a frame later). */
export async function until<T>(fn: () => T, timeout = 5000): Promise<NonNullable<T>> {
  const end = performance.now() + timeout;
  for (;;) {
    const v = fn();
    if (v) return v as NonNullable<T>;
    if (performance.now() > end) throw new Error("timed out");
    // A test page in the background gets no animation frames. A timer still runs there, so the test does not wait in vain.
    await new Promise<void>((r) => { const t = setTimeout(r, 16); requestAnimationFrame(() => { clearTimeout(t); r(); }); });
  }
}

export async function mount<T extends HTMLElement>(markup: string, tag: string, setup?: (el: T) => void): Promise<T> {
  const host = document.createElement("div");
  host.style.width = "600px";
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector(tag) as T & { updateComplete?: Promise<unknown> };
  setup?.(el);
  await settle();
  await el.updateComplete;
  return el;
}

export const press = (target: Element, key: string) =>
  target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, composed: true }));
