// The headings of a `bk-prose` are in its shadow root, so the browser finds no target for `page.html#install`. This
// module does the step of the browser for all connected `bk-prose` elements of the page:
// - It goes to the target after the first text of an element (also when the text arrives later), on `hashchange` and
//   on a click of a link to the hash that the address already has.
// - It does not move a reader who acted (wheel, touch, pointer, key, scrollbar) before the target was there.
// - It does not move on reload, Back or Forward: the browser restores the scroll position there.
// - An element of the document with the same id has priority: the browser goes to it.

/** A `bk-prose`: the element and the targets in its text. */
export interface ProseTarget extends HTMLElement {
  /** The element of the text with this id. */
  targetOf(id: string): HTMLElement | null;
}

const elements = new Set<ProseTarget>();
/** The address that waits for its target, and the address that needs no further step. */
let open: string | undefined;
let done: string | undefined;
/** The scroll position when the address started to wait: another position shows that the reader scrolled. */
let from: number | undefined;
/** The address of the last Back or Forward. */
let traversed: string | undefined;
/** The element of the link that the user clicked: it has priority over the other elements. */
let preferred: ProseTarget | undefined;
let started = false;
let scheduled = false;

/** The `navigation` API, where the browser has it. */
const navigationApi = () => (window as Window & { navigation?: EventTarget }).navigation;

function wait(scrollY: number) {
  open = location.href;
  done = undefined;
  from = scrollY;
}

function settle() {
  open = from = undefined;
  done = location.href;
}

/** The id in the address: as written, then decoded (the order of the browser). */
function hashIds(): string[] {
  const raw = location.hash.slice(1);
  if (!raw) return [];
  try {
    const decoded = decodeURIComponent(raw);
    return decoded === raw ? [raw] : [raw, decoded];
  } catch {
    return [raw];
  }
}

const shown = (el: Element) => el.getClientRects().length > 0;

function find(ids: string[]) {
  const order = [...elements].sort((a, b) =>
    a === preferred ? -1 : b === preferred ? 1 : a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  for (const id of ids) {
    for (const el of order) {
      const target = el.targetOf(id);
      if (target && shown(target)) return target;
    }
  }
  return null;
}

/** Scrolls to the target and moves the focus there, as the browser does for a fragment. */
function show(target: HTMLElement) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // "auto" follows the `scroll-behavior` of the page, as a fragment does.
  target.scrollIntoView({ block: "start", behavior: calm ? "instant" : "auto" });
  if (!target.hasAttribute("tabindex")) {
    target.tabIndex = -1;
    target.dataset.proseTarget = "";
    // The browser keeps the start point of Tab at the element after the focus leaves it.
    target.addEventListener("blur", () => {
      target.removeAttribute("tabindex");
      delete target.dataset.proseTarget;
    }, { once: true });
  }
  target.focus({ preventScroll: true });
}

function go() {
  if (scheduled) return;
  scheduled = true;
  // A frame later, all elements of this task have their text, and the parts above the target have their size.
  requestAnimationFrame(async () => {
    await Promise.all([...elements].flatMap((el) => [...el.shadowRoot!.querySelectorAll("bk-code")].map((code) => code.updateComplete)));
    scheduled = false;
    const ids = hashIds();
    if (!ids.length || done === location.href) return;
    if (from !== undefined && open === location.href && Math.abs(window.scrollY - from) > 1) return settle();
    const native = ids.map((id) => document.getElementById(id)).find((el) => el && shown(el));
    if (native) return settle();
    const target = find(ids);
    if (!target) return;
    settle();
    preferred = undefined;
    show(target);
  });
}

function onHashChange() {
  if (traversed === location.href) return settle();
  wait(window.scrollY);
  go();
}

function onEntryChange(e: Event) {
  traversed = (e as Event & { navigationType?: string }).navigationType === "traverse" ? location.href : undefined;
}

function onAct() {
  if (location.hash) settle();
}

function onClick(e: MouseEvent) {
  if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  const path = e.composedPath();
  const link = path.find((n): n is HTMLAnchorElement => n instanceof HTMLAnchorElement);
  if (!link || !link.hash || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
  if (link.href.split("#")[0] !== location.href.split("#")[0]) return;
  preferred = path.find((n): n is ProseTarget => elements.has(n as ProseTarget));
  // Another hash fires `hashchange`. The same hash fires nothing.
  if (link.hash !== location.hash) return;
  wait(window.scrollY);
  go();
}

const ACTS = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

function listen(on: boolean) {
  const method = on ? "addEventListener" : "removeEventListener";
  window[method]("hashchange", onHashChange);
  window[method]("click", onClick as EventListener);
  for (const type of ACTS) window[method](type, onAct, { capture: true, passive: true });
  navigationApi()?.[method]("currententrychange", onEntryChange);
}

/** Registers a connected element. */
export function addProseTarget(el: ProseTarget) {
  if (!elements.size) listen(true);
  elements.add(el);
  if (started) return;
  started = true;
  const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  if (entry?.type === "reload" || entry?.type === "back_forward") done = location.href;
  // A new page starts at the top.
  else wait(0);
}

/** Removes a disconnected element. */
export function removeProseTarget(el: ProseTarget) {
  elements.delete(el);
  if (preferred === el) preferred = undefined;
  if (!elements.size) listen(false);
}

/** An element shows a new text. `first`: it is the first text of the element. */
export function proseTextChanged(first: boolean) {
  if (done === location.href) return;
  // A later text of an element moves the page only while the address waits for its target.
  if (!first && open !== location.href) return;
  go();
}

/** For the tests: forgets the state of the page. */
export function resetProseTargets() {
  open = done = from = traversed = preferred = undefined;
  started = false;
}
