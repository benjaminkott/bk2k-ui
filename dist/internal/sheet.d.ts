/**
 * The bottom sheet of a popup (`[popover][data-sheet]`) below the width `--bk-sheet-below`: it rises from
 * the bottom edge over a scrim and clears the safe area and the on-screen keyboard. Use it after
 * `popupSurface` and `popupMotion`, and call `popupAsSheet()` right before `showPopover()`.
 *
 * Tokens: `--bk-popover-sheet-radius|max-height|backdrop`, shared by every popup that can be a sheet
 * (popover, menu, select, date fields).
 */
export declare const sheetStyles: import("lit").CSSResult;
/**
 * Decides whether `popup` opens as a bottom sheet now (`mode`: `auto`, `never`, `always`, see `sheetActive`),
 * marks it with `data-sheet` and clears the inline placement an earlier anchored open left. Returns the decision;
 * when it is true, do not call `anchorPopover()`.
 */
export declare function popupAsSheet(popup: HTMLElement, mode: string | undefined): boolean;
//# sourceMappingURL=sheet.d.ts.map