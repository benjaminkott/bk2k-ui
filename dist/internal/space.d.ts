/**
 * Maps a space attribute to a CSS length: "0" is none, a step of the space scale ("1".."16" ->
 * --bk-space-N), or any CSS length/var() passed through ("1.5rem", "var(--my-gap)").
 * (The scale's own step 0, a 2px hairline space, is `var(--bk-space-0)`.)
 */
export declare function space(value: string | undefined, fallback: string): string;
//# sourceMappingURL=space.d.ts.map