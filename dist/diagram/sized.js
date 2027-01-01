const sized = (spec, canvas = "", margin = "") => {
  if (spec.slide || !canvas && !margin)
    return spec;
  const [width, height] = canvas.split(",").map(Number);
  if (canvas && !(Number(width) > 0 && (height === void 0 || height > 0)))
    throw new Error(`canvas="${canvas}": write a width, or a width and a height`);
  const free = Number(margin);
  if (margin && !(free >= 0))
    throw new Error(`margin="${margin}": write the free space in units`);
  return {
    ...spec,
    ...canvas ? { canvas: { width: Number(width), ...height === void 0 ? {} : { height } } } : {},
    ...margin ? { margin: free } : {}
  };
};
export {
  sized
};
//# sourceMappingURL=sized.js.map
