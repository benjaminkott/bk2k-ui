/**
 * The cleaner of `bk-input-rich`: it turns any HTML into the small set of formats that the editor
 * knows. The browser parses the HTML in an inert `<template>`: no script runs and no image loads.
 */
/** Inline formats: they stay inside a block. */
const INLINE = new Set(["strong", "em", "code", "a", "br"]);
/** Blocks. A `li` stays only inside a list. */
const BLOCK = new Set(["p", "h2", "h3", "ul", "ol", "li", "blockquote"]);
/** Tags that become a format of the editor. Wrappers of blocks become `p`: the cleaner unwraps a `p` that holds blocks. */
const RENAME = {
    b: "strong", i: "em", tt: "code", kbd: "code", samp: "code", h1: "h2", h4: "h3", h5: "h3", h6: "h3",
    div: "p", pre: "p", dt: "p", dd: "p", figcaption: "p", address: "p", summary: "p", tr: "p", center: "p",
    section: "p", article: "p", header: "p", footer: "p", main: "p", aside: "p", nav: "p", figure: "p",
    dl: "p", table: "p", thead: "p", tbody: "p", tfoot: "p", details: "p", hgroup: "p", form: "p", fieldset: "p",
};
/** Elements that the cleaner removes with their content. */
const DROP = new Set([
    "script", "style", "template", "iframe", "object", "embed", "noscript", "svg", "math", "head", "title", "meta",
    "link", "base", "img", "picture", "video", "audio", "source", "track", "canvas", "input", "button", "select",
    "textarea", "option", "datalist", "dialog", "map", "area", "frame", "frameset", "slot",
]);
/** Table cells: the cleaner keeps their text and puts a space after it. */
const CELL = new Set(["td", "th"]);
/**
 * The link targets that the editor keeps: web addresses, e-mail, telephone and relative paths.
 * Other schemes (`javascript:`, `data:`) are not safe.
 */
export function isSafeHref(href) {
    // Browsers ignore control characters and white space in a scheme ("java\tscript:").
    const h = href.replace(/[\u0000- \u007f]/g, "");
    if (!h)
        return false;
    if (/^(?:https?|mailto|tel):/i.test(h))
        return true;
    return !/^[a-z][a-z0-9+.-]*:/i.test(h);
}
/**
 * The address that the user types for a link, made complete: `example.com` → `https://example.com`,
 * `alex@example.com` → `mailto:alex@example.com`. Returns "" for an address that is not safe.
 */
export function normalizeHref(input) {
    const h = input.trim();
    if (!h)
        return "";
    let out = h;
    if (/^[^\s@/:]+@[^\s@/:]+\.[^\s@/:]+$/.test(h))
        out = `mailto:${h}`;
    else if (/^(?:www\.)?[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,}(?::\d+)?(?:[/?#]|$)/u.test(h))
        out = `https://${h}`;
    return isSafeHref(out) ? out : "";
}
const isEl = (n) => n?.nodeType === 1;
const isBlockEl = (n) => isEl(n) && BLOCK.has(n.localName);
const blank = (n) => n.nodeType === 3 && !n.data.trim();
/** Copies the allowed elements of `src` into `out`, without attributes (except a safe `href`). */
function copy(src, out) {
    for (const n of src.childNodes) {
        if (n.nodeType === 3) {
            out.appendChild(document.createTextNode(n.data.replace(/[\s\u00a0]+/g, " ")));
            continue;
        }
        if (!isEl(n))
            continue;
        const name = n.localName;
        const tag = RENAME[name] ?? name;
        if (DROP.has(tag))
            continue;
        if (INLINE.has(tag) || BLOCK.has(tag)) {
            if (tag === "a") {
                const href = n.getAttribute("href")?.trim();
                if (!href || !isSafeHref(href)) {
                    copy(n, out);
                    continue;
                }
            }
            const el = document.createElement(tag);
            if (tag === "a")
                el.setAttribute("href", n.getAttribute("href").trim());
            copy(n, el);
            out.appendChild(el);
        }
        else {
            copy(n, out);
            if (CELL.has(tag))
                out.appendChild(document.createTextNode(" "));
        }
    }
}
/** Bottom-up: a text block or an inline format that holds a block gives way to its content. */
function flatten(el) {
    for (const c of [...el.childNodes])
        if (isEl(c))
            flatten(c);
    if (!isEl(el))
        return;
    const tag = el.localName;
    if ((tag === "p" || tag === "h2" || tag === "h3" || (INLINE.has(tag))) && [...el.children].some(isBlockEl)) {
        el.replaceWith(...el.childNodes);
        return;
    }
    if (tag === "code")
        el.textContent = el.textContent;
    if (tag === "a")
        for (const a of el.querySelectorAll("a"))
            a.replaceWith(...a.childNodes);
}
/** Wraps the runs of inline content of `parent` in a new element `tag`; drops white space between blocks. */
function wrapRuns(parent, isItem, tag) {
    let run = [];
    const flush = (before) => {
        if (run.some((n) => !blank(n))) {
            const el = document.createElement(tag);
            parent.insertBefore(el, before);
            el.append(...run);
        }
        else
            for (const n of run)
                n.parentNode?.removeChild(n);
        run = [];
    };
    for (const c of [...parent.childNodes]) {
        if (isItem(c))
            flush(c);
        else
            run.push(c);
    }
    flush(null);
}
/** A list holds `li` only. A nested list goes into the item before it. */
function list(ul) {
    for (const c of [...ul.childNodes]) {
        if (isEl(c) && (c.localName === "ul" || c.localName === "ol")) {
            const prev = c.previousElementSibling;
            if (prev?.localName === "li")
                prev.append(c);
            else {
                const li = document.createElement("li");
                c.replaceWith(li);
                li.append(c);
            }
        }
    }
    wrapRuns(ul, (n) => isEl(n) && n.localName === "li", "li");
    for (const li of [...ul.children]) {
        // Blocks inside an item become lines of the item.
        for (const b of [...li.children]) {
            if (b.localName === "ul" || b.localName === "ol") {
                list(b);
                continue;
            }
            if (!BLOCK.has(b.localName))
                continue;
            if (b.localName === "blockquote")
                flow(b, true);
            const parts = [...b.childNodes];
            if (b.nextSibling && !(isEl(b.nextSibling) && /^(ul|ol)$/.test(b.nextSibling.localName)))
                parts.push(document.createElement("br"));
            b.replaceWith(...parts);
        }
        for (const b of [...li.children])
            if (b.localName === "p")
                b.replaceWith(...b.childNodes);
    }
}
/** A flow of blocks: the root, or a quote. Inline runs become paragraphs. */
function flow(parent, inQuote) {
    for (const c of [...parent.childNodes]) {
        if (!isEl(c))
            continue;
        const tag = c.localName;
        if (tag === "li") {
            const ul = document.createElement("ul");
            c.replaceWith(ul);
            ul.append(c);
            list(ul);
        }
        else if (tag === "ul" || tag === "ol")
            list(c);
        else if (tag === "blockquote") {
            flow(c, true);
            if (inQuote)
                c.replaceWith(...c.childNodes);
        }
    }
    wrapRuns(parent, isBlockEl, "p");
}
/** Removes empty formats and blocks, and the line break at the end of a block. */
function prune(root) {
    for (const el of [...root.querySelectorAll("p, h2, h3, li")].reverse()) {
        while (el.lastChild && (blank(el.lastChild) || (isEl(el.lastChild) && el.lastChild.localName === "br")))
            el.lastChild.remove();
        while (el.firstChild && isEl(el.firstChild) && el.firstChild.localName === "br")
            el.firstChild.remove();
    }
    for (const el of [...root.querySelectorAll("strong, em, code, a, p, h2, h3, li")].reverse()) {
        if (!el.textContent?.trim() && !el.querySelector("ul, ol"))
            el.remove();
    }
    for (const el of [...root.querySelectorAll("ul, ol, blockquote")].reverse()) {
        if (!el.children.length)
            el.remove();
    }
}
/**
 * Cleans HTML for `bk-input-rich`: paragraphs, headings 2 and 3, lists, quotes, bold, italic,
 * inline code, links (`http`, `https`, `mailto`, `tel` and relative) and line breaks. It renames
 * close formats (`b` → `strong`, `h1` → `h2`, `div` → `p`), keeps the text of other elements and
 * drops scripts, styles, media, form controls and all attributes except `href`. Text without
 * content gives "".
 */
export function sanitizeRichText(html) {
    if (!html.trim())
        return "";
    const tpl = document.createElement("template");
    tpl.innerHTML = html;
    const root = document.createElement("div");
    copy(tpl.content, root);
    flatten(root);
    flow(root, false);
    prune(root);
    return root.innerHTML;
}
/** Escapes text for HTML. */
export function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
/** Plain text as HTML: a blank line starts a new paragraph, a line break stays a line break. */
export function textToRichHtml(text) {
    return text.replace(/\r\n?/g, "\n").split(/\n\s*\n/).filter((p) => p.trim())
        .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`).join("");
}
//# sourceMappingURL=rich-text.js.map