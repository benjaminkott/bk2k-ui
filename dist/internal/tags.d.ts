/**
 * The separators of a tag field. `separators` is the attribute of the field: the characters that end a value when the
 * user types them, and that split a pasted text. A space in it stands for any white space. A pasted text also splits at
 * line breaks and tabs: a single-line field cannot contain them. Without the attribute, a typed comma ends a value, and a
 * pasted text splits at commas, semicolons, line breaks and tabs.
 */
export declare class TagSeparators {
    /** The characters that end a value when the user types them. */
    readonly typed: string;
    /** Splits a pasted text. */
    readonly pasted: RegExp;
    /** Splits a typed text (for example the parts of a paste that the app refused). */
    readonly split: RegExp;
    constructor(chars?: string);
    /** Whether the key of a keydown ends a value. */
    ends(key: string): boolean;
    /** Joins the parts that stay in the field as text, with the first typed separator. */
    join(parts: string[]): string;
}
/** The parts of a text between separators, trimmed, without empty parts. */
export declare function splitTags(text: string, pattern: RegExp): string[];
/**
 * A paste into the text of a tag field. A pasted text with a separator is a list: the function cancels the paste and
 * returns the parts of the typed text plus the pasted text. A text without a separator returns undefined: the browser
 * inserts it as text.
 */
export declare function pastedTags(e: ClipboardEvent, typed: string, separators: TagSeparators): string[] | undefined;
/**
 * Styles of the tags in the box of a text field. The tags and the text input are in `.values`; the box has the class
 * `has-tags` while it shows tags. `prefix` names the public tokens: `--bk-<prefix>-tag-gap`,
 * `--bk-<prefix>-tags-padding` and `--bk-<prefix>-input-min-width`.
 */
export declare function tagFieldStyles(prefix: string): import("lit").CSSResult;
//# sourceMappingURL=tags.d.ts.map