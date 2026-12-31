import "./chunks/tokens-B-dk20vn.js";
import "./chunks/slots-C2tjcZWf.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/link-BZjnN06h.js";
import "./chunks/choice-item-eEmz2OGJ.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./chunks/own-text-mpZVnMyX.js";
import { a as e, u as t } from "./chunks/lit-CE6ENMV5.js";
import { a, o, t as h } from "./chunks/define-DhPnT8na.js";
import { c, d, r } from "./chunks/i18n-CZhU98gG.js";
import { t as u } from "./chunks/events-CslF_ewR.js";
import { a as l } from "./chunks/link--LWXu_Hm.js";
import { n } from "./chunks/field-DvN_kc6t.js";
import { t as s } from "./chunks/form-control-kn61hlLt.js";
import { c as f, t as p } from "./chunks/styles-BzahBZEO.js";
import { BkSegmentedItem as m } from "./bk-segmented-item.js";
import { i, r as g, t as _ } from "./chunks/layout-C9YVmIWa.js";
// dist/i18n/parts/en/components/bk-segmented.js
c("en", "components/bk-segmented", { selectOption: "Select one of these options." });
// dist/components/bk-segmented.js
var v = .5, y = class extends s {
	static properties = {
		...s.properties,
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
	observer = a(this, () => this.requestUpdate());
	rows = new _(this, () => this.readColumns());
	watched = /* @__PURE__ */ new Set();
	watch(e) {
		this.watched.add(e), i(e, this.readSize);
	}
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
		}), this.watch(this), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
		for (let e of this.watched) g(e, this.readSize);
		this.watched.clear();
	}
	static styles = [
		p,
		f,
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
    :host([block]) .group { width: auto; flex-wrap: wrap; }
    :host([wrap]) { display: block; }
    :host([wrap]) .group { width: auto; flex-wrap: wrap; }
    /* More than one row: equal columns, so the segments of all rows line up (readColumns). */
    :host(:state(rows)) .group { display: grid; grid-template-columns: repeat(var(--_bk-segmented-columns), minmax(0, 1fr)); }
    /* Labels of different lengths in the middle of a column would not line up under each other. */
    :host(:state(rows):state(uneven)) .group { --_bk-ci-justify: start; }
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
			message: d(r(this), "selectOption")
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
		if (super.willUpdate(e), this.segments = [...o(this)?.children ?? []].filter((e) => e instanceof m), this.isConnected) {
			for (let e of this.watched) e === this || this.segments.includes(e) || (g(e, this.readSize), this.watched.delete(e));
			for (let e of this.segments) this.watched.has(e) || this.watch(e);
		}
		let t = this.internals;
		t.role = this.linkMode ? "navigation" : "radiogroup", t.ariaLabel = this.label || null, t.ariaDescription = this.validationText || this.fieldHintText(this.hint) || null, t.ariaRequired = this.required ? "true" : null, t.ariaInvalid = this.invalid ? "true" : null, t.ariaDisabled = this.isDisabled ? "true" : null;
	}
	updated(e) {
		super.updated(e);
		for (let e of this.renderRoot.querySelectorAll(".label, .hint, .error")) e.setAttribute("aria-hidden", "true");
		let t = this.isDisabled, a = this.selected, o = a && !a.disabled ? a : this.segments.find((e) => !e.disabled), h = this.linkMode;
		for (let e of this.segments) e.checked = e === a, e.setGroupState({
			radio: !h,
			tabStop: !t && e === o,
			disabled: t
		});
		Promise.all(this.segments.map((e) => e.updateComplete)).then(() => {
			this.isConnected && (this.readColumns()(), this.placed && this.readThumb()());
		});
	}
	readSize = () => ((this.block || this.wrap) && this.rows.request(), this.readThumb());
	readColumns() {
		let e = this.internals.states, t = this.control, a = () => {
			e.delete("rows");
		};
		if (!t || !(this.block || this.wrap) || this.segments.length < 2) return a;
		if (!t.offsetWidth) return () => {};
		let o = getComputedStyle(t), h = (e) => parseFloat(e) || 0, c = h(o.columnGap), d = h(o.width) - h(o.paddingLeft) - h(o.paddingRight) - h(o.borderLeftWidth) - h(o.borderRightWidth), r = this.segments.map((e) => e.offsetWidth ? e.naturalWidth() : 0).filter((e) => e > 0), u = r.length;
		if (!u || r.reduce((e, t) => e + t, c * (u - 1)) <= d + .05) return a;
		let l = Math.max(1, Math.min(u, Math.floor((d + c + .05) / (Math.max(...r) + c)))), n = Math.ceil(u / Math.ceil(u / l)), s = Math.max(...r) - Math.min(...r) > v * this.segments[0].offsetHeight;
		return () => {
			t.style.setProperty("--_bk-segmented-columns", String(n)), e.add("rows"), s ? e.add("uneven") : e.delete("uneven");
		};
	}
	readThumb = () => {
		let e = this.renderRoot?.querySelector(".thumb"), t = this.control, a = this.selected;
		if (!e || !t) return () => {};
		if (!a || !a.isConnected) return () => e.classList.remove("on");
		let o = t.getBoundingClientRect(), h = a.getBoundingClientRect();
		if (!h.width) return () => {};
		let c = o.width / t.offsetWidth || 1, d = o.height / t.offsetHeight || 1, r = this.internals.states.has("rows") ? Math.round : (e) => e, u = r((h.left - o.left) / c), l = r((h.right - o.left) / c), n = `${u - t.clientLeft}px ${(h.top - o.top) / d - t.clientTop}px`;
		return () => {
			e.style.translate = n, e.style.width = `${l - u}px`, e.style.height = `${h.height / d}px`, e.classList.add("on"), this.placed || (this.placed = !0, requestAnimationFrame(() => e.classList.add("animate")));
		};
	};
	segmentFrom(e) {
		let t = e.target?.closest?.("bk-segmented-item");
		return t instanceof m && t.parentElement === this ? t : null;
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
			this.pick(t), l(t, e);
		} else t.focus(), this.pick(t);
	};
	onKeydown = (e) => {
		let t = this.segmentFrom(e);
		if (!t || this.isDisabled || this.linkMode) return;
		if (e.key === " ") {
			e.preventDefault(), this.pick(t);
			return;
		}
		let a = this.matches(":dir(rtl)"), o = e.key === "ArrowDown" || e.key === (a ? "ArrowLeft" : "ArrowRight") ? 1 : e.key === "ArrowUp" || e.key === (a ? "ArrowRight" : "ArrowLeft") ? -1 : 0;
		if (!o) return;
		e.preventDefault();
		let h = this.segments.filter((e) => !e.disabled);
		if (!h.length) return;
		let c = h[(h.indexOf(t) + o + h.length) % h.length];
		for (let e of this.segments) e.setGroupState({
			radio: !0,
			tabStop: e === c,
			disabled: !1
		});
		c.focus(), this.pick(c);
	};
	render() {
		let t = this.validationText;
		return e`<div @click=${(e) => e.target.matches?.("label") && this.focus()}>${n({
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
h("bk-segmented", y);
export { y as BkSegmented };
