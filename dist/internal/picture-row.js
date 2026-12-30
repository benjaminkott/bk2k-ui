function pictureRuns(count, tiles, from = 0, to = 1) {
  const runs = [];
  if (count < 1 || !(tiles > 0))
    return runs;
  if (count === 1)
    return [{ index: 0, times: Math.ceil(tiles) }];
  for (let i = 0; i < tiles; i++) {
    const middle = (i + Math.min(i + 1, tiles)) / 2 / tiles;
    const index = Math.min(count - 1, Math.max(0, Math.floor((from + (to - from) * middle) * count)));
    const last = runs.at(-1);
    if (last?.index === index)
      last.times++;
    else
      runs.push({ index, times: 1 });
  }
  return runs;
}
const cssUrl = (src) => `url("${src.replace(/["\\\n\r\f]/g, (c) => `\\${c.charCodeAt(0).toString(16)} `)}")`;
export {
  cssUrl,
  pictureRuns
};
//# sourceMappingURL=picture-row.js.map
