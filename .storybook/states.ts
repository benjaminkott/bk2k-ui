// Interaction states in stories, set the way the browser sets them.
//
// A "States" story marks a cell with `data-state="hover" | "active" | "focus"` (focus = keyboard
// focus). The state goes to the part a real pointer or Tab reaches, the cell's target: the first
// focusable part inside it, shadow roots included (a field's input, a chip's remove button, the
// pencil of an inline edit), or `data-state-part="<selector>"` looked up through shadow roots. Then
// every node on the path from the target up to the cell gets what it would really match:
// - hover: `:hover` on the target and all its ancestors;
// - active: `:active` + `:hover` on the same path (a press is always over the element), and mouse
//   focus (`:focus` without `:focus-visible`) on the focusable part it lands in, unless the
//   component cancels the pointerdown or mousedown (then the browser moves no focus either);
// - focus: `:focus` + `:focus-visible` on the target, `:focus` on the shadow hosts it sits in
//   (delegated focus), `:focus-within` on the whole path.
// A tooltip around the target shows, as it does for real keyboard focus and for a resting pointer (hover).
// The target also gets the pointer or focus events a real interaction sends (without pointerup or
// click, so nothing is chosen), for components that react in script.
// storybook-addon-pseudo-states rewrites those pseudo-classes into `.pseudo-*` classes (also in
// shadow roots); this module only sets the classes, never the `-all` variants that switch a state
// on for a whole subtree. `make states` (scripts/states.mjs) compares every cell with the real
// interaction and fails where they differ, and where the real state looks like the cell at rest: a
// state that shows nothing (an element that stays hidden on focus, a state on the wrong part) would
// match its simulation too. Mark a cell whose state changes nothing on purpose (a disabled button
// under the pointer) with `data-state-still`.

export type StateKind = "hover" | "active" | "focus";

// Everything focus can land on, roving items (`tabindex="-1"`: menu items, calendar days) included.
const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]):not([type='hidden']), select:not([disabled]), textarea:not([disabled]), [tabindex]";
const CLASSES = ["hover", "active", "focus", "focus-visible", "focus-within"].map((s) => `pseudo-${s}`);

/** First element matching `selector` in `root`, its light DOM and all shadow roots below it. */
function findDeep(root: Element | ShadowRoot, selector: string): Element | null {
  if (root instanceof Element && root.shadowRoot) {
    const inShadow = findDeep(root.shadowRoot, selector);
    if (inShadow) return inShadow;
  }
  for (const el of root.children) {
    if (el.matches(selector)) return el;
    const inner = findDeep(el, selector);
    if (inner) return inner;
  }
  return null;
}

/** A host with delegated focus (a `bk-button` with a roving `tabindex`) hands focus to its inner control: that control is what a real Tab lands on. */
function delegated(el: Element): Element {
  for (let next: Element | null; el.shadowRoot?.delegatesFocus && (next = findDeep(el.shadowRoot, FOCUSABLE)); ) el = next;
  return el;
}

/** The part of a cell a real pointer or Tab reaches. */
export function stateTarget(cell: Element): Element {
  const part = cell.getAttribute("data-state-part");
  if (part) return findDeep(cell, part) ?? cell;
  return delegated(cell.matches(FOCUSABLE) ? cell : findDeep(cell, FOCUSABLE) ?? cell);
}

/** The innermost element at a point, looking into shadow roots. */
function deepElementFromPoint(x: number, y: number): Element | null {
  let el = document.elementFromPoint(x, y);
  // Text slotted through several shadow roots can lead back to a host already seen: stop there.
  const seen = new Set<Element>();
  while (el?.shadowRoot && !seen.has(el)) {
    seen.add(el);
    let inner = el.shadowRoot.elementFromPoint(x, y);
    // Over slotted text the shadow root answers with its host; the text really sits in the slot's
    // box chain, so take the innermost shadow element whose box holds the point.
    if (inner === el) inner = [...el.shadowRoot.querySelectorAll("*")].filter((n) => {
      const r = n.getBoundingClientRect();
      return r.width && r.height && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    }).pop() ?? null;
    if (!inner) break;
    el = inner;
  }
  return el;
}

/** Whether `node` is `root` or inside it, crossing shadow boundaries. */
function within(node: Node | null, root: Element) {
  for (let n = node; n; n = n instanceof ShadowRoot ? n.host : n.parentNode) if (n === root) return true;
  return false;
}

/** Where a pointer on the target's centre really lands: the innermost element there (the tab's
 * inner button, the card's frame), as long as it belongs to the target. */
export function pointerTarget(cell: Element): Element {
  const target = stateTarget(cell);
  const r = target.getBoundingClientRect();
  const hit = deepElementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
  return hit && within(hit, target) ? hit : target;
}

/** Target up to the cell, crossing shadow boundaries. */
function path(target: Element, cell: Element): Element[] {
  const out: Element[] = [];
  for (let n: Node | null = target; n; n = n instanceof ShadowRoot ? n.host : n.parentNode) {
    if (n instanceof Element) out.push(n);
    if (n === cell) break;
  }
  return out;
}

const cells = (root: ParentNode) => [...root.querySelectorAll<HTMLElement>("[data-state]")];

/** Removes every simulated state below `root`, shadow roots included. */
export function clearStates(root: ParentNode = document) {
  const walk = (r: ParentNode) => r.querySelectorAll("*").forEach((el) => {
    el.classList.remove(...CLASSES);
    if (Object.hasOwn(el, "matches")) {
      delete (el as Partial<Element>).matches;
      el.dispatchEvent(new FocusEvent("focusout", { bubbles: true, composed: true }));
    }
    if (el.shadowRoot) walk(el.shadowRoot);
  });
  walk(root);
}

/** Each pressed cell has a pointer of its own: a component that follows its pointer on the window must not follow the next cell. */
let pointers = 1000;

/** Simulates the state of one cell. */
export function applyState(cell: Element) {
  const kind = cell.getAttribute("data-state") as StateKind;
  const target = kind === "focus" ? stateTarget(cell) : pointerTarget(cell);
  const nodes = path(target, cell);
  // A press also focuses what it lands in (mouse focus: :focus without :focus-visible), unless the
  // component cancels the press, as the browser does (a clear button that keeps focus in its field).
  let pressCancelled = false;
  // Components that react in script (a listbox moves its highlight to the option under the pointer
  // or to its active option on focus) get the events a real interaction sends.
  if (kind === "hover" || kind === "active") {
    const r = target.getBoundingClientRect();
    const at = { bubbles: true, composed: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 };
    target.dispatchEvent(new PointerEvent("pointerover", at));
    // pointerenter and mouseenter do not bubble: a real pointer sends them to the target (a chart opens its tooltip on them).
    target.dispatchEvent(new PointerEvent("pointerenter", { ...at, bubbles: false }));
    target.dispatchEvent(new MouseEvent("mouseover", at));
    target.dispatchEvent(new MouseEvent("mouseenter", { ...at, bubbles: false }));
    target.dispatchEvent(new PointerEvent("pointermove", at));
    target.dispatchEvent(new MouseEvent("mousemove", at));
    if (kind === "active") {
      const down = new PointerEvent("pointerdown", { ...at, pointerId: ++pointers, button: 0, cancelable: true });
      target.dispatchEvent(down);
      const mouse = new MouseEvent("mousedown", { ...at, button: 0, cancelable: true });
      if (!down.defaultPrevented) target.dispatchEvent(mouse);
      pressCancelled = down.defaultPrevented || mouse.defaultPrevented;
    }
  }
  const focused = kind === "focus" ? target : kind === "active" && !pressCancelled ? nodes.find((el) => el.matches(FOCUSABLE)) ?? null : null;
  if (focused) {
    // A component that asks for :focus-visible in script (the value over the thumb of a slider) gets the answer of a real Tab.
    if (kind === "focus") focused.matches = (selector) => Element.prototype.matches.call(focused, selector.replaceAll(":focus-visible", "*"));
    focused.dispatchEvent(new FocusEvent("focus"));
    focused.dispatchEvent(new FocusEvent("focusin", { bubbles: true, composed: true }));
  }
  for (const el of nodes) {
    // A pointer that rests on a tooltip's target shows the tooltip (make states waits for its delay).
    if (kind === "hover" && el.localName === "bk-tooltip") (el as HTMLElement & { show?: () => void }).show?.();
    if (kind === "hover" || kind === "active") el.classList.add("pseudo-hover");
    if (kind === "active") el.classList.add("pseudo-active");
  }
  if (focused) {
    for (const el of path(focused, cell)) {
      // A real Tab onto a tooltip's target shows the tooltip (its focusin handler asks the browser for :focus-visible, which a simulation cannot give).
      if (kind === "focus" && el.localName === "bk-tooltip") (el as HTMLElement & { show?: () => void }).show?.();
      el.classList.add("pseudo-focus-within");
      if (el === focused) el.classList.add("pseudo-focus", ...(kind === "focus" ? ["pseudo-focus-visible"] : []));
      else if (within(focused, el) && el.shadowRoot) el.classList.add("pseudo-focus");
    }
  }
}

/** Waits until the Lit elements below `root` (shadow roots included) have rendered. */
async function settled(root: ParentNode) {
  for (let round = 0; round < 3; round++) {
    const pending: Promise<unknown>[] = [];
    const walk = (r: ParentNode) => r.querySelectorAll("*").forEach((el) => {
      const done = (el as { updateComplete?: Promise<unknown> }).updateComplete;
      if (done) pending.push(done);
      if (el.shadowRoot) walk(el.shadowRoot);
    });
    walk(root);
    await Promise.all(pending);
    await new Promise(requestAnimationFrame);
  }
}

/** Simulates every cell below `root` once it has rendered. */
export async function applyStates(root: ParentNode) {
  await settled(root);
  clearStates(root);
  cells(root).forEach(applyState);
}

// For scripts/states.mjs: the same targeting as the simulation.
Object.assign(window, { __bkStates: { cells: () => cells(document), stateTarget, pointerTarget, applyState, clearStates, applyStates } });
