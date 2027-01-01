/** The names of the width scale (`--bk-width-*`) and of the breakpoint scale (`--bk-breakpoint-*`). */
export type WidthStep = "2xs" | "xs" | "sm" | "md" | "lg" | "xl";
export type BreakpointStep = "sm" | "md" | "lg" | "xl";
/** Whether a value is a step of the width scale. */
export declare function isWidthStep(value: unknown): value is WidthStep;
/** Whether a value is a step of the breakpoint scale. */
export declare function isBreakpointStep(value: unknown): value is BreakpointStep;
/**
 * Resolves a length in the context of an element, in px. A token is a `calc()` or a `rem` expression, and a custom
 * property keeps it unresolved. A hidden probe takes the value as a margin, and its computed margin is the length in px.
 * `value` is a token name (`"--bk-width-md"`) or a CSS length (`"var(--bk-app-breakpoint, 900px)"`). The result is
 * `fallback` during server rendering, for an element that is not connected, and for a value that does not resolve.
 */
export declare function resolveLength(el: Element, value: string, fallback?: number): number;
/**
 * `resolveLength()` for code that runs on each step of a resize. The first read forces the styles of the page; the next
 * ones do not. A hidden ruler in the shadow root has the length as its width, and an observer drops the kept value when
 * the ruler changes. An element without a shadow root reads each time: the library adds nothing to the DOM of the app.
 */
export declare function keptLength(el: Element, value: string, fallback?: number): number;
/**
 * `resolveLength()` for a read now and then, for example when a popup opens. It always gives the value of this moment.
 * A length that depends only on the root font size (almost each token) needs no probe after the first read.
 */
export declare function currentLength(el: Element, value: string, fallback?: number): number;
/**
 * Many tokens of an element in px, each with the value that it has when no style sets it. The elements of a page share
 * the lengths that they know. One probe reads all others, so the browser calculates the styles once and not for each token.
 */
export declare function currentLengths<K extends string>(el: Element, tokens: Record<K, number>): Record<K, number>;
/** A step of the width scale in px (`md` → `--bk-width-md`), resolved in the context of the element. */
export declare function widthStep(el: Element, step: WidthStep, fallback?: number): number;
/** A step of the breakpoint scale in px (`md` → `--bk-breakpoint-md`), resolved in the context of the element. */
export declare function breakpointStep(el: Element, step: BreakpointStep, fallback?: number): number;
//# sourceMappingURL=resolve-length.d.ts.map