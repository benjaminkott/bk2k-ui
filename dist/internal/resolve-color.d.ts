/**
 * Resolves a colour in the context of an element. The tokens of the library are `light-dark()` and relative colour
 * expressions, and a custom property keeps them unresolved: `getPropertyValue("--bk-accent-solid")` is not a colour.
 * This function gives the colour that the browser computes, in the scope of the element (`data-theme`,
 * `data-bk-scope`, the media queries). A canvas `fillStyle` accepts the result.
 *
 * `value` is a token name (`"--bk-accent-solid"`) or a CSS colour (`"var(--bk-line)"`, `"oklch(0.7 0.1 200)"`).
 * The result is an `rgb()`, `oklch()` or `color()` string, as the browser computes it. A token that does not exist
 * gives the colour of the element. During server rendering, the result is an empty string.
 *
 * A hidden probe element reads the colour. The function puts it into the shadow root of the element (or into the
 * element, if it has no open shadow root), so that it inherits from the element. It reads `color` and removes the
 * probe at once, so no node stays in the tree of the app and the function writes no attribute. One probe serves the
 * whole page.
 *
 * ```ts
 * const ctx = canvas.getContext("2d")!;
 * ctx.fillStyle = resolveColor(canvas, "--bk-accent-solid");
 * ctx.fillRect(0, 0, 40, 40);
 * ```
 */
export declare function resolveColor(el: Element, value: string): string;
/**
 * Calls `callback` when the resolved colours of an element may have changed. That is the case when
 * `prefers-color-scheme` or `prefers-contrast` changes, when `data-theme`, `data-bk-scope`, `class` or `style` changes
 * on the root element or on an ancestor of the element, or when the appearance event of the library fires (palette
 * and text size, see `initAppearance`). The calls come at most once for each animation frame. It returns the function
 * that stops the observation. During server rendering, it does nothing.
 *
 * ```ts
 * const draw = () => { ctx.fillStyle = resolveColor(canvas, "--bk-accent-solid"); ctx.fillRect(0, 0, 40, 40); };
 * draw();
 * const stop = observeColors(canvas, draw); // call stop() when the canvas leaves the page
 * ```
 */
export declare function observeColors(el: Element, callback: () => void): () => void;
//# sourceMappingURL=resolve-color.d.ts.map