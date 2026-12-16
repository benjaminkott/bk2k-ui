/**
 * The cleaner of `bk-input-rich`: it turns any HTML into the small set of formats that the editor
 * knows. The browser parses the HTML in an inert `<template>`: no script runs and no image loads.
 */
/**
 * The link targets that the editor keeps: web addresses, e-mail, telephone and relative paths.
 * Other schemes (`javascript:`, `data:`) are not safe.
 */
export declare function isSafeHref(href: string): boolean;
/**
 * The address that the user types for a link, made complete: `example.com` → `https://example.com`,
 * `alex@example.com` → `mailto:alex@example.com`. Returns "" for an address that is not safe.
 */
export declare function normalizeHref(input: string): string;
/**
 * Cleans HTML for `bk-input-rich`: paragraphs, headings 2 and 3, lists, quotes, bold, italic,
 * inline code, links (`http`, `https`, `mailto`, `tel` and relative) and line breaks. It renames
 * close formats (`b` → `strong`, `h1` → `h2`, `div` → `p`), keeps the text of other elements and
 * drops scripts, styles, media, form controls and all attributes except `href`. Text without
 * content gives "".
 */
export declare function sanitizeRichText(html: string): string;
/** Escapes text for HTML. */
export declare function escapeHtml(text: string): string;
/** Plain text as HTML: a blank line starts a new paragraph, a line break stays a line break. */
export declare function textToRichHtml(text: string): string;
//# sourceMappingURL=rich-text.d.ts.map