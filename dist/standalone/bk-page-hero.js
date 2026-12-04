import { a as e, l as t, t as n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/define-Ds9vvTxJ.js";
import { t as i } from "./chunks/slots-CS9tU4ID.js";
import { m as a, o, t as s } from "./chunks/styles-QDmRJ8kG.js";
// dist/components/bk-page-hero.js
var c = class extends n {
	static properties = {
		heading: {},
		level: { type: Number },
		align: { reflect: !0 }
	};
	slots = new i(this);
	constructor() {
		super(), this.heading = "", this.level = 1, this.align = "center";
	}
	static styles = [
		s,
		a,
		t`
    :host {
      display: block; container: bk-page-hero / inline-size;
      min-block-size: var(--bk-page-hero-min-height, auto);
      background: var(--bk-page-hero-bg, transparent); color: var(--bk-page-hero-fg, var(--bk-text));
      padding-block: var(--bk-page-hero-padding-block, var(--bk-space-16));
      --_bk-page-hero-pi: var(--bk-page-hero-padding-inline, var(--bk-space-6));
    }
    :host([align="center"]) { text-align: center; }
    /* The width is the content's, the padding comes on top: the hero lines up with the sections. */
    .inner {
      display: grid; gap: var(--bk-page-hero-media-gap, var(--bk-space-10)); align-items: center;
      max-width: calc(var(--bk-page-hero-width, var(--bk-width-page)) + 2 * var(--_bk-page-hero-pi)); margin-inline: auto; padding-inline: var(--_bk-page-hero-pi);
    }
    .copy { display: flex; flex-direction: column; align-items: flex-start; gap: var(--bk-page-hero-gap, var(--bk-space-5)); min-width: 0; }
    :host([align="center"]) .copy, :host([align="center"]) .media { align-items: center; justify-items: center; }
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
    :host([align="center"]) .actions { justify-content: center; }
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
      </div>
      <div class="media" part="media" ?hidden=${!r}><slot name="media"></slot></div>
    </div>`;
	}
};
r("bk-page-hero", c);
export { c as BkPageHero };
