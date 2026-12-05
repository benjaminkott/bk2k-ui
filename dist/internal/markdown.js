/**
 * Markdown for the formats of `bk-input-rich`: paragraphs, headings, bulleted and numbered lists
 * (nested), quotes, bold, italic, inline code, links and hard line breaks. It is not a full
 * CommonMark parser: other syntax stays text. Raw HTML in the Markdown stays text too, so the
 * result is safe without a sanitizer.
 */
import { escapeHtml } from "./rich-text.js";
const LIST_ITEM = /^( *)([-*+]|\d{1,9}[.)])( +|$)(.*)$/;
const HEADING = /^ {0,3}(#{1,6})(?: +(.*?))?(?: +#+)? *$/;
const QUOTE = /^ {0,3}> ?(.*)$/;
const FENCE = /^ {0,3}(`{3,}|~{3,})/;
const RULE = /^ {0,3}([-*_])(?: *\1){2,} *$/;
/** Inline Markdown as HTML. */
function inline(md, links = true) {
    const held = [];
    const hold = (html) => `\u0000${held.push(html) - 1}\u0000`;
    let s = md.replace(/\u0000/g, "");
    // Code spans first: nothing inside them is Markdown.
    s = s.replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (_, _ticks, code) => {
        const text = /^ .* $/.test(code) && code.trim() ? code.slice(1, -1) : code;
        return hold(`<code>${escapeHtml(text)}</code>`);
    });
    s = s.replace(/\\([!-/:-@[-`{-~])/g, (_, ch) => hold(escapeHtml(ch)));
    if (links) {
        s = s.replace(/\[((?:[^\]\\]|\\.)*)\]\(\s*(<[^>]*>|[^\s()]*(?:\([^\s()]*\)[^\s()]*)*)(?:\s+"[^"]*")?\s*\)/g, (_, text, href) => {
            const url = href.replace(/^<|>$/g, "");
            return hold(`<a href="${escapeHtml(url)}">${inline(text, false)}</a>`);
        });
        s = s.replace(/<((?:https?:\/\/|mailto:)[^\s<>]+)>/g, (_, url) => hold(`<a href="${escapeHtml(url)}">${escapeHtml(url)}</a>`));
    }
    s = escapeHtml(s);
    s = s.replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, "<strong>$2</strong>");
    s = s.replace(/\*(?=\S)([\s\S]*?\S)\*/g, "<em>$1</em>");
    s = s.replace(/(^|[^\p{L}\p{N}_])_(?=\S)([\s\S]*?\S)_(?![\p{L}\p{N}_])/gu, "$1<em>$2</em>");
    // A backslash or two spaces at the end of a line make a line break; other line ends are spaces.
    s = s.replace(/(?:\\| {2,})\n/g, "<br>").replace(/ *\n */g, " ");
    // Held parts can hold held parts (a link with code in its text).
    for (let i = 0; i < 3 && s.includes("\u0000"); i++)
        s = s.replace(/\u0000(\d+)\u0000/g, (_, n) => held[Number(n)]);
    return s;
}
const indentOf = (line) => /^ */.exec(line)[0].length;
const isBlank = (line) => !line.trim();
/** The lines of a list from `start`: its items, each with the lines of its content (without the indent). */
function readList(lines, start) {
    const first = LIST_ITEM.exec(lines[start]);
    const base = first[1].length;
    const ordered = /\d/.test(first[2]);
    const items = [];
    let i = start;
    while (i < lines.length) {
        const m = LIST_ITEM.exec(lines[i]);
        if (!m || m[1].length !== base || /\d/.test(m[2]) !== ordered)
            break;
        const pad = base + m[2].length + Math.max(1, Math.min(m[3].length, 4));
        const item = [m[4]];
        i++;
        while (i < lines.length) {
            const line = lines[i];
            if (isBlank(line)) {
                // A blank line ends the item unless the next line is indented into it.
                const next = lines.slice(i + 1).find((l) => !isBlank(l));
                if (next === undefined || indentOf(next) < pad)
                    break;
                item.push("");
                i++;
                continue;
            }
            if (indentOf(line) >= pad) {
                item.push(line.slice(pad));
                i++;
                continue;
            }
            // A nested list may be indented less than the content of the item.
            const nested = LIST_ITEM.exec(line);
            if (nested && nested[1].length > base) {
                item.push(line.slice(Math.min(indentOf(line), pad)));
                i++;
                continue;
            }
            // A line without a block marker continues the paragraph of the item (lazy continuation).
            if (!nested && !HEADING.test(line) && !QUOTE.test(line) && !FENCE.test(line) && item[item.length - 1] !== "") {
                item.push(line.trim());
                i++;
                continue;
            }
            break;
        }
        items.push(item);
        while (i < lines.length && isBlank(lines[i])) {
            const next = lines.slice(i).find((l) => !isBlank(l));
            const m2 = next ? LIST_ITEM.exec(next) : null;
            if (m2 && m2[1].length === base)
                i++;
            else
                break;
        }
    }
    return { ordered, items, end: i, start: ordered ? Number(/\d+/.exec(first[2])[0]) : 1 };
}
/** Block Markdown as HTML. */
function blocks(lines) {
    let out = "";
    let para = [];
    const flush = () => {
        if (para.length)
            out += `<p>${inline(para.join("\n").trim())}</p>`;
        para = [];
    };
    let i = 0;
    while (i < lines.length) {
        const line = lines[i];
        if (isBlank(line)) {
            flush();
            i++;
            continue;
        }
        const fence = FENCE.exec(line);
        if (fence) {
            flush();
            const code = [];
            for (i++; i < lines.length && !lines[i].trimStart().startsWith(fence[1]); i++)
                code.push(lines[i]);
            i++;
            // The editor has no code blocks: each line becomes inline code.
            if (code.length)
                out += `<p>${code.map((c) => (c ? `<code>${escapeHtml(c)}</code>` : "")).join("<br>")}</p>`;
            continue;
        }
        const heading = HEADING.exec(line);
        if (heading) {
            flush();
            const level = heading[1].length <= 2 ? 2 : 3;
            out += `<h${level}>${inline(heading[2] ?? "")}</h${level}>`;
            i++;
            continue;
        }
        if (RULE.test(line)) {
            flush();
            i++;
            continue;
        }
        if (QUOTE.test(line)) {
            flush();
            const inner = [];
            while (i < lines.length && (QUOTE.test(lines[i]) || (!isBlank(lines[i]) && inner.length && !isBlank(inner[inner.length - 1]) && !LIST_ITEM.test(lines[i])))) {
                inner.push(QUOTE.exec(lines[i])?.[1] ?? lines[i]);
                i++;
            }
            out += `<blockquote>${blocks(inner)}</blockquote>`;
            continue;
        }
        if (LIST_ITEM.test(line) && (!para.length || /^ *(?:[-*+]|1[.)]) +\S/.test(line))) {
            flush();
            const list = readList(lines, i);
            const tag = list.ordered ? "ol" : "ul";
            out += `<${tag}>${list.items.map((item) => `<li>${blocks(item)}</li>`).join("")}</${tag}>`;
            i = list.end;
            continue;
        }
        para.push(line);
        i++;
    }
    flush();
    return out;
}
/**
 * Turns Markdown into HTML with the formats of `bk-input-rich`. Use it as the `parse` function of
 * `bk-prose` for text from the field: `prose.parse = markdownToRichHtml`.
 */
export function markdownToRichHtml(markdown) {
    return blocks(markdown.replace(/\r\n?/g, "\n").replace(/\t/g, "    ").split("\n"));
}
/** Escapes the characters that Markdown reads as syntax in text. */
function escapeText(text) {
    return text.replace(/[\\`*_[\]]/g, "\\$&");
}
/** A block that starts with a marker gets a backslash, so it stays text. */
function escapeLineStart(text) {
    return text.replace(/^(\s*)([#>+-])(?= |$)/gm, "$1\\$2").replace(/^(\s*\d+)([.)])(?= |$)/gm, "$1\\$2");
}
/** The inline content of an element as Markdown. */
function inlineMd(el) {
    let out = "";
    for (const n of el.childNodes) {
        if (n.nodeType === 3) {
            out += escapeText(n.data.replace(/\s+/g, " "));
            continue;
        }
        if (n.nodeType !== 1)
            continue;
        const e = n;
        switch (e.localName) {
            case "strong":
                out += wrap(inlineMd(e), "**");
                break;
            case "em":
                out += wrap(inlineMd(e), "*");
                break;
            case "code": {
                const code = e.textContent ?? "";
                const ticks = "`".repeat(Math.max(0, ...[...code.matchAll(/`+/g)].map((m) => m[0].length)) + 1);
                const pad = /^`|`$/.test(code) ? " " : "";
                out += `${ticks}${pad}${code}${pad}${ticks}`;
                break;
            }
            case "a": {
                const href = e.getAttribute("href") ?? "";
                out += `[${inlineMd(e)}](${/[\s()<>]/.test(href) ? `<${href}>` : href})`;
                break;
            }
            case "br":
                out += "\\\n";
                break;
            default: out += inlineMd(e);
        }
    }
    return out;
}
/** Puts a mark around text; spaces at the ends stay outside, or the mark does not count. */
function wrap(text, mark) {
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(text);
    return m[2] ? `${m[1]}${mark}${m[2]}${mark}${m[3]}` : text;
}
/** The blocks of an element as Markdown lines. */
function blocksMd(el) {
    const parts = [];
    for (const n of el.children) {
        switch (n.localName) {
            case "h2":
                parts.push(`## ${inlineMd(n)}`);
                break;
            case "h3":
                parts.push(`### ${inlineMd(n)}`);
                break;
            case "blockquote":
                parts.push(blocksMd(n).join("\n\n").split("\n").map((l) => (l ? `> ${l}` : ">")).join("\n"));
                break;
            case "ul":
            case "ol":
                parts.push(listMd(n));
                break;
            default: parts.push(escapeLineStart(inlineMd(n)));
        }
    }
    return parts;
}
/** A list as Markdown: nested lists are indented to the content of their item. */
function listMd(list) {
    let n = 1;
    return [...list.children].map((li) => {
        const marker = list.localName === "ol" ? `${n++}.` : "-";
        const pad = " ".repeat(marker.length + 1);
        const text = [];
        const nested = [];
        const lead = document.createElement("div");
        for (const c of [...li.childNodes]) {
            if (c.nodeType === 1 && /^(ul|ol)$/.test(c.localName))
                nested.push(listMd(c));
            else
                lead.append(c.cloneNode(true));
        }
        text.push(escapeLineStart(inlineMd(lead)));
        const body = [...text, ...nested].join("\n").split("\n").map((l, i) => (i ? (l ? pad + l : l) : l)).join("\n");
        return `${marker} ${body}`;
    }).join("\n");
}
/** Turns the clean HTML of `bk-input-rich` (see `sanitizeRichText`) into Markdown. */
export function richHtmlToMarkdown(html) {
    if (!html)
        return "";
    const tpl = document.createElement("template");
    tpl.innerHTML = html;
    const root = document.createElement("div");
    root.append(tpl.content);
    return blocksMd(root).join("\n\n");
}
//# sourceMappingURL=markdown.js.map