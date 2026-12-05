import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-BKeOW2yd.js";
import { t as i } from "./chunks/slots-CS9tU4ID.js";
import { m as a, o, t as s } from "./chunks/styles-ye34Pk20.js";
// dist/components/bk-page-hero.js
var c = class extends t {
	static properties = {
		heading: {},
		level: { type: Number },
		align: {
			reflect: !0,
			useDefault: !0
		},
		width: {
			reflect: !0,
			useDefault: !0
		}
	};
	slots = new i(this);
	constructor() {
		super(), this.heading = "", this.level = 1, this.align = "center", this.width = "default";
	}
	static styles = [
		s,
		a,
		n`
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
    :host(:is([align="center"], :not([align]))) .copy, :host(:is([align="center"], :not([align]))) .media { align-items: center; justify-items: center; }
    .heading {
      margin: 0; max-inline-size: var(--bk-page-hero-heading-measure, var(--bk-measure-display)); overflow-wrap: break-word;
      ${o} font-size: var(--bk-page-hero-heading-font-size, var(--bk-type-display));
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
    @container bk-page-hero (min-width: 720px) {
      :host([align="start"]) .inner.with-media { grid-template-columns: minmax(0, 1fr) var(--bk-page-hero-media-width, minmax(0, 0.8fr)); }
    }
  `
	];
	render() {
		let t = this.slots, n = !!this.heading || t.has("heading"), r = t.has("media");
		return e`<div class="inner ${r ? "with-media" : ""}" part="inner">
      <div class="copy" part="copy">
        <div class="eyebrow" part="eyebrow" ?hidden=${!t.has("eyebrow")}><slot name="eyebrow"></slot></div>
        <div class="heading" part="heading" role="heading" aria-level=${this.level} ?hidden=${!n}><slot name="heading">${this.heading}</slot></div>
        <div class="lead" part="lead" ?hidden=${!t.has("")}><slot></slot></div>
        <div class="actions" part="actions" ?hidden=${!t.has("actions")}><slot name="actions"></slot></div>
        <div class="proof" part="proof" ?hidden=${!t.has("proof")}><slot name="proof"></slot></div>
      </div>
      <div class="media" part="media" ?hidden=${!r}><slot name="media"></slot></div>
    </div>`;
	}
};
r("bk-page-hero", c);
export { c as BkPageHero };
