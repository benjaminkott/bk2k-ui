const elements = /* @__PURE__ */ new Set();
let open;
let done;
let from;
let traversed;
let preferred;
let started = false;
let scheduled = false;
const navigationApi = () => window.navigation;
function wait(scrollY) {
  open = location.href;
  done = void 0;
  from = scrollY;
}
function settle() {
  open = from = void 0;
  done = location.href;
}
function hashIds() {
  const raw = location.hash.slice(1);
  if (!raw)
    return [];
  try {
    const decoded = decodeURIComponent(raw);
    return decoded === raw ? [raw] : [raw, decoded];
  } catch {
    return [raw];
  }
}
const shown = (el) => el.getClientRects().length > 0;
function find(ids) {
  const order = [...elements].sort((a, b) => a === preferred ? -1 : b === preferred ? 1 : a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  for (const id of ids) {
    for (const el of order) {
      const target = el.targetOf(id);
      if (target && shown(target))
        return target;
    }
  }
  return null;
}
function show(target) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ block: "start", behavior: calm ? "instant" : "auto" });
  if (!target.hasAttribute("tabindex")) {
    target.tabIndex = -1;
    target.dataset.proseTarget = "";
    target.addEventListener("blur", () => {
      target.removeAttribute("tabindex");
      delete target.dataset.proseTarget;
    }, { once: true });
  }
  target.focus({ preventScroll: true });
}
function go() {
  if (scheduled)
    return;
  scheduled = true;
  requestAnimationFrame(async () => {
    await Promise.all([...elements].flatMap((el) => [...el.shadowRoot.querySelectorAll("bk-code")].map((code) => code.updateComplete)));
    scheduled = false;
    const ids = hashIds();
    if (!ids.length || done === location.href)
      return;
    if (from !== void 0 && open === location.href && Math.abs(window.scrollY - from) > 1)
      return settle();
    const native = ids.map((id) => document.getElementById(id)).find((el) => el && shown(el));
    if (native)
      return settle();
    const target = find(ids);
    if (!target)
      return;
    settle();
    preferred = void 0;
    show(target);
  });
}
function onHashChange() {
  if (traversed === location.href)
    return settle();
  wait(window.scrollY);
  go();
}
function onEntryChange(e) {
  traversed = e.navigationType === "traverse" ? location.href : void 0;
}
function onAct() {
  if (location.hash)
    settle();
}
function onClick(e) {
  if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)
    return;
  const path = e.composedPath();
  const link = path.find((n) => n instanceof HTMLAnchorElement);
  if (!link || !link.hash || link.target && link.target !== "_self" || link.hasAttribute("download"))
    return;
  if (link.href.split("#")[0] !== location.href.split("#")[0])
    return;
  preferred = path.find((n) => elements.has(n));
  if (link.hash !== location.hash)
    return;
  wait(window.scrollY);
  go();
}
const ACTS = ["wheel", "touchstart", "pointerdown", "keydown"];
function listen(on) {
  const method = on ? "addEventListener" : "removeEventListener";
  window[method]("hashchange", onHashChange);
  window[method]("click", onClick);
  for (const type of ACTS)
    window[method](type, onAct, { capture: true, passive: true });
  navigationApi()?.[method]("currententrychange", onEntryChange);
}
function addProseTarget(el) {
  if (!elements.size)
    listen(true);
  elements.add(el);
  if (started)
    return;
  started = true;
  const [entry] = performance.getEntriesByType("navigation");
  if (entry?.type === "reload" || entry?.type === "back_forward")
    done = location.href;
  else
    wait(0);
}
function removeProseTarget(el) {
  elements.delete(el);
  if (preferred === el)
    preferred = void 0;
  if (!elements.size)
    listen(false);
}
function proseTextChanged(first) {
  if (done === location.href)
    return;
  if (!first && open !== location.href)
    return;
  go();
}
function resetProseTargets() {
  open = done = from = traversed = preferred = void 0;
  started = false;
}
export {
  addProseTarget,
  proseTextChanged,
  removeProseTarget,
  resetProseTargets
};
//# sourceMappingURL=prose-target.js.map
