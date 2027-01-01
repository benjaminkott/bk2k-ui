/**
 * A row that shows its actions only under the pointer keeps them while a popup in them is open: the pointer leaves the row
 * on its way to the popup, and a hidden parent hides the popup too. While a popup is open, the host has the state `popup-open`.
 * Bind the same listener to `open` and `close` of the box of the actions. These events do not bubble, so it captures them.
 */
export declare function openPopups(states: () => CustomStateSet): {
    capture: boolean;
    handleEvent(e: Event): void;
};
//# sourceMappingURL=open-popups.d.ts.map