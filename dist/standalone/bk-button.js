import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/if-defined-V0NKH5eD.js";
import { t as o } from "./chunks/slots-CS9tU4ID.js";
import { i as s, t as c } from "./chunks/styles-DGcyDZbc.js";
import "./chunks/bk-icon-BAW6f1lK.js";
import "./bk-spinner.js";
import "./bk-tooltip.js";
// dist/components/bk-button.js
var l = class extends e {
	static formAssociated = !0;
	static shadowRootOptions = {
		...e.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		variant: { reflect: !0 },
		tone: { reflect: !0 },
		size: { reflect: !0 },
		type: { reflect: !0 },
		href: {},
		target: {},
		rel: {},
		download: {},
		name: {},
		value: {},
		icon: {},
		iconEnd: { attribute: "icon-end" },
		label: {},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		disabledReason: {
			attribute: "disabled-reason",
			reflect: !0
		},
		loading: {
			type: Boolean,
			reflect: !0
		},
		block: {
			type: Boolean,
			reflect: !0
		},
		align: { reflect: !0 },
		pressed: {
			type: Boolean,
			reflect: !0
		},
		floating: {
			type: Boolean,
			reflect: !0
		},
		collapse: { reflect: !0 },
		current: { attribute: "aria-current" }
	};
	internals;
	slots = new o(this);
	constructor() {
		super(), this.internals = this.attachInternals(), this.variant = "outline", this.tone = "neutral", this.size = "md", this.type = "button", this.disabled = !1, this.loading = !1, this.block = !1, this.floating = !1, this.addEventListener("click", (e) => {
			if (this.inactive) {
				e.preventDefault(), e.stopImmediatePropagation();
				return;
			}
			if (this.href) return;
			let t = this.internals.form;
			if (t) {
				if (this.type === "submit") {
					if (this.name) {
						let e = Object.assign(document.createElement("button"), {
							type: "submit",
							name: this.name,
							value: this.value ?? "",
							hidden: !0
						});
						t.append(e), t.requestSubmit(e), e.remove();
					} else t.requestSubmit();
				} else this.type === "reset" && t.reset();
			}
		});
	}
	get form() {
		return this.internals.form;
	}
	get inactive() {
		return this.disabled || this.loading || !!this.disabledReason;
	}
	forwarded = {
		haspopup: null,
		expanded: null,
		description: null,
		hideTitle: !1
	};
	forwardAria(e) {
		let t = this.forwarded;
		this.forwarded = {
			haspopup: e.haspopup === void 0 ? t.haspopup : e.haspopup,
			expanded: e.expanded === void 0 ? t.expanded : e.expanded,
			description: e.description === void 0 ? t.description : e.description,
			hideTitle: e.hideTitle ?? t.hideTitle
		}, this.requestUpdate();
	}
	static styles = [
		c,
		s,
		t`
    :host {
      --_fill: initial; --_fill-hover: initial;
      display: inline-flex; vertical-align: middle;
      --_h: var(--bk-button-height-md, var(--bk-control-md));
      --_px: var(--bk-button-padding-md, var(--bk-space-4));
      --_fs: var(--bk-button-font-size-md, var(--bk-text-md));
      --_gap: var(--bk-button-gap, var(--bk-space-1-5));
      /* tone set (neutral) */
      --_solid: var(--bk-button-neutral-solid, var(--bk-neutral-solid));
      --_on: var(--bk-button-neutral-on, var(--bk-on-neutral));
      --_solid-hover: var(--bk-button-neutral-hover, var(--bk-neutral-hover));
      --_soft: var(--bk-button-neutral-soft, var(--bk-neutral-soft));
      --_text: var(--bk-button-neutral-text, var(--bk-text));
      --_frame: var(--bk-button-neutral-border, var(--bk-line-mid));
      --_tint: var(--bk-button-neutral-tint, var(--bk-hover));
      /* variant (outline) */
      --_bg: var(--bk-button-outline-bg, var(--bk-surface));
      --_fg: var(--_text);
      --_bd: var(--_frame);
      --_hover: var(--bk-button-hover, var(--bk-hover));
      --_shadow: var(--bk-button-outline-shadow, var(--bk-shadow-control));
    }
    :host([size="sm"]) {
      --_h: var(--bk-button-height-sm, var(--bk-control-sm));
      --_px: var(--bk-button-padding-sm, var(--bk-space-3));
      --_fs: var(--bk-button-font-size-sm, var(--bk-text-sm));
      --_gap: var(--bk-button-gap-sm, var(--bk-space-1));
    }
    :host([size="lg"]) {
      --_h: var(--bk-button-height-lg, var(--bk-control-lg));
      --_px: var(--bk-button-padding-lg, var(--bk-space-5));
      --_fs: var(--bk-button-font-size-lg, var(--bk-text-lg));
      --_gap: var(--bk-button-gap-lg, var(--bk-space-2));
    }
    :host([block]) { display: flex; }
    :host([block][align="start"]) { --_bk-button-justify: start; --_bk-button-wrap: wrap; }
    /* A block button is a row; with --bk-button-text-wrap: wrap a long label wraps, and the button grows with it. */
    :host([block]) .control {
      height: auto; min-height: var(--_h); text-wrap-mode: var(--bk-button-text-wrap, var(--_bk-button-wrap, nowrap)); text-align: var(--bk-button-justify, var(--_bk-button-justify, center)); line-height: var(--bk-leading-tight);
      justify-content: var(--bk-button-justify, var(--_bk-button-justify, center));
      padding-block: var(--bk-button-padding-block, var(--bk-space-1-5));
    }

    :host([tone="accent"]) {
      --_solid: var(--bk-button-accent-solid, var(--bk-accent-solid));
      --_on: var(--bk-button-accent-on, var(--bk-on-accent));
      --_solid-hover: var(--bk-button-accent-hover, var(--bk-accent-hover));
      --_soft: var(--bk-button-accent-soft, var(--bk-accent-soft));
      --_text: var(--bk-button-accent-text, var(--bk-accent-text));
      --_frame: var(--bk-button-accent-border, var(--bk-accent-solid));
      --_tint: var(--bk-button-accent-tint, var(--bk-accent-soft));
      --_fill: var(--bk-button-accent-fill, linear-gradient(var(--bk-gradient-angle), var(--_solid), color-mix(in oklch, var(--_solid), var(--bk-button-accent-2-solid, var(--bk-accent-2-solid)) calc(var(--bk-button-gradient, var(--bk-gradient)) * 100%))));
      --_fill-hover: var(--bk-button-accent-fill-hover, linear-gradient(var(--bk-gradient-angle), var(--_solid-hover), color-mix(in oklch, var(--_solid-hover), var(--bk-button-accent-2-hover, var(--bk-accent-2-hover)) calc(var(--bk-button-gradient, var(--bk-gradient)) * 100%))));
    }
    :host([tone="info"]) {
      --_solid: var(--bk-button-info-solid, var(--bk-info-solid));
      --_on: var(--bk-button-info-on, var(--bk-on-info));
      --_solid-hover: var(--bk-button-info-hover, var(--bk-info-hover));
      --_soft: var(--bk-button-info-soft, var(--bk-info-soft));
      --_text: var(--bk-button-info-text, var(--bk-info-text));
      --_frame: var(--bk-button-info-border, var(--bk-info-solid));
      --_tint: var(--bk-button-info-tint, var(--bk-info-soft));
    }
    :host([tone="success"]) {
      --_solid: var(--bk-button-success-solid, var(--bk-success-solid));
      --_on: var(--bk-button-success-on, var(--bk-on-success));
      --_solid-hover: var(--bk-button-success-hover, var(--bk-success-hover));
      --_soft: var(--bk-button-success-soft, var(--bk-success-soft));
      --_text: var(--bk-button-success-text, var(--bk-success-text));
      --_frame: var(--bk-button-success-border, var(--bk-success-solid));
      --_tint: var(--bk-button-success-tint, var(--bk-success-soft));
    }
    :host([tone="warning"]) {
      --_solid: var(--bk-button-warning-solid, var(--bk-warning-solid));
      --_on: var(--bk-button-warning-on, var(--bk-on-warning));
      --_solid-hover: var(--bk-button-warning-hover, var(--bk-warning-hover));
      --_soft: var(--bk-button-warning-soft, var(--bk-warning-soft));
      --_text: var(--bk-button-warning-text, var(--bk-warning-text));
      --_frame: var(--bk-button-warning-border, var(--bk-warning-solid));
      --_tint: var(--bk-button-warning-tint, var(--bk-warning-soft));
    }
    :host([tone="danger"]) {
      --_solid: var(--bk-button-danger-solid, var(--bk-danger-solid));
      --_on: var(--bk-button-danger-on, var(--bk-on-danger));
      --_solid-hover: var(--bk-button-danger-hover, var(--bk-danger-hover));
      --_soft: var(--bk-button-danger-soft, var(--bk-danger-soft));
      --_text: var(--bk-button-danger-text, var(--bk-danger-text));
      --_frame: var(--bk-button-danger-border, var(--bk-danger-solid));
      --_tint: var(--bk-button-danger-tint, var(--bk-danger-soft));
    }
    :host([tone="attention"]) {
      --_solid: var(--bk-button-attention-solid, var(--bk-attention-solid));
      --_on: var(--bk-button-attention-on, var(--bk-on-attention));
      --_solid-hover: var(--bk-button-attention-hover, var(--bk-attention-hover));
      --_soft: var(--bk-button-attention-soft, var(--bk-attention-soft));
      --_text: var(--bk-button-attention-text, var(--bk-attention-text));
      --_frame: var(--bk-button-attention-border, var(--bk-attention-solid));
      --_tint: var(--bk-button-attention-tint, var(--bk-attention-soft));
    }

    :host([variant="solid"]) {
      --_bg: var(--_fill, var(--_solid)); --_fg: var(--_on); --_bd: transparent; --_hover: transparent;
      --_shadow: var(--bk-button-solid-shadow, 0 var(--bk-space-1) var(--bk-space-4) calc(-1 * var(--bk-space-1)) oklch(from var(--_solid) l c h / calc(0.5 * var(--bk-glow-strength))));
    }
    @media (hover: hover) {
      :host([variant="solid"]:not([disabled]):not([pressed])) .control:hover:not([aria-disabled="true"]) { background: var(--_fill-hover, var(--_solid-hover)); }
    }
    :host([variant="soft"]) { --_bg: var(--_soft); --_bd: transparent; --_shadow: none; }
    :host([variant="ghost"]) { --_bg: var(--bk-button-ghost-bg, transparent); --_bd: transparent; --_hover: var(--_tint); --_shadow: none; }
    :host([variant="quiet"]) { --_bg: transparent; --_bd: transparent; --_shadow: none; }
    :host([variant="quiet"][tone="neutral"]) { --_fg: var(--bk-button-quiet-fg, var(--bk-text-muted)); }
    @media (hover: hover) {
      :host([variant="quiet"]:not([disabled])) .control:hover:not([aria-disabled="true"]) { color: var(--_text); border-color: var(--_frame); }
    }
    :host([floating]) { --_shadow: var(--bk-button-floating-shadow, var(--bk-layer-overlay-shadow)); }
    :host([floating]:not([variant="solid"])) {
      --_bg: var(--bk-button-floating-bg, var(--bk-layer-overlay-bg));
      --_fg: var(--bk-button-floating-fg, var(--_text));
      --_bd: var(--bk-button-floating-border, var(--bk-layer-overlay-border));
    }
    :host([floating]) .control { border-radius: var(--bk-button-floating-radius, var(--bk-radius-full)); }
    :host([pressed]), :host([aria-current]:not([aria-current="false"])) {
      --_bg: var(--bk-button-pressed-bg, var(--bk-accent-soft));
      --_fg: var(--bk-button-pressed-fg, var(--bk-accent-text));
      --_bd: var(--bk-button-pressed-border, transparent);
      --_shadow: none;
    }

    .control {
      position: relative; flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: var(--_gap);
      min-width: var(--_h); height: var(--_h); padding: 0 var(--_px); margin: 0;
      font: inherit; font-size: var(--_fs); font-weight: var(--bk-button-font-weight, var(--bk-control-weight, var(--bk-weight-medium)));
      letter-spacing: var(--bk-button-letter-spacing, normal); text-transform: var(--bk-button-text-transform, none);
      line-height: 1; white-space: nowrap;
      color: var(--_fg); background: var(--_bg); border: var(--bk-button-border-width, var(--bk-border-width)) solid var(--_bd);
      border-radius: var(--bk-button-radius, var(--bk-radius-control, var(--bk-radius-md))); box-shadow: var(--_shadow);
      text-decoration: none; cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent;
      transition: background-color var(--bk-duration-fast), border-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    .control::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; transition: background-color var(--bk-duration-fast); }
    @media (hover: hover) { .control:hover::after { background: var(--_hover); } }
    .control:active::after { background: var(--bk-button-active, var(--bk-pressed)); }
    .control:focus { outline: none; }
    .control:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-button-focus-offset, var(--bk-focus-offset)); }

    :host([disabled]) .control, :host([disabled-reason]:not([disabled-reason=""])) .control { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    :host([disabled]) .control::after, :host([disabled-reason]:not([disabled-reason=""])) .control::after { display: none; }
    /* The tooltip that says why the button is off wraps the control and fills the host like it. */
    .reason { display: flex; flex: 1; min-width: 0; }
    .reason::part(anchor) { flex: 1; min-width: 0; }
    :host([loading]) .control { cursor: progress; }
    :host([loading]) .content { opacity: 0; } /* not visibility: the label stays the accessible name */
    .spinner { position: absolute; inset: 0; display: grid; place-items: center; }
    @media (forced-colors: active) { .control { border-color: ButtonText; } :host([pressed]) .control, :host([aria-current]:not([aria-current="false"])) .control { outline: 2px solid Highlight; } }

    .content { display: contents; }
    /* An icon's glyph carries its own inner space: the padding on its side gives that back. */
    .control.has-start { padding-inline-start: calc(var(--_px) - var(--bk-space-0)); }
    .control.has-end { padding-inline-end: calc(var(--_px) - var(--bk-space-0)); }
    .icon-only { padding: 0; width: var(--_h); }
    bk-icon, ::slotted(bk-icon) { --bk-icon-size: var(--_icon); }

    /* collapse: icon only when the nearest size container is narrow (thresholds can't be tokens) */
    @container (max-width: 480px) {
      :host([collapse="sm"]) .control { padding: 0; width: var(--_h); }
      :host([collapse="sm"]) :is(.label, slot[name="end"]) { display: none; }
    }
    @container (max-width: 640px) {
      :host([collapse=""]) .control, :host([collapse="md"]) .control { padding: 0; width: var(--_h); }
      :host([collapse=""]) :is(.label, slot[name="end"]), :host([collapse="md"]) :is(.label, slot[name="end"]) { display: none; }
    }
    @container (max-width: 960px) {
      :host([collapse="lg"]) .control { padding: 0; width: var(--_h); }
      :host([collapse="lg"]) :is(.label, slot[name="end"]) { display: none; }
    }
  `
	];
	get collapsible() {
		return this.collapse !== null && this.collapse !== void 0;
	}
	connectedCallback() {
		super.connectedCallback(), this.collapsible && !this.icon && !this.querySelector(":scope > [slot=start]") && console.warn("<bk-button collapse> needs an icon (icon attribute or start slot): it is all that stays visible.", this);
	}
	get iconOnly() {
		return !1;
	}
	renderContent() {
		return n`
      <slot name="start">${this.icon ? n`<bk-icon name=${this.icon}></bk-icon>` : r}</slot>
      <span class="label"><slot @slotchange=${() => this.collapsible && this.requestUpdate()}></slot></span>
      <slot name="end">${this.iconEnd ? n`<bk-icon name=${this.iconEnd}></bk-icon>` : r}</slot>`;
	}
	render() {
		let e = n`<span class="content">${this.renderContent()}</span>
      ${this.loading ? n`<span class="spinner"><bk-spinner></bk-spinner></span>` : r}`, t = !this.iconOnly && (!!this.icon || this.slots.has("start")), i = !this.iconOnly && (!!this.iconEnd || this.slots.has("end")), o = `control${this.iconOnly ? " icon-only" : ""}${t ? " has-start" : ""}${i ? " has-end" : ""}`, s = this.disabledReason || void 0, c = this.inactive, l = !!s || this.loading, u = this.forwarded, d = this.label ?? (this.collapsible && this.textContent?.replace(/\s+/g, " ").trim() || void 0), f = u.hideTitle || s ? void 0 : d, p = a(u.haspopup ?? void 0), m = a(u.expanded === null ? void 0 : String(u.expanded)), h = a(s ? void 0 : u.description ?? void 0), g = a(this.current ?? void 0);
		return this.href ? this.withReason(s, d, n`<a part="control" class=${o}
        href=${a(c ? void 0 : this.href)} target=${a(this.target)}
        rel=${a(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
        download=${a(this.download)} aria-label=${a(d)} title=${a(f)}
        aria-haspopup=${p} aria-expanded=${m} aria-description=${h} aria-current=${g}
        aria-disabled=${a(c ? "true" : void 0)} role=${a(c ? "link" : void 0)}
        tabindex=${a(s ? "0" : this.disabled ? "-1" : void 0)}>${e}</a>`) : this.withReason(s, d, n`<button part="control" class=${o} type="button"
      ?disabled=${this.disabled && !s} aria-disabled=${a(l ? "true" : void 0)}
      aria-busy=${a(this.loading ? "true" : void 0)}
      aria-pressed=${a(this.pressed === void 0 ? void 0 : String(this.pressed))}
      aria-label=${a(d)} title=${a(f)}
      aria-haspopup=${p} aria-expanded=${m} aria-description=${h} aria-current=${g}>${e}</button>`);
	}
	withReason(e, t, r) {
		return e ? n`<bk-tooltip class="reason" content=${t ? `${t}. ${e}` : e}>${r}</bk-tooltip>` : r;
	}
};
i("bk-button", l);
export { l as BkButton };
