/*
 * Input masks for <bk-input-text mask="…">.
 *
 * A mask is a pattern: `9` takes a digit, `a` a letter, `*` any character that is no space. Every other
 * character is fixed text that the field adds by itself ("9999 9999", "(999) 999-99", "aa99"). A backslash
 * makes the next character fixed (`\9`).
 */
const SLOTS = { "9": /[0-9]/, a: /\p{L}/u, "*": /\S/u };
const cache = new Map();
/** The tokens of a mask: a slot (a pattern for one character) or fixed text. */
export function parseMask(mask) {
    let tokens = cache.get(mask);
    if (tokens)
        return tokens;
    tokens = [];
    for (let i = 0; i < mask.length; i++) {
        const c = mask[i];
        if (c === "\\" && i + 1 < mask.length)
            tokens.push({ fixed: mask[++i] });
        else if (SLOTS[c])
            tokens.push({ slot: SLOTS[c] });
        else
            tokens.push({ fixed: c });
    }
    cache.set(mask, tokens);
    return tokens;
}
/** The number of characters a mask takes. */
export function maskLength(mask) {
    return parseMask(mask).filter((t) => t.slot).length;
}
/** True when the mask takes only digits (a numeric keyboard fits). */
export function maskIsNumeric(mask) {
    const slots = parseMask(mask).filter((t) => t.slot);
    return slots.length > 0 && slots.every((t) => t.slot === SLOTS["9"]);
}
/**
 * The raw characters that `text` holds for the mask: the text can hold the fixed characters or not (paste,
 * autofill). The function drops characters that do not fit a slot.
 */
export function maskRaw(text, mask) {
    const tokens = parseMask(mask);
    const chars = [...text];
    let raw = "";
    let p = 0;
    for (const t of tokens) {
        if (p >= chars.length)
            break;
        if (t.fixed !== undefined) {
            if (chars[p] === t.fixed)
                p++;
            continue;
        }
        while (p < chars.length && !t.slot.test(chars[p]))
            p++;
        if (p < chars.length)
            raw += chars[p++];
    }
    return raw;
}
/** The text that shows `raw`: the fixed characters come before the next raw character, never after the last one. */
export function maskFormat(raw, mask) {
    const tokens = parseMask(mask);
    const chars = [...raw];
    let out = "";
    let pending = "";
    let i = 0;
    for (const t of tokens) {
        if (i >= chars.length)
            break;
        if (t.fixed !== undefined) {
            pending += t.fixed;
            continue;
        }
        out += pending + chars[i++];
        pending = "";
    }
    return out;
}
/** The position in the formatted text after the first `count` raw characters. */
export function maskCaret(formatted, mask, count) {
    if (count <= 0)
        return 0;
    const tokens = parseMask(mask);
    const chars = [...formatted];
    let seen = 0;
    let p = 0;
    for (const t of tokens) {
        if (p >= chars.length)
            break;
        if (t.fixed !== undefined) {
            if (chars[p] === t.fixed)
                p++;
            continue;
        }
        p++;
        if (++seen === count)
            return chars.slice(0, p).join("").length;
    }
    return formatted.length;
}
//# sourceMappingURL=mask.js.map