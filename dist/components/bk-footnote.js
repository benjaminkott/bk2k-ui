import { LitElement, css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { addFootnoteMarker, clearFootnoteTarget, footnotesSettled, isPlainClick, removeFootnoteMarker, revealFootnoteTarget, scheduleFootnotes } from "../internal/footnotes.js";
import { base } from "../internal/styles.js";
import "#bk/i18n/parts/en/components/bk-footnote.js";
import "#bk/i18n/parts/de/components/bk-footnote.js";
import "#bk/i18n/parts/load/components/bk-footnote.js";
class BkFootnote extends LitElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    note: {},
    ref: { state: true }
  };
  i18n = new LocalizeController(this);
  internals = this.attachInternals();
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
  get number() {
    return this.ref?.number;
  }
  /** @internal */
  setFootnoteRef(ref) {
    const old = this.ref;
    if (old?.number === ref?.number && old?.index === ref?.index && old?.count === ref?.count && old?.note === ref?.note)
      return;
    this.ref = ref;
  }
  /** Moves the focus to the marker, scrolls to it and marks it. A back link of the note calls it. */
  reveal() {
    revealFootnoteTarget(this, this.internals, this.renderRoot.querySelector("a"));
  }
  willUpdate(changed) {
    if (changed.has("note") && this.hasUpdated)
      scheduleFootnotes();
  }
  async getUpdateComplete() {
    const done = await super.getUpdateComplete();
    await footnotesSettled();
    return await super.getUpdateComplete() && done;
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
  onClick = (e) => {
    if (!this.ref || !isPlainClick(e))
      return;
    e.preventDefault();
    this.ref.note.reveal();
  };
  render() {
    const ref = this.ref;
    if (!ref)
      return nothing;
    return html`<sup part="marker"><a part="link" href="#${ref.note.id}" aria-label=${this.i18n.t("footnoteN", { number: ref.number })} @click=${this.onClick}>${ref.number}</a></sup>`;
  }
}
define("bk-footnote", BkFootnote);
export {
  BkFootnote
};
//# sourceMappingURL=bk-footnote.js.map
