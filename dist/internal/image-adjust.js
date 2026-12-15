import "../icons/set/contrast.js";
import "#bk/i18n/parts/en/internal/image-adjust.js";
import "#bk/i18n/parts/de/internal/image-adjust.js";
import "#bk/i18n/parts/load/internal/image-adjust.js";
const adjustmentKeys = ["brightness", "contrast", "highlights", "shadows", "saturation", "warmth", "vignette"];
const noAdjustments = { brightness: 0, contrast: 0, highlights: 0, shadows: 0, saturation: 0, warmth: 0, vignette: 0 };
const imageFilters = [
  { name: "editorFilterOriginal", values: {} },
  { name: "editorFilterVivid", values: { brightness: 5, contrast: 15, saturation: 35 } },
  { name: "editorFilterWarm", values: { warmth: 35, saturation: 10 } },
  { name: "editorFilterCool", values: { warmth: -35, contrast: 5 } },
  { name: "editorFilterFade", values: { contrast: -25, shadows: 25, saturation: -20 } },
  { name: "editorFilterVintage", values: { warmth: 25, saturation: -30, contrast: -10, vignette: 35 } },
  { name: "editorFilterMono", values: { saturation: -100, contrast: 10 } },
  { name: "editorFilterNoir", values: { saturation: -100, contrast: 45, shadows: -20, vignette: 30 } }
];
const isNeutral = (a) => adjustmentKeys.every((k) => !a[k]);
const smooth = (e0, e1, x) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};
function adjustPixels(data, a, area = { x: 0, y: 0, w: data.width, h: data.height }) {
  if (isNeutral(a))
    return;
  const p = data.data, w = data.width;
  const bright = 1 + a.brightness / 100, contrast = 1 + a.contrast / 100, sat = 1 + a.saturation / 100;
  const hi = a.highlights / 100 * 0.35, lo = a.shadows / 100 * 0.35;
  const warm = a.warmth / 100 * 0.12, vig = a.vignette / 100 * 0.85;
  const cx = area.x + area.w / 2, cy = area.y + area.h / 2, rx = area.w / 2 || 1, ry = area.h / 2 || 1;
  for (let i = 0; i < p.length; i += 4) {
    let r = p[i] / 255 * bright, g = p[i + 1] / 255 * bright, b = p[i + 2] / 255 * bright;
    r = (r - 0.5) * contrast + 0.5;
    g = (g - 0.5) * contrast + 0.5;
    b = (b - 0.5) * contrast + 0.5;
    if (hi || lo) {
      const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const d = hi * smooth(0.5, 1, l) + lo * (1 - smooth(0, 0.5, l));
      r += d;
      g += d;
      b += d;
    }
    if (warm) {
      r += warm;
      b -= warm;
    }
    if (sat !== 1) {
      const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      r = l + (r - l) * sat;
      g = l + (g - l) * sat;
      b = l + (b - l) * sat;
    }
    if (vig) {
      const px = i / 4 % w, py = Math.floor(i / 4 / w);
      const dist = Math.hypot((px - cx) / rx, (py - cy) / ry);
      const f = 1 - vig * smooth(0.45, 1.25, dist);
      r *= f;
      g *= f;
      b *= f;
    }
    p[i] = r * 255;
    p[i + 1] = g * 255;
    p[i + 2] = b * 255;
  }
}
function filterAt(f, strength) {
  const out = { ...noAdjustments };
  for (const k of adjustmentKeys)
    out[k] = Math.round((f.values[k] ?? 0) * (strength / 100));
  return out;
}
function matchFilter(a) {
  if (isNeutral(a))
    return { index: 0, strength: 100 };
  for (let index = 1; index < imageFilters.length; index++) {
    const f = imageFilters[index];
    const lead = adjustmentKeys.reduce((m, k) => Math.abs(f.values[k] ?? 0) > Math.abs(f.values[m] ?? 0) ? k : m, adjustmentKeys[0]);
    const strength = Math.round(a[lead] / (f.values[lead] ?? 1) * 100);
    if (strength < 1 || strength > 100)
      continue;
    const at = filterAt(f, strength);
    if (adjustmentKeys.every((k) => Math.abs(at[k] - a[k]) <= 1))
      return { index, strength };
  }
  return void 0;
}
export {
  adjustPixels,
  adjustmentKeys,
  filterAt,
  imageFilters,
  isNeutral,
  matchFilter,
  noAdjustments
};
//# sourceMappingURL=image-adjust.js.map
