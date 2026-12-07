import { bars } from "./bars.js";
import { columns } from "./columns.js";
import { Context } from "./context.js";
import { flow, folds } from "./flow.js";
import { matrix } from "./matrix.js";
import { CANVAS, MUTED, SIZE, connector, escape, rect, text } from "./paint.js";
import { fit } from "./text.js";
import { sequence } from "./sequence.js";
import { sketch } from "./sketch.js";
import { tiles } from "./tiles.js";
import { units } from "./units.js";
import { cells } from "./cells.js";
import { chips } from "./chips.js";
import { notes } from "./notes.js";
const WIDTH = 1200;
const MARGIN = 60;
const COLUMN_MARGIN = 24;
const layout = (spec, room, ctx) => {
  switch (spec.kind) {
    case "flow":
      return flow(spec, room, ctx);
    case "sequence":
      return sequence(spec, room, ctx);
    case "matrix":
      return matrix(spec, room, ctx);
    case "tiles":
      return tiles(spec, room, ctx);
    case "columns":
      return columns(spec, room, ctx);
    case "bars":
      return bars(spec, room, ctx);
    case "sketch":
      return sketch(spec, room, ctx);
    case "units":
      return units(spec, room, ctx);
    case "chips":
      return chips(spec, room, ctx);
    case "cells":
      return cells(spec, room, ctx);
    case "notes":
      return notes(spec, room, ctx);
    case "compose":
      return compose(spec, room, ctx);
  }
};
const PART_LABEL = 30;
const compose = (spec, room, ctx) => {
  const across = (spec.direction ?? "row") === "row";
  const gap = spec.gap ?? (across ? ctx.pick(48, 32) : ctx.pick(36, 20));
  const total = spec.parts.reduce((sum, p) => sum + (p.weight ?? 1), 0);
  const free = room.width - (spec.parts.length - 1) * gap;
  const out = [];
  let x = room.x;
  let y = room.y;
  let bottom = room.y;
  const legendOf = (p) => {
    if (!("legend" in p) || !p.legend)
      return "";
    const entries = Array.isArray(p.legend) ? p.legend.map((e) => `${"sign" in e ? e.sign ?? "" : "tone" in e ? e.tone : "kind" in e ? e.kind : ""}=${e.label}`) : Object.entries(p.legend).map(([k, v]) => `${k}=${String(v)}`);
    return entries.sort().join("|");
  };
  for (const [i, part] of spec.parts.entries()) {
    const w = across ? free * (part.weight ?? 1) / total : room.width;
    let top = y;
    if (part.label) {
      out.push(text(x, top + 13, fit(part.label.toUpperCase(), w, { size: SIZE.label, face: "mono", weight: 600, spacing: 0.8 }, `${ctx.name}: a part`), { size: SIZE.label, face: "mono", weight: 600, spacing: 0.8, fill: MUTED }));
      top += ctx.pick(PART_LABEL, 22);
    }
    ctx.legend = !legendOf(part.spec) || !spec.parts.slice(i + 1).some((p) => legendOf(p.spec) === legendOf(part.spec));
    const drawn = layout(part.spec, { x, y: top, width: w }, ctx);
    ctx.legend = true;
    if (spec.chain && across && i > 0) {
      const ay = top + ctx.pick(28, 24);
      out.push(connector([[x - gap + 6, ay], [x - 6, ay]]));
    }
    if (drawn.width)
      ctx.fail(`a part needs ${drawn.width} across, and its room is ${Math.floor(w)}`);
    out.push(drawn.svg);
    bottom = Math.max(bottom, top + drawn.height);
    if (across)
      x += w + gap;
    else
      y = top + drawn.height + gap;
  }
  return { svg: out.join("\n"), height: (across ? bottom : y - gap) - room.y };
};
const draw = (spec, options) => {
  const { name } = options;
  const slide = options.slide ?? spec.slide;
  const ctx = new Context(options.name, spec.claim, Boolean(options.slide));
  let body;
  let width;
  let height;
  let fill;
  if (slide) {
    const ways = spec.kind === "flow" ? folds(spec, slide.width) : [spec];
    const squeezes = ctx.dense && JSON.stringify(spec).includes('"sketch"') ? [1, 0.95, 0.9, 0.85, 0.8, 0.7] : [1];
    let drawn;
    let first;
    for (const way of ways.flatMap((w) => squeezes.map((s) => [w, s]))) {
      try {
        ctx.squeeze = way[1];
        drawn = ctx.attempt(() => {
          const tried = layout(way[0], { x: 0, y: 0, width: slide.width }, ctx);
          if (tried.width)
            ctx.fail(`the drawing needs ${tried.width} across, and the slide's room is ${slide.width}`);
          if (tried.height > slide.height + 0.5)
            ctx.fail(`the drawing is ${Math.ceil(tried.height)} high, and the slide's room is ${slide.height}`);
          return tried;
        });
        break;
      } catch (error) {
        first ??= error;
      }
    }
    if (!drawn)
      throw first;
    ({ width } = slide);
    height = Math.ceil(drawn.height);
    fill = drawn.height / slide.height;
    body = drawn.svg;
  } else {
    const canvas = spec.canvas?.width ?? WIDTH;
    const margin = spec.margin ?? (spec.canvas ? COLUMN_MARGIN : MARGIN);
    if (margin < 0)
      ctx.fail(`a margin of ${margin} is no free space`);
    const drawn = layout(spec, { x: margin, y: margin, width: canvas - 2 * margin }, ctx);
    width = Math.max(canvas, (drawn.width ?? 0) + 2 * margin);
    const needs = Math.ceil(drawn.height + 2 * margin);
    const stated = spec.canvas?.height;
    if (stated !== void 0 && needs > stated)
      ctx.fail(`the drawing needs ${needs} high, and its canvas is ${stated}`);
    height = stated ?? needs;
    const content = height > needs ? `<g transform="translate(0 ${(height - needs) / 2})">${drawn.svg}</g>` : drawn.svg;
    body = [rect(0, 0, width, height, { fill: `var(--bk-diagram-canvas, ${CANVAS})` }), content].join("\n");
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="${name}-title ${name}-desc">
<title id="${name}-title">${escape(spec.title)}</title>
<desc id="${name}-desc">${escape(spec.description)}</desc>
<g>
${body}
</g>
</svg>
`;
  return fill === void 0 ? { svg, width, height } : { svg, width, height, fill };
};
export {
  COLUMN_MARGIN,
  MARGIN,
  WIDTH,
  draw
};
//# sourceMappingURL=draw.js.map
