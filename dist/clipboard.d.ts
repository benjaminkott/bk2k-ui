/**
 * Writes `text` to the clipboard and throws an `Error` when it cannot. Uses the async Clipboard API;
 * where it is missing or refused (an insecure context, an old browser), it falls back to a hidden
 * `<textarea>` and `document.execCommand("copy")`.
 */
export declare function copyTextOrThrow(text: string): Promise<void>;
/** Writes `text` to the clipboard (see `copyTextOrThrow`). Resolves `true` when it copied the text, `false` when it could not. */
export declare function copyText(text: string): Promise<boolean>;
//# sourceMappingURL=clipboard.d.ts.map