import { SECONDARY, SIZE, marker, text } from "./paint.js";
import { wrap } from "./text.js";
const notes = (spec, room, ctx) => {
  const out = [];
  let y = room.y;
  for (const n of spec.notes) {
    const what = `${ctx.name}: note ${n.marker}`;
    const title = wrap(n.title, room.width - 36, { size: SIZE.node, weight: 600 }, what);
    const body = n.body ? wrap(n.body, room.width - 36, { size: SIZE.body }, what) : [];
    out.push(marker(room.x + 11, y + 11, n.marker));
    title.forEach((l, i) => out.push(text(room.x + 36, y + 16 + i * 21, l, { size: SIZE.node, weight: 600 })));
    body.forEach((l, i) => out.push(text(room.x + 36, y + 16 + title.length * 21 + i * 19, l, { size: SIZE.body, fill: SECONDARY })));
    y += title.length * 21 + body.length * 19 + 12;
  }
  return { svg: out.join("\n"), height: y - 12 - room.y };
};
export {
  notes
};
//# sourceMappingURL=notes.js.map
