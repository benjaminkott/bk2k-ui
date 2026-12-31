import "./chunks/tokens-B-dk20vn.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/shortcuts-ZyR_YE_q.js";
import "./bk-kbd.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, t as v, u } from "./chunks/lit-CE6ENMV5.js";
import { i, o, t as m } from "./chunks/define-DhPnT8na.js";
import { t as s } from "./chunks/if-defined-Jy3ojgpy.js";
import { t as f } from "./chunks/link--LWXu_Hm.js";
import { t as l } from "./chunks/loading-DJ3qrupp.js";
import { n, t as d } from "./chunks/slots-C2tjcZWf.js";
import { c, t as p } from "./chunks/i18n-CZhU98gG.js";
import { a, o as h, t as g } from "./chunks/styles-BzahBZEO.js";
import { i as _ } from "./chunks/anchor-Dv7Zhfv4.js";
import { r, t as y } from "./chunks/events-CslF_ewR.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./bk-spinner.js";
import "./bk-tooltip.js";
import { n as b, t as x } from "./chunks/submit-BFiXnMTZ.js";
import "./chunks/label-DmUQDmlB.js";
// dist/i18n/parts/en/components/bk-button.js
c("en", "components/bk-button", {
	buttonCount: "{count} new",
	buttonDot: "New activity",
	cancel: "Cancel",
	content: "Content",
	loading: "Loading…",
	opensInNewTab: "(opens in a new tab)"
});
// dist/components/bk-button.js
var S = (e) => e.stopPropagation(), C = /* @__PURE__ */ new Set([
	"bk-icon",
	"svg",
	"img",
	"bk-avatar"
]), w = {
	fromAttribute: (e) => e !== null && e !== "false",
	toAttribute: (e) => e ? "" : null
}, T = class extends i {
	static formAssociated = !0;
	static shadowRootOptions = {
		...v.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		variant: {
			reflect: !0,
			useDefault: !0
		},
		tone: {
			reflect: !0,
			useDefault: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		},
		type: {
			reflect: !0,
			useDefault: !0
		},
		accept: {},
		multiple: {
			type: Boolean,
			reflect: !0
		},
		href: {},
		target: {},
		rel: {},
		download: {},
		name: {},
		value: {},
		command: {},
		commandfor: {},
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
		hideTooltip: {
			attribute: "hide-tooltip",
			type: Boolean,
			reflect: !0
		},
		block: {
			type: Boolean,
			reflect: !0
		},
		align: { reflect: !0 },
		pressed: {
			reflect: !0,
			converter: w
		},
		floating: {
			type: Boolean,
			reflect: !0
		},
		collapse: { reflect: !0 },
		flush: { reflect: !0 },
		current: { attribute: "aria-current" },
		hostExpanded: { attribute: "aria-expanded" },
		hostControls: { attribute: "aria-controls" },
		count: { type: Number },
		dot: {
			type: Boolean,
			reflect: !0
		}
	};
	files = [];
	internals;
	slots = new n(this);
	loader = new l(this);
	i18n = new p(this);
	visualOnly = !1;
	faces = !1;
	links = new f(this);
	constructor() {
		super(), this.internals = this.attachInternals(), this.variant = "outline", this.tone = "neutral", this.size = "md", this.type = "button", this.multiple = !1, this.disabled = !1, this.loading = !1, this.hideTooltip = !1, this.block = !1, this.floating = !1, this.dot = !1, this.command = void 0, this.commandfor = void 0, this.addEventListener("click", (e) => {
			if (this.inactive) {
				e.preventDefault(), e.stopImmediatePropagation();
				return;
			}
			if (this.href) return;
			if (this.type === "file") {
				this.showPicker();
				return;
			}
			let t = this.internals.form;
			if (t) {
				if (this.type === "submit") {
					if (this.name || this.value) {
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
	showPicker() {
		this.type !== "file" || this.inactive || this.renderRoot.querySelector("input[type=file]")?.click();
	}
	onPicked = (e) => {
		e.stopPropagation();
		let t = e.target;
		this.files = Array.from(t.files ?? []), t.value = "", y(this, "change");
	};
	onPickCancel = (e) => {
		e.stopPropagation(), r(this, "cancel");
	};
	fieldsetDisabled = !1;
	get isDisabled() {
		return this.disabled || this.fieldsetDisabled && !this.href;
	}
	get inactive() {
		return this.isDisabled || this.loading || !!this.disabledReason;
	}
	shouldUpdate(e) {
		return e.has("disabled") && this.toggleAttribute("disabled", !!this.disabled), super.shouldUpdate(e);
	}
	formDisabledCallback(e) {
		this.fieldsetDisabled = e, this.requestUpdate();
	}
	[x]() {
		return this.type === "submit" && !this.href ? this.inactive : null;
	}
	forwarded = {
		haspopup: null,
		expanded: null,
		controls: null,
		description: null,
		hideTitle: !1
	};
	hostControlled() {
		if (!this.hostControls || !this.isConnected) return null;
		let e = this.getRootNode(), t = this.hostControls.split(/\s+/).map((t) => e.getElementById?.(t)).filter((e) => !!e);
		return t.length ? t : null;
	}
	forwardAria(e) {
		let t = this.forwarded, v = { ...t };
		this.forwarded = {
			haspopup: e.haspopup === void 0 ? t.haspopup : e.haspopup,
			expanded: e.expanded === void 0 ? t.expanded : e.expanded,
			controls: e.controls === void 0 ? t.controls : e.controls,
			description: e.description === void 0 ? t.description : e.description,
			hideTitle: e.hideTitle ?? t.hideTitle
		};
		let u = this.forwarded, i = v;
		Object.keys(u).some((e) => u[e] !== i[e]) && this.requestUpdate();
	}
	static styles = [
		g,
		a,
		h,
		u`
    :host {
      --_bk-button-fill: initial; --_bk-button-fill-hover: initial; --_bk-button-lift-hover: initial; --_bk-button-shadow-hover: initial;
      display: inline-flex; vertical-align: middle;
      --_bk-button-h: var(--bk-button-height-md, var(--bk-control-md));
      --_bk-button-px: var(--bk-button-padding-md, var(--bk-space-4));
      --_bk-button-fs: var(--bk-button-font-size-md, var(--bk-text-md));
      --_bk-button-gap: var(--bk-button-gap, var(--bk-space-1-5));
      /* tone set (neutral) */
      --_bk-button-solid: var(--bk-button-neutral-solid, var(--bk-neutral-solid));
      --_bk-button-on: var(--bk-button-neutral-on, var(--bk-on-neutral));
      --_bk-button-solid-hover: var(--bk-button-neutral-hover, var(--bk-neutral-hover));
      --_bk-button-soft: var(--bk-button-neutral-soft, var(--bk-neutral-soft));
      --_bk-button-text: var(--bk-button-neutral-text, var(--bk-text));
      --_bk-button-frame: var(--bk-button-neutral-border, var(--bk-line-strong));
      --_bk-button-tint: var(--bk-button-neutral-tint, var(--bk-hover));
      /* variant (outline) */
      --_bk-button-bg: var(--bk-button-outline-bg, var(--bk-surface));
      --_bk-button-fg: var(--_bk-button-text);
      --_bk-button-bd: var(--_bk-button-frame);
      --_bk-button-hover: var(--bk-button-hover, var(--bk-hover));
      --_bk-button-shadow: var(--bk-button-outline-shadow, var(--bk-shadow-control));
      --_bk-button-lift-hover: var(--bk-button-outline-lift-hover);
      --_bk-button-shadow-hover: var(--bk-button-outline-shadow-hover);
    }
    :host([size="sm"]) {
      --_bk-button-h: var(--bk-button-height-sm, var(--bk-control-sm));
      --_bk-button-px: var(--bk-button-padding-sm, var(--bk-space-3));
      --_bk-button-fs: var(--bk-button-font-size-sm, var(--bk-text-sm));
      --_bk-button-gap: var(--bk-button-gap-sm, var(--bk-space-1));
    }
    :host([size="lg"]) {
      --_bk-button-h: var(--bk-button-height-lg, var(--bk-control-lg));
      --_bk-button-px: var(--bk-button-padding-lg, var(--bk-space-5));
      --_bk-button-fs: var(--bk-button-font-size-lg, var(--bk-text-lg));
      --_bk-button-gap: var(--bk-button-gap-lg, var(--bk-space-2));
    }
    :host([block]) { display: flex; }
    :host([block][align="start"]) { --_bk-button-justify: start; --_bk-button-wrap: wrap; }
    /* A block button is a row; with --bk-button-text-wrap: wrap a long label wraps, and the button grows with it. */
    :host([block]) .control {
      height: auto; min-height: var(--_bk-button-h); text-wrap-mode: var(--bk-button-text-wrap, var(--_bk-button-wrap, wrap)); text-align: var(--bk-button-justify, var(--_bk-button-justify, center)); line-height: var(--bk-line-height-tight);
      justify-content: var(--bk-button-justify, var(--_bk-button-justify, center));
      padding-block: var(--bk-button-padding-block, var(--bk-space-1-5));
    }

    :host([tone="accent"]) {
      --_bk-button-solid: var(--bk-button-accent-solid, var(--bk-accent-solid));
      --_bk-button-on: var(--bk-button-accent-on, var(--bk-on-accent));
      --_bk-button-solid-hover: var(--bk-button-accent-hover, var(--bk-accent-hover));
      --_bk-button-soft: var(--bk-button-accent-soft, var(--bk-accent-soft));
      --_bk-button-text: var(--bk-button-accent-text, var(--bk-accent-text));
      --_bk-button-frame: var(--bk-button-accent-border, var(--bk-accent-solid));
      --_bk-button-tint: var(--bk-button-accent-tint, var(--bk-accent-soft));
      --_bk-button-fill: var(--bk-button-accent-fill, linear-gradient(var(--bk-gradient-angle), var(--_bk-button-solid), color-mix(in oklch, var(--_bk-button-solid), var(--bk-button-accent-2-solid, var(--bk-accent-2-solid)) calc(var(--bk-button-gradient, var(--bk-gradient)) * 100%))));
      --_bk-button-fill-hover: var(--bk-button-accent-fill-hover, linear-gradient(var(--bk-gradient-angle), var(--_bk-button-solid-hover), color-mix(in oklch, var(--_bk-button-solid-hover), var(--bk-button-accent-2-hover, var(--bk-accent-2-hover)) calc(var(--bk-button-gradient, var(--bk-gradient)) * 100%))));
    }
    :host([tone="info"]) {
      --_bk-button-solid: var(--bk-button-info-solid, var(--bk-info-solid));
      --_bk-button-on: var(--bk-button-info-on, var(--bk-on-info));
      --_bk-button-solid-hover: var(--bk-button-info-hover, var(--bk-info-hover));
      --_bk-button-soft: var(--bk-button-info-soft, var(--bk-info-soft));
      --_bk-button-text: var(--bk-button-info-text, var(--bk-info-text));
      --_bk-button-frame: var(--bk-button-info-border, var(--bk-info-solid));
      --_bk-button-tint: var(--bk-button-info-tint, var(--bk-info-soft));
    }
    :host([tone="success"]) {
      --_bk-button-solid: var(--bk-button-success-solid, var(--bk-success-solid));
      --_bk-button-on: var(--bk-button-success-on, var(--bk-on-success));
      --_bk-button-solid-hover: var(--bk-button-success-hover, var(--bk-success-hover));
      --_bk-button-soft: var(--bk-button-success-soft, var(--bk-success-soft));
      --_bk-button-text: var(--bk-button-success-text, var(--bk-success-text));
      --_bk-button-frame: var(--bk-button-success-border, var(--bk-success-solid));
      --_bk-button-tint: var(--bk-button-success-tint, var(--bk-success-soft));
    }
    :host([tone="warning"]) {
      --_bk-button-solid: var(--bk-button-warning-solid, var(--bk-warning-solid));
      --_bk-button-on: var(--bk-button-warning-on, var(--bk-on-warning));
      --_bk-button-solid-hover: var(--bk-button-warning-hover, var(--bk-warning-hover));
      --_bk-button-soft: var(--bk-button-warning-soft, var(--bk-warning-soft));
      --_bk-button-text: var(--bk-button-warning-text, var(--bk-warning-text));
      --_bk-button-frame: var(--bk-button-warning-border, var(--bk-warning-solid));
      --_bk-button-tint: var(--bk-button-warning-tint, var(--bk-warning-soft));
    }
    :host([tone="danger"]) {
      --_bk-button-solid: var(--bk-button-danger-solid, var(--bk-danger-solid));
      --_bk-button-on: var(--bk-button-danger-on, var(--bk-on-danger));
      --_bk-button-solid-hover: var(--bk-button-danger-hover, var(--bk-danger-hover));
      --_bk-button-soft: var(--bk-button-danger-soft, var(--bk-danger-soft));
      --_bk-button-text: var(--bk-button-danger-text, var(--bk-danger-text));
      --_bk-button-frame: var(--bk-button-danger-border, var(--bk-danger-solid));
      --_bk-button-tint: var(--bk-button-danger-tint, var(--bk-danger-soft));
    }
    :host([tone="attention"]) {
      --_bk-button-solid: var(--bk-button-attention-solid, var(--bk-attention-solid));
      --_bk-button-on: var(--bk-button-attention-on, var(--bk-on-attention));
      --_bk-button-solid-hover: var(--bk-button-attention-hover, var(--bk-attention-hover));
      --_bk-button-soft: var(--bk-button-attention-soft, var(--bk-attention-soft));
      --_bk-button-text: var(--bk-button-attention-text, var(--bk-attention-text));
      --_bk-button-frame: var(--bk-button-attention-border, var(--bk-attention-solid));
      --_bk-button-tint: var(--bk-button-attention-tint, var(--bk-attention-soft));
    }

    :host([variant="solid"]) {
      --_bk-button-bg: var(--_bk-button-fill, var(--_bk-button-solid)); --_bk-button-fg: var(--_bk-button-on); --_bk-button-bd: transparent; --_bk-button-hover: transparent;
      --_bk-button-shadow: var(--bk-button-solid-shadow, 0 var(--bk-space-1) var(--bk-space-4) calc(-1 * var(--bk-space-1)) oklch(from var(--_bk-button-solid) l c h / calc(0.5 * var(--bk-glow-strength))));
      --_bk-button-lift-hover: var(--bk-button-solid-lift-hover);
      --_bk-button-shadow-hover: var(--bk-button-solid-shadow-hover);
    }
    /* Hover changes the fill through the variable that the control reads, not with its own background shorthand: a
       rule with the shorthand from var() and a longhand after it serialises without values, and a copy of it (the
       pseudo-states tool of Storybook) loses the hover. */
    @media (hover: hover) {
      :host([variant="solid"]:not([disabled], :disabled, [pressed]:not([pressed="false"]))) .control:hover:not([aria-disabled="true"]) { --_bk-button-bg: var(--_bk-button-fill-hover, var(--_bk-button-solid-hover)); }
    }
    :host([variant="soft"]) { --_bk-button-bg: var(--_bk-button-soft); --_bk-button-bd: transparent; --_bk-button-shadow: none; }
    :host([variant="ghost"]) { --_bk-button-bg: var(--bk-button-ghost-bg, transparent); --_bk-button-bd: transparent; --_bk-button-hover: var(--_bk-button-tint); --_bk-button-shadow: none; }
    :host([variant="quiet"]) { --_bk-button-bg: transparent; --_bk-button-bd: transparent; --_bk-button-shadow: none; }
    :host([variant="quiet"]:is([tone="neutral"], :not([tone]))) { --_bk-button-fg: var(--bk-button-quiet-fg, var(--bk-text-muted)); }
    @media (hover: hover) {
      :host([variant="quiet"]:not([disabled], :disabled)) .control:hover:not([aria-disabled="true"]) { color: var(--_bk-button-text); border-color: var(--_bk-button-frame); }
    }
    :host([floating]) { --_bk-button-shadow: var(--bk-button-floating-shadow, var(--bk-layer-overlay-shadow)); }
    :host([floating]:not([variant="solid"])) {
      --_bk-button-bg: var(--bk-button-floating-bg, var(--bk-layer-overlay-bg));
      --_bk-button-fg: var(--bk-button-floating-fg, var(--_bk-button-text));
      --_bk-button-bd: var(--bk-button-floating-border, var(--bk-layer-overlay-border));
    }
    :host([floating]) .control { border-radius: var(--bk-button-floating-radius, var(--bk-radius-full)); }
    /* The pressed look follows the tone: its soft background and its text. Neutral (the default) uses the accent, the colour of a selection. */
    :host { --_bk-button-pressed-bg: var(--bk-accent-soft); --_bk-button-pressed-fg: var(--bk-accent-text); }
    :host([tone]:not([tone="neutral"])) { --_bk-button-pressed-bg: var(--_bk-button-soft); --_bk-button-pressed-fg: var(--_bk-button-text); }
    :host([pressed]:not([pressed="false"])), :host([aria-current]:not([aria-current="false"])) {
      --_bk-button-bg: var(--bk-button-pressed-bg, var(--_bk-button-pressed-bg));
      --_bk-button-fg: var(--bk-button-pressed-fg, var(--_bk-button-pressed-fg));
      --_bk-button-bd: var(--bk-button-pressed-border, transparent);
      --_bk-button-shadow: none;
    }

    .control {
      position: relative; flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: var(--_bk-button-gap);
      min-width: var(--_bk-button-h); height: var(--_bk-button-h); padding: 0 var(--_bk-button-px); margin: 0;
      font: inherit; font-size: var(--_bk-button-fs); font-weight: var(--bk-button-font-weight, var(--bk-control-weight, var(--bk-weight-medium)));
      letter-spacing: var(--bk-button-letter-spacing, normal); text-transform: var(--bk-button-text-transform, none);
      font-family: var(--bk-button-font, inherit);
      line-height: 1; white-space: nowrap;
      color: var(--_bk-button-fg); background: var(--_bk-button-bg); background-origin: border-box; border: var(--bk-button-border-width, var(--bk-border-width)) solid var(--_bk-button-bd);
      border-radius: var(--_bk-button-group-radius, var(--bk-button-radius, var(--bk-radius-control, var(--bk-radius-md)))); box-shadow: var(--bk-button-shadow, var(--_bk-button-shadow));
      text-decoration: none; cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent;
      transition: background-color var(--bk-duration-fast), border-color var(--bk-duration-fast), color var(--bk-duration-fast), box-shadow var(--bk-duration-fast), translate var(--bk-duration-fast);
    }
    @media (hover: hover) {
      :host(:not(:is([disabled], :disabled:not([href]), [disabled-reason]:not([disabled-reason=""])))) .control:hover:not([aria-disabled="true"]) {
        /* A token of the variant (set in its block) comes first, then the token for all variants. */
        translate: 0 calc(-1 * var(--_bk-button-lift-hover, var(--bk-button-lift-hover, 0px)));
        box-shadow: var(--_bk-button-shadow-hover, var(--bk-button-shadow-hover, var(--bk-button-shadow, var(--_bk-button-shadow))));
      }
    }
    @media (prefers-reduced-motion: reduce) { .control:hover { translate: none !important; } }
    .control::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; transition: background-color var(--bk-duration-fast); }
    @media (hover: hover) { .control:hover::after { background: var(--_bk-button-hover); } }
    .control:active::after { background: var(--bk-button-active, var(--bk-pressed)); }
    .control:focus { outline: none; }
    .control:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-button-focus-offset, var(--bk-focus-offset)); }

    /* :disabled is also a disabled ancestor fieldset. A link button stays a link there. */
    :host(:is([disabled], :disabled:not([href]))) .control, :host([disabled-reason]:not([disabled-reason=""])) .control { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    :host(:is([disabled], :disabled:not([href]))) .control::after, :host([disabled-reason]:not([disabled-reason=""])) .control::after { display: none; }
    /* The tooltip that says why the button is off wraps the control and fills the host like it. */
    .reason { display: flex; flex: 1; min-width: 0; }
    .reason::part(anchor) { flex: 1; min-width: 0; }
    /* The tip of an icon-only button (a square of its own width): the wrapper takes that width, it does not shrink below it. */
    .labelled { display: flex; flex: 1; }
    .labelled::part(anchor) { flex: 1; max-width: none; }
    :host([loading]) .control { cursor: progress; }
    /* The content has no box of its own (display: contents), so each part hides. Not visibility: the label stays the accessible name. */
    .spinning .label, .spinning .content bk-icon, .spinning .content ::slotted(*) { opacity: 0; }
    .spinner { position: absolute; inset: 0; display: grid; place-items: center; }
    @media (forced-colors: active) { .control { border-color: ButtonText; } :host([pressed]:not([pressed="false"])) .control, :host([aria-current]:not([aria-current="false"])) .control { outline: 2px solid Highlight; } }

    .content { display: contents; }
    /* An icon's glyph carries its own inner space: the padding on its side gives that back. */
    .control.has-start { padding-inline-start: calc(var(--_bk-button-px) - var(--bk-space-0)); }
    .control.has-end { padding-inline-end: calc(var(--_bk-button-px) - var(--bk-space-0)); }
    .icon-only { padding: 0; width: var(--_bk-button-h); }
    /* Only an icon or an avatar in the default slot: it stands in the middle of the square, like the icon of the icon attribute. */
    .icon-only .label { display: contents; }
    bk-icon, ::slotted(bk-icon) { --bk-icon-size: var(--_bk-control-icon); }
    .icon-only bk-icon, .icon-only ::slotted(*) { --bk-icon-size: var(--bk-button-icon-size, var(--_bk-control-icon)); }
    /* An avatar is the face of the button: it fills the button, whatever its own size says, and a round one makes the button round. */
    /* Computed here: in the avatar, --_bk-button-h is a variable of the avatar's own. */
    .icon-only { --_bk-button-avatar: calc(var(--_bk-button-h) - 2 * var(--bk-button-avatar-inset, var(--bk-space-0))); }
    .icon-only ::slotted(bk-avatar) { --bk-avatar-size: var(--_bk-button-avatar); }
    /* A group of faces fills the height too; the inset is its space on every side. */
    /* flush: the padding of that side and the border are outside of the host, so what shows starts at the edge of the host. */
    .control { --_bk-button-inset-start: calc(var(--_bk-button-px) + var(--bk-button-border-width, var(--bk-border-width))); --_bk-button-inset-end: var(--_bk-button-inset-start); --_bk-button-inset-icon: calc((var(--_bk-button-h) - var(--bk-button-icon-size, var(--_bk-control-icon))) / 2); }
    .control.has-start { --_bk-button-inset-start: calc(var(--_bk-button-px) - var(--bk-space-0) + var(--bk-button-border-width, var(--bk-border-width))); }
    .control.has-end { --_bk-button-inset-end: calc(var(--_bk-button-px) - var(--bk-space-0) + var(--bk-button-border-width, var(--bk-border-width))); }
    .control.icon-only { --_bk-button-inset-start: var(--_bk-button-inset-icon); --_bk-button-inset-end: var(--_bk-button-inset-icon); }
    :host([flush="start"]) .control { margin-inline-start: calc(-1 * var(--_bk-button-inset-start)); }
    :host([flush="end"]) .control { margin-inline-end: calc(-1 * var(--_bk-button-inset-end)); }
    .faces { padding-inline: var(--bk-button-avatar-inset, var(--bk-space-0)); --_bk-button-avatar: calc(var(--_bk-button-h) - 2 * var(--bk-button-avatar-inset, var(--bk-space-0))); }
    .faces ::slotted(bk-avatar-group) { --bk-avatar-size: var(--_bk-button-avatar); }
    /* Count and dot sit at the top end corner of the square, outside it. */
    .count, .dot {
      position: absolute; inset-block-start: calc(-1 * var(--bk-button-count-offset, var(--bk-space-1))); inset-inline-end: calc(-1 * var(--bk-button-count-offset, var(--bk-space-1)));
      box-shadow: 0 0 0 var(--bk-border-width) var(--bk-button-count-ring, var(--bk-surface)); pointer-events: none;
    }
    /* The number is generated content: the description says it, so it must not count as visible text of the name. */
    .count::before { content: attr(data-count); }
    .count { background: var(--bk-button-count-bg, var(--bk-count-bg)); color: var(--bk-button-count-fg, var(--bk-count-fg)); }
    .dot {
      inline-size: var(--bk-button-dot-size, var(--bk-space-2)); block-size: var(--bk-button-dot-size, var(--bk-space-2));
      border-radius: var(--bk-radius-full); background: var(--bk-button-dot-bg, var(--bk-attention-solid));
    }
    /* A button without a visible box: the dot sits on the corner of the icon. At the corner of the box it would float in the free space. */
    :host(:is([variant="ghost"], [variant="quiet"])) .dot {
      --_bk-button-dot-inset: round(calc(-1 * var(--bk-button-count-offset, calc(var(--bk-button-dot-size, var(--bk-space-2)) / 2 - var(--_bk-button-inset-icon)))), 1px);
      inset-block-start: var(--_bk-button-dot-inset); inset-inline-end: var(--_bk-button-dot-inset);
    }
    @media (forced-colors: active) { .count, .dot { border: var(--bk-border-width) solid CanvasText; } .dot { background: Highlight; } }
    :host(:state(round)) .control { border-radius: var(--bk-radius-full); }

    /* collapse: icon only when the nearest size container is narrow (thresholds can't be tokens). The start icon stays;
       a button with only an end icon keeps the end icon. */
    @container (max-width: 480px) {
      :host([collapse="sm"]) .control { padding: 0; width: var(--_bk-button-h); --_bk-button-inset-start: var(--_bk-button-inset-icon); --_bk-button-inset-end: var(--_bk-button-inset-icon); }
      :host([collapse="sm"]) :is(.label, .has-start slot[name="end"]) { display: none; }
    }
    @container (max-width: 640px) {
      :host([collapse=""]) .control, :host([collapse="md"]) .control { padding: 0; width: var(--_bk-button-h); --_bk-button-inset-start: var(--_bk-button-inset-icon); --_bk-button-inset-end: var(--_bk-button-inset-icon); }
      :host([collapse=""]) :is(.label, .has-start slot[name="end"]), :host([collapse="md"]) :is(.label, .has-start slot[name="end"]) { display: none; }
    }
    @container (max-width: 960px) {
      :host([collapse="lg"]) .control { padding: 0; width: var(--_bk-button-h); --_bk-button-inset-start: var(--_bk-button-inset-icon); --_bk-button-inset-end: var(--_bk-button-inset-icon); }
      :host([collapse="lg"]) :is(.label, .has-start slot[name="end"]) { display: none; }
    }
  `
	];
	get collapsible() {
		return this.collapse !== null && this.collapse !== void 0;
	}
	inOverlay = !1;
	connectedCallback() {
		super.connectedCallback(), this.inOverlay = !1;
		for (let e = this; e;) {
			if (e.closest("dialog, bk-dialog, bk-drawer, bk-lightbox, bk-command-palette, [popover]")) {
				this.inOverlay = !0;
				break;
			}
			let t = e.getRootNode();
			e = t instanceof ShadowRoot ? t.host : null;
		}
		this.collapsible && !this.icon && !this.iconEnd && !this.querySelector(":scope > :is([slot=start], [slot=end])") && console.warn("<bk-button collapse> needs an icon (icon, icon-end, or the start or end slot): it is all that stays visible.", this);
	}
	get iconOnly() {
		return this.iconEnd || this.slots.has("end") ? !1 : this.slots.has("") ? this.visualOnly : !!this.icon || this.slots.has("start");
	}
	children$ = new d(this);
	readContent() {
		let e = [...o(this)?.childNodes ?? []].filter((e) => e.nodeType !== Node.ELEMENT_NODE || !e.slot).flatMap((e) => e instanceof HTMLSlotElement ? e.assignedNodes({ flatten: !0 }) : [e]), t = e.filter((e) => e.nodeType === Node.ELEMENT_NODE), v = e.some((e) => e.nodeType === Node.TEXT_NODE && !!e.textContent?.trim()), u = !v && t.length > 0 && t.every((e) => C.has(e.localName)), i = t.find((e) => e.localName === "bk-avatar"), m = !v && t.length === 1 && t[0].localName === "bk-avatar-group";
		this.internals.states?.[u && i && i.getAttribute("shape") !== "square" || m ? "add" : "delete"]("round"), this.visualOnly = u, this.faces = m;
	}
	onDefaultSlot() {
		this.children$.changed && this.requestUpdate();
	}
	firstUpdated() {
		requestAnimationFrame(() => {
			this.iconOnly && !this.label && !this.querySelector(":scope > bk-avatar[name]:not([decorative])") && console.warn(`<${this.localName}> shows only an icon and needs a label: it is the accessible name and tooltip.`, this), this.faces && !this.label && console.warn(`<${this.localName}> shows only an avatar group and needs a label: it is the accessible name.`, this);
		});
	}
	get countText() {
		return this.count && this.count > 0 ? this.count > 99 ? "99+" : String(this.count) : "";
	}
	get badgeDescription() {
		if (this.iconOnly) return this.count && this.count > 0 ? this.i18n.t("buttonCount", { count: new Intl.NumberFormat(this.i18n.locale).format(this.count) }) : this.dot ? this.i18n.t("buttonDot") : void 0;
	}
	willUpdate(e) {
		super.willUpdate(e), e.has("loading") && this.loader.set(this.loading), this.readContent();
		let t = this.forwarded, v = t.expanded === null ? this.hostExpanded === "true" : t.expanded, u = this.internals.states;
		u && (v ? u.add("expanded") : u.delete("expanded"));
	}
	updated(e) {
		super.updated(e), e.has("type") && this.type === "submit" && b();
	}
	renderContent() {
		return e`
      <slot name="start">${this.icon ? e`<bk-icon part="icon-start" name=${this.icon}></bk-icon>` : t}</slot>
      <span class="label"><slot @slotchange=${this.onDefaultSlot}></slot></span>
      <slot name="end">${this.iconEnd ? e`<bk-icon part="icon-end" name=${this.iconEnd}></bk-icon>` : t}</slot>`;
	}
	render() {
		let v = e`<span class="content">${this.renderContent()}</span>
      ${this.loader.visible ? e`<span class="spinner"><bk-spinner></bk-spinner></span>` : t}
      ${this.iconOnly ? this.countText ? e`<span class="count" part="count" aria-hidden="true" data-count=${this.countText}></span>` : this.dot ? e`<span class="dot" part="count" aria-hidden="true"></span>` : t : t}`, u = !this.iconOnly && (!!this.icon || this.slots.has("start")), i = !this.iconOnly && (!!this.iconEnd || this.slots.has("end")), m = `control${this.loader.visible ? " spinning" : ""}${this.iconOnly ? " icon-only" : ""}${this.faces ? " faces" : ""}${u ? " has-start" : ""}${i ? " has-end" : ""}`, f = this.disabledReason || void 0, l = this.inactive, n = !!f || this.loading, d = this.forwarded, c = this.label ?? (this.collapsible && o(this)?.textContent?.replace(/\s+/g, " ").trim() || void 0), p = !f && !d.hideTitle && !this.hideTooltip && !this.inOverlay && (this.iconOnly || this.faces) && c ? c : void 0, a = d.hideTitle || this.hideTooltip || f || p ? void 0 : c, h = s(d.haspopup ?? void 0), g = s(d.expanded === null ? this.hostExpanded ?? void 0 : String(d.expanded)), r = this.href && this.target === "_blank" ? this.i18n.t("opensInNewTab") : void 0, y = s(f ? void 0 : [
			d.description,
			this.badgeDescription,
			r
		].filter(Boolean).join(". ") || void 0), b = s(this.current ?? void 0), x = _(d.controls ?? this.hostControlled());
		return this.href ? this.withReason(f, c, p, e`<a part="control" class=${m}
        href=${s(l ? void 0 : this.links.href(this.href))} @click=${this.links.click} target=${s(this.target)}
        rel=${s(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
        download=${s(this.download)} aria-label=${s(c)} title=${s(a)}
        aria-haspopup=${h} aria-expanded=${g} .ariaControlsElements=${x} aria-description=${y} aria-current=${b}
        aria-disabled=${s(l ? "true" : void 0)} role=${s(l ? "link" : void 0)}
        tabindex=${s(f ? "0" : this.isDisabled ? "-1" : void 0)}>${v}</a>`) : this.withReason(f, c, p, e`<button part="control" class=${m} type="button"
      command=${s(this.command)} @click=${this.onControlClick}
      ?disabled=${this.isDisabled && !f} aria-disabled=${s(n ? "true" : void 0)}
      aria-busy=${s(this.loading ? "true" : void 0)}
      aria-pressed=${s(this.pressed === void 0 ? void 0 : String(this.pressed))}
      aria-label=${s(c)} title=${s(a)}
      aria-haspopup=${h} aria-expanded=${g} .ariaControlsElements=${x} aria-description=${y} aria-current=${b}>${v}</button>${this.type === "file" ? e`<input type="file" hidden tabindex="-1" aria-hidden="true" accept=${s(this.accept || void 0)} ?multiple=${this.multiple}
          @click=${S} @input=${S} @change=${this.onPicked} @cancel=${this.onPickCancel}>` : t}`);
	}
	onControlClick = (e) => {
		let t = e.currentTarget;
		this.commandfor && "commandForElement" in HTMLButtonElement.prototype && (t.commandForElement = this.getRootNode().getElementById?.(this.commandfor) ?? null);
	};
	withReason(t, v, u, i) {
		return u ? e`<bk-tooltip class="labelled" content=${u}>${i}</bk-tooltip>` : t ? e`<bk-tooltip class="reason" content=${v ? `${v}. ${t}` : t}>${i}</bk-tooltip>` : i;
	}
};
m("bk-button", T);
export { T as BkButton };
