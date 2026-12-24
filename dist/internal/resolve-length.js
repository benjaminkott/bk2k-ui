import { isServer } from "lit";
let probe;
const kept = /* @__PURE__ */ new WeakMap();
const owners = /* @__PURE__ */ new WeakMap();
const rulers = isServer || typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver((entries) => {
  for (const { target, contentRect } of entries) {
    const owner = owners.get(target);
    const entry = owner?.lengths.get(owner.value);
    if (entry && Math.abs(entry.px - contentRect.width) > 0.1)
      entry.px = NaN;
  }
});
function isWidthStep(value) {
  return value === "2xs" || value === "xs" || value === "sm" || value === "md" || value === "lg" || value === "xl";
}
function isBreakpointStep(value) {
  return value === "sm" || value === "md" || value === "lg" || value === "xl";
}
function resolveLength(el, value, fallback = 0) {
  if (isServer || typeof document === "undefined" || !el.isConnected)
    return fallback;
  const probeEl = probe?.ownerDocument === el.ownerDocument ? probe : probe = el.ownerDocument.createElement("span");
  probeEl.style.cssText = `position: absolute; visibility: hidden; pointer-events: none; margin-left: ${value.startsWith("--") ? `var(${value})` : value}`;
  (el.shadowRoot ?? el).appendChild(probeEl);
  const px = parseFloat(getComputedStyle(probeEl).marginLeft);
  probeEl.remove();
  return Number.isFinite(px) ? px : fallback;
}
function keptLength(el, value, fallback = 0) {
  if (!rulers || !el.shadowRoot || !el.isConnected)
    return resolveLength(el, value, fallback);
  let all = kept.get(el);
  const known = all?.lengths.get(value);
  if (known && !Number.isNaN(known.px))
    return known.px;
  const px = resolveLength(el, value, NaN);
  if (Number.isNaN(px))
    return fallback;
  if (known) {
    known.px = px;
    return px;
  }
  if (!all) {
    const box = el.ownerDocument.createElement("span");
    box.style.cssText = "position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: 0; block-size: 0; contain: strict; visibility: hidden; pointer-events: none";
    box.ariaHidden = "true";
    kept.set(el, all = { box, lengths: /* @__PURE__ */ new Map() });
    el.shadowRoot.append(box);
  }
  const ruler = el.ownerDocument.createElement("span");
  ruler.style.cssText = `position: absolute; box-sizing: content-box; block-size: 0; width: ${value.startsWith("--") ? `var(${value})` : value}`;
  all.box.append(ruler);
  all.lengths.set(value, { px, ruler });
  owners.set(ruler, { lengths: all.lengths, value });
  rulers.observe(ruler);
  return px;
}
function widthStep(el, step, fallback = 0) {
  return keptLength(el, `--bk-width-${step}`, fallback);
}
function breakpointStep(el, step, fallback = 0) {
  return keptLength(el, `--bk-breakpoint-${step}`, fallback);
}
export {
  breakpointStep,
  isBreakpointStep,
  isWidthStep,
  keptLength,
  resolveLength,
  widthStep
};
//# sourceMappingURL=resolve-length.js.map
