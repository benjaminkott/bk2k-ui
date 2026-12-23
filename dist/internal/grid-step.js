function gridStep(items, from, key, rtl) {
  const at = items.indexOf(from);
  const beside = (step2) => items[(at + step2 + items.length) % items.length];
  if (key === "ArrowRight" || key === "ArrowLeft")
    return beside(key === "ArrowRight" === rtl ? -1 : 1);
  if (key !== "ArrowDown" && key !== "ArrowUp")
    return void 0;
  const step = key === "ArrowDown" ? 1 : -1;
  const rows = [];
  for (const item of items) {
    const box = item.getBoundingClientRect();
    const row = rows.at(-1);
    if (row && Math.abs(row[0].box.top - box.top) < 2)
      row.push({ item, box });
    else
      rows.push([{ item, box }]);
  }
  if (rows.length < 2)
    return beside(step);
  const own = rows.findIndex((row) => row.some(({ item }) => item === from));
  const { left } = from.getBoundingClientRect();
  const distance = ({ box }) => Math.abs(box.left - left);
  return rows[(own + step + rows.length) % rows.length].reduce((a, b) => distance(b) < distance(a) ? b : a).item;
}
export {
  gridStep
};
//# sourceMappingURL=grid-step.js.map
