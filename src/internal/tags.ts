import { css, unsafeCSS } from "lit";

/*
 * The shared parts of a field that shows its values as tags before the text (`bk-combobox` with `multiple`,
 * `bk-input-tags`): the styles of the tags in the box and the parts of a pasted list. Each field renders its own
 * `<bk-chip>` elements: `scripts/affected.mjs` finds the tag in the template of the component.
 */

/**
 * The separators of a tag field. `separators` is the attribute of the field: the characters that end a value when the
 * user types them, and that split a pasted text. A space in it stands for any white space. A pasted text also splits at
 * line breaks and tabs: a single-line field cannot contain them. Without the attribute, a typed comma ends a value, and a
 * pasted text splits at commas, semicolons, line breaks and tabs.
 */
export class TagSeparators {
  /** The characters that end a value when the user types them. */
  readonly typed: string;
  /** Splits a pasted text. */
  readonly pasted: RegExp;
  /** Splits a typed text (for example the parts of a paste that the app refused). */
  readonly split: RegExp;

  constructor(chars?: string) {
    const set = chars || undefined;
    this.typed = set ?? ",";
    this.split = new RegExp(`[${charClass(this.typed)}]+`);
    this.pasted = new RegExp(`[${charClass(set ?? ",;")}\\n\\r\\t]+`);
  }

  /** Whether the key of a keydown ends a value. */
  ends(key: string) {
    return key.length === 1 && this.typed.includes(key);
  }

  /** Joins the parts that stay in the field as text, with the first typed separator. */
  join(parts: string[]) {
    const first = [...this.typed][0];
    return parts.join(first === " " ? " " : `${first} `);
  }
}

/** The characters of `chars` in a RegExp character class; a space stands for any white space. */
function charClass(chars: string) {
  return [...chars].map((c) => (c === " " ? "\\s" : c.replace(/[\\\]^-]/g, "\\$&"))).join("");
}

/** The parts of a text between separators, trimmed, without empty parts. */
export function splitTags(text: string, pattern: RegExp): string[] {
  return text.split(pattern).map((t) => t.trim()).filter(Boolean);
}

/**
 * A paste into the text of a tag field. A pasted text with a separator is a list: the function cancels the paste and
 * returns the parts of the typed text plus the pasted text. A text without a separator returns undefined: the browser
 * inserts it as text.
 */
export function pastedTags(e: ClipboardEvent, typed: string, separators: TagSeparators): string[] | undefined {
  const pasted = e.clipboardData?.getData("text") ?? "";
  if (!separators.pasted.test(pasted)) return undefined;
  e.preventDefault();
  return splitTags(typed + pasted, separators.pasted);
}

/**
 * Styles of the tags in the box of a text field. The tags and the text input are in `.values`; the box has the class
 * `has-tags` while it shows tags. `prefix` names the public tokens: `--bk-<prefix>-tag-gap`,
 * `--bk-<prefix>-tags-padding` and `--bk-<prefix>-input-min-width`.
 */
export function tagFieldStyles(prefix: string) {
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
