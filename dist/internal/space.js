/**
 * Maps a space attribute to a CSS length: "0" is none, a step of the space scale ("1".."16" ->
 * --bk-space-N), or any CSS length/var() passed through ("1.5rem", "var(--my-gap)").
 * (The scale's own step 0, a 2px hairline space, is `var(--bk-space-0)`.)
 */
export function space(value, fallback) {
    if (!value)
        return fallback;
    if (value === "0")
        return "0";
    return /^\d+$/.test(value) ? `var(--bk-space-${value})` : value;
}
//# sourceMappingURL=space.js.map