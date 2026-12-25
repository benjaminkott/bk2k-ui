import { css } from "lit";
import { headingType } from "./styles.js";

/**
 * The look of formatted text inside an element with class="content": paragraphs, headings, lists,
 * links, inline code, tables, quotes, marks, mentions and images. `bk-prose` shows text with it, and
 * `bk-input-rich` edits text with it, so the text looks the same in both. It reads the `--bk-prose-*`
 * tokens (documented on `bk-prose`).
 */
export const proseStyles = css`
  .content {
    overflow-wrap: break-word;
    --_bk-prose-gap: var(--bk-prose-gap, var(--bk-space-3));
    --_bk-prose-muted: var(--bk-prose-muted, var(--bk-text-muted));
    --_bk-prose-radius: var(--bk-prose-radius, var(--bk-radius-md));
  }
  .content > :first-child { margin-block-start: 0; }
  .content > :last-child { margin-block-end: 0; }
  p, ul, ol, dl, table, blockquote, figure, bk-code { margin: 0 0 var(--_bk-prose-gap); }
  .content > :is(p, ul, ol, dl, blockquote, h1, h2, h3, h4, h5, h6) { max-inline-size: var(--bk-prose-measure, var(--bk-measure-prose)); }
  h1, h2, h3, h4, h5, h6 {
    /* A heading that is larger than the default gets more space: twice the extra size above it, a third below it. */
    --_bk-prose-heading-extra: max(0px, 1em - var(--bk-type-lead));
    margin: var(--bk-prose-heading-space-before, round(calc(var(--bk-space-4) + 2 * var(--_bk-prose-heading-extra)), 1px)) 0
      var(--bk-prose-heading-space-after, round(calc(var(--bk-space-2) + var(--_bk-prose-heading-extra) / 3), 1px)); ${headingType}
    font-weight: var(--bk-weight-heading, var(--bk-weight-semibold));
    line-height: var(--bk-line-height-heading); letter-spacing: var(--bk-tracking-heading); text-wrap-style: var(--bk-heading-wrap);
  }
  /* An element with an id (each heading) is a link target: it stops below a sticky header. */
  [id] { scroll-margin-block-start: var(--bk-prose-scroll-margin, calc(var(--bk-shell-app-sticky-top, var(--bk-height-header, calc(var(--bk-control-md) + var(--bk-space-5)))) + var(--bk-space-4))); }
  p, li, blockquote { text-wrap-style: var(--bk-body-wrap); }
  h1 { font-size: var(--bk-prose-h1-size, var(--bk-type-h3)); }
  h2 { font-size: var(--bk-prose-h2-size, var(--bk-type-lead)); }
  h3 { font-size: var(--bk-prose-h3-size, var(--bk-type-lead)); }
  /* The sections of a document start at an h2: a larger step before it shows where a section starts. */
  h2 { margin-block-start: var(--bk-prose-h2-space-before, var(--bk-prose-heading-space-before, round(calc(var(--bk-space-4) + 2 * var(--_bk-prose-heading-extra)), 1px))); }
  h4, h5, h6 { font-size: inherit; }
  strong, b { font-weight: var(--bk-weight-semibold); }
  /* Two blocks with a frame or a fill need more space between them than text: no line spacing adds to it. */
  :is(table, bk-code, blockquote, figure, .markdown) + :is(table, bk-code, blockquote, figure, .markdown) { margin-block-start: calc(1.5 * var(--_bk-prose-gap)); }
  /* A lead-in such as "**Fix:**" followed by a list reads as one block. */
  p:has(+ ul, + ol) { margin-block-end: var(--bk-space-1); }
  ul, ol { padding-inline-start: var(--bk-space-5); }
  li + li { margin-block-start: var(--bk-space-1); }
  /* A definition list: the term in the heading weight, the definition in body text without the browser indent. */
  dt { margin: 0; font-weight: var(--bk-weight-semibold); color: var(--bk-prose-term-fg, var(--bk-prose-fg, var(--bk-text))); }
  dd { margin: 0; }
  dd + dt { margin-block-start: var(--_bk-prose-gap); }
  li::marker { color: var(--_bk-prose-muted); }
  li > p { margin: 0; }
  li > :is(ul, ol) { margin: var(--bk-space-1) 0 0; }
  hr { margin: var(--bk-space-4) 0; border: 0; border-block-start: var(--bk-border-width) solid var(--bk-line); }
  a { color: var(--bk-prose-link, var(--bk-accent-text)); text-underline-offset: 0.15em; }
  a:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); border-radius: var(--bk-radius-sm); }
  /* Marked text and mentions are tinted pieces of the line: they wrap with it and do not make it taller. */
  mark, [data-mention] { padding: 0 var(--bk-space-0); border-radius: var(--bk-radius-xs); box-decoration-break: clone; -webkit-box-decoration-break: clone; }
  mark { background: var(--bk-prose-mark-bg, color-mix(in oklch, var(--bk-warning-solid) 30%, transparent)); color: var(--bk-prose-mark-fg, var(--bk-text)); }
  [data-mention] {
    background: var(--bk-prose-mention-bg, var(--bk-accent-soft)); color: var(--bk-prose-mention-fg, var(--bk-accent-text));
    font-weight: var(--bk-weight-medium); text-decoration: none; white-space: nowrap;
  }
  @media (forced-colors: active) { mark { background: Mark; color: MarkText; } [data-mention] { color: LinkText; } }
  code {
    padding: 0 var(--bk-space-1); border-radius: var(--bk-radius-sm); background: var(--bk-prose-code-bg, var(--bk-layer-sunken-bg));
    font-family: var(--bk-font-mono); font-size: 0.9em; overflow-wrap: anywhere;
  }
  /* In a table cell, "anywhere" makes the column as narrow as one letter and cuts a key into pieces. */
  :is(th, td) code { overflow-wrap: break-word; }
  /* A code without a space (a key, a name) also does not break at a hyphen. A wide table scrolls. */
  :is(th, td) code[data-token] { white-space: nowrap; }
  /* Code at the start of a cell: its letters start on the line of the text of the column, its tint starts before it. */
  :is(th, td) > code[data-lead] { margin-inline-start: calc(-1 * var(--bk-space-1)); }
  /* The heading that the link of the address went to has the focus only as the start point of Tab. */
  [data-prose-target]:focus { outline: none; }
  img {
    display: block; max-inline-size: 100%; max-block-size: var(--bk-prose-image-max-height, none);
    object-fit: contain; border-radius: var(--_bk-prose-radius);
  }
  img[data-zoom] { cursor: zoom-in; }
  /* A frame with round corners, as a code block has, and a hairline between the rows. */
  table {
    display: block; inline-size: fit-content; max-inline-size: 100%; overflow-x: auto; border-collapse: collapse;
    border: var(--bk-border-width) solid var(--bk-prose-table-border, var(--bk-line-mid)); border-radius: var(--_bk-prose-radius);
  }
  th, td {
    padding: var(--bk-space-1-5) var(--bk-space-3); border: 0 solid var(--bk-prose-table-border, var(--bk-line-mid));
    border-block-end-width: var(--bk-border-width); text-align: start; vertical-align: top;
  }
  table > :last-child > tr:last-child > * { border-block-end-width: 0; }
  th { background: var(--bk-layer-sunken-bg); font-weight: var(--bk-weight-semibold); }
  /* A quote is a softly filled block, no bar on its edge. */
  blockquote {
    margin-inline: 0; padding: var(--bk-space-2) var(--bk-space-3); border-radius: var(--_bk-prose-radius);
    background: var(--bk-prose-quote-bg, var(--bk-layer-sunken-bg)); color: var(--_bk-prose-muted);
  }
  blockquote > :last-child { margin-block-end: 0; }
  /* A quote with its source: the figure is the filled block, the source stands under the words. */
  figure:has(> blockquote) {
    margin-inline: 0; max-inline-size: var(--bk-prose-measure, var(--bk-measure-prose)); padding: var(--bk-space-2) var(--bk-space-3); border-radius: var(--_bk-prose-radius);
    background: var(--bk-prose-quote-bg, var(--bk-layer-sunken-bg));
  }
  figure > blockquote { margin: 0; padding: 0; border-radius: 0; background: none; }
  figure > blockquote + figcaption {
    margin-block-start: var(--bk-prose-quote-source-gap, var(--bk-space-2));
    color: var(--bk-prose-quote-source-fg, var(--_bk-prose-muted)); font-size: var(--bk-prose-quote-source-size, var(--bk-type-small));
  }
  figure > blockquote + figcaption cite { font-style: normal; font-weight: var(--bk-weight-medium); color: var(--bk-prose-quote-cite-fg, var(--bk-prose-fg, var(--bk-text))); }
`;
