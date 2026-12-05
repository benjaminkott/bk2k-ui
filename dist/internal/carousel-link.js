const carousels = /* @__PURE__ */ new WeakMap();
const attached = /* @__PURE__ */ new WeakMap();
const targets = /* @__PURE__ */ new WeakMap();
function registerCarousel(carousel, link) {
  carousels.set(carousel, link);
  attached.set(carousel, /* @__PURE__ */ new Set());
}
function attachControls(controls, carousel) {
  const old = targets.get(controls);
  if (old === carousel)
    return;
  if (old) {
    attached.get(old)?.delete(controls);
    targets.delete(controls);
    carousels.get(old)?.changed();
  }
  if (carousel && carousels.has(carousel)) {
    attached.get(carousel).add(controls);
    targets.set(controls, carousel);
    carousels.get(carousel).changed();
  }
  controls.requestUpdate();
}
function carouselOf(controls) {
  const carousel = targets.get(controls);
  const link = carousel && carousels.get(carousel);
  return carousel && link ? { carousel, link } : null;
}
function controlsOf(carousel) {
  return [...attached.get(carousel) ?? []];
}
export {
  attachControls,
  carouselOf,
  controlsOf,
  registerCarousel
};
//# sourceMappingURL=carousel-link.js.map
