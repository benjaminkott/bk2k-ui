import type { LitElement, ReactiveController } from "lit";
import { gridStep } from "./grid-step.js";

/** One result: a radio, a row of a selectable group, an element of the app with a Tab stop, or a link. */
const RESULT = "bk-radio, bk-item[tabindex], a[href], [tabindex='0']";

/** The results in an element, in order. A link inside a result is a part of it. A button is not a result. */
function resultsOf(container: Element): HTMLElement[] {
  const found = new Set<HTMLElement>();
  for (const el of container.querySelectorAll<HTMLElement & { href?: unknown; disabled?: boolean }>("*")) {
    const link = el.localName.includes("-") && el.localName !== "bk-button" && !!el.href;
    if (!(link || el.matches(RESULT)) || el.disabled || !el.checkVisibility()) continue;
    let parent = el.parentElement;
    while (parent && parent !== container && !found.has(parent)) parent = parent.parentElement;
    if (!parent || parent === container) found.add(el);
  }
  return [...found];
}

const plain = (e: KeyboardEvent) => !e.defaultPrevented && !e.isComposing && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey;

/**
 * The arrow keys between a search field and its results (`results="<id>"` of `bk-input-text` and `bk-input-search`):
 * - ↓ in the field moves the focus to the first result, in a radio group to its Tab stop. The field calls `enter()`.
 * - ↑ in the first row of the results moves the focus back to the field.
 * - Between links and rows, which have no arrow keys of their own, the arrow keys move as in a grid (`gridStep`).
 * The results are in the tree of the field. The listeners are on the root of that tree, so the app can render the
 * results later or again. They exist only while the field names results.
 */
export class ResultsKeys implements ReactiveController {
  private root?: Node;

  constructor(private host: LitElement & { resultsId: string | undefined }) {
    host.addController(this);
  }

  hostConnected() {
    // The first time, `hostUpdated` binds. It does not run on a server.
    if (this.host.hasUpdated) this.bind();
  }

  hostUpdated() {
    this.bind();
  }

  hostDisconnected() {
    this.unbind();
  }

  private bind() {
    const root = this.host.resultsId && this.host.isConnected ? this.host.getRootNode() : undefined;
    if (root === this.root) return;
    this.unbind();
    this.root = root;
    // ↑ before the radio group, which wraps to its last row. The other keys after everything that handles them.
    root?.addEventListener("keydown", this.onLeave as EventListener, true);
    root?.addEventListener("keydown", this.onMove as EventListener);
  }

  private unbind() {
    this.root?.removeEventListener("keydown", this.onLeave as EventListener, true);
    this.root?.removeEventListener("keydown", this.onMove as EventListener);
    this.root = undefined;
  }

  private get container() {
    const id = this.host.resultsId;
    return id ? (this.host.getRootNode() as Document | ShadowRoot).getElementById?.(id) ?? null : null;
  }

  /** ↓ in the field. Returns true when the focus moved to the results. */
  enter(e: KeyboardEvent) {
    if (e.key !== "ArrowDown" || !plain(e)) return false;
    const container = this.container;
    const first = container && resultsOf(container)[0];
    if (!first) return false;
    e.preventDefault();
    // A radio group chooses its Tab stop: the checked radio, else the first one.
    (first.localName === "bk-radio" ? first.closest<HTMLElement>("bk-radio-group") ?? first : first).focus();
    return true;
  }

  /** The results, when the focus is on one of them. A control inside a result keeps its keys. */
  private resultsAt(e: KeyboardEvent) {
    const target = e.target as HTMLElement;
    const container = this.container;
    if (!container || container === target || !container.contains(target)) return undefined;
    const results = resultsOf(container);
    return results.includes(target) ? { target, results } : undefined;
  }

  private onLeave = (e: KeyboardEvent) => {
    if (e.key !== "ArrowUp" || !plain(e)) return;
    const at = this.resultsAt(e);
    if (!at) return;
    const { top } = at.target.getBoundingClientRect();
    if (at.results.some((el) => el.getBoundingClientRect().bottom <= top + 1)) return;
    e.preventDefault();
    e.stopPropagation();
    this.host.focus();
  };

  private onMove = (e: KeyboardEvent) => {
    if (!e.key.startsWith("Arrow") || !plain(e)) return;
    const at = this.resultsAt(e);
    if (!at || at.target.localName === "bk-radio") return;
    const items = at.results.filter((el) => el.localName !== "bk-radio");
    const { top } = at.target.getBoundingClientRect();
    // In a list of rows, ← and → have no other result to go to.
    const sideways = e.key === "ArrowLeft" || e.key === "ArrowRight";
    if (sideways && !items.some((el) => el !== at.target && Math.abs(el.getBoundingClientRect().top - top) < 2)) return;
    const next = gridStep(items, at.target, e.key, at.target.matches(":dir(rtl)"));
    if (!next) return;
    e.preventDefault();
    next.focus();
  };
}
