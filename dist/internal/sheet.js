import { css } from "lit";
import { sheetActive } from "./anchor.js";
const sheetStyles = css`
  [popover][data-sheet] {
    --_bk-popup-shift: 0 100%;
    position: fixed; inset: auto 0 var(--bk-keyboard-inset, 0px) 0; width: auto; min-width: 0 !important; max-width: none; margin: 0;
    max-height: min(var(--bk-popover-sheet-max-height, 90dvh), calc(100dvh - var(--bk-safe-top) - var(--bk-space-4)));
    padding-inline: max(var(--_bk-popup-padding, var(--bk-space-3)), var(--bk-safe-start), var(--bk-safe-end));
    padding-block-end: max(var(--_bk-popup-padding, var(--bk-space-3)), var(--bk-safe-bottom));
    border-radius: var(--bk-popover-sheet-radius, var(--bk-radius-xl)) var(--bk-popover-sheet-radius, var(--bk-radius-xl)) 0 0;
    border-block-end-width: 0;
  }
  [popover][data-sheet]::backdrop {
    background: var(--bk-popover-sheet-backdrop, var(--bk-scrim)); opacity: 0;
    transition: opacity var(--bk-duration-fast) var(--bk-ease), overlay var(--bk-duration-fast) allow-discrete, display var(--bk-duration-fast) allow-discrete;
  }
  [popover][data-sheet]:popover-open::backdrop { opacity: 1; }
  @starting-style { [popover][data-sheet]:popover-open::backdrop { opacity: 0; } }
`;
function popupAsSheet(popup, mode) {
  const sheet = sheetActive(popup, mode);
  popup.toggleAttribute("data-sheet", sheet);
  if (sheet) {
    for (const p of ["position", "inset", "margin", "left", "top", "min-width", "position-anchor", "position-area", "position-try-fallbacks"])
      popup.style.removeProperty(p);
    delete popup.dataset.side;
  }
  return sheet;
}
export {
  popupAsSheet,
  sheetStyles
};
//# sourceMappingURL=sheet.js.map
