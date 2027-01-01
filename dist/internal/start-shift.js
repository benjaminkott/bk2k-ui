import { currentLengths } from "./resolve-length.js";
function startShift(visual, row) {
  const column = parseFloat(getComputedStyle(visual).minInlineSize) || 0, half = (visual.getBoundingClientRect().width - column) / 2;
  if (half <= 0 || !row)
    return 0;
  const room = (parseFloat(getComputedStyle(row).paddingInlineStart) || 0) - currentLengths(visual, { "--bk-space-1": 4 })["--bk-space-1"];
  return -Math.max(0, Math.round(Math.min(half, room)));
}
export {
  startShift
};
//# sourceMappingURL=start-shift.js.map
