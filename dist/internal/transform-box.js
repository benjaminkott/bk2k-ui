const MIN_SIZE = 8;
const NOISE = 1e-6;
const turnBy = (x, y, degrees) => {
  const a = degrees * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
  return { x: x * cos - y * sin, y: x * sin + y * cos };
};
const tidy = (n) => Number(n.toFixed(3)) || 0;
function outerBox({ x, y, width, height, rotation }) {
  const a = turnBy(width / 2, height / 2, rotation), b = turnBy(width / 2, -height / 2, rotation);
  const w = Math.max(Math.abs(a.x), Math.abs(b.x)), h = Math.max(Math.abs(a.y), Math.abs(b.y));
  return { left: tidy(x - w), right: tidy(x + w), top: tidy(y - h), bottom: tidy(y + h) };
}
function inBox(box, x, y) {
  const p = turnBy(x - box.x, y - box.y, -box.rotation);
  return Math.abs(p.x) <= box.width / 2 && Math.abs(p.y) <= box.height / 2;
}
function guidesOf(width, height, others) {
  const boxes = others.map((box) => ({ ...outerBox(box), x: box.x, y: box.y }));
  return { x: [width / 2, 0, width, ...boxes.flatMap((b) => [b.x, b.left, b.right])], y: [height / 2, 0, height, ...boxes.flatMap((b) => [b.y, b.top, b.bottom])] };
}
function nearest(places, guides, reach) {
  let best;
  for (const at of guides)
    for (const place of places) {
      const by = at - place;
      if (Math.abs(by) <= reach && (!best || Math.abs(by) < Math.abs(best.by) - NOISE))
        best = { by, at };
    }
  return best;
}
function moveBox(box, dx, dy, guides, reach = 0) {
  const outer = outerBox(box);
  const x = guides && nearest([box.x + dx, outer.left + dx, outer.right + dx], guides.x, reach), y = guides && nearest([box.y + dy, outer.top + dy, outer.bottom + dy], guides.y, reach);
  return { box: { ...box, x: tidy(box.x + (x ? dx + x.by : Math.round(dx))), y: tidy(box.y + (y ? dy + y.by : Math.round(dy))) }, reached: { x: x?.at, y: y?.at } };
}
function resizeBox(box, hx, hy, dx, dy, keep, guides, reach = 0) {
  const by = turnBy(dx, dy, -box.rotation), reached = {};
  let width = box.width + hx * by.x, height = box.height + hy * by.y;
  const straight = Math.abs(box.rotation % 360) < NOISE;
  const edgeX = (w) => box.x + hx * (w - box.width / 2), edgeY = (h) => box.y + hy * (h - box.height / 2);
  const ratio = box.width / box.height;
  if (keep) {
    const scale = hx && hy ? 1 + ((width - box.width) * box.width + (height - box.height) * box.height) / (box.width ** 2 + box.height ** 2) : hx ? width / box.width : height / box.height;
    width = box.width * scale;
    height = box.height * scale;
  }
  const x = guides && straight && hx ? nearest([edgeX(width)], guides.x, reach) : void 0, y = guides && straight && hy ? nearest([edgeY(height)], guides.y, reach) : void 0;
  if (keep && (x || y)) {
    const lead = x && (!y || Math.abs(x.by) <= Math.abs(y.by)) ? "x" : "y";
    if (lead === "x") {
      width += hx * x.by;
      height = width / ratio;
      reached.x = x.at;
    } else {
      height += hy * y.by;
      width = height * ratio;
      reached.y = y.at;
    }
  } else {
    if (x) {
      width += hx * x.by;
      reached.x = x.at;
    }
    if (y) {
      height += hy * y.by;
      reached.y = y.at;
    }
  }
  const least = keep ? Math.max(1, MIN_SIZE / Math.min(width > 0 ? width : NOISE, height > 0 ? height : NOISE)) : 1;
  if (keep && least > 1) {
    height = ratio < 1 ? MIN_SIZE / ratio : MIN_SIZE;
    width = height * ratio;
  }
  width = Math.max(MIN_SIZE, reached.x === void 0 && !(keep && reached.y !== void 0) ? Math.round(width) : width);
  height = Math.max(MIN_SIZE, reached.y === void 0 && !keep ? Math.round(height) : height);
  if (keep)
    height = width / ratio;
  const shift = turnBy(hx * (width - box.width) / 2, hy * (height - box.height) / 2, box.rotation);
  return { box: { ...box, width: tidy(width), height: tidy(height), x: tidy(box.x + shift.x), y: tidy(box.y + shift.y) }, reached };
}
function growBox(box, hx, hy, dw, dh, keep) {
  const ratio = box.width / box.height;
  if (keep) {
    if (dw)
      dh = dw / ratio;
    else
      dw = dh * ratio;
  }
  const width = Math.max(1, box.width + dw), height = Math.max(1, box.height + dh);
  const shift = turnBy(hx * (width - box.width) / 2, hy * (height - box.height) / 2, box.rotation);
  return { ...box, width: tidy(width), height: tidy(height), x: tidy(box.x + shift.x), y: tidy(box.y + shift.y) };
}
function pinchBox(box, from, to, scale, rotation) {
  const least = Math.min(1, MIN_SIZE / Math.min(box.width, box.height)), wanted = Math.max(scale, least) * box.width;
  const width = scale === 1 ? box.width : scale > least ? Math.max(1, Math.round(wanted)) : wanted, by = width / box.width;
  const arm = turnBy((box.x - from.x) * by, (box.y - from.y) * by, rotation - box.rotation);
  return { width: tidy(width), height: tidy(box.height * by), rotation, x: tidy(to.x + arm.x), y: tidy(to.y + arm.y) };
}
const tidyAngle = (degrees) => {
  const a = (degrees % 360 + 360) % 360;
  return tidy(a > 180 ? a - 360 : a);
};
function turnBox(box, degrees, step = 1, reach = 0) {
  const eighth = Math.round(degrees / 45) * 45;
  return { ...box, rotation: tidyAngle(step === 1 && Math.abs(degrees - eighth) <= reach ? eighth : Math.round(degrees / step) * step) };
}
export {
  MIN_SIZE,
  growBox,
  guidesOf,
  inBox,
  moveBox,
  outerBox,
  pinchBox,
  resizeBox,
  tidyAngle,
  turnBox
};
//# sourceMappingURL=transform-box.js.map
