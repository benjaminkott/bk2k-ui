import { headingText } from "../internal/heading-text.js";
import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { base, displayType, headingRule } from "../internal/styles.js";
class BkPageHero extends LitElement {
  static properties = {
    heading: {},
    level: { type: Number },
    align: { reflect: true, useDefault: true },
    width: { reflect: true, useDefault: true }
  };
  slots = new SlotController(this);
  /** A hero on a photo is a dark scope (the state bk-scope) and shows the state `background`. */
  internals = this.attachInternals();
  /** The plain text of the heading: the text of the `heading` slot (also with markup), else the `heading` attribute. Read-only. */
  get headingText() {
    return headingText(this);
  }
  constructor() {
    super();
    this.heading = "";
    this.level = 1;
    this.align = "center";
    this.width = "default";
  }
  static styles = [base, headingRule, css`
    :host {
      display: block; container: bk-page-hero / inline-size;
      min-block-size: var(--bk-page-hero-min-height, auto);
      background: var(--bk-page-hero-bg, transparent); color: var(--bk-page-hero-fg, var(--bk-text));
      padding-block: var(--bk-page-hero-padding-block, var(--bk-space-16));
      --_bk-page-hero-pi: var(--bk-page-hero-padding-inline, var(--bk-space-6));
      --_bk-page-hero-w: var(--bk-page-hero-width, var(--bk-width-page));
    }
    /* The widths of <bk-page-section>: a hero and the bands under it share their edges. */
    :host([width="narrow"]) { --_bk-page-hero-w: var(--bk-page-hero-width, var(--bk-width-narrow)); }
    :host([width="wide"]) { --_bk-page-hero-w: var(--bk-page-hero-width, var(--bk-width-wide)); }
    :host([width="prose"]) { --_bk-page-hero-w: var(--bk-page-hero-width, var(--bk-measure-prose)); }
    :host([width="prose"]) .inner { font-size: var(--bk-type-body); }
    :host([width="full"]) { --_bk-page-hero-w: none; }
    :host(:is([align="center"], :not([align]))) { text-align: center; }
    /* The width is the content's, the padding comes on top: the hero lines up with the sections. */
    .inner {
      display: grid; gap: var(--bk-page-hero-media-gap, var(--bk-space-10)); align-items: center;
      max-width: calc(var(--_bk-page-hero-w) + 2 * var(--_bk-page-hero-pi)); margin-inline: auto; padding-inline: var(--_bk-page-hero-pi);
    }
    .copy { display: flex; flex-direction: column; align-items: flex-start; gap: var(--bk-page-hero-gap, var(--bk-space-5)); min-width: 0; }
    :host(:is([align="center"], :not([align]))) .copy { align-items: center; }
    /* Centred: the media region takes the content width (or --bk-page-hero-media-max-width) in the centre.
       A block in it (a card, a surface, a picture) fills it; an element with a width of its own (an image) centres. */
    :host(:is([align="center"], :not([align]))) .media {
      display: block; justify-self: center; inline-size: 100%; max-inline-size: var(--bk-page-hero-media-max-width, none);
    }
    :host(:is([align="center"], :not([align]))) .media ::slotted(*) { margin-inline: auto; }
    .heading {
      margin: 0; max-inline-size: var(--bk-page-hero-heading-measure, var(--bk-measure-display)); overflow-wrap: break-word;
      ${displayType} font-size: var(--bk-page-hero-heading-font-size, var(--bk-type-display));
      font-weight: var(--bk-page-hero-heading-font-weight, var(--bk-weight-display, var(--bk-weight-heading, var(--bk-weight-semibold))));
      line-height: var(--bk-line-height-display); letter-spacing: var(--bk-tracking-display); text-wrap: balance;
    }
    .lead {
      max-inline-size: var(--bk-page-hero-measure, var(--bk-measure-lead)); text-wrap: pretty;
      color: var(--bk-page-hero-lead-fg, var(--bk-text-muted)); font-size: var(--bk-page-hero-lead-font-size, var(--bk-type-lead)); line-height: var(--bk-line-height-body);
    }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-page-hero-actions-gap, var(--bk-space-cluster)); margin-block-start: var(--bk-page-hero-actions-spacing, 0); }
    :host(:is([align="center"], :not([align]))) .actions { justify-content: center; }
    .proof {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-page-hero-proof-gap, var(--bk-space-2) var(--bk-space-5));
      color: var(--bk-page-hero-proof-fg, var(--bk-text-muted)); font-size: var(--bk-page-hero-proof-font-size, var(--bk-type-small)); line-height: var(--bk-line-height-tight);
    }
    .proof ::slotted(*) { display: inline-flex; align-items: center; gap: var(--bk-page-hero-proof-item-gap, var(--bk-space-1-5)); }
    :host(:is([align="center"], :not([align]))) .proof { justify-content: center; }
    .media { display: grid; min-width: 0; }
    .media ::slotted(img) { display: block; max-width: 100%; height: auto; }
    /* Start-aligned with media: two columns when the hero is wide enough. */
    /* On a photo: the band is a dark scope, like the ink band of <bk-page-section>. The photo and its scrim are behind the content. */
    :host(:state(background)) {
      position: relative; isolation: isolate; display: grid; align-content: center;
      color-scheme: dark; --bk-bg-dark: var(--bk-ink-lightness, 0.22); --bk-dark-true: 1;
    }
    /* An item with auto margins in a grid shrinks to its content: the box keeps the full width. */
    :host(:state(background)) .inner { inline-size: 100%; }
    :host(:state(background)) .lead { color: var(--bk-page-hero-lead-fg, var(--bk-text)); }
    .background { position: absolute; inset: 0; z-index: -1; overflow: hidden; }
    .background ::slotted(*) { position: absolute; inset: 0; display: block; inline-size: 100%; block-size: 100%; }
    .background ::slotted(img) { object-fit: cover; object-position: var(--bk-page-hero-position, center); }
    .background::after { content: ""; position: absolute; inset: 0; background: var(--bk-page-hero-scrim, var(--bk-scrim)); }
    @container bk-page-hero (min-width: 720px) {
      :host([align="start"]) .inner.with-media { grid-template-columns: minmax(0, 1fr) var(--bk-page-hero-media-width, minmax(0, 0.8fr)); }
    }
  `];
  willUpdate(_changed) {
    const states = this.internals.states;
    if (this.slots.has("background")) {
      states.add("bk-scope");
      states.add("background");
    } else {
      states.delete("bk-scope");
      states.delete("background");
    }
  }
  render() {
    const s = this.slots;
    const heading = !!this.heading || s.has("heading");
    const media = s.has("media");
    return html`<div class="background" part="background" ?hidden=${!s.has("background")}><slot name="background"></slot></div>
    <div class="inner ${media ? "with-media" : ""}" part="inner">
      <div class="copy" part="copy">
        <div class="eyebrow" part="eyebrow" ?hidden=${!s.has("eyebrow")}><slot name="eyebrow"></slot></div>
        <div class="heading" part="heading" role="heading" aria-level=${this.level} ?hidden=${!heading}><slot name="heading">${this.heading}</slot></div>
        <div class="lead" part="lead" ?hidden=${!s.has("")}><slot></slot></div>
        <div class="actions" part="actions" ?hidden=${!s.has("actions")}><slot name="actions"></slot></div>
        <div class="proof" part="proof" ?hidden=${!s.has("proof")}><slot name="proof"></slot></div>
      </div>
      <div class="media" part="media" ?hidden=${!media}><slot name="media"></slot></div>
    </div>`;
  }
}
define("bk-page-hero", BkPageHero);
export {
  BkPageHero
};
//# sourceMappingURL=bk-page-hero.js.map
