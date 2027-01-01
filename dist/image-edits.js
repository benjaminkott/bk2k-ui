import { adjustmentKeys, adjustPixels, noAdjustments } from "./internal/image-adjust.js";
const noImageEdits = { rotate: 0, flipX: false, flipY: false, angle: 0, ratio: "", crop: null, focus: null, viewports: {}, ...noAdjustments };
function renderImageEdits(picture, edits, options = {}) {
  const e = { ...noImageEdits, ...edits };
  const [w, h] = "naturalWidth" in picture ? [picture.naturalWidth, picture.naturalHeight] : [picture.width, picture.height];
  const full = turnedSize(w, h, e), around = cropAround(full.w, full.h, ratioOf(e.ratio, full), null);
  const r = e.crop ?? { x: Math.round(around.x), y: Math.round(around.y), width: Math.round(around.w), height: Math.round(around.h) };
  const width = Math.max(1, Math.round(options.width ?? r.width)), height = Math.max(1, Math.round(width * (r.height / r.width)));
  const scale = Math.min(1, 2 * width / r.width), turned = drawTurned(document.createElement("canvas"), picture, w, h, e, scale);
  const out = Object.assign(document.createElement("canvas"), { width, height });
  const ctx = out.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(turned, r.x * scale, r.y * scale, r.width * scale, r.height * scale, 0, 0, width, height);
  const data = ctx.getImageData(0, 0, width, height);
  adjustPixels(data, adjustmentsOf(e));
  ctx.putImageData(data, 0, 0);
  return out;
}
const rad = (deg) => deg * Math.PI / 180;
const adjustmentsOf = (e) => Object.fromEntries(adjustmentKeys.map((k) => [k, e[k]]));
function ratioOf(r, picture) {
  if (r === "original")
    return picture ? picture.w / picture.h : void 0;
  const [a, b] = r.split("/").map(Number);
  const k = b ? a / b : a;
  return Number.isFinite(k) && k > 0 ? k : void 0;
}
function turnedSize(w, h, e) {
  const [rw, rh] = e.rotate % 180 ? [h, w] : [w, h];
  const c = Math.abs(Math.cos(rad(e.angle))), s = Math.abs(Math.sin(rad(e.angle)));
  const k = Math.min(rw / (rw * c + rh * s), rh / (rw * s + rh * c));
  return { w: rw * k, h: rh * k };
}
function cropAround(w, h, k, focus) {
  if (!k)
    return { x: 0, y: 0, w, h };
  const cw = Math.min(w, h * k), ch = cw / k;
  const f = focus ?? { x: 0.5, y: 0.5 };
  return { x: Math.min(w - cw, Math.max(0, f.x * w - cw / 2)), y: Math.min(h - ch, Math.max(0, f.y * h - ch / 2)), w: cw, h: ch };
}
function drawTurned(canvas, img, w, h, e, scale) {
  const size = turnedSize(w, h, e);
  canvas.width = Math.max(1, Math.round(size.w * scale));
  canvas.height = Math.max(1, Math.round(size.h * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.scale(scale, scale);
  ctx.rotate(rad(e.rotate + e.angle));
  ctx.scale(e.flipX ? -1 : 1, e.flipY ? -1 : 1);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  return canvas;
}
export {
  adjustmentsOf,
  cropAround,
  drawTurned,
  noImageEdits,
  ratioOf,
  renderImageEdits,
  turnedSize
};
//# sourceMappingURL=image-edits.js.map
