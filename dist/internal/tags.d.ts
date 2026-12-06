/** The parts of a list of tags (`SEPARATORS` between them), trimmed, without empty parts. */
export declare function splitTags(text: string): string[];
/**
 * A paste into the text of a tag field. A pasted text with a separator is a list: the function cancels the paste and
 * returns the parts of the typed text plus the pasted text. A text without a separator returns undefined: the browser
 * inserts it as text.
 */
export declare function pastedTags(e: ClipboardEvent, typed: string): string[] | undefined;
/**
 * Styles of the tags in the box of a text field. The tags and the text input are in `.values`; the box has the class
 * `has-tags` while it shows tags. `prefix` names the public tokens: `--bk-<prefix>-tag-gap`,
 * `--bk-<prefix>-tags-padding` and `--bk-<prefix>-input-min-width`.
 */
export declare function tagFieldStyles(prefix: string): import("lit").CSSResult;
//# sourceMappingURL=tags.d.ts.map