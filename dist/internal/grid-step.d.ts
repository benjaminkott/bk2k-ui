/**
 * The item that an arrow key reaches in a grid of items that wrap. ← and → go to the item before or after, in the
 * writing direction. ↑ and ↓ go to the nearest item in the row above or below. Each direction wraps. When all items
 * are in one row, ↑ and ↓ go to the item before or after. It reads the layout: call it for a key press only.
 * Returns undefined for another key.
 */
export declare function gridStep<T extends HTMLElement>(items: T[], from: T, key: string, rtl: boolean): T | undefined;
//# sourceMappingURL=grid-step.d.ts.map