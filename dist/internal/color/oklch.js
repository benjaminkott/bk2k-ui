const num = (s, percentOf = 1) => s === "none" ? 0 : s.endsWith("%") ? parseFloat(s) / 100 * percentOf : parseFloat(s);
const encode = (v) => v <= 31308e-7 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
const decode = (v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
const clip = (v) => Math.min(1, Math.max(0, v));
function oklchToSrgb({ l, c, h, alpha }) {
  const a = c * Math.cos(h * Math.PI / 180), b = c * Math.sin(h * Math.PI / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const lin = [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S
  ];
  const [r, g, bl] = lin.map((v) => Math.sign(v) * encode(Math.abs(v)));
  return [r, g, bl, alpha];
}
function srgbToOklch([r, g, b, alpha]) {
  const [R, G, B] = [r, g, b].map(decode);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const Bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const c = Math.hypot(A, Bb);
  const h = c < 1e-4 ? 0 : (Math.atan2(Bb, A) * 180 / Math.PI + 360) % 360;
  return { l: L, c, h, alpha };
}
function parseColor(input) {
  const s = input.trim().toLowerCase();
  if (s === "transparent")
    return [0, 0, 0, 0];
  let m = /^#([0-9a-f]{3,8})$/.exec(s);
  if (m) {
    let hex = m[1];
    if (hex.length === 3 || hex.length === 4)
      hex = [...hex].map((ch) => ch + ch).join("");
    if (hex.length !== 6 && hex.length !== 8)
      return null;
    const v = (i) => parseInt(hex.slice(i, i + 2), 16) / 255;
    return [v(0), v(2), v(4), hex.length === 8 ? v(6) : 1];
  }
  m = /^(rgba?|oklch|color)\((.*)\)$/.exec(s);
  if (!m)
    return null;
  const parts = m[2].replace(/[,/]/g, " ").split(/\s+/).filter(Boolean);
  if (m[1] === "color") {
    const space = parts.shift();
    if (space !== "srgb")
      return null;
    const [r2, g2, b2, a2 = "1"] = parts;
    return [clip(num(r2, 1)), clip(num(g2, 1)), clip(num(b2, 1)), num(a2, 1)];
  }
  if (m[1] === "oklch") {
    const [l, c, h, a2 = "1"] = parts;
    const rgb = oklchToSrgb({ l: num(l, 1), c: num(c, 0.4), h: num(h), alpha: num(a2, 1) });
    return [clip(rgb[0]), clip(rgb[1]), clip(rgb[2]), rgb[3]];
  }
  const [r, g, b, a = "1"] = parts;
  return [num(r, 255) / 255, num(g, 255) / 255, num(b, 255) / 255, num(a, 1)];
}
function over(fg, bg) {
  const a = fg[3];
  return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1];
}
const luminance = ([r, g, b]) => 0.2126 * decode(clip(r)) + 0.7152 * decode(clip(g)) + 0.0722 * decode(clip(b));
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
const hueDistance = (a, b) => {
  const d = Math.abs(((a - b) % 360 + 360) % 360);
  return Math.min(d, 360 - d);
};
export {
  contrast,
  decode,
  encode,
  hueDistance,
  luminance,
  oklchToSrgb,
  over,
  parseColor,
  srgbToOklch
};
//# sourceMappingURL=oklch.js.map
