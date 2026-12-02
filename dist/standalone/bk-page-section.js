import { o as e, p as t, t as n, u as r } from "./chunks/define-D5nfJz_H.js";
import { t as i } from "./chunks/slots-CS9tU4ID.js";
import { t as a } from "./chunks/styles-D8KtnTo9.js";
// dist/components/bk-page-section.js
var o = class n extends e {
	static properties = {
		width: { reflect: !0 },
		layer: { reflect: !0 },
		band: { reflect: !0 },
		variant: { reflect: !0 },
		sticky: {
			type: Boolean,
			reflect: !0
		},
		heading: {},
		level: {
			type: Number,
			reflect: !0
		},
		description: {}
	};
	slots = new i(this);
	constructor() {
		super(), this.width = "default", this.variant = "solid", this.sticky = !1, this.heading = "", this.level = 2, this.description = "";
	}
	static styles = [a, t`
    :host {
      display: block; --_bk-page-section-w: var(--bk-page-section-width-default, var(--bk-width-page));
      background: var(--bk-page-section-bg, var(--_bk-page-section-bg, transparent));
      border-block-start: var(--bk-page-section-border, none);
    }
    .band { padding-block: var(--bk-page-section-padding-block, var(--_bk-page-section-pb, var(--bk-space-section))); }
    /* With a trail, the trail sets the space above: it sits at the same place on every page. */
    .band.trail-on { padding-block-start: 0; }
    /* After a section on the same background, the space between them is one section space, not two. */
    .band.joined { padding-block-start: 0; }
    .trail {
      --_bk-page-section-pi: var(--bk-page-section-padding-inline, var(--bk-space-6));
      max-width: calc(var(--bk-page-section-width-default, var(--bk-width-page)) + 2 * var(--_bk-page-section-pi)); margin-inline: auto;
      padding: var(--bk-page-section-breadcrumbs-top, var(--bk-space-6)) var(--_bk-page-section-pi) var(--bk-page-section-breadcrumbs-gap, var(--bk-space-8));
    }
    :host([sticky]) {
      position: sticky; top: var(--bk-page-section-sticky-top, var(--bk-shell-app-sticky-top, 0px)); z-index: calc(var(--bk-z-sticky) - 1);
      /* Opaque in the colour of the page (or of its layer), so nothing changes colour under the header. */
      --_bk-page-section-bg: var(--bk-app-bg);
      border-block-end: var(--bk-page-section-sticky-border, var(--bk-border-width) solid var(--bk-layer-sticky-border));
      --_bk-page-section-pb: var(--bk-space-2);
    }
    :host([width="narrow"]) { --_bk-page-section-w: var(--bk-page-section-width-narrow, var(--bk-width-narrow)); }
    :host([width="wide"]) { --_bk-page-section-w: var(--bk-page-section-width-wide, var(--bk-width-wide)); }
    :host([width="full"]) { --_bk-page-section-w: none; }
    :host([layer="base"]) { --_bk-page-section-bg: var(--bk-layer-base-bg); }
    :host([layer="sunken"]) { --_bk-page-section-bg: var(--bk-layer-sunken-bg); }
    :host([layer="raised"]) { --_bk-page-section-bg: var(--bk-layer-raised-bg); }
    /* Bands: the section is a scope (data-bk-scope), so the section derives the colours below again inside it. */
    :host([band]) { --_bk-page-section-bg: var(--bk-bg); color: var(--bk-text); }
    /* The ink band is a dark band: the dark canvas of the palette, a step above the dark page, with its full chroma. */
    :host([band="ink"]:not([variant="soft"])) { color-scheme: dark; --bk-bg-dark: var(--bk-ink-lightness, 0.22); --bk-dark-true: 1; }
    :host([band="canvas"]) { color-scheme: light; --bk-canvas-chroma: 1; }
    :host([band="accent"]) { --_bk-band: var(--bk-accent); }
    :host([band="accent-2"]) { --_bk-band: var(--bk-accent-2, var(--bk-accent)); }
    :host([band="accent-3"]) { --_bk-band: var(--bk-accent-3, var(--bk-accent-2, var(--bk-accent))); }
    :host([band^="accent"]:not([variant="soft"])) {
      color-scheme: dark; --bk-ink: var(--_bk-band); --bk-canvas: var(--_bk-band); --bk-dark-true: 1;
      --bk-neutral: oklch(from var(--_bk-band) 0.55 calc(c * 0.3) h);
      --bk-bg-dark: var(--bk-page-section-band-lightness, 0.4);
    }
    :host([band="ink"][variant="soft"]) { --_bk-band: var(--bk-ink, var(--bk-neutral)); }
    /* A soft band follows the theme: a pale tint in light, a dark tint in dark. It shows its colour in full (--bk-canvas-chroma: 1). */
    :host([band][variant="soft"]:not([band="canvas"])) {
      --bk-canvas: oklch(from var(--_bk-band) l calc(c * var(--bk-page-section-band-soft-chroma, 0.2)) h);
      --bk-ink: oklch(from var(--_bk-band) l calc(c * var(--bk-page-section-band-soft-chroma, 0.2)) h);
      --bk-canvas-chroma: 1;
      --bk-bg-light: var(--bk-page-section-band-soft-lightness, 0.95);
      --bk-bg-dark: var(--bk-page-section-band-soft-dark-lightness, 0.22);
    }
    /* The width is the content's: the padding comes on top, so a section's content lines up with the page width. */
    .inner {
      --_bk-page-section-pi: var(--bk-page-section-padding-inline, var(--bk-space-6));
      max-width: calc(var(--_bk-page-section-w) + 2 * var(--_bk-page-section-pi)); margin-inline: auto; padding-inline: var(--_bk-page-section-pi);
    }
    /* The head: the titles keep a readable line, the actions stand at the end of the row, on the last line. */
    .head {
      display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--bk-space-components);
      margin-block-end: var(--bk-page-section-gap, var(--bk-space-8));
    }
    .titles { display: grid; gap: var(--bk-space-lines); min-inline-size: 0; max-inline-size: var(--bk-page-section-measure, var(--bk-measure-prose)); }
    .heading {
      margin: 0; overflow-wrap: break-word; text-wrap: balance; color: var(--bk-text-heading);
      font-family: var(--bk-font-heading, inherit); font-size: var(--bk-page-section-heading-size, var(--bk-type-h2));
      font-weight: var(--bk-page-section-heading-weight, var(--bk-weight-heading, var(--bk-weight-semibold)));
      line-height: var(--bk-leading-heading); letter-spacing: var(--bk-tracking-heading);
    }
    :host([level="1"]) .heading { font-size: var(--bk-page-section-heading-size, var(--bk-type-h1)); }
    .description {
      margin: 0; text-wrap: pretty; color: var(--bk-page-section-description-fg, var(--bk-text-muted));
      font-size: var(--bk-type-lead); line-height: var(--bk-leading-body);
    }
    /* With an aside, the box grows by the aside: the content keeps the width of the section. */
    .inner.aside-on {
      --_bk-page-section-aside-w: var(--bk-page-section-aside-width, var(--bk-width-sidebar));
      --_bk-page-section-aside-gap: var(--bk-page-section-aside-gap, var(--bk-space-section));
      max-width: calc(var(--_bk-page-section-w) + var(--_bk-page-section-aside-w) + var(--_bk-page-section-aside-gap) + 2 * var(--_bk-page-section-pi));
    }
    .body { display: flex; flex-wrap: wrap; gap: var(--_bk-page-section-aside-gap); }
    /* The column stretches to the height of the content, so the aside in it can stick. A wrapped column is as high as the aside: it does not stick. */
    .aside { flex: 1 1 var(--_bk-page-section-aside-w); min-inline-size: 0; }
    .aside > slot {
      display: block; position: sticky;
      top: calc(var(--bk-shell-app-sticky-top, 0px) + var(--bk-page-section-aside-top, var(--bk-space-6)));
    }
    .main { flex: 999 1 var(--_bk-page-section-main-basis, var(--_bk-page-section-w)); min-inline-size: 0; max-inline-size: var(--_bk-page-section-w); }
    :host([width="full"]) .main { --_bk-page-section-main-basis: var(--bk-width-narrow); }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-cluster); }
    @media (forced-colors: active) { :host { border-color: CanvasText; } }
  `];
	scoped = !1;
	joined = !1;
	nextSection = null;
	get surfaceKey() {
		if (this.sticky) return null;
		let e = getComputedStyle(this);
		if ([
			"bg",
			"border",
			"padding-block"
		].some((t) => e.getPropertyValue(`--bk-page-section-${t}`).trim())) return null;
		let t = this.layer === "base" ? "" : this.layer ?? "";
		return [
			this.slot,
			this.band ?? "",
			this.band ? this.variant : "",
			t
		].join("|");
	}
	static sectionAfter(e) {
		let t = e.nextElementSibling;
		return t instanceof n ? t : null;
	}
	connectedCallback() {
		super.connectedCallback(), this.nextSection = n.sectionAfter(this), this.nextSection?.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.nextSection?.requestUpdate(), this.nextSection = null;
	}
	updated() {
		let e = n.sectionAfter(this);
		e && e.joined !== e.joinsPrevious() && e.requestUpdate();
	}
	joinsPrevious() {
		let e = this.previousElementSibling, t = this.surfaceKey;
		return t !== null && e instanceof n && e.surfaceKey === t;
	}
	willUpdate(e) {
		this.joined = this.joinsPrevious(), e.has("band") && (this.band && !this.hasAttribute("data-bk-scope") ? (this.setAttribute("data-bk-scope", ""), this.scoped = !0) : !this.band && this.scoped && (this.removeAttribute("data-bk-scope"), this.scoped = !1));
	}
	render() {
		let e = this.slots, t = !!this.heading || e.has("heading"), n = !!this.description || e.has("description"), i = t || n || e.has("eyebrow");
		return r`<div class="band ${e.has("breadcrumbs") ? "trail-on" : ""} ${this.joined ? "joined" : ""}">
    <div class="trail" part="breadcrumbs" ?hidden=${!e.has("breadcrumbs")}><slot name="breadcrumbs"></slot></div>
    <div class=${e.has("aside") ? "inner aside-on" : "inner"} part="inner">
      <div class="head" part="head" ?hidden=${!i && !e.has("actions")}>
        <div class="titles" ?hidden=${!i}>
          <div ?hidden=${!e.has("eyebrow")}><slot name="eyebrow"></slot></div>
          <div class="heading" part="heading" role="heading" aria-level=${this.level} ?hidden=${!t}><slot name="heading">${this.heading}</slot></div>
          <div class="description" part="description" ?hidden=${!n}><slot name="description">${this.description}</slot></div>
        </div>
        <div class="actions" part="actions" ?hidden=${!e.has("actions")}><slot name="actions"></slot></div>
      </div>
      <div class="body">
        <div class="aside" part="aside" ?hidden=${!e.has("aside")}><slot name="aside"></slot></div>
        <div class="main"><slot></slot></div>
      </div>
    </div>
    </div>`;
	}
};
n("bk-page-section", o);
export { o as BkPageSection };
