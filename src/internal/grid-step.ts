/**
 * The item that an arrow key reaches in a grid of items that wrap. ← and → go to the item before or after, in the
 * writing direction. ↑ and ↓ go to the nearest item in the row above or below. Each direction wraps. When all items
 * are in one row, ↑ and ↓ go to the item before or after. It reads the layout: call it for a key press only.
 * Returns undefined for another key.
 */
export function gridStep<T extends HTMLElement>(items: T[], from: T, key: string, rtl: boolean): T | undefined {
  const at = items.indexOf(from);
  const beside = (step: number) => items[(at + step + items.length) % items.length];
  if (key === "ArrowRight" || key === "ArrowLeft") return beside((key === "ArrowRight") === rtl ? -1 : 1);
  if (key !== "ArrowDown" && key !== "ArrowUp") return undefined;
  const step = key === "ArrowDown" ? 1 : -1;
  // The cards of a row have the same top edge. A row begins where the top edge changes.
  const rows: { item: T; box: DOMRect }[][] = [];
  for (const item of items) {
    const box = item.getBoundingClientRect();
    const row = rows.at(-1);
    if (row && Math.abs(row[0].box.top - box.top) < 2) row.push({ item, box });
    else rows.push([{ item, box }]);
  }
  if (rows.length < 2) return beside(step);
  const own = rows.findIndex((row) => row.some(({ item }) => item === from));
  const { left } = from.getBoundingClientRect();
  const distance = ({ box }: { box: DOMRect }) => Math.abs(box.left - left);
  return rows[(own + step + rows.length) % rows.length].reduce((a, b) => (distance(b) < distance(a) ? b : a)).item;
}
