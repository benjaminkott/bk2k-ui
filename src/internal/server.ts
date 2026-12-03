import { adoptStyles, isServer, type LitElement } from "lit";

// Server rendering.
//
// The components render on a server with @lit-labs/ssr: the page has their shadow roots as
// Declarative Shadow DOM, so it shows and can be indexed before any script runs. In the browser a
// component does not hydrate that HTML: when it upgrades, it renders its shadow root again, as
// without a server. A component reads its children, its parent and the browser while it renders,
// and the server cannot know them; a fresh render cannot keep a stale value of the server.

const idle = { observe() {}, unobserve() {}, disconnect() {}, takeRecords: () => [] };

/**
 * A `ResizeObserver` in a browser; an observer that does nothing during server rendering. Use it
 * for an observer in a class field: the field exists as soon as the element exists.
 */
export function resizeObserver(callback: ResizeObserverCallback): ResizeObserver {
  return isServer ? (idle as unknown as ResizeObserver) : new ResizeObserver(callback);
}

/**
 * A `MutationObserver` in a browser; an observer that does nothing during server rendering. Use
 * it for an observer in a class field: the field exists as soon as the element exists.
 */
export function mutationObserver(callback: MutationCallback): MutationObserver {
  return isServer ? (idle as unknown as MutationObserver) : new MutationObserver(callback);
}

/**
 * The element, to read its light DOM (`children`, `querySelector`, `textContent`); null during
 * server rendering, where the element has no light DOM.
 */
export function lightDom<T extends Element>(el: T): T | null {
  return isServer ? null : el;
}

const hooked = new WeakSet<object>();
const INTERNALS = "hydrate-internals-";

/**
 * Lets the elements of a class render over the HTML of the server. The element empties the shadow
 * root that came with the page and renders it again, with the styles of its class. It also removes
 * the ARIA attributes that the server wrote for ElementInternals. This holds also when the page
 * loads the hydrate support of @lit-labs/ssr-client for other elements. `define()` calls it for
 * each component of the library.
 */
export function renderOverServerHtml(ctor: CustomElementConstructor) {
  const proto = ctor.prototype as LitElement & { createRenderRoot(): HTMLElement | DocumentFragment };
  if (hooked.has(proto)) return;
  hooked.add(proto);
  const createRenderRoot = proto.createRenderRoot;
  proto.createRenderRoot = function (this: LitElement) {
    const root = this.shadowRoot;
    if (!root) return createRenderRoot.call(this);
    // The server wrote the ARIA of ElementInternals as attributes, marked `hydrate-internals-*`:
    // the element sets it through its internals again.
    for (const name of this.getAttributeNames()) {
      if (!name.startsWith(INTERNALS)) continue;
      this.removeAttribute(name.slice(INTERNALS.length));
      this.removeAttribute(name);
    }
    root.replaceChildren();
    adoptStyles(root, (this.constructor as typeof LitElement).elementStyles);
    return root;
  };
}
