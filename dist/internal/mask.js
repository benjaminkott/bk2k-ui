const SLOTS = { "9": /[0-9]/, a: /\p{L}/u, "*": /\S/u };
const cache = /* @__PURE__ */ new Map();
function parseMask(mask) {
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
function maskLength(mask) {
  return parseMask(mask).filter((t) => t.slot).length;
}
function maskIsNumeric(mask) {
  const slots = parseMask(mask).filter((t) => t.slot);
  return slots.length > 0 && slots.every((t) => t.slot === SLOTS["9"]);
}
function maskRaw(text, mask) {
  const tokens = parseMask(mask);
  const chars = [...text];
  let raw = "";
  let p = 0;
  for (const t of tokens) {
    if (p >= chars.length)
      break;
    if (t.fixed !== void 0) {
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
function maskFormat(raw, mask) {
  const tokens = parseMask(mask);
  const chars = [...raw];
  let out = "";
  let pending = "";
  let i = 0;
  for (const t of tokens) {
    if (i >= chars.length)
      break;
    if (t.fixed !== void 0) {
      pending += t.fixed;
      continue;
    }
    out += pending + chars[i++];
    pending = "";
  }
  return out;
}
function maskCaret(formatted, mask, count) {
  if (count <= 0)
    return 0;
  const tokens = parseMask(mask);
  const chars = [...formatted];
  let seen = 0;
  let p = 0;
  for (const t of tokens) {
    if (p >= chars.length)
      break;
    if (t.fixed !== void 0) {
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
export {
  maskCaret,
  maskFormat,
  maskIsNumeric,
  maskLength,
  maskRaw,
  parseMask
};
//# sourceMappingURL=mask.js.map
