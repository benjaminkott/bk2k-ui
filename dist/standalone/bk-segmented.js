import "./chunks/tokens-D0Kf98Cj.js";
import "./chunks/slots-Bf1VY5VS.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/link-CIun9N24.js";
import "./chunks/choice-item-DoxcBZSa.js";
import "./chunks/bk-icon-CAhzoQs_.js";
import "./chunks/own-text-mpZVnMyX.js";
import { a as e, u as t } from "./chunks/lit-D8x-qXgH.js";
import { a as n, i as r, o as i, t as a } from "./chunks/define-CBhrubD1.js";
import { c as o, f as s, l as c, r as l } from "./chunks/i18n-BcvrIcOe.js";
import { t as u } from "./chunks/events-CslF_ewR.js";
import { a as d } from "./chunks/link-B4wBIz9J.js";
import { n as f } from "./chunks/field-DkBkSgJI.js";
import { t as p } from "./chunks/form-control-t-K9kLO9.js";
import { s as m, t as h } from "./chunks/styles-DzVYD2W_.js";
import { BkSegmentedItem as g } from "./bk-segmented-item.js";
// dist/i18n/parts/load/components/bk-segmented.js
c("en", "components/bk-segmented", { selectOption: "Select one of these options." }), o("components/bk-segmented", { de: () => import("./chunks/bk-segmented-CkAAhJxl.js") });
// dist/components/bk-segmented.js
var _ = class extends p {
	static properties = {
		...p.properties,
		optional: {
			type: Boolean,
			reflect: !0
		},
		value: {},
		label: {},
		hint: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		block: {
			type: Boolean,
			reflect: !0
		},
		wrap: {
			type: Boolean,
			reflect: !0
		}
	};
	defaultValue = "";
	segments = [];
	placed = !1;
	observer = n((e) => {
		e.some((e) => e.type === "childList" || e.target.parentElement === this) && this.requestUpdate();
	});
	resizer = i(() => this.placeThumb());
	constructor() {
		super(), this.optional = !1, this.value = "", this.label = "", this.hint = "", this.size = "md", this.block = !1, this.wrap = !1, this.addEventListener("click", this.onClick), this.addEventListener("keydown", this.onKeydown);
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? this.value, this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: [
				"value",
				"disabled",
				"href"
			]
		}), this.resizer.observe(this), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect(), this.resizer.disconnect();
	}
	static styles = [
		h,
		m,
		t`
    :host {
      display: inline-block; vertical-align: middle; max-width: 100%;
      --_bk-segmented-pad: var(--bk-segmented-padding, var(--bk-field-button-inset, var(--bk-space-1)));
      --_bk-segmented-h: var(--bk-segmented-height-md, var(--bk-control-md));
      --_bk-seg-px: var(--bk-segmented-segment-padding-md, var(--bk-space-3));
      --_bk-seg-fs: var(--bk-segmented-font-size-md, var(--bk-type-body));
      --_bk-seg-icon: var(--bk-control-icon-md);
      --_bk-seg-h: calc(var(--_bk-segmented-h) - 2 * var(--_bk-segmented-pad) - 2 * var(--bk-border-width));
      --_bk-seg-pad: var(--_bk-segmented-pad);
      --_bk-seg-radius: max(0px, calc(var(--bk-segmented-radius, var(--bk-radius-control, var(--bk-radius-md))) - var(--_bk-segmented-pad) - var(--bk-border-width)));
    }
    :host([size="sm"]) {
      --_bk-segmented-pad: var(--bk-segmented-padding, var(--bk-field-button-inset, var(--bk-space-0)));
      --_bk-segmented-h: var(--bk-segmented-height-sm, var(--bk-control-sm));
      --_bk-seg-px: var(--bk-segmented-segment-padding-sm, var(--bk-space-2));
      --_bk-seg-fs: var(--bk-segmented-font-size-sm, var(--bk-type-small));
      --_bk-seg-icon: var(--bk-control-icon-sm);
    }
    :host([size="lg"]) {
      --_bk-segmented-pad: var(--bk-segmented-padding, var(--bk-field-button-inset, var(--bk-space-1-5)));
      --_bk-segmented-h: var(--bk-segmented-height-lg, var(--bk-control-lg));
      --_bk-seg-px: var(--bk-segmented-segment-padding-lg, var(--bk-space-4));
      --_bk-seg-fs: var(--bk-segmented-font-size-lg, var(--bk-type-lead));
      --_bk-seg-icon: var(--bk-control-icon-lg);
    }
    :host([block]) { display: block; }
    .group {
      position: relative; display: flex; gap: var(--_bk-segmented-pad); width: fit-content; max-width: 100%; padding: var(--_bk-segmented-pad);
      /* Light: the track takes the third surface step, so the white thumb stands out from it.
         Dark: the track takes the page colour, so it lies below the thumb (the sunken layer is lighter than the page there). */
      background: var(--bk-segmented-bg, light-dark(var(--bk-surface-3), var(--bk-bg)));
      border: var(--bk-border-width) solid var(--bk-segmented-border, var(--bk-line-strong));
      border-radius: var(--bk-segmented-radius, var(--bk-radius-control, var(--bk-radius-md)));
      transition: border-color var(--bk-duration-fast);
    }
    :host([block]) .group { width: auto; }
    :host([wrap]) { display: block; }
    :host([wrap]) .group { width: auto; flex-wrap: wrap; }
    .thumb {
      position: absolute; top: 0; left: 0; width: 0; height: var(--_bk-seg-h); opacity: 0; pointer-events: none;
      /* The tint lies over the opaque surface: --bk-accent-soft can be translucent, and the track must not show through. */
      background: var(--bk-segmented-thumb-bg,
        linear-gradient(var(--_bk-segmented-tint), var(--_bk-segmented-tint)) light-dark(var(--bk-layer-raised-bg), var(--bk-surface-3)));
      --_bk-segmented-tint: color-mix(in oklch, transparent, var(--bk-accent-soft) calc(var(--bk-current-tint) * 100%));
      box-shadow: 0 0 0 var(--bk-border-width) var(--bk-segmented-thumb-border, color-mix(in oklch, var(--bk-layer-raised-border), var(--bk-accent-solid) calc(var(--bk-current-tint) * 100%))), var(--bk-segmented-thumb-shadow, var(--bk-layer-raised-shadow));
      border-radius: var(--_bk-seg-radius);
    }
    .thumb.on { opacity: 1; }
    .thumb.animate { transition: translate var(--bk-duration) var(--bk-ease), width var(--bk-duration) var(--bk-ease), height var(--bk-duration) var(--bk-ease), opacity var(--bk-duration-fast); }
    :host([disabled]) .group, .group[aria-disabled="true"] { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    .group.has-error { border-color: var(--bk-danger-solid); }
    @media (forced-colors: active) {
      .group { border-color: CanvasText; }
      .thumb { display: none; }
    }
  `
	];
	get control() {
		return this.renderRoot?.querySelector(".group") ?? null;
	}
	formValue() {
		return this.value || null;
	}
	resetValue() {
		this.value = this.defaultValue;
	}
	restoreValue(e) {
		this.value = e;
	}
	computeValidity() {
		return this.required && !this.selected ? {
			flags: { valueMissing: !0 },
			message: s(l(this), "selectOption")
		} : {
			flags: {},
			message: ""
		};
	}
	get selected() {
		return !this.value && this.linkMode ? void 0 : this.segments.find((e) => e.value === this.value);
	}
	get linkMode() {
		return this.segments.some((e) => !!e.href);
	}
	focus(e) {
		(this.selected ?? this.segments.find((e) => !e.disabled))?.focus(e);
	}
	willUpdate(e) {
		super.willUpdate(e), this.segments = [...r(this)?.children ?? []].filter((e) => e instanceof g);
		for (let e of this.segments) this.resizer.observe(e);
		let t = this.internals;
		t.role = this.linkMode ? "navigation" : "radiogroup", t.ariaLabel = this.label || null, t.ariaDescription = this.validationText || this.fieldHintText(this.hint) || null, t.ariaRequired = this.required ? "true" : null, t.ariaInvalid = this.invalid ? "true" : null, t.ariaDisabled = this.isDisabled ? "true" : null;
	}
	updated(e) {
		super.updated(e);
		for (let e of this.renderRoot.querySelectorAll(".label, .hint, .error")) e.setAttribute("aria-hidden", "true");
		let t = this.isDisabled, n = this.selected, r = n && !n.disabled ? n : this.segments.find((e) => !e.disabled), i = this.linkMode;
		for (let e of this.segments) e.checked = e === n, e.setGroupState({
			radio: !i,
			tabStop: !t && e === r,
			disabled: t
		});
		Promise.all(this.segments.map((e) => e.updateComplete)).then(() => this.placeThumb());
	}
	placeThumb() {
		let e = this.renderRoot?.querySelector(".thumb"), t = this.control, n = this.selected;
		if (!e || !t) return;
		if (!n || !n.isConnected) {
			e.classList.remove("on");
			return;
		}
		let r = t.getBoundingClientRect(), i = n.getBoundingClientRect();
		if (!i.width) return;
		let a = r.width / t.offsetWidth || 1, o = r.height / t.offsetHeight || 1;
		e.style.translate = `${(i.left - r.left) / a - t.clientLeft}px ${(i.top - r.top) / o - t.clientTop}px`, e.style.width = `${i.width / a}px`, e.style.height = `${i.height / o}px`, e.classList.add("on"), this.placed || (this.placed = !0, requestAnimationFrame(() => e.classList.add("animate")));
	}
	segmentFrom(e) {
		let t = e.target?.closest?.("bk-segmented-item");
		return t instanceof g && t.parentElement === this ? t : null;
	}
	pick(e) {
		this.isDisabled || e.disabled || e.value === this.value || (this.value = e.value, u(this, "input"), u(this, "change"));
	}
	onClick = (e) => {
		if (e.target.matches?.("label")) return;
		let t = this.segmentFrom(e);
		if (!t || t.disabled || this.isDisabled) t?.href && e.preventDefault();
		else if (t.href) {
			if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
			this.pick(t), d(t, e);
		} else t.focus(), this.pick(t);
	};
	onKeydown = (e) => {
		let t = this.segmentFrom(e);
		if (!t || this.isDisabled || this.linkMode) return;
		if (e.key === " ") {
			e.preventDefault(), this.pick(t);
			return;
		}
		let n = this.matches(":dir(rtl)"), r = e.key === "ArrowDown" || e.key === (n ? "ArrowLeft" : "ArrowRight") ? 1 : e.key === "ArrowUp" || e.key === (n ? "ArrowRight" : "ArrowLeft") ? -1 : 0;
		if (!r) return;
		e.preventDefault();
		let i = this.segments.filter((e) => !e.disabled);
		if (!i.length) return;
		let a = i[(i.indexOf(t) + r + i.length) % i.length];
		for (let e of this.segments) e.setGroupState({
			radio: !0,
			tabStop: e === a,
			disabled: !1
		});
		a.focus(), this.pick(a);
	};
	render() {
		let t = this.validationText;
		return e`<div @click=${(e) => e.target.matches?.("label") && this.focus()}>${f({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: t,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "control",
			control: e`<div class="group ${this.invalid ? "has-error" : ""}" part="group" id="control">
        <span class="thumb" part="thumb"></span>
        <slot></slot>
      </div>`
		})}</div>`;
	}
};
a("bk-segmented", _);
export { _ as BkSegmented };
