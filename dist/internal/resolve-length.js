import { isServer } from "lit";
let probe;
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
function widthStep(el, step, fallback = 0) {
  return resolveLength(el, `--bk-width-${step}`, fallback);
}
function breakpointStep(el, step, fallback = 0) {
  return resolveLength(el, `--bk-breakpoint-${step}`, fallback);
}
export {
  breakpointStep,
  isBreakpointStep,
  isWidthStep,
  resolveLength,
  widthStep
};
//# sourceMappingURL=resolve-length.js.map
