import { o as e, p as t, s as n, t as r, u as i } from "./chunks/define-DLAUWXzs.js";
import { t as a } from "./chunks/style-map-B46sQ5Yf.js";
import { t as o } from "./chunks/i18n-BacjvcFA.js";
import { n as s, t as c } from "./chunks/busy-CX0tnl6m.js";
import { t as l } from "./chunks/slots-CS9tU4ID.js";
import { d as u, l as d, t as f } from "./chunks/styles-BOJehZUz.js";
// dist/components/bk-card.js
var p = class extends e {
	static properties = {
		padding: { reflect: !0 },
		variant: { reflect: !0 },
		href: {},
		label: {},
		interactive: {
			type: Boolean,
			reflect: !0
		},
		heading: {},
		level: { type: Number },
		tone: { reflect: !0 },
		selected: {
			type: Boolean,
			reflect: !0
		},
		mediaRatio: {
			attribute: "media-ratio",
			reflect: !0
		},
		reveal: {
			type: Boolean,
			reflect: !0
		},
		busy: {
			type: Boolean,
			reflect: !0
		},
		busyLabel: { attribute: "busy-label" }
	};
	slots = new l(this);
	busyState = new c(this, new o(this));
	constructor() {
		super(), this.padding = "md", this.variant = "outlined", this.interactive = !1, this.heading = "", this.level = 3, this.selected = !1, this.reveal = !1, this.busy = !1;
	}
	static styles = [
		f,
		d,
		s,
		t`
    :host { display: block; min-width: 0; --_pad: var(--bk-card-padding, var(--bk-padding-container, var(--bk-space-5))); }
    :host([padding="none"]) { --_pad: 0px; }
    :host([padding="sm"]) { --_pad: var(--bk-card-padding-sm, var(--bk-space-3)); }
    :host([padding="lg"]) { --_pad: var(--bk-card-padding-lg, var(--bk-space-8)); }
    :host([tone="neutral"]) { --_soft: var(--bk-neutral-soft); --_solid: var(--bk-neutral-solid); }
    :host([tone="accent"]) { --_soft: var(--bk-accent-soft); --_solid: var(--bk-accent-solid); }
    :host([tone="info"]) { --_soft: var(--bk-info-soft); --_solid: var(--bk-info-solid); }
    :host([tone="success"]) { --_soft: var(--bk-success-soft); --_solid: var(--bk-success-solid); }
    :host([tone="warning"]) { --_soft: var(--bk-warning-soft); --_solid: var(--bk-warning-solid); }
    :host([tone="danger"]) { --_soft: var(--bk-danger-soft); --_solid: var(--bk-danger-solid); }
    :host([tone="attention"]) { --_soft: var(--bk-attention-soft); --_solid: var(--bk-attention-solid); }
    :host([tone]) { --_tint: var(--bk-card-tone-bg, var(--_soft)); }
    .card {
      display: flex; flex-direction: column; height: 100%; overflow: hidden; position: relative;
      background: var(--bk-card-bg, var(--bk-layer-raised-bg)); color: var(--bk-card-fg, var(--bk-text));
      border: var(--bk-card-border-width, var(--bk-border-width)) solid var(--bk-card-border, var(--bk-layer-raised-border));
      border-radius: var(--bk-card-radius, var(--bk-radius-container, var(--bk-radius-lg))); box-shadow: var(--bk-card-shadow, var(--bk-layer-raised-shadow));
      text-decoration: none; transition: box-shadow var(--bk-duration), border-color var(--bk-duration);
    }
    :host([variant="elevated"]) .card { border-color: transparent; box-shadow: var(--bk-card-shadow, var(--bk-layer-overlay-shadow)); }
    :host([variant="flat"]) .card { border-color: transparent; box-shadow: none; background: var(--bk-card-bg, var(--bk-layer-sunken-bg)); }
    /* Tone: the tint lies over the layer background, so --bk-card-bg stays the base. */
    :host([tone]) .card {
      background: linear-gradient(var(--_tint), var(--_tint)), var(--bk-card-bg, var(--bk-layer-raised-bg));
      border-color: var(--bk-card-tone-border, color-mix(in oklab, var(--_solid) 22%, var(--bk-line)));
    }
    :host([tone][variant="flat"]) .card { background: linear-gradient(var(--_tint), var(--_tint)), var(--bk-card-bg, var(--bk-layer-sunken-bg)); }
    :host([href]) .card, :host([interactive]) .card { cursor: pointer; }
    /* The link of a card with href covers it; controls lie above it. */
    .cover { position: absolute; inset: 0; z-index: 1; border-radius: inherit; }
    .cover:focus { outline: none; }
    .cover:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    :host([href]) :is(.actions, .footer), :host([href]) ::slotted([data-card-control]) { position: relative; z-index: 2; cursor: auto; }
    :host([href]) .overlay { z-index: 2; }
    @media (hover: hover) {
      :host([href]) .card:hover, :host([interactive]) .card:hover { box-shadow: var(--bk-card-shadow-hover, var(--bk-layer-overlay-shadow)); border-color: var(--bk-card-border-hover, var(--bk-line-mid)); }
    }
    .card:has(> .cover:active), :host([interactive]) .card:active { box-shadow: var(--bk-card-shadow, var(--bk-layer-raised-shadow)); background-image: linear-gradient(var(--bk-pressed), var(--bk-pressed)); }
    :host([tone]) .card:has(> .cover:active), :host([tone][interactive]) .card:active { background-image: linear-gradient(var(--bk-pressed), var(--bk-pressed)), linear-gradient(var(--_tint), var(--_tint)); }
    /* Selected after hover: the choice stays visible under the pointer. */
    :host([selected]) .card, :host([selected]) .card:hover {
      border-color: var(--bk-card-selected-border, var(--bk-accent-solid));
      box-shadow: 0 0 0 var(--bk-border-width) var(--bk-card-selected-border, var(--bk-accent-solid)), var(--bk-card-shadow, var(--bk-layer-raised-shadow));
    }
    @media (forced-colors: active) {
      :host([selected]) .card { border-color: Highlight; outline: var(--bk-border-width) solid Highlight; }
      :host([tone]) .card { border-color: CanvasText; }
    }
    .media { position: relative; overflow: hidden; aspect-ratio: var(--_ratio, var(--bk-card-media-ratio, auto)); background: var(--bk-card-media-bg, transparent); }
    .pic::slotted(*) { display: block; width: 100%; height: 100%; object-fit: var(--bk-card-media-fit, cover); }
    .overlay {
      position: absolute; max-inline-size: calc(100% - 2 * var(--bk-card-overlay-inset, var(--bk-space-2)));
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-card-overlay-gap, var(--bk-space-1));
    }
    .top { inset-block-start: var(--bk-card-overlay-inset, var(--bk-space-2)); }
    .bottom { inset-block-end: var(--bk-card-overlay-inset, var(--bk-space-2)); flex-wrap: wrap-reverse; }
    .start { inset-inline-start: var(--bk-card-overlay-inset, var(--bk-space-2)); }
    .end { inset-inline-end: var(--bk-card-overlay-inset, var(--bk-space-2)); justify-content: flex-end; }
    /* Revealed items: hidden until the card is hovered or holds focus. Touch screens always show them.
       A hidden item leaves the flow (absolute), so the visible items sit flush in the corner. It stays
       focusable: Tab reaches it, the card then holds focus and shows it. */
    .overlay ::slotted(*) { transition: opacity var(--bk-duration-fast) var(--bk-ease); }
    /* Written as "hidden, then shown on hover/focus" with positive selectors only: :not(:hover) breaks
       the state simulation in stories. */
    @media (hover: hover) {
      .overlay ::slotted([data-reveal]:not([data-reveal="false"])),
      :host([reveal]) .overlay ::slotted(:not([data-reveal="false"])) {
        position: absolute; opacity: 0; pointer-events: none;
      }
      :host(:hover) .overlay ::slotted([data-reveal]:not([data-reveal="false"])),
      :host(:focus-within) .overlay ::slotted([data-reveal]:not([data-reveal="false"])),
      :host([reveal]:hover) .overlay ::slotted(:not([data-reveal="false"])),
      :host([reveal]:focus-within) .overlay ::slotted(:not([data-reveal="false"])) {
        position: static; opacity: 1; pointer-events: auto;
      }
    }
    .inner { display: flex; flex-direction: column; gap: var(--bk-card-gap, var(--bk-space-3)); padding: var(--_pad); flex: 1; }
    /* A heading of your own in the header slot (with a chip, a link, a second name) reads like the built-in one. */
    .heading, .titles ::slotted(:is(h1, h2, h3, h4, h5, h6, [role="heading"])) {
      margin: 0; font-size: var(--bk-card-heading-size, var(--bk-type-lead)); font-weight: var(--bk-card-heading-weight, var(--bk-weight-heading, var(--bk-weight-semibold))); ${u}
      line-height: var(--bk-leading-heading); letter-spacing: var(--bk-tracking-heading); overflow-wrap: anywhere;
    }
    .eyebrow { min-width: 0; display: flex; flex-direction: column; }
    .eyebrow[hidden] { display: none; }
    /* An action with data-reveal (an arrow that says "this card opens") shows only on hover or focus; it keeps its room,
       so the heading does not wrap anew. */
    .actions ::slotted(*) { transition: opacity var(--bk-duration-fast) var(--bk-ease); }
    /* A plain icon there is not a control: a click on it opens the card like anywhere else. */
    .actions ::slotted(bk-icon) { pointer-events: none; }
    @media (hover: hover) {
      .actions ::slotted([data-reveal]:not([data-reveal="false"])) { opacity: 0; }
      :host(:hover) .actions ::slotted([data-reveal]:not([data-reveal="false"])),
      :host(:focus-within) .actions ::slotted([data-reveal]:not([data-reveal="false"])) { opacity: 1; }
    }
    .header {
      position: relative; display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--bk-space-cluster);
      padding-block-end: var(--bk-card-header-padding-end, 0px);
    }
    /* The divider runs to the edges of the card: the card clips it. It does not depend on the padding value. */
    .header::after {
      content: ""; position: absolute; inset-inline: -100vmax; inset-block-end: 0; pointer-events: none;
      border-block-end: var(--bk-card-header-divider, none);
    }
    .footer::before {
      content: ""; position: absolute; inset-inline: -100vmax; inset-block-start: 0; pointer-events: none;
      border-block-start: var(--bk-card-footer-divider, none);
    }
    /* The heading keeps a minimum of room: before it gets narrower, the actions go under it, at the end. */
    .titles { flex: 1 1 var(--bk-card-header-min, 6rem); min-width: 0; }
    /* The visual sits on the heading's line: centred on its first line. */
    .start {
      flex: none; display: inline-flex; align-items: center; min-block-size: calc(1em * var(--bk-leading-heading));
      font-size: var(--bk-card-heading-size, var(--bk-type-lead)); color: var(--bk-card-icon-color, var(--bk-text-muted));
    }
    .start[hidden] { display: none; }
    /* A heading alone sits on the middle of a start visual that is taller than its line, and so do the actions. Rich
       header content starts at the top, the visual on its first line. */
    .header.single { align-items: center; }
    :host(:has(> bk-skeleton[slot="header"])) .header { align-items: center; }
    .actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: var(--bk-space-cluster); max-inline-size: 100%; margin-inline-start: auto; }
    .body { flex: 1; color: var(--bk-card-body-fg, var(--bk-card-fg, var(--bk-text))); font-size: var(--bk-type-body); line-height: var(--bk-leading-body); }
    .footer { position: relative; padding-block-start: var(--bk-card-footer-padding-start, 0px); margin-top: auto; display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: var(--bk-space-cluster); }
  `
	];
	render() {
		let e = this.slots, t = e.has("header") || e.has("actions") || e.has("start") || !!this.heading, r = i`
      <div class="media" part="media" ?inert=${this.busyState.inert} ?hidden=${!e.has("media")} style=${a({ "--_ratio": this.mediaRatio || void 0 })}>
        <slot name="media" class="pic"></slot>
        <div class="overlay top start" part="media-start" ?hidden=${!e.has("media-start")}><slot name="media-start"></slot></div>
        <div class="overlay top end" part="media-end" ?hidden=${!e.has("media-end")}><slot name="media-end"></slot></div>
        <div class="overlay bottom start" part="media-bottom-start" ?hidden=${!e.has("media-bottom-start")}><slot name="media-bottom-start"></slot></div>
        <div class="overlay bottom end" part="media-bottom-end" ?hidden=${!e.has("media-bottom-end")}><slot name="media-bottom-end"></slot></div>
      </div>
      <div class="inner" ?inert=${this.busyState.inert} ?hidden=${!t && !e.has("") && !e.has("footer") && !e.has("eyebrow")}>
        <div class="eyebrow" part="eyebrow" ?hidden=${!e.has("eyebrow")}><slot name="eyebrow"></slot></div>
        <div class="header ${e.has("header") ? "" : "single"}" part="header" ?hidden=${!t}>
          <div class="start" part="start" ?hidden=${!e.has("start")}><slot name="start"></slot></div>
          <div class="titles"><slot name="header">${this.heading ? i`<div class="heading" part="heading" role="heading" aria-level=${this.level}>${this.heading}</div>` : n}</slot></div>
          <div class="actions" part="actions" ?hidden=${!e.has("actions")}><slot name="actions"></slot></div>
        </div>
        <div class="body" part="body" ?hidden=${!e.has("")}><slot></slot></div>
        <div class="footer" part="footer" ?hidden=${!e.has("footer")}><slot name="footer"></slot></div>
      </div>`, o = this.label || this.heading || (this.textContent ?? "").replace(/\s+/g, " ").trim();
		return i`<div class="card" part="base">${this.href ? i`<a class="cover" part="link" ?inert=${this.busyState.inert} href=${this.href} aria-label=${o}></a>` : n}${r}${this.busyState.veil()}</div>`;
	}
};
r("bk-card", p);
export { p as BkCard };
