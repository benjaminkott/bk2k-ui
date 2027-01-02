import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/icons-shared-D12Y9uf9.js";
import "./chunks/choice-item-B7kqjInM.js";
import { Q as e, T as t, Z as o, _, at as i, c, d, lt as s, q as p, r } from "./chunks/base-BHYrK8c5.js";
import { d as u, g } from "./chunks/state-C5jUTwtS.js";
import { O as f, a, r as m } from "./chunks/parts-wdcVs4U-.js";
import { BkSegmentedItem as h } from "./bk-segmented-item.js";
import { n, t as l } from "./chunks/scroll-edges-CynFWf01.js";
import { ct as v, dt as y, ut as b } from "./chunks/common-DByvcmBg.js";
// dist/i18n/parts/en/components/bk-segmented.js
c("en", "components/bk-segmented", { selectOption: "Select one of these options." });
// dist/components/bk-segmented.js
var x = .5, S = class extends a {
	static properties = {
		...a.properties,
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
		},
		nowrap: {
			type: Boolean,
			reflect: !0
		}
	};
	defaultValue = "";
	segments = [];
	placed = !1;
	observer = o(this, () => this.requestUpdate());
	rows = new v(this, () => this.readColumns());
	watched = /* @__PURE__ */ new Set();
	watch(e) {
		this.watched.add(e), y(e, this.readSize);
	}
	constructor() {
		super(), this.optional = !1, this.value = "", this.label = "", this.hint = "", this.size = "md", this.block = !1, this.wrap = !1, this.nowrap = !1, this.addEventListener("click", this.onClick), this.addEventListener("keydown", this.onKeydown);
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
		for (let e of this.watched) b(e, this.readSize);
		this.watched.clear();
	}
	static styles = [
		_,
		t,
		l,
		s`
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
    /* One row that scrolls inside the track: the border and the background of the track stay. */
    :host([nowrap]) { min-inline-size: 0; }
    :host([nowrap]) .group { padding: 0; --_bk-scroll-edges-size: var(--bk-segmented-fade-size, var(--bk-space-8)); }
    .row {
      position: relative; display: flex; flex: 1 1 auto; min-inline-size: 0; gap: var(--_bk-segmented-pad); padding: var(--_bk-segmented-pad);
      overflow-x: auto; overflow-y: hidden; scrollbar-width: none; overscroll-behavior-inline: contain;
      border-radius: max(0px, calc(var(--bk-segmented-radius, var(--bk-radius-control, var(--bk-radius-md))) - var(--bk-border-width)));
    }
    .row ::slotted(bk-segmented-item) { flex: 1 0 auto; }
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
	willUpdate(t) {
		if (super.willUpdate(t), this.segments = [...e(this)?.children ?? []].filter((e) => e instanceof h), this.isConnected) {
			for (let e of this.watched) e === this || this.segments.includes(e) || (b(e, this.readSize), this.watched.delete(e));
			for (let e of this.segments) this.watched.has(e) || this.watch(e);
		}
		let o = this.internals;
		o.role = this.linkMode ? "navigation" : "radiogroup", o.ariaLabel = this.label || null, o.ariaDescription = this.validationText || this.fieldHintText(this.hint) || null, o.ariaRequired = this.required ? "true" : null, o.ariaInvalid = this.invalid ? "true" : null, o.ariaDisabled = this.isDisabled ? "true" : null;
	}
	updated(e) {
		super.updated(e);
		for (let e of this.renderRoot.querySelectorAll(".label, .hint, .error")) e.setAttribute("aria-hidden", "true");
		let t = this.isDisabled, o = this.selected, _ = o && !o.disabled ? o : this.segments.find((e) => !e.disabled), i = this.linkMode;
		for (let e of this.segments) e.checked = e === o, e.setGroupState({
			radio: !i,
			tabStop: !t && e === _,
			disabled: t
		});
		Promise.all(this.segments.map((e) => e.updateComplete)).then(() => {
			this.isConnected && (this.readColumns()(), this.placed && this.readThumb()(), this.revealSelected());
		});
	}
	readSize = () => (this.columns && this.rows.request(), this.readThumb());
	get columns() {
		return (this.block || this.wrap) && !this.nowrap;
	}
	revealed;
	revealSelected() {
		if (!this.nowrap) {
			this.revealed = void 0;
			return;
		}
		let e = this.selected;
		e && this.revealed !== e.value && (this.revealed = e.value, f(this, () => this.selected));
	}
	readColumns() {
		let e = this.internals.states, t = this.control, o = () => {
			e.delete("rows");
		};
		if (!t || !this.columns || this.segments.length < 2) return o;
		if (!t.offsetWidth) return () => {};
		let _ = getComputedStyle(t), i = (e) => parseFloat(e) || 0, c = i(_.columnGap), d = i(_.width) - i(_.paddingLeft) - i(_.paddingRight) - i(_.borderLeftWidth) - i(_.borderRightWidth), s = this.segments.map((e) => e.offsetWidth ? e.naturalWidth() : 0).filter((e) => e > 0), p = s.length;
		if (!p || s.reduce((e, t) => e + t, c * (p - 1)) <= d + .05) return o;
		let r = Math.max(1, Math.min(p, Math.floor((d + c + .05) / (Math.max(...s) + c)))), u = Math.ceil(p / Math.ceil(p / r)), g = Math.max(...s) - Math.min(...s) > x * this.segments[0].offsetHeight;
		return () => {
			t.style.setProperty("--_bk-segmented-columns", String(u)), e.add("rows"), g ? e.add("uneven") : e.delete("uneven");
		};
	}
	readThumb = () => {
		let e = this.renderRoot?.querySelector(".thumb"), t = e?.parentElement, o = this.selected;
		if (!e || !t) return () => {};
		if (!o || !o.isConnected) return () => e.classList.remove("on");
		let _ = t.getBoundingClientRect(), i = o.getBoundingClientRect();
		if (!i.width) return () => {};
		let c = _.width / t.offsetWidth || 1, d = _.height / t.offsetHeight || 1, s = this.internals.states.has("rows") ? Math.round : (e) => e, p = s((i.left - _.left) / c), r = s((i.right - _.left) / c), u = `${p - t.clientLeft + t.scrollLeft}px ${(i.top - _.top) / d - t.clientTop}px`;
		return () => {
			e.style.translate = u, e.style.width = `${r - p}px`, e.style.height = `${i.height / d}px`, e.classList.add("on"), this.placed || (this.placed = !0, requestAnimationFrame(() => e.classList.add("animate")));
		};
	};
	segmentFrom(e) {
		let t = e.target?.closest?.("bk-segmented-item");
		return t instanceof h && t.parentElement === this ? t : null;
	}
	pick(e) {
		this.isDisabled || e.disabled || e.value === this.value || (this.value = e.value, g(this, "input"), g(this, "change"));
	}
	onClick = (e) => {
		if (e.target.matches?.("label")) return;
		let t = this.segmentFrom(e);
		if (!t || t.disabled || this.isDisabled) t?.href && e.preventDefault();
		else if (t.href) {
			if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
			this.pick(t), u(t, e);
		} else t.focus(), this.pick(t);
	};
	onKeydown = (e) => {
		let t = this.segmentFrom(e);
		if (!t || this.isDisabled || this.linkMode) return;
		if (e.key === " ") {
			e.preventDefault(), this.pick(t);
			return;
		}
		let o = this.matches(":dir(rtl)"), _ = e.key === "ArrowDown" || e.key === (o ? "ArrowLeft" : "ArrowRight") ? 1 : e.key === "ArrowUp" || e.key === (o ? "ArrowRight" : "ArrowLeft") ? -1 : 0;
		if (!_) return;
		e.preventDefault();
		let i = this.segments.filter((e) => !e.disabled);
		if (!i.length) return;
		let c = i[(i.indexOf(t) + _ + i.length) % i.length];
		for (let e of this.segments) e.setGroupState({
			radio: !0,
			tabStop: e === c,
			disabled: !1
		});
		c.focus(), this.pick(c);
	};
	render() {
		let e = this.validationText, t = i`<span class="thumb" part="thumb"></span>
        <slot></slot>`;
		return i`<div @click=${(e) => e.target.matches?.("label") && this.focus()}>${m({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: e,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "control",
			control: i`<div class="group ${this.nowrap ? "bk-edges" : ""} ${this.invalid ? "has-error" : ""}" part="group" id="control">
        ${this.nowrap ? i`<div class="row bk-edges-viewport">${t}</div>${n("inline")}` : t}
      </div>`
		})}</div>`;
	}
};
p("bk-segmented", S);
export { S as BkSegmented };
