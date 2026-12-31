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
 * A callback that reads the layout returns a function that writes: the writes run after the reads of all elements.
 */
export function resizeObserver(callback: ResizeRead): ResizeObserver {
  return isServer ? (idle as unknown as ResizeObserver) : new SharedResizeObserver(callback);
}

/** Reads the layout, and returns what to write if something changed. */
export type ResizeRead = (entries: ResizeObserverEntry[], observer: ResizeObserver) => void | (() => void);

/** The observers of each watched element. */
const watching = new WeakMap<Element, Set<SharedResizeObserver>>();
let native: ResizeObserver | undefined;

/**
 * All elements of the library share one native observer. With an observer for each element, the browser renders the
 * elements between two callbacks, and the next callback that reads the layout makes it calculate the page again. Here all
 * callbacks of a frame run first, and then the elements render.
 */
class SharedResizeObserver implements ResizeObserver {
  private targets = new Set<Element>();
  constructor(private callback: ResizeRead) {}

  observe(target: Element) {
    if (this.targets.has(target)) return;
    this.targets.add(target);
    native ??= new ResizeObserver(deliver);
    const known = watching.get(target);
    if (known) {
      known.add(this);
      // The browser reports the size of an element that it already watches only after a new start.
      native.unobserve(target);
    } else watching.set(target, new Set([this]));
    native.observe(target);
  }

  unobserve(target: Element) {
    if (!this.targets.delete(target)) return;
    const known = watching.get(target);
    if (!known?.delete(this) || known.size) return;
    watching.delete(target);
    native?.unobserve(target);
  }

  disconnect() {
    for (const target of [...this.targets]) this.unobserve(target);
  }

  /** Called by the shared observer. */
  run(entries: ResizeObserverEntry[]): void | (() => void) {
    const own = entries.filter((entry) => this.targets.has(entry.target));
    return own.length ? this.callback(own, this) : undefined;
  }
}

function deliver(entries: ResizeObserverEntry[]) {
  const jobs = new Map<SharedResizeObserver, ResizeObserverEntry[]>();
  for (const entry of entries) for (const observer of watching.get(entry.target) ?? []) {
    const list = jobs.get(observer);
    if (list) list.push(entry);
    else jobs.set(observer, [entry]);
  }
  // An error of one component does not stop the others.
  const safely = <T>(run: () => T) => { try { return run(); } catch (error) { reportError(error); } };
  const writes = [...jobs].map(([observer, list]) => safely(() => observer.run(list)));
  for (const write of writes) if (typeof write === "function") safely(write);
}

/**
 * A `MutationObserver` in a browser; an observer that does nothing during server rendering. Use
 * it for an observer in a class field: the field exists as soon as the element exists.
 */
export function mutationObserver(callback: MutationCallback): MutationObserver {
  return isServer ? (idle as unknown as MutationObserver) : new MutationObserver(callback);
}

/**
 * A `mutationObserver()` for the children of `host`: a child that comes or goes, an attribute of a child, a text of the host. A
 * change deeper in the page does not call it: a container can hold a whole page, and something in it changes all the time.
 * `depth` 2 also takes the children of the children (the regions of the cards in a grid).
 */
export function childrenObserver(host: Element, callback: (records: MutationRecord[]) => void, depth = 1): MutationObserver {
  const near = (node: Node | null, levels: number): boolean => node === host || (levels > 0 && !!node && near(node.parentNode, levels - 1));
  return mutationObserver((records) => {
    const own = records.filter((r) => near(r.target, r.type === "childList" ? depth - 1 : depth));
    if (own.length) callback(own);
  });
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
