import { defaultBaseColors } from "./tokens.js";
import { CHART_PALETTE } from "./charts/chart-tokens.js";
import { contrast, hueDistance, oklchToSrgb, parseColor, srgbToOklch } from "./internal/color/oklch.js";
const PALETTE_KNOBS = ["accent-light", "bg-light", "bg-dark", "ink-lightness", "tint", "current-tint", "gradient", "glow-strength"];
const PALETTE_HUES = ["accent", "accent-2", "accent-3", "ink"];
function paletteTokens(colors) {
  const out = {};
  for (const name of BASE_NAMES)
    if (colors[name])
      out[`--bk-${name}`] = colors[name];
  for (const knob of PALETTE_KNOBS)
    if (colors[knob])
      out[`--bk-${knob}`] = colors[knob];
  if (colors.ink || colors["accent-2"]) {
    PALETTE_HUES.filter((n) => colors[n]).forEach((n, i) => {
      out[`--bk-hue-${i + 1}`] = colors[n];
      if (!colors.chart)
        out[`--bk-chart-${i + 1}`] = `var(--bk-hue-${i + 1}-solid)`;
    });
  }
  colors.chart?.slice(0, 8).forEach((color, i) => {
    out[`--bk-chart-${i + 1}`] = color;
  });
  return out;
}
const hex = (rgb) => `#${rgb.slice(0, 3).map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0")).join("")}`;
const inGamut = (rgb) => rgb.slice(0, 3).every((v) => v >= -1e-4 && v <= 1 + 1e-4);
const CHART_GROUNDS = { light: ["#ffffff", "#f9fafb"], dark: ["#18191d", "#0e0f12"] };
function seriesInHue(h, slot, mode) {
  const ref = srgbToOklch(parseColor(slot));
  let l = ref.l;
  for (let step = 0; step < 40; step++) {
    let c = ref.c;
    while (c > 0 && !inGamut(oklchToSrgb({ l, c, h, alpha: 1 })))
      c -= 2e-3;
    const rgb = oklchToSrgb({ l, c: Math.max(c, 0), h, alpha: 1 });
    if (CHART_GROUNDS[mode].every((g) => contrast(rgb, parseColor(g)) >= 3))
      return hex(rgb);
    l += mode === "light" ? -0.01 : 0.01;
  }
  return slot;
}
function chartSeries(accent) {
  const rgb = parseColor(lightValue(accent));
  if (!rgb)
    return CHART_PALETTE.map((p) => `light-dark(${p.light}, ${p.dark})`);
  const { h } = srgbToOklch(rgb);
  const [first, ...others] = CHART_PALETTE;
  const rest = [...others, first];
  const hueOf = (p) => srgbToOklch(parseColor(p.light)).h;
  const nearest = rest.reduce((a, b) => hueDistance(hueOf(b), h) < hueDistance(hueOf(a), h) ? b : a);
  const own = `light-dark(${seriesInHue(h, first.light, "light")}, ${seriesInHue(h, first.dark, "dark")})`;
  return [own, ...rest.filter((p) => p !== nearest).map((p) => `light-dark(${p.light}, ${p.dark})`)];
}
const BASE_NAMES = [...Object.keys(defaultBaseColors), "accent-2", "accent-3", "attention", "canvas", "ink"];
const round = (v, d = 3) => Number(v.toFixed(d));
const clampTo = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const ROLES = ["canvas", "ink", "accent", "accent-2", "accent-3"];
function splitLightDark(value) {
  const m = /^\s*light-dark\((.*)\)\s*$/s.exec(value);
  if (!m)
    return null;
  let depth = 0;
  for (let i = 0; i < m[1].length; i++) {
    const ch = m[1][i];
    if (ch === "(")
      depth++;
    else if (ch === ")")
      depth--;
    else if (ch === "," && depth === 0)
      return [m[1].slice(0, i).trim(), m[1].slice(i + 1).trim()];
  }
  return null;
}
const lightValue = (value) => splitLightDark(value)?.[0] ?? value;
const darkValue = (value) => splitLightDark(value)?.[1] ?? value;
const pair = (light, dark) => dark && dark !== light ? `light-dark(${light}, ${dark})` : light;
function twoTone(light, dark = {}, extra = {}) {
  const out = {};
  const darkInk = dark.ink ?? (light.ink && toOklch(light.ink) ? (({ c, h }) => `oklch(0.95 ${round(Math.min(c, 0.02))} ${round(h, 1)})`)(toOklch(light.ink)) : void 0);
  for (const role of ROLES) {
    const l = light[role];
    if (l)
      out[role] = pair(l, role === "ink" ? darkInk : dark[role]);
    else if (dark[role] && role === "canvas")
      out[role] = pair(`oklch(from ${dark[role]} 0.98 0.005 h)`, dark[role]);
  }
  const lc = light.canvas ? toOklch(light.canvas) : null;
  const dc = dark.canvas ? toOklch(dark.canvas) : null;
  if (lc)
    out["bg-light"] = String(round(clampTo(lc.l, 0.93, 0.99)));
  const bgDark = dc ? round(clampTo(dc.l, 0.12, 0.2)) : 0.16;
  out["bg-dark"] = String(bgDark);
  out["ink-lightness"] = String(round(bgDark + 0.08));
  const tint = light.ink && toOklch(light.ink) || lc || light.accent && toOklch(light.accent) || null;
  out.neutral = tint ? `oklch(0.55 ${round(Math.min(tint.c * 0.1, 8e-3))} ${round(tint.h, 1)})` : "oklch(0.55 0.01 260)";
  return { ...out, ...extra, accent: out.accent ?? extra.accent ?? light.accent ?? "", neutral: extra.neutral ?? out.neutral };
}
const palettes = {
  indigo: {
    label: "Indigo",
    description: "The default: indigo accent on zinc greys.",
    colors: { accent: defaultBaseColors.accent, neutral: defaultBaseColors.neutral }
  },
  neutral: {
    label: "Neutral",
    description: "Near-black accent on zinc greys: the primary fill is neutral.",
    colors: { accent: "oklch(0.205 0 0)", neutral: defaultBaseColors.neutral }
  },
  ocean: {
    label: "Ocean",
    description: "Deep sea blue-green on cool slate.",
    colors: { accent: "oklch(0.55 0.12 205)", "accent-2": "oklch(0.55 0.14 250)", neutral: "oklch(0.55 0.02 230)" }
  },
  forest: {
    label: "Forest",
    description: "Pine green on mossy greys; success shifts towards lime to stay apart.",
    colors: { accent: "oklch(0.5 0.1 172)", neutral: "oklch(0.55 0.015 160)", success: "oklch(0.6 0.16 135)", chart: chartSeries("oklch(0.5 0.1 172)") }
  },
  sunset: {
    label: "Sunset",
    description: "Warm orange on sand.",
    colors: { accent: "oklch(0.64 0.19 47)", "accent-2": "oklch(0.6 0.22 10)", neutral: "oklch(0.55 0.02 60)" }
  },
  grape: {
    label: "Grape",
    description: "Violet on lilac-tinted greys.",
    colors: { accent: "oklch(0.52 0.22 300)", "accent-2": "oklch(0.58 0.22 340)", neutral: "oklch(0.55 0.025 300)" }
  },
  rose: {
    label: "Rose",
    description: "Raspberry pink on dusky mauve.",
    colors: { accent: "oklch(0.56 0.2 355)", neutral: "oklch(0.55 0.018 350)", chart: chartSeries("oklch(0.56 0.2 355)") }
  },
  graphite: {
    label: "Graphite",
    description: "Pure greys with an ink accent. No tint, no colour.",
    colors: { accent: "oklch(0.3 0 0)", neutral: "oklch(0.55 0 0)" }
  },
  olive: {
    label: "Olive",
    description: "Olive and burnt orange on cream, dark moss as ink; in dark a deep moss page with warm white text.",
    colors: twoTone({ canvas: "#fefae0", ink: "#283618", accent: "#606c38", "accent-2": "#bc6c25", "accent-3": "#dda15e" }, { canvas: "#151811", ink: "#eeede4", accent: "#8a9a5b", "accent-2": "#dd8a3e", "accent-3": "#e3b072" })
  },
  "fiery-ocean": {
    label: "Fiery Ocean",
    description: "Signal red and deep navy on warm cream, a dark red and a light steel blue; in dark a deep navy page.",
    colors: twoTone(
      { canvas: "#fdf0d5", ink: "#003049", accent: "#c1121f", "accent-2": "#669bbc", "accent-3": "#780000" },
      { canvas: "#0b1a26", ink: "#edf1f5", accent: "#e5383b", "accent-2": "#8ab8d6", "accent-3": "#c1121f" },
      // The accent is a red: danger turns to crimson, so a danger chip never reads as the brand.
      { danger: "oklch(0.55 0.21 355)" }
    )
  },
  "summer-fields": {
    label: "Summer Fields",
    description: "Pale sage, straw and cream, a light caramel accent with dark text, vivid soft tints; in dark a calm warm grey.",
    colors: twoTone(
      { canvas: "#fefae0", ink: "#3a3a28", accent: "#d4a373", "accent-2": "#ccd5ae", "accent-3": "#e9edc9" },
      { canvas: "#161614", ink: "#f0eee6", accent: "#d4a373", "accent-2": "#a3b18a", "accent-3": "#ccd5ae" },
      // The accent is a caramel: warning turns to a clear yellow, so it stays apart.
      { "accent-light": "1", warning: "oklch(0.82 0.16 98)", tint: "1", "current-tint": "1" }
    )
  },
  harbour: {
    label: "Harbour",
    description: "Harbour blue and petrol, warm taupe and a stone-grey canvas, an accent tint on the current item; in dark a deep petrol page.",
    colors: twoTone(
      { canvas: "#ece7e3", ink: "#204b57", accent: "#1a7abf", "accent-2": "#8d7471", "accent-3": "#125e8a" },
      { canvas: "#0e1a1f", ink: "#e6eef0", accent: "#3d9be0", "accent-2": "#b39a96", "accent-3": "#4a8fbf" },
      // The accent is a blue: info turns to teal, so an info note never reads as the brand.
      { info: "oklch(0.6 0.11 190)", "current-tint": "1" }
    )
  },
  signal: {
    label: "Signal",
    description: "A loud red and a rose on dusk greys, a near-black navy as ink, a red-to-rose gradient with a glow; in dark a blue-black page.",
    colors: twoTone({ ink: "#1c1f33", accent: "#ff220c", "accent-2": "#d33e43", "accent-3": "#9b7874" }, { canvas: "#12131c", ink: "#eceef5", accent: "#ff4433", "accent-2": "#e0575b", "accent-3": "#b89490" }, { danger: "oklch(0.55 0.21 355)", gradient: "1", "glow-strength": "0.6" })
  }
};
function paletteVars(colors, scope) {
  const vars = {};
  for (const name of BASE_NAMES)
    vars[`--bk-${name}`] = colors[name] ?? "";
  for (const knob of PALETTE_KNOBS)
    vars[`--bk-${knob}`] = colors[knob] ?? (scope && knob === "accent-light" ? "0" : "");
  const tokens = paletteTokens(colors);
  for (let n = 1; n <= 8; n++)
    for (const name of [`--bk-hue-${n}`, `--bk-chart-${n}`])
      vars[name] = tokens[name] ?? "";
  return vars;
}
function applyPalette(palette, el = document.documentElement) {
  const colors = Array.isArray(palette) ? paletteFromColors(palette) : typeof palette === "string" ? palettes[palette].colors : palette;
  const scope = el !== el.ownerDocument.documentElement;
  for (const [name, value] of Object.entries(paletteVars(colors, scope))) {
    if (value)
      el.style.setProperty(name, value);
    else
      el.style.removeProperty(name);
  }
  if (scope && !el.hasAttribute("data-theme"))
    el.setAttribute("data-bk-scope", "");
  return colors;
}
function paletteFromColors(list, darkList = []) {
  const readAll = (l) => l.map((value) => ({ value, ok: toOklch(value) })).filter((x) => !!x.ok);
  const read = readAll(list);
  if (!read.length)
    return {};
  const byL = [...read].sort((a, b) => a.ok.l - b.ok.l);
  const light = {};
  const canvas = read.length > 1 && byL[byL.length - 1].ok.l >= 0.9 ? byL[byL.length - 1] : void 0;
  const ink = read.length > 1 && byL[0].ok.l <= 0.42 ? byL[0] : void 0;
  if (canvas)
    light.canvas = canvas.value;
  if (ink)
    light.ink = ink.value;
  const rest = read.filter((x) => x !== canvas && x !== ink).sort((a, b) => b.ok.c - a.ok.c);
  const accents = rest.length ? rest : [ink ?? canvas ?? read[0]];
  ["accent", "accent-2", "accent-3"].forEach((role, i) => {
    if (accents[i])
      light[role] = accents[i].value;
  });
  const dark = {};
  const dRead = readAll(darkList);
  if (dRead.length) {
    const dByL = [...dRead].sort((a, b) => a.ok.l - b.ok.l);
    const dCanvas = dByL[0].ok.l <= 0.3 ? dByL[0] : void 0;
    const dInk = dByL.length > 1 && dByL[dByL.length - 1].ok.l >= 0.85 ? dByL[dByL.length - 1] : void 0;
    if (dCanvas)
      dark.canvas = dCanvas.value;
    if (dInk)
      dark.ink = dInk.value;
    dRead.filter((x) => x !== dCanvas && x !== dInk).sort((a, b) => b.ok.c - a.ok.c).forEach((x, i) => {
      if (i < 3)
        dark[["accent", "accent-2", "accent-3"][i]] = x.value;
    });
  }
  return twoTone(light, dark, accents[0].ok.l > 0.72 ? { "accent-light": "1" } : {});
}
const MIN_HUE_DISTANCE = 15;
const MIN_CHROMA = 0.04;
function toOklch(color) {
  let rgb = parseColor(color);
  if (!rgb && typeof document !== "undefined" && typeof CSS !== "undefined" && CSS.supports("color", color)) {
    const ctx = document.createElement("canvas").getContext("2d");
    if (ctx) {
      ctx.fillStyle = color;
      rgb = parseColor(String(ctx.fillStyle));
    }
  }
  return rgb ? srgbToOklch(rgb) : null;
}
function hueDistanceWarnings(accent, statuses = defaultBaseColors, minDistance = MIN_HUE_DISTANCE) {
  const a = toOklch(lightValue(accent));
  if (!a || a.c < MIN_CHROMA)
    return [];
  const warnings = [];
  for (const status of ["success", "warning", "danger", "info", "attention"]) {
    const value = status === "attention" ? statuses.attention : statuses[status] ?? defaultBaseColors[status];
    if (!value)
      continue;
    const s = toOklch(lightValue(value));
    if (!s || s.c < MIN_CHROMA)
      continue;
    const distance = hueDistance(a.h, s.h);
    if (distance < minDistance)
      warnings.push({
        status,
        accentHue: Math.round(a.h),
        statusHue: Math.round(s.h),
        distance: Math.round(distance),
        message: `Accent hue ${Math.round(a.h)}\xB0 is only ${Math.round(distance)}\xB0 from ${status} (${Math.round(s.h)}\xB0); keep at least ${minDistance}\xB0 or change --bk-${status}.`
      });
  }
  return warnings;
}
export {
  MIN_HUE_DISTANCE,
  applyPalette,
  chartSeries,
  darkValue,
  hueDistanceWarnings,
  lightValue,
  paletteFromColors,
  paletteTokens,
  paletteVars,
  palettes,
  twoTone
};
//# sourceMappingURL=palettes.js.map
