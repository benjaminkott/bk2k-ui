function imageLevels(image, bins = 64) {
  const { data } = image, n = Math.max(1, data.length / 4);
  const all = [0, 1, 2].map(() => new Array(bins).fill(0)), low = [0, 0, 0], high = [0, 0, 0];
  for (let i = 0; i < data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      const v = data[i + c];
      if (v >= 254)
        high[c]++;
      else if (v <= 2)
        low[c]++;
      all[c][Math.min(bins - 1, Math.floor(v / 256 * bins))]++;
    }
  }
  const share = (list) => list.map((v) => v / n);
  return { red: all[0], green: all[1], blue: all[2], low: share(low), high: share(high) };
}
export {
  imageLevels
};
//# sourceMappingURL=image-levels.js.map
