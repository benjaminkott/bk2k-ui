import { CANVAS, INK, MUTED, RAISED, SECONDARY, SIZE, SUBTLE, WARN, rect, shapeSign, text } from "./paint.js";
import { MARKS, SPACE } from "./paint.js";
import { measure, narrowest as least, unbroken, wrap } from "./text.js";
const pad = () => 16 * SPACE;
const padX = (spec) => spec.plain ? 0 : pad();
const titleSetting = (spec) => ({ size: spec.plain ? SIZE.body : SIZE.node, weight: spec.plain ? 400 : 600, face: spec.code ? "mono" : "sans" });
const LINES = { page: { pad: 14, title: 22, body: 20 }, slide: { pad: 9, title: 20, body: 18 } };
const MARK_LINE = 20;
const RISE = 3;
const SPLIT = 12;
const GLYPH = 20;
const ITEM_BASE = { gap: 6, across: 24, lead: 10 };
const ITEM = { get gap() {
  return ITEM_BASE.gap * SPACE;
}, get across() {
  return ITEM_BASE.across * SPACE;
}, get lead() {
  return ITEM_BASE.lead * SPACE;
} };
const signed = (s) => /^[\ue000-\ue0ff] /.test(s);
const itemSetting = (item) => ({ size: SIZE.body, weight: item.body ? 600 : 400 });
const measureCard = (spec, width, what, dense = false) => {
  const base = dense ? LINES.slide : LINES.page;
  const lines = { ...base, pad: base.pad * SPACE };
  const inner = width - 2 * padX(spec);
  const glyph = spec.shape && spec.shape !== "node" ? GLYPH : 0;
  const value = spec.value ? measure(spec.value, SIZE.body) + 12 : 0;
  if (value > inner / 2)
    throw new Error(`${what}: the value "${spec.value}" takes more than half the card`);
  const tag = spec.tag ? measure(spec.tag, SIZE.label, "mono", 600) + 8 : 0;
  const title = spec.title ? wrap(spec.title, inner - glyph - value - tag, titleSetting(spec), what) : [];
  const body = spec.body ? wrap(spec.body, inner, { size: SIZE.body }, what) : [];
  const across = Math.max(1, spec.across ?? 1);
  const itemWidth = (inner - (across - 1) * ITEM.across) / across;
  const entries = (spec.items ?? []).map((item) => {
    const value2 = item.value ? measure(item.value, SIZE.body) + 12 : 0;
    const hang = signed(item.title) ? SIZE.body + measure(" ", SIZE.body) : 0;
    const words = wrap(hang ? item.title.slice(2) : item.title, itemWidth - value2 - hang, itemSetting(item), what);
    const title2 = hang ? words.map((l, i) => i ? l : `${item.title.slice(0, 2)}${l}`) : words;
    return { item, hang, title: title2, body: item.body ? wrap(item.body, itemWidth, { size: SIZE.body }, what) : [] };
  });
  const per = Math.ceil(entries.length / across);
  const items = Array.from({ length: entries.length ? across : 0 }, (_, c) => entries.slice(c * per, (c + 1) * per));
  const list = Math.max(0, ...items.map((col) => col.reduce((a, e) => a + (e.title.length + e.body.length) * lines.body, 0) + (col.length - 1) * ITEM.gap));
  const above = title.length || body.length ? ITEM.lead : 0;
  const height = lines.pad * 2 + (spec.mark ? MARK_LINE : 0) + (spec.eyebrow ? MARK_LINE : 0) + title.length * lines.title + body.length * lines.body - 6 + (spec.plain && body.length ? SPLIT : 0) + (list ? above + list : 0);
  return { spec, width, height, title, body, items, itemWidth, lines };
};
const leastCard = (spec, whole = false) => {
  const narrowest = whole ? unbroken : least;
  const glyph = spec.shape && spec.shape !== "node" ? GLYPH : 0;
  const value = spec.value ? measure(spec.value, SIZE.body) + 12 : 0;
  const tag = spec.tag ? measure(spec.tag, SIZE.label, "mono", 600) + 8 : 0;
  const title = narrowest(spec.title, titleSetting(spec)) + glyph + value + tag;
  const across = Math.max(1, spec.across ?? 1);
  const item = Math.max(0, ...(spec.items ?? []).map((i) => Math.max(narrowest(i.title, itemSetting(i)) + (i.value ? measure(i.value, SIZE.body) + 12 : 0), narrowest(i.body ?? "", { size: SIZE.body }))));
  return 2 * padX(spec) + Math.max(title, narrowest(spec.body ?? "", { size: SIZE.body }), 2 * value, across * item + (across - 1) * ITEM.across);
};
const drawCard = (m, x, y, height, ctx, what) => {
  const { spec } = m;
  const state = spec.state ?? "present";
  const changed = spec.mark === "changed" && state === "present" && !spec.ink;
  const stroke = spec.emphasis ? ctx.emphasis("node", what) : spec.color && state === "present" ? spec.color.edge : state === "degraded" || changed ? WARN : state === "absent" || spec.dashed ? MUTED : spec.strong ? INK : SUBTLE;
  const filled = spec.emphasis && spec.fill;
  const out = [
    spec.plain ? "" : rect(x, y, m.width, height, {
      fill: filled ? stroke : spec.ink ? INK : spec.color && state === "present" ? spec.color.ground : state === "present" ? RAISED : "none",
      stroke: spec.ink && !spec.emphasis ? void 0 : stroke,
      width: spec.emphasis || spec.strong || spec.color ? 2 : changed || state !== "present" || spec.dashed ? 1.5 : 1,
      radius: 6,
      dashed: state !== "present" || Boolean(spec.dashed)
    })
  ];
  const quiet = state === "absent";
  const [ink, soft] = spec.ink || filled ? [CANVAS, CANVAS] : [quiet ? MUTED : INK, quiet ? MUTED : SECONDARY];
  let ty = y + (height - m.height) / 2 + m.lines.pad - RISE;
  if (spec.mark) {
    const label = spec.mark === "new" ? MARKS.new : MARKS.changed;
    out.push(text(x + pad(), ty + 12, label, { size: SIZE.label, face: "mono", weight: 600, spacing: 1.2, fill: spec.mark === "new" ? INK : WARN }));
    ty += MARK_LINE;
  }
  if (spec.eyebrow) {
    out.push(text(x + padX(spec), ty + 12, spec.eyebrow.toUpperCase(), { size: SIZE.label, face: "mono", weight: 600, spacing: 0.8, fill: quiet ? MUTED : soft }));
    ty += MARK_LINE;
  }
  const glyph = spec.shape && spec.shape !== "node" ? GLYPH : 0;
  if (glyph)
    out.push(shapeSign(spec.shape, x + pad(), ty + 11, ink));
  const tag = spec.tag ? measure(spec.tag, SIZE.label, "mono", 600) + 8 : 0;
  if (spec.tag)
    out.push(text(x + padX(spec) + glyph, ty + 16, spec.tag, { size: SIZE.label, face: "mono", weight: 600, fill: quiet ? MUTED : soft }));
  m.title.forEach((l, i) => {
    out.push(text(x + padX(spec) + glyph + tag, ty + 16 + i * m.lines.title, l, { ...titleSetting(spec), fill: ink }));
  });
  if (spec.value) {
    out.push(text(x + m.width - pad(), ty + 16, spec.value, { size: SIZE.body, fill: soft, anchor: "end" }));
  }
  ty += m.title.length * m.lines.title + (spec.plain && m.body.length ? SPLIT : 0);
  m.body.forEach((l, i) => {
    out.push(text(x + padX(spec), ty + 14 + i * m.lines.body, l, { size: SIZE.body, fill: soft }));
  });
  ty += m.body.length * m.lines.body + (m.title.length || m.body.length ? ITEM.lead : 0);
  m.items.forEach((col, c) => {
    const ix = x + padX(spec) + c * (m.itemWidth + ITEM.across);
    let iy = ty;
    for (const e of col) {
      e.title.forEach((l, i) => out.push(text(ix + (i ? e.hang : 0), iy + 14 + i * m.lines.body, l, { ...itemSetting(e.item), fill: ink })));
      if (e.item.value)
        out.push(text(ix + m.itemWidth, iy + 14, e.item.value, { size: SIZE.body, fill: soft, anchor: "end" }));
      iy += e.title.length * m.lines.body;
      e.body.forEach((l, i) => out.push(text(ix, iy + 14 + i * m.lines.body, l, { size: SIZE.body, fill: soft })));
      iy += e.body.length * m.lines.body + ITEM.gap;
    }
  });
  return out.join("\n");
};
export {
  drawCard,
  leastCard,
  measureCard
};
//# sourceMappingURL=card.js.map
