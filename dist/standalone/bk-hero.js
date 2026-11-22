import { a as e, f as t, l as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { t as i } from "./chunks/slots-CS9tU4ID.js";
import { t as a } from "./chunks/styles-DGcyDZbc.js";
// dist/components/bk-hero.js
var o = class extends e {
	static properties = {
		heading: {},
		level: { type: Number },
		align: { reflect: !0 }
	};
	slots = new i(this);
	constructor() {
		super(), this.heading = "", this.level = 1, this.align = "center";
	}
	static styles = [a, t`
    :host {
      display: block; container: bk-hero / inline-size;
      min-block-size: var(--bk-hero-min-height, auto);
      background: var(--bk-hero-bg, transparent); color: var(--bk-hero-fg, var(--bk-text));
      padding-block: var(--bk-hero-padding-block, var(--bk-space-16));
      --_pi: var(--bk-hero-padding-inline, var(--bk-space-6));
    }
    :host([align="center"]) { text-align: center; }
    /* The width is the content's, the padding comes on top: the hero lines up with the sections. */
    .inner {
      display: grid; gap: var(--bk-hero-media-gap, var(--bk-space-10)); align-items: center;
      max-width: calc(var(--bk-hero-width, var(--bk-width-page)) + 2 * var(--_pi)); margin-inline: auto; padding-inline: var(--_pi);
    }
    .copy { display: flex; flex-direction: column; align-items: flex-start; gap: var(--bk-hero-gap, var(--bk-space-5)); min-width: 0; }
    :host([align="center"]) .copy, :host([align="center"]) .media { align-items: center; justify-items: center; }
    .heading {
      margin: 0; max-inline-size: var(--bk-hero-heading-measure, var(--bk-measure-display)); overflow-wrap: break-word;
      font-family: var(--bk-font-heading, inherit); font-size: var(--bk-hero-heading-font-size, var(--bk-type-display));
      font-weight: var(--bk-hero-heading-font-weight, var(--bk-weight-heading, var(--bk-weight-semibold)));
      line-height: var(--bk-leading-display); letter-spacing: var(--bk-tracking-display); text-wrap: balance;
    }
    .lead {
      max-inline-size: var(--bk-hero-measure, var(--bk-measure-lead)); text-wrap: pretty;
      color: var(--bk-hero-lead-fg, var(--bk-text-muted)); font-size: var(--bk-hero-lead-font-size, var(--bk-type-lead)); line-height: var(--bk-leading-body);
    }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-hero-actions-gap, var(--bk-space-cluster)); margin-block-start: var(--bk-hero-actions-spacing, 0); }
    :host([align="center"]) .actions { justify-content: center; }
    .media { display: grid; min-width: 0; }
    .media ::slotted(img) { display: block; max-width: 100%; height: auto; }
    /* Start-aligned with media: two columns when the hero is wide enough. */
    @container bk-hero (min-width: 720px) {
      :host([align="start"]) .inner.with-media { grid-template-columns: minmax(0, 1fr) var(--bk-hero-media-width, minmax(0, 0.8fr)); }
    }
  `];
	render() {
		let e = this.slots, t = !!this.heading || e.has("heading"), r = e.has("media");
		return n`<div class="inner ${r ? "with-media" : ""}" part="inner">
      <div class="copy" part="copy">
        <div class="eyebrow" part="eyebrow" ?hidden=${!e.has("eyebrow")}><slot name="eyebrow"></slot></div>
        <div class="heading" part="heading" role="heading" aria-level=${this.level} ?hidden=${!t}><slot name="heading">${this.heading}</slot></div>
        <div class="lead" part="lead" ?hidden=${!e.has("")}><slot></slot></div>
        <div class="actions" part="actions" ?hidden=${!e.has("actions")}><slot name="actions"></slot></div>
      </div>
      <div class="media" part="media" ?hidden=${!r}><slot name="media"></slot></div>
    </div>`;
	}
};
r("bk-hero", o);
export { o as BkHero };
