import { measureSet } from "./text.js";
const INK = "var(--bk-diagram-ink, var(--bk-text, #18181B))";
const SECONDARY = "var(--bk-diagram-secondary, var(--bk-text-muted, #52525B))";
const MUTED = "var(--bk-diagram-muted, var(--bk-text-muted, #63636B))";
const CANVAS = "var(--bk-diagram-bg, var(--bk-ground, var(--bk-bg, #FFFFFF)))";
const RAISED = "var(--bk-diagram-raised, var(--bk-layer-raised-bg, #FFFFFF))";
const TINT = "var(--bk-diagram-tint, var(--bk-ground-tint, transparent))";
const SUNKEN = "var(--bk-diagram-sunken, var(--bk-layer-sunken-bg, #F5F5F5))";
const INSET = "var(--bk-diagram-inset, var(--bk-surface-2, #ECECEE))";
const SUBTLE = "var(--bk-diagram-line, var(--bk-line, #E4E4E7))";
const STRONG = "var(--bk-diagram-line-strong, var(--bk-line-strong, #D4D4D8))";
const ACCENT = "var(--bk-diagram-accent, var(--bk-accent-solid, #3B6FD6))";
const OK = "var(--bk-diagram-success, var(--bk-success-solid, #136C33))";
const WARN = "var(--bk-diagram-warning, var(--bk-warning-solid, #8A5A00))";
const ERROR = "var(--bk-diagram-danger, var(--bk-danger-solid, #B91C1C))";
const QUIET = {
  ok: "var(--bk-diagram-success-soft, var(--bk-success-soft, #F0FDF4))",
  warn: "var(--bk-diagram-warning-soft, var(--bk-warning-soft, #FEFCE8))",
  error: "var(--bk-diagram-danger-soft, var(--bk-danger-soft, #FEF2F2))"
};
const CLAIM = { accent: ACCENT, error: ERROR, warn: WARN, ok: OK };
const TONE = { ink: INK, muted: MUTED, ok: OK, warn: WARN, error: ERROR };
const CARRIED = { sans: "Inter", mono: "JetBrains Mono" };
const FAMILY = {
  sans: "&#39;Inter Variable&#39;,Inter,system-ui,sans-serif",
  mono: "&#39;JetBrains Mono Variable&#39;,&#39;JetBrains Mono&#39;,ui-monospace,monospace"
};
let radiusScale = 1;
let SPACE = 1;
const setSpaceScale = (k) => {
  SPACE = Number.isFinite(k) && k > 0 ? k : 1;
};
const nodeColor = (slot, tone) => slot ? { edge: `var(--bk-chart-${slot})`, ground: `color-mix(in oklch, var(--bk-chart-${slot}) 14%, transparent)` } : tone ? { edge: `var(--bk-${tone}-solid)`, ground: `var(--bk-${tone}-soft)` } : void 0;
const setRadiusScale = (k) => {
  radiusScale = Number.isFinite(k) && k >= 0 ? k : 1;
};
const SIZE = { title: 36, lead: 17, node: 16, body: 14, label: 13 };
const FLOOR = 13;
const fmt = (n) => String(Math.round(n * 10) / 10);
const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const GLYPHS = ["clock", "people", "person", "lock", "dot", "ring", "plus", "up", "down", "text", "image", "media", "list", "blocked", "site", "page", "yes", "no", "partly"];
const GLYPH_BASE = 57344;
const GLYPH_CHAR = /[-]/;
const glyphChar = (name) => {
  const i = GLYPHS.indexOf(name);
  return i < 0 ? void 0 : String.fromCharCode(GLYPH_BASE + i);
};
const glyph = (name, cx, cy, s, ink) => {
  const u = s / 14;
  const p = (d, fill = "none") => `<path d="${d}" fill="${fill}" stroke="${fill === "none" ? ink : "none"}" stroke-width="${fmt(1.3 * u)}" stroke-linecap="round" stroke-linejoin="round"></path>`;
  const n = (v) => fmt(v);
  const ring = (r) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * u)}" fill="none" stroke="${ink}" stroke-width="${fmt(1.3 * u)}"></circle>`;
  const bars = (x0, rows) => rows.map((w, i) => rect(x0, cy - 3 * u + i * 3 * u, w * u, 1.6 * u, { fill: ink })).join("");
  switch (name) {
    /* A status keeps its own colour, as in a matrix: the colour is the meaning. */
    case "yes":
    case "no":
    case "partly":
      return `<g transform="translate(${n(cx)} ${n(cy)}) scale(${fmt(u * 0.8)})">${sign(name, 0, 0)}</g>`;
    case "clock":
      return ring(5.5) + p(`M${n(cx)} ${n(cy - 3.2 * u)} V${n(cy)} H${n(cx + 2.6 * u)}`);
    case "person":
      return `<circle cx="${n(cx)}" cy="${n(cy - 2.6 * u)}" r="${n(2.7 * u)}" fill="${ink}"></circle>` + p(`M${n(cx - 5 * u)} ${n(cy + 6 * u)} a${n(5 * u)} ${n(5 * u)} 0 0 1 ${n(10 * u)} 0Z`, ink);
    case "people":
      return [-2.8, 2.8].map((d) => `<circle cx="${n(cx + d * u)}" cy="${n(cy - 2.6 * u)}" r="${n(2.2 * u)}" fill="${ink}"></circle>` + p(`M${n(cx + (d - 3.6) * u)} ${n(cy + 5.5 * u)} a${n(3.6 * u)} ${n(4 * u)} 0 0 1 ${n(7.2 * u)} 0Z`, ink)).join("");
    case "lock":
      return rect(cx - 4.5 * u, cy - 1 * u, 9 * u, 7 * u, { fill: ink, radius: 1 }) + p(`M${n(cx - 2.8 * u)} ${n(cy - 1 * u)} v${n(-2.2 * u)} a${n(2.8 * u)} ${n(2.8 * u)} 0 0 1 ${n(5.6 * u)} 0 v${n(2.2 * u)}`);
    case "dot":
      return circle(cx, cy, 3.5 * u, ink);
    case "ring":
      return ring(3.5);
    case "plus":
      return ring(6) + p(`M${n(cx - 3 * u)} ${n(cy)} H${n(cx + 3 * u)} M${n(cx)} ${n(cy - 3 * u)} V${n(cy + 3 * u)}`);
    case "up":
    case "down": {
      const d = name === "up" ? -1 : 1;
      return ring(6) + p(`M${n(cx)} ${n(cy - d * 3.2 * u)} V${n(cy + d * 3.2 * u)} M${n(cx - 2.6 * u)} ${n(cy + d * 0.8 * u)} L${n(cx)} ${n(cy + d * 3.4 * u)} L${n(cx + 2.6 * u)} ${n(cy + d * 0.8 * u)}`);
    }
    case "text":
      return bars(cx - 5.5 * u, [11, 11, 7]);
    case "image":
      return rect(cx - 5.5 * u, cy - 4.5 * u, 11 * u, 9 * u, { stroke: ink, width: 1.2 * u, radius: 1 }) + p(`M${n(cx - 4 * u)} ${n(cy + 3 * u)} L${n(cx - 1 * u)} ${n(cy - 0.5 * u)} L${n(cx + 1.5 * u)} ${n(cy + 1.5 * u)} L${n(cx + 4 * u)} ${n(cy - 1.5 * u)}`);
    case "media":
      return rect(cx - 5.5 * u, cy - 4 * u, 5 * u, 8 * u, { fill: ink, radius: 1 }) + bars(cx + 1 * u, [4.5, 4.5, 3]);
    case "list":
      return [0, 1, 2].map((i) => circle(cx - 4.5 * u, cy - 3 * u + i * 3 * u + 0.8 * u, 1 * u, ink)).join("") + bars(cx - 2 * u, [7.5, 7.5, 5.5]);
    case "blocked":
      return ring(5.5) + p(`M${n(cx - 3.9 * u)} ${n(cy + 3.9 * u)} L${n(cx + 3.9 * u)} ${n(cy - 3.9 * u)}`);
    case "site":
      return ring(5.5) + p(`M${n(cx - 5.5 * u)} ${n(cy)} H${n(cx + 5.5 * u)} M${n(cx)} ${n(cy - 5.5 * u)} a${n(2.6 * u)} ${n(5.5 * u)} 0 0 0 0 ${n(11 * u)} a${n(2.6 * u)} ${n(5.5 * u)} 0 0 0 0 ${n(-11 * u)}`);
    case "page":
      return p(`M${n(cx - 4 * u)} ${n(cy - 5.5 * u)} H${n(cx + 1.5 * u)} L${n(cx + 4 * u)} ${n(cy - 3 * u)} V${n(cy + 5.5 * u)} H${n(cx - 4 * u)}Z`);
  }
};
const withGlyphs = (x, y, content, style) => {
  const { size } = style;
  const face = style.face ?? "sans";
  const weight = style.weight ?? 400;
  const parts = content.split(/([-])/).filter(Boolean);
  const widthOf = (s) => GLYPH_CHAR.test(s) ? size : measureSet(s, size, face, weight);
  const whole = parts.reduce((sum, s) => sum + widthOf(s), 0);
  let cx = style.anchor === "middle" ? x - whole / 2 : style.anchor === "end" ? x - whole : x;
  const out = [];
  for (const s of parts) {
    if (GLYPH_CHAR.test(s)) {
      const name = GLYPHS[s.charCodeAt(0) - GLYPH_BASE];
      if (name)
        out.push(glyph(name, cx + size / 2, y - size * 0.33, size, style.fill ?? INK));
    } else if (s.trim()) {
      const lead = s.length - s.trimStart().length;
      out.push(text(cx + measureSet(s.slice(0, lead), size, face, weight), y, s.trim(), { ...style, anchor: "start" }));
    }
    cx += widthOf(s);
  }
  return out.join("");
};
const text = (x, y, content, style) => {
  if (style.size < FLOOR)
    throw new Error(`"${content}": type at ${style.size} is under the floor of ${FLOOR}`);
  if (GLYPH_CHAR.test(content))
    return withGlyphs(x, y, content, style);
  const attrs = [
    `x="${fmt(x)}"`,
    `y="${fmt(y)}"`,
    `fill="${style.fill ?? INK}"`,
    `font-family="${FAMILY[style.face ?? "sans"]}"`,
    style.face === "mono" ? 'data-face="mono"' : "",
    `font-size="${style.size}"`,
    style.weight && style.weight !== 400 ? `font-weight="${style.weight}"` : "",
    style.anchor && style.anchor !== "start" ? `text-anchor="${style.anchor}"` : "",
    style.spacing ? `letter-spacing="${style.spacing}"` : "",
    style.halo ? `stroke="${CANVAS}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"` : ""
  ].filter(Boolean);
  return `<text ${attrs.join(" ")}>${escape(content)}</text>`;
};
const rect = (x, y, w, h, style = {}) => {
  if ((style.radius ?? 0) > 6)
    throw new Error(`a radius of ${style.radius} is above the limit of 6`);
  const attrs = [
    `x="${fmt(x)}"`,
    `y="${fmt(y)}"`,
    `width="${fmt(w)}"`,
    `height="${fmt(h)}"`,
    style.radius && radiusScale ? `rx="${fmt(style.radius * radiusScale)}"` : "",
    `fill="${style.fill ?? "none"}"`,
    style.stroke ? `stroke="${style.stroke}" stroke-width="${style.width ?? 1}"` : "",
    style.dashed ? 'stroke-dasharray="5 4"' : ""
  ].filter(Boolean);
  const shape = `<rect ${attrs.join(" ")}></rect>`;
  if (!LAYERS.has(style.fill ?? ""))
    return shape;
  const tint = `<rect ${attrs.filter((a) => !/^(fill|stroke|stroke-dasharray)=/.test(a)).join(" ")} fill="${TINT}"></rect>`;
  return style.stroke ? `${shape.replace(/ stroke="[^"]*" stroke-width="[^"]*"| stroke-dasharray="[^"]*"/g, "")}${tint}${shape.replace(/ fill="[^"]*"/, ' fill="none"')}` : `${shape}${tint}`;
};
const LAYERS = /* @__PURE__ */ new Set([CANVAS, RAISED, SUNKEN, INSET]);
const line = (x1, y1, x2, y2, stroke = SUBTLE, width = 1, dashed = false) => `<line x1="${fmt(x1)}" y1="${fmt(y1)}" x2="${fmt(x2)}" y2="${fmt(y2)}" stroke="${stroke}" stroke-width="${width}"${dashed ? ' stroke-dasharray="5 4"' : ""}></line>`;
const connector = (points, stroke = MUTED, width = 1.5, dashed = false, head = true, tail = false) => {
  const d = points.map(([x, y], i) => `${i ? "L" : "M"}${fmt(x)} ${fmt(y)}`).join(" ");
  const path = `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}"${dashed ? ' stroke-dasharray="5 4"' : ""}></path>`;
  const [end, before] = [points.at(-1), points.at(-2)];
  const [start, after] = [points[0], points[1]];
  return path + (head && end && before ? arrowhead(end, before, stroke) : "") + (tail && start && after ? arrowhead(start, after, stroke) : "");
};
const arrowhead = ([x, y], [fx, fy], fill = MUTED) => {
  const dx = Math.sign(x - fx);
  const dy = Math.sign(y - fy);
  const [bx, by] = [x - dx * 9, y - dy * 9];
  const [px, py] = [dy * 4, dx * 4];
  return `<path d="M${fmt(bx + px)} ${fmt(by + py)} L${fmt(x)} ${fmt(y)} L${fmt(bx - px)} ${fmt(by - py)}Z" fill="${fill}"></path>`;
};
const circle = (cx, cy, r, fill, stroke) => {
  const at = `cx="${fmt(cx)}" cy="${fmt(cy)}" r="${r}"`;
  const tint = LAYERS.has(fill) ? `<circle ${at} fill="${TINT}"></circle>` : "";
  return tint ? `<circle ${at} fill="${fill}"></circle>${tint}${stroke ? `<circle ${at} fill="none" stroke="${stroke}" stroke-width="1.5"></circle>` : ""}` : `<circle ${at} fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="1.5"` : ""}></circle>`;
};
const SIGN_MEANING = {
  yes: "yes, available",
  partly: "in part",
  no: "no, missing",
  unknown: "not known",
  dot: "present",
  ring: "planned",
  page: "in the page",
  panel: "in a panel next to the page",
  both: "both",
  form: "in a form or dialog",
  bar: "in the bar over the page",
  nav: "in the navigation beside the page",
  docheader: "in the head of a module",
  any: "in the editing interface, filled for each case"
};
const ENGLISH = { ...SIGN_MEANING };
const MARKS = { new: "NEW", changed: "CHANGED" };
const setWords = (words) => {
  Object.assign(SIGN_MEANING, ENGLISH, words?.signs ?? {});
  MARKS.new = words?.new ?? "NEW";
  MARKS.changed = words?.changed ?? "CHANGED";
};
const screen = (cx, cy, page, panel) => rect(cx - 11, cy - 8, 22, 16, { stroke: INK, width: 1.5, radius: 2 }) + (page ? rect(cx - 7, cy - 4, panel ? 8 : 14, 8, { fill: INK }) : "") + (panel ? rect(cx + 3, cy - 8, 8, 16, { fill: INK, radius: 2 }) : "");
const check = (cx, cy, stroke) => `<path d="M${fmt(cx - 6)} ${fmt(cy)} L${fmt(cx - 2)} ${fmt(cy + 4)} L${fmt(cx + 6)} ${fmt(cy - 5)}" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>`;
const sign = (kind, cx, cy) => {
  switch (kind) {
    case "yes":
      return check(cx, cy, OK);
    case "partly": {
      const arc = (side) => `<path d="M${fmt(cx + side * 9)} ${fmt(cy - 8)} A9 9 0 0 ${side > 0 ? 1 : 0} ${fmt(cx + side * 9)} ${fmt(cy + 8)}" fill="none" stroke="${WARN}" stroke-width="1.5" stroke-linecap="round"></path>`;
      return arc(-1) + check(cx, cy, WARN) + arc(1);
    }
    case "no":
      return `<line x1="${fmt(cx - 6)}" y1="${fmt(cy)}" x2="${fmt(cx + 6)}" y2="${fmt(cy)}" stroke="${ERROR}" stroke-width="2" stroke-linecap="round"></line>`;
    case "unknown":
      return text(cx, cy + 6, "?", { size: 18, fill: MUTED, face: "mono", weight: 600, anchor: "middle" });
    case "dot":
      return circle(cx, cy, 5, INK);
    case "ring":
      return circle(cx, cy, 4.5, "none", INK);
    case "page":
      return screen(cx, cy, true, false);
    case "panel":
      return screen(cx, cy, false, true);
    case "both":
      return screen(cx, cy, true, true);
    case "nav":
      return rect(cx - 11, cy - 8, 22, 16, { stroke: INK, width: 1.5, radius: 2 }) + rect(cx - 11, cy - 8, 8, 16, { fill: INK, radius: 2 });
    case "docheader":
      return rect(cx - 11, cy - 8, 22, 16, { stroke: INK, width: 1.5, radius: 2 }) + rect(cx - 11, cy - 8, 22, 4, { fill: INK, radius: 2 }) + rect(cx - 8, cy - 2, 16, 3, { fill: INK });
    /* No place of its own: the parts of a screen, each in a quiet fill. */
    case "any":
      return rect(cx - 11, cy - 8, 22, 16, { fill: RAISED, stroke: MUTED, radius: 2 }) + [[-10, -7, 20, 3], [-10, -3, 5, 10], [-4, -3, 9, 10], [6, -3, 4, 10]].map(([dx = 0, dy = 0, w = 0, h = 0]) => rect(cx + dx, cy + dy, w, h, { fill: STRONG, radius: 1 })).join("");
    case "bar":
      return rect(cx - 11, cy - 8, 22, 16, { stroke: INK, width: 1.5, radius: 2 }) + rect(cx - 11, cy - 8, 22, 4, { fill: INK, radius: 2 });
    case "form":
      return rect(cx - 7, cy - 9, 14, 18, { stroke: INK, width: 1.5, radius: 2 }) + [-4, 0, 4].map((d) => `<line x1="${fmt(cx - 3.5)}" y1="${fmt(cy + d)}" x2="${fmt(cx + 3.5)}" y2="${fmt(cy + d)}" stroke="${INK}" stroke-width="1.2"></line>`).join("");
  }
};
const PLACE = { width: 44, height: 28 };
const placeSign = (kind, x, y) => {
  const { width: w, height: h } = PLACE;
  const parts = [
    [["docheader"], 2, 2, w - 4, 4],
    [["nav"], 2, 7.5, 10, h - 9.5],
    [["bar"], 13.5, 7.5, w - 15.5, 3.5],
    [["page", "both", "form"], 13.5, 12.5, 18, h - 14.5],
    [["panel", "both"], 33, 12.5, w - 35, h - 14.5]
  ];
  return rect(x, y, w, h, { fill: RAISED, stroke: MUTED, radius: 3 }) + parts.map(([on, dx, dy, pw, ph]) => rect(x + dx, y + dy, pw, ph, { fill: on.includes(kind) ? INK : SUBTLE, radius: 1 })).join("") + (kind === "form" ? [16, 20, 24].map((d) => line(x + 16, y + d, x + 29, y + d, CANVAS, 1.2)).join("") : "");
};
const hatch = (x, y, w, h, stroke = STRONG) => {
  const d = [];
  for (let k = 8; k < w + h; k += 8) {
    const [x0, y0] = k <= w ? [x + k, y] : [x + w, y + k - w];
    const [x1, y1] = k <= h ? [x, y + k] : [x + k - h, y + h];
    d.push(`M${fmt(x0)} ${fmt(y0)} L${fmt(x1)} ${fmt(y1)}`);
  }
  return `<path d="${d.join(" ")}" fill="none" stroke="${stroke}" stroke-width="1"></path>`;
};
const marker = (cx, cy, label) => circle(cx, cy, 11, INK) + text(cx, cy + 4.5, label, { size: 13, fill: CANVAS, weight: 600, anchor: "middle" });
const pointer = (x, y) => `<path d="M${fmt(x)} ${fmt(y)} l0 15 l4 -3.5 l3 6.5 l2.5 -1.2 l-3 -6.3 l5.5 -0.5 Z" fill="${INK}" stroke="${CANVAS}" stroke-width="1" stroke-linejoin="round"></path>`;
const cross = (cx, cy) => `<path d="M${fmt(cx - 6)} ${fmt(cy - 6)} L${fmt(cx + 6)} ${fmt(cy + 6)} M${fmt(cx + 6)} ${fmt(cy - 6)} L${fmt(cx - 6)} ${fmt(cy + 6)}" stroke="${ERROR}" stroke-width="2" stroke-linecap="round"></path>`;
const person = (x, cy, stroke = INK) => `<circle cx="${fmt(x + 6)}" cy="${fmt(cy - 4)}" r="3.5" fill="none" stroke="${stroke}" stroke-width="1.5"></circle><path d="M${fmt(x)} ${fmt(cy + 7)} a6 6 0 0 1 12 0" fill="none" stroke="${stroke}" stroke-width="1.5"></path>`;
const store = (x, cy, stroke = INK) => `<ellipse cx="${fmt(x + 6)}" cy="${fmt(cy - 5)}" rx="6" ry="2.5" fill="none" stroke="${stroke}" stroke-width="1.5"></ellipse><path d="M${fmt(x)} ${fmt(cy - 5)} V${fmt(cy + 5)} a6 2.5 0 0 0 12 0 V${fmt(cy - 5)} M${fmt(x)} ${fmt(cy)} a6 2.5 0 0 0 12 0" fill="none" stroke="${stroke}" stroke-width="1.5"></path>`;
const shapeSign = (shape, x, cy, stroke = INK) => shape === "person" ? person(x, cy, stroke) : shape === "store" ? store(x, cy, stroke) : "";
export {
  ACCENT,
  CANVAS,
  CARRIED,
  CLAIM,
  ERROR,
  FLOOR,
  GLYPHS,
  INK,
  INSET,
  MARKS,
  MUTED,
  OK,
  PLACE,
  QUIET,
  RAISED,
  SECONDARY,
  SIGN_MEANING,
  SIZE,
  SPACE,
  STRONG,
  SUBTLE,
  SUNKEN,
  TINT,
  TONE,
  WARN,
  arrowhead,
  circle,
  connector,
  cross,
  escape,
  fmt,
  glyphChar,
  hatch,
  line,
  marker,
  nodeColor,
  person,
  placeSign,
  pointer,
  rect,
  setRadiusScale,
  setSpaceScale,
  setWords,
  shapeSign,
  sign,
  store,
  text
};
//# sourceMappingURL=paint.js.map
