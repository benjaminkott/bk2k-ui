import { isServer } from "lit";
import { APPEARANCE_CHANGE_EVENT } from "../appearance.js";
import { mutationObserver } from "./server.js";
let probe;
function resolveColor(el, value) {
  if (isServer || typeof document === "undefined" || !el.isConnected)
    return "";
  const probeEl = probe?.ownerDocument === el.ownerDocument ? probe : probe = el.ownerDocument.createElement("span");
  probeEl.style.cssText = `display: none; color: ${value.startsWith("--") ? `var(${value})` : value}`;
  (el.shadowRoot ?? el).appendChild(probeEl);
  const color = getComputedStyle(probeEl).color;
  probeEl.remove();
  return color;
}
const WATCHED = ["data-theme", "data-bk-scope", "class", "style"];
function observeColors(el, callback) {
  if (isServer || typeof window === "undefined")
    return () => {
    };
  let frame = 0;
  const schedule = () => {
    if (frame)
      return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      callback();
    });
  };
  const queries = ["(prefers-color-scheme: dark)", "(prefers-contrast: more)"].map((q) => matchMedia(q));
  for (const q of queries)
    q.addEventListener("change", schedule);
  window.addEventListener(APPEARANCE_CHANGE_EVENT, schedule);
  const mo = mutationObserver(schedule);
  const seen = /* @__PURE__ */ new Set();
  const watch = (n) => {
    if (n && !seen.has(n) && n.nodeType === 1) {
      seen.add(n);
      mo.observe(n, { attributes: true, attributeFilter: WATCHED });
    }
  };
  watch(document.documentElement);
  for (let n = el; n; n = n.parentNode ?? n.host ?? null)
    watch(n);
  return () => {
    if (frame)
      cancelAnimationFrame(frame);
    frame = 0;
    mo.disconnect();
    for (const q of queries)
      q.removeEventListener("change", schedule);
    window.removeEventListener(APPEARANCE_CHANGE_EVENT, schedule);
  };
}
export {
  observeColors,
  resolveColor
};
//# sourceMappingURL=resolve-color.js.map
