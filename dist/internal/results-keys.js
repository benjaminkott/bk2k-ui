import { gridStep } from "./grid-step.js";
const RESULT = "bk-radio, bk-item[tabindex], a[href], [tabindex='0']";
function resultsOf(container) {
  const found = /* @__PURE__ */ new Set();
  for (const el of container.querySelectorAll("*")) {
    const link = el.localName.includes("-") && el.localName !== "bk-button" && !!el.href;
    if (!(link || el.matches(RESULT)) || el.disabled || !el.checkVisibility())
      continue;
    let parent = el.parentElement;
    while (parent && parent !== container && !found.has(parent))
      parent = parent.parentElement;
    if (!parent || parent === container)
      found.add(el);
  }
  return [...found];
}
const plain = (e) => !e.defaultPrevented && !e.isComposing && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey;
class ResultsKeys {
  host;
  root;
  constructor(host) {
    this.host = host;
    host.addController(this);
  }
  hostConnected() {
    if (this.host.hasUpdated)
      this.bind();
  }
  hostUpdated() {
    this.bind();
  }
  hostDisconnected() {
    this.unbind();
  }
  bind() {
    const root = this.host.resultsId && this.host.isConnected ? this.host.getRootNode() : void 0;
    if (root === this.root)
      return;
    this.unbind();
    this.root = root;
    root?.addEventListener("keydown", this.onLeave, true);
    root?.addEventListener("keydown", this.onMove);
  }
  unbind() {
    this.root?.removeEventListener("keydown", this.onLeave, true);
    this.root?.removeEventListener("keydown", this.onMove);
    this.root = void 0;
  }
  get container() {
    const id = this.host.resultsId;
    return id ? this.host.getRootNode().getElementById?.(id) ?? null : null;
  }
  /** ↓ in the field. Returns true when the focus moved to the results. */
  enter(e) {
    if (e.key !== "ArrowDown" || !plain(e))
      return false;
    const container = this.container;
    const first = container && resultsOf(container)[0];
    if (!first)
      return false;
    e.preventDefault();
    (first.localName === "bk-radio" ? first.closest("bk-radio-group") ?? first : first).focus();
    return true;
  }
  /** The results, when the focus is on one of them. A control inside a result keeps its keys. */
  resultsAt(e) {
    const target = e.target;
    const container = this.container;
    if (!container || container === target || !container.contains(target))
      return void 0;
    const results = resultsOf(container);
    return results.includes(target) ? { target, results } : void 0;
  }
  onLeave = (e) => {
    if (e.key !== "ArrowUp" || !plain(e))
      return;
    const at = this.resultsAt(e);
    if (!at)
      return;
    const { top } = at.target.getBoundingClientRect();
    if (at.results.some((el) => el.getBoundingClientRect().bottom <= top + 1))
      return;
    e.preventDefault();
    e.stopPropagation();
    this.host.focus();
  };
  onMove = (e) => {
    if (!e.key.startsWith("Arrow") || !plain(e))
      return;
    const at = this.resultsAt(e);
    if (!at || at.target.localName === "bk-radio")
      return;
    const items = at.results.filter((el) => el.localName !== "bk-radio");
    const { top } = at.target.getBoundingClientRect();
    const sideways = e.key === "ArrowLeft" || e.key === "ArrowRight";
    if (sideways && !items.some((el) => el !== at.target && Math.abs(el.getBoundingClientRect().top - top) < 2))
      return;
    const next = gridStep(items, at.target, e.key, at.target.matches(":dir(rtl)"));
    if (!next)
      return;
    e.preventDefault();
    next.focus();
  };
}
export {
  ResultsKeys
};
//# sourceMappingURL=results-keys.js.map
