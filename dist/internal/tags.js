import { css, unsafeCSS } from "lit";
class TagSeparators {
  /** The characters that end a value when the user types them. */
  typed;
  /** Splits a pasted text. */
  pasted;
  /** Splits a typed text (for example the parts of a paste that the app refused). */
  split;
  constructor(chars) {
    const set = chars || void 0;
    this.typed = set ?? ",";
    this.split = new RegExp(`[${charClass(this.typed)}]+`);
    this.pasted = new RegExp(`[${charClass(set ?? ",;")}\\n\\r\\t]+`);
  }
  /** Whether the key of a keydown ends a value. */
  ends(key) {
    return key.length === 1 && this.typed.includes(key);
  }
  /** Joins the parts that stay in the field as text, with the first typed separator. */
  join(parts) {
    const first = [...this.typed][0];
    return parts.join(first === " " ? " " : `${first} `);
  }
}
function charClass(chars) {
  return [...chars].map((c) => c === " " ? "\\s" : c.replace(/[\\\]^-]/g, "\\$&")).join("");
}
function splitTags(text, pattern) {
  return text.split(pattern).map((t) => t.trim()).filter(Boolean);
}
function pastedTags(e, typed, separators) {
  const pasted = e.clipboardData?.getData("text") ?? "";
  if (!separators.pasted.test(pasted))
    return void 0;
  e.preventDefault();
  return splitTags(typed + pasted, separators.pasted);
}
function tagFieldStyles(prefix) {
  const p = unsafeCSS(`--bk-${prefix}`);
  return css`
    .box { cursor: text; }
    .values { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(${p}-tag-gap, var(--bk-space-1)); }
    /*
     * The chips sit in the box as its buttons do: the same gap above, below and at the start (the inset of the
     * control box), the height of a button and a concentric corner. One row of chips keeps the height of the field.
     */
    .box.has-tags { padding-block: var(${p}-tags-padding, var(--_bk-control-box-inset)); }
    :host .box.tags-first { padding-inline-start: var(${p}-tags-padding, var(--_bk-control-box-inset)); }
    .has-tags bk-chip, .has-tags ::slotted(bk-chip) {
      --bk-chip-height: var(--_bk-control-box-button-size);
      --bk-chip-radius: var(--_bk-control-box-button-radius);
    }
    .tags { display: contents; }
    bk-chip, ::slotted(bk-chip) { max-width: 100%; }
    input { text-overflow: ellipsis; }
    /* The text after the chips needs only the width of a pointer target: it stays in the row of the chips while it can. */
    .has-tags input { min-width: var(${p}-input-min-width, var(--bk-target-min)); width: auto; }
    input:disabled { cursor: not-allowed; }
    /* Disabled with chips: the chips keep their text contrast (a dimmed box fails 4.5:1); the sunken fill and the cursor show the state. */
    :host([disabled]) .box.has-tags { opacity: 1; }
    :host([disabled]) .box.has-tags input { opacity: var(--bk-disabled-opacity); }
  `;
}
export {
  TagSeparators,
  pastedTags,
  splitTags,
  tagFieldStyles
};
//# sourceMappingURL=tags.js.map
