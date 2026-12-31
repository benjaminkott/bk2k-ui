import { isServer } from "lit";
let probe;
const kept = /* @__PURE__ */ new WeakMap();
const owners = /* @__PURE__ */ new WeakMap();
const rulers = isServer || typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver((entries) => {
  for (const { target, contentRect } of entries) {
    const owner = owners.get(target);
    if (!target.isConnected) {
      rulers.unobserve(target);
      owner?.lengths.delete(owner.value);
      target.remove();
      continue;
    }
    const entry = owner?.lengths.get(owner.value);
    if (entry && Math.abs(entry.px - contentRect.width) > 0.1)
      entry.px = NaN;
  }
});
const shared = /* @__PURE__ */ new Map();
const SHARED_WORDS = /* @__PURE__ */ new Set(["calc", "min", "max", "round", "clamp", "up", "down", "nearest", "px", "rem"]);
const rootSize = (el) => getComputedStyle(el.ownerDocument.documentElement).fontSize;
function sharedKey(el, value) {
  const [, name, other] = /^var\((--[\w-]+)(?:,([^]*))?\)$/.exec(value.startsWith("--") ? `var(${value})` : value) ?? [];
  if (!name)
    return void 0;
  return textKey((getComputedStyle(el).getPropertyValue(name) || other || "").trim(), rootSize(el));
}
function textKey(text, fontSize) {
  if (!text || /[^\w\s.,()*/+-]/.test(text) || (text.match(/[a-z]+/gi) ?? []).some((word) => !SHARED_WORDS.has(word)))
    return void 0;
  return `${text}|${fontSize}`;
}
let waiting = [];
function attach(ruler) {
  if (!waiting.length)
    requestAnimationFrame(() => {
      const all = waiting;
      waiting = [];
      for (const run of all)
        run();
    });
  waiting.push(ruler);
}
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
  const key = sharedKey(el, value);
  const px = (key === void 0 ? void 0 : shared.get(key)) ?? resolveLength(el, value, NaN);
  if (Number.isNaN(px))
    return fallback;
  if (key !== void 0)
    shared.set(key, px);
  if (known) {
    known.px = px;
    return px;
  }
  if (!all) {
    const box2 = el.ownerDocument.createElement("span");
    box2.style.cssText = "position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: 0; block-size: 0; contain: strict; visibility: hidden; pointer-events: none";
    box2.ariaHidden = "true";
    const root = el.shadowRoot;
    kept.set(el, all = { box: box2, lengths: /* @__PURE__ */ new Map() });
    attach(() => root.append(box2));
  }
  const ruler = el.ownerDocument.createElement("span");
  ruler.style.cssText = `position: absolute; box-sizing: content-box; block-size: 0; width: ${value.startsWith("--") ? `var(${value})` : value}`;
  const { box } = all;
  all.lengths.set(value, { px, ruler });
  owners.set(ruler, { lengths: all.lengths, value });
  attach(() => {
    box.append(ruler);
    rulers.observe(ruler);
  });
  return px;
}
function currentLength(el, value, fallback = 0) {
  if (isServer || !el.isConnected)
    return fallback;
  const key = sharedKey(el, value);
  const px = (key === void 0 ? void 0 : shared.get(key)) ?? resolveLength(el, value, NaN);
  if (Number.isNaN(px))
    return fallback;
  if (key !== void 0)
    shared.set(key, px);
  return px;
}
function currentLengths(el, tokens) {
  const out = { ...tokens };
  if (isServer || !el.isConnected)
    return out;
  const style = getComputedStyle(el), fontSize = rootSize(el), open = [];
  for (const name of Object.keys(tokens)) {
    const text = style.getPropertyValue(name).trim();
    if (!text)
      continue;
    const key = textKey(text, fontSize), known = key === void 0 ? void 0 : shared.get(key);
    if (known !== void 0) {
      out[name] = known;
      continue;
    }
    const part = el.ownerDocument.createElement("span");
    part.style.marginLeft = `var(${name})`;
    open.push({ name, key, part });
  }
  if (!open.length)
    return out;
  const box = el.ownerDocument.createElement("span");
  box.style.cssText = "position: absolute; visibility: hidden; pointer-events: none";
  box.append(...open.map((o) => o.part));
  (el.shadowRoot ?? el).appendChild(box);
  for (const { name, key, part } of open) {
    const px = parseFloat(getComputedStyle(part).marginLeft);
    if (!Number.isFinite(px))
      continue;
    out[name] = px;
    if (key !== void 0)
      shared.set(key, px);
  }
  box.remove();
  return out;
}
function widthStep(el, step, fallback = 0) {
  return keptLength(el, `--bk-width-${step}`, fallback);
}
function breakpointStep(el, step, fallback = 0) {
  return keptLength(el, `--bk-breakpoint-${step}`, fallback);
}
export {
  breakpointStep,
  currentLength,
  currentLengths,
  isBreakpointStep,
  isWidthStep,
  keptLength,
  resolveLength,
  widthStep
};
//# sourceMappingURL=resolve-length.js.map
