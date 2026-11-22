import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/i18n-1ETkcsDi.js";
import { t as o } from "./chunks/events-DQ4e9cPN.js";
import { s, t as c } from "./chunks/styles-DGcyDZbc.js";
import "./chunks/bk-icon-BAW6f1lK.js";
// dist/components/bk-chip.js
var l = class extends e {
	static properties = {
		tone: { reflect: !0 },
		variant: { reflect: !0 },
		size: { reflect: !0 },
		icon: {},
		dot: {
			type: Boolean,
			reflect: !0
		},
		removable: {
			type: Boolean,
			reflect: !0
		},
		truncate: {
			type: Boolean,
			reflect: !0
		},
		removeLabel: { attribute: "remove-label" }
	};
	constructor() {
		super(), this.tone = "neutral", this.variant = "soft", this.size = "md", this.dot = !1, this.removable = !1, this.truncate = !1, this.removeLabel = "";
	}
	static styles = [
		c,
		s,
		t`
    :host {
      --_fill: initial;
      display: inline-flex; vertical-align: middle; max-width: 100%;
      --_bg: var(--bk-chip-neutral-bg, var(--bk-surface-3)); --_fg: var(--bk-chip-neutral-fg, var(--bk-text-muted));
      --_solid: var(--bk-chip-neutral-solid, var(--bk-text-muted));
      --_on: var(--bk-chip-on, var(--bk-on-solid));
      --_h: var(--bk-chip-height-md, calc(var(--bk-control-md) - var(--bk-space-3)));
      --_px: var(--bk-chip-padding-md, var(--bk-space-2));
      --_fs: var(--bk-text-xs);
    }
    :host([size="sm"]) {
      --_h: var(--bk-chip-height-sm, calc(var(--bk-control-sm) - var(--bk-space-2)));
      --_px: var(--bk-chip-padding-sm, var(--bk-space-1-5));
      --_fs: var(--bk-text-2xs);
    }
    :host([size="lg"]) {
      --_h: var(--bk-chip-height-lg, var(--bk-control-sm));
      --_px: var(--bk-chip-padding-lg, var(--bk-space-2-5));
      --_fs: var(--bk-text-sm);
    }
    :host([tone="accent"]) { --_bg: var(--bk-chip-accent-bg, var(--bk-accent-soft)); --_fg: var(--bk-chip-accent-fg, var(--bk-accent-text)); --_solid: var(--bk-chip-accent-solid, var(--bk-accent-solid));
      --_fill: var(--bk-chip-accent-fill, linear-gradient(var(--bk-gradient-angle), var(--_solid), color-mix(in oklch, var(--_solid), var(--bk-accent-2-solid) calc(var(--bk-chip-gradient, var(--bk-gradient)) * 100%)))); }
    :host([tone="success"]) { --_bg: var(--bk-chip-success-bg, var(--bk-success-soft)); --_fg: var(--bk-chip-success-fg, var(--bk-success-text)); --_solid: var(--bk-chip-success-solid, var(--bk-success-solid)); }
    :host([tone="warning"]) { --_bg: var(--bk-chip-warning-bg, var(--bk-warning-soft)); --_fg: var(--bk-chip-warning-fg, var(--bk-warning-text)); --_solid: var(--bk-chip-warning-solid, var(--bk-warning-solid)); --_on: var(--bk-chip-warning-on, var(--bk-on-warning)); }
    :host([tone="danger"]) { --_bg: var(--bk-chip-danger-bg, var(--bk-danger-soft)); --_fg: var(--bk-chip-danger-fg, var(--bk-danger-text)); --_solid: var(--bk-chip-danger-solid, var(--bk-danger-solid)); }
    :host([tone="info"]) { --_bg: var(--bk-chip-info-bg, var(--bk-info-soft)); --_fg: var(--bk-chip-info-fg, var(--bk-info-text)); --_solid: var(--bk-chip-info-solid, var(--bk-info-solid)); }
    :host([tone="attention"]) { --_bg: var(--bk-chip-attention-bg, var(--bk-attention-soft)); --_fg: var(--bk-chip-attention-fg, var(--bk-attention-text)); --_solid: var(--bk-chip-attention-solid, var(--bk-attention-solid)); }

    .chip {
      display: inline-flex; align-items: center; gap: var(--bk-chip-gap, var(--bk-space-1)); min-width: 0;
      height: var(--bk-chip-height, var(--_h)); padding: 0 var(--_px);
      border-radius: var(--bk-chip-radius, var(--bk-radius-chip, var(--bk-radius-sm))); border: var(--bk-border-width) solid var(--bk-chip-border, transparent);
      background: var(--_bg); color: var(--_fg);
      font-size: var(--bk-chip-font-size, var(--_fs)); font-weight: var(--bk-chip-font-weight, var(--bk-control-weight, var(--bk-weight-medium)));
      line-height: 1; white-space: nowrap;
    }
    :host([variant="solid"]) .chip { background: var(--_fill, var(--_solid)); color: var(--_on); }
    :host([variant="outline"]) .chip { background: transparent; border-color: var(--bk-chip-border, color-mix(in oklab, var(--_fg) 40%, transparent)); }
    :host([truncate]) { min-width: 0; }
    .label { overflow: hidden; text-overflow: ellipsis; }
    .dot { width: var(--bk-chip-dot-size, var(--bk-space-1-5)); height: var(--bk-chip-dot-size, var(--bk-space-1-5)); border-radius: 50%; background: currentColor; flex: none; }
    bk-icon, ::slotted(bk-icon) { --bk-icon-size: 1.15em; }
    .remove {
      position: relative; display: grid; place-items: center; width: var(--bk-chip-remove-size, var(--bk-icon-sm)); height: var(--bk-chip-remove-size, var(--bk-icon-sm)); margin: 0; margin-inline-end: calc(-1 * var(--bk-space-1)); padding: 0; border: 0;
      border-radius: 50%; background: none; color: inherit; cursor: pointer; opacity: 0.7;
    }
    /* 16px visual, 24px target at the default size (WCAG 2.5.8) */
    .remove::before { content: ""; position: absolute; inset: calc(-1 * var(--bk-space-1)); }
    @media (forced-colors: active) { .chip { border-color: CanvasText; } }
    @media (hover: hover) { .remove:hover { opacity: 1; background: color-mix(in oklab, currentColor 15%, transparent); } }
    .remove:active { opacity: 1; background: color-mix(in oklab, currentColor 25%, transparent); }
    .remove:focus { outline: none; }
    .remove:focus-visible { opacity: 1; outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  `
	];
	i18n = new a(this);
	get removeName() {
		let e = this.textContent?.trim();
		return this.removeLabel || (e ? this.i18n.t("removeItem", { item: e }) : this.i18n.t("remove"));
	}
	render() {
		return n`<span class="chip" part="base">
      ${this.dot ? n`<span class="dot"></span>` : r}
      <slot name="start">${this.icon ? n`<bk-icon name=${this.icon}></bk-icon>` : r}</slot>
      <span class="label"><slot></slot></span>
      ${this.removable ? n`<button class="remove focusable" part="remove" type="button" aria-label=${this.removeName} title=${this.removeName}
        @click=${() => o(this, "remove")}><bk-icon name="close"></bk-icon></button>` : r}
    </span>`;
	}
};
i("bk-chip", l);
export { l as BkChip };
