import { LitElement, css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import {
  addFootnoteMarker, clearFootnoteTarget, footnotesSettled, isPlainClick, removeFootnoteMarker, revealFootnoteTarget, scheduleFootnotes,
  type FootnoteMarker, type FootnoteRef,
} from "../internal/footnotes.js";
import { base } from "../internal/styles.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-footnote.js";
import "#bk/i18n/parts/de/components/bk-footnote.js";
import "#bk/i18n/parts/load/components/bk-footnote.js";
// end of texts

/**
 * A footnote marker: a small raised number in a line of text that links to its note. The note is a
 * `<bk-footnotes-item>` with the same `id` in a `<bk-footnotes>` list, for example at the end of the page.
 *
 * ```html
 * <p>The plan costs up to 155 €<bk-footnote note="price"></bk-footnote> a month.</p>
 * <bk-footnotes>
 *   <bk-footnotes-item id="price" href="https://example.com/prices" date="2026-11">Statistics office, price index.</bk-footnotes-item>
 * </bk-footnotes>
 * ```
 *
 * - The number comes from the page: each list numbers its notes in the order of their first marker. Several
 *   markers can refer to one note. They then show the same number, and the note has a back link to each of them.
 * - The order is the order on the screen. A marker in a slot or in the shadow root of another element counts at
 *   its place there: in a value of a `bk-stat`, in a `bk-facts-item`, in a cell of a `bk-table`.
 * - A click on the marker moves the focus to the note and marks it (`:state(target)`). The page scrolls to it.
 * - A marker whose note is not on the page shows nothing. It shows its number when the note connects.
 * - The browser numbers the markers. The HTML of a server has the link without a number.
 *
 * Inline content: it is in a line of text, like a link. Its hit area is at least `--bk-target-min`.
 *
 * @csspart marker - The raised box around the link (`<sup>`).
 * @csspart link - The `<a>` with the number.
 * @cssprop --bk-footnote-fg - Colour of the number (default --bk-link).
 * @cssprop --bk-footnote-hover-fg - Colour of the number on hover (default --bk-link-hover).
 * @cssprop --bk-footnote-font-size - Size of the number (default 0.75em, three quarters of the text around it).
 * @cssprop --bk-footnote-font-weight - Weight of the number (default --bk-weight-medium).
 * @cssprop --bk-footnote-padding-inline - Space before and after the number (default --bk-space-0).
 * @cssprop --bk-footnote-radius - Corner radius of the focus ring and of the mark of a target (default --bk-radius-xs).
 * @cssprop --bk-footnote-target-bg - Mark of the marker when a back link of its note jumped to it (default --bk-accent-soft).
 * @cssprop --bk-footnote-scroll-margin - Space above the marker when a back link scrolls to it (default the header height plus --bk-space-4).
 *
 * @tag bk-footnote
 * @keyboard Enter - Moves the focus to the note.
 * @a11y The marker is a link with the name "Footnote {number}" (i18n `footnoteN`). The visible number is part of the name. Its note has a back link to it. A marker without a note is not in the accessibility tree.
 */
export class BkFootnote extends LitElement implements FootnoteMarker {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    note: {},
    ref: { state: true },
  };

  /** The `id` of the `<bk-footnotes-item>` of the note. */
  declare note: string;
  /** The place of the marker: its number and its note. The registry sets it. */
  private declare ref: FootnoteRef | undefined;

  private i18n = new LocalizeController(this);
  private internals = this.attachInternals();

  constructor() {
    super();
    this.note = "";
  }

  connectedCallback() {
    super.connectedCallback();
    addFootnoteMarker(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    removeFootnoteMarker(this);
    clearFootnoteTarget(this);
  }

  /** The number of the note, after the page numbered the markers; `undefined` without a note. */
  get number(): number | undefined {
    return this.ref?.number;
  }

  /** @internal */
  setFootnoteRef(ref: FootnoteRef | undefined) {
    const old = this.ref;
    if (old?.number === ref?.number && old?.index === ref?.index && old?.count === ref?.count && old?.note === ref?.note) return;
    this.ref = ref;
  }

  /** Moves the focus to the marker, scrolls to it and marks it. A back link of the note calls it. */
  reveal() {
    revealFootnoteTarget(this, this.internals, this.renderRoot.querySelector<HTMLElement>("a"));
  }

  protected willUpdate(changed: Map<PropertyKey, unknown>) {
    if (changed.has("note") && this.hasUpdated) scheduleFootnotes();
  }

  protected async getUpdateComplete(): Promise<boolean> {
    const done = await super.getUpdateComplete();
    await footnotesSettled();
    return (await super.getUpdateComplete()) && done;
  }

  static styles = [base, css`
    :host {
      display: inline;
      scroll-margin-block: var(--bk-footnote-scroll-margin, calc(var(--bk-shell-app-sticky-top, var(--bk-height-header, calc(var(--bk-control-md) + var(--bk-space-5)))) + var(--bk-space-4)));
    }
    sup {
      vertical-align: super; line-height: 0;
      font-size: var(--bk-footnote-font-size, 0.75em); font-weight: var(--bk-footnote-font-weight, var(--bk-weight-medium));
      font-variant-numeric: tabular-nums; font-style: normal; letter-spacing: normal;
    }
    a {
      position: relative; padding-inline: var(--bk-footnote-padding-inline, var(--bk-space-0));
      border-radius: var(--bk-footnote-radius, var(--bk-radius-xs));
      color: var(--bk-footnote-fg, var(--bk-link)); text-decoration: none;
      transition: background-color var(--bk-duration-slow) var(--bk-ease);
    }
    /* The hit area is at least --bk-target-min; the visible number stays small. */
    a::before { content: ""; position: absolute; inset: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    @media (hover: hover) {
      a:hover { color: var(--bk-footnote-hover-fg, var(--bk-link-hover)); text-decoration: underline; }
    }
    a:focus { outline: none; }
    a:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    :host(:state(target)) a { background: var(--bk-footnote-target-bg, var(--bk-accent-soft)); }
    @media (forced-colors: active) {
      a { color: LinkText; }
      :host(:state(target)) a { outline: var(--bk-border-width) solid Highlight; }
    }
  `];

  private onClick = (e: MouseEvent) => {
    if (!this.ref || !isPlainClick(e)) return;
    e.preventDefault();
    this.ref.note.reveal();
  };

  render() {
    const ref = this.ref;
    if (!ref) return nothing;
    return html`<sup part="marker"><a part="link" href="#${ref.note.id}" aria-label=${this.i18n.t("footnoteN", { number: ref.number })} @click=${this.onClick}>${ref.number}</a></sup>`;
  }
}

define("bk-footnote", BkFootnote);

declare global {
  interface HTMLElementTagNameMap { "bk-footnote": BkFootnote; }
}
