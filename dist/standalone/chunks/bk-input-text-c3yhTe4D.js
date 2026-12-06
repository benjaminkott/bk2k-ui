import { a as e, n as t, u as n } from "./lit-D8x-qXgH.js";
import { t as r } from "./if-defined-z_20pBRr.js";
import { t as i } from "./live-CgLyfc6z.js";
import { t as a } from "./style-map-BMvn17E7.js";
import { t as o } from "./define-BITyXiYW.js";
import { c as s, l as c } from "./i18n-BpRq73k0.js";
import { t as l } from "./events-DQ4e9cPN.js";
import { t as u } from "./text-field-DYYrevR9.js";
import { g as d, t as f } from "./shortcuts-_aroPqpg.js";
import "./bk-icon-C0Y8lFVd.js";
import { r as p } from "./submit-BjBGB8OW.js";
import "./search-Cm9mOqRy.js";
import "./visibility-DFNni3bx.js";
import "./visibility-off-urFZQ4oB.js";
// dist/i18n/parts/load/internal/counter.js
c("en", "internal/counter", {
	characterCount: "{count} / {max}",
	characterCountLabel: ({ max: e }) => e === "" ? {
		one: "{count} character",
		other: "{count} characters"
	} : "{count} of {max} characters",
	charactersLeft: {
		one: "{left} character left",
		other: "{left} characters left"
	}
}), s("internal/counter", { de: () => import("./counter-C1ncZ4cC.js") });
function m(e, t) {
	return t === void 0 || !(t >= 0) ? 0 : e >= t ? 2 : +(e >= Math.ceil(t * .9));
}
var h = class {
	level = 0;
	live = "";
	visible = "";
	label = "";
	update(e, t, n, r = !0) {
		let i = n !== void 0 && n >= 0 ? n : void 0, a = new Intl.NumberFormat(e.locale), o = a.format(t), s = i === void 0 ? "" : a.format(i), c = m(t, i);
		if (this.visible = i === void 0 ? o : e.t("characterCount", {
			count: o,
			max: s
		}), this.label = e.t("characterCountLabel", {
			count: o,
			max: s
		}), c > this.level && r) {
			let n = Math.max(0, i - t);
			this.live = e.t("charactersLeft", {
				count: n,
				left: a.format(n)
			});
		} else (c < this.level || !r) && (this.live = "");
		this.level = c;
	}
}, g = {
	9: /[0-9]/,
	a: /\p{L}/u,
	"*": /\S/u
}, _ = /* @__PURE__ */ new Map();
function v(e) {
	let t = _.get(e);
	if (t) return t;
	t = [];
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		r === "\\" && n + 1 < e.length ? t.push({ fixed: e[++n] }) : g[r] ? t.push({ slot: g[r] }) : t.push({ fixed: r });
	}
	return _.set(e, t), t;
}
function y(e) {
	return v(e).filter((e) => e.slot).length;
}
function b(e) {
	let t = v(e).filter((e) => e.slot);
	return t.length > 0 && t.every((e) => e.slot === g[9]);
}
function x(e, t) {
	let n = v(t), r = [...e], i = "", a = 0;
	for (let e of n) {
		if (a >= r.length) break;
		if (e.fixed !== void 0) r[a] === e.fixed && a++;
		else {
			for (; a < r.length && !e.slot.test(r[a]);) a++;
			a < r.length && (i += r[a++]);
		}
	}
	return i;
}
function S(e, t) {
	let n = v(t), r = [...e], i = "", a = "", o = 0;
	for (let e of n) {
		if (o >= r.length) break;
		e.fixed === void 0 ? (i += a + r[o++], a = "") : a += e.fixed;
	}
	return i;
}
function C(e, t, n) {
	if (n <= 0) return 0;
	let r = v(t), i = [...e], a = 0, o = 0;
	for (let e of r) {
		if (o >= i.length) break;
		if (e.fixed !== void 0) i[o] === e.fixed && o++;
		else if (o++, ++a === n) return i.slice(0, o).join("").length;
	}
	return e.length;
}
// dist/i18n/parts/load/components/bk-input-text.js
c("en", "components/bk-input-text", {
	content: "Content",
	maskIncomplete: "Enter the complete value.",
	showPassword: "Show password"
}), s("components/bk-input-text", { de: () => import("./bk-input-text-DJSfYFJv.js") });
// dist/components/bk-input-text.js
var w = /* @__PURE__ */ new Set([
	"text",
	"email",
	"password",
	"search",
	"url",
	"tel"
]), T = {
	number: "<bk-input-number>",
	date: "<bk-input-date>",
	time: "<bk-input-time>",
	"datetime-local": "<bk-input-date> and <bk-input-time>",
	month: "<bk-input-date>",
	week: "<bk-input-date>",
	color: "<bk-input-color>",
	range: "<bk-input-slider>",
	file: "<bk-input-file>",
	checkbox: "<bk-checkbox>",
	radio: "<bk-radio-group>"
}, E = /* @__PURE__ */ new Set(), D = class o extends u {
	static properties = {
		...u.properties,
		value: {},
		type: {
			reflect: !0,
			useDefault: !0
		},
		placeholder: {},
		readonly: {
			type: Boolean,
			reflect: !0
		},
		multiline: {
			type: Boolean,
			reflect: !0
		},
		mono: {
			type: Boolean,
			reflect: !0
		},
		rows: { type: Number },
		autocomplete: {},
		inputmode: {},
		minlength: { type: Number },
		maxlength: { type: Number },
		pattern: {},
		mask: {},
		enterKeyHint: { attribute: "enterkeyhint" },
		shortcut: {},
		autofocus: { type: Boolean },
		revealLabel: { attribute: "reveal-label" },
		counter: {
			type: Boolean,
			reflect: !0
		},
		autogrow: {
			type: Boolean,
			reflect: !0
		},
		maxRows: {
			type: Number,
			attribute: "max-rows"
		},
		revealed: { state: !0 }
	};
	get leadIcon() {
		return this.icon ?? (this.type === "search" ? "search" : void 0);
	}
	defaultValue = "";
	constructor() {
		super(), this.value = "", this.type = "text", this.readonly = !1, this.multiline = !1, this.mono = !1, this.autofocus = !1, this.enterKeyHint = "", this.counter = !1, this.autogrow = !1, this.revealed = !1;
	}
	static get observedAttributes() {
		return [...super.observedAttributes, "spellcheck"];
	}
	attributeChangedCallback(e, t, n) {
		super.attributeChangedCallback(e, t, n), e === "spellcheck" && this.requestUpdate();
	}
	get spellcheckAttr() {
		let e = this.getAttribute?.("spellcheck");
		return e == null ? this.mono ? "false" : void 0 : e === "false" ? "false" : "true";
	}
	unsubscribeShortcuts;
	connectedCallback() {
		super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? "", this.unsubscribeShortcuts = d(() => {
			this.shortcut && this.requestUpdate();
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.unsubscribeShortcuts?.();
	}
	static styles = [u.styles, n`
    :host { --_bk-text-field-font-size: var(--bk-input-font-size); }
    :host([mono]) :is(input, textarea) { font-family: var(--bk-input-mono-font, var(--bk-font-mono)); font-variant-numeric: tabular-nums; }
    /* Round controls stay round in one line only: a text box with several lines caps its corners. */
    :host([multiline]) .box {
      align-items: flex-start; padding-block: var(--bk-space-2);
      border-radius: var(--bk-field-multiline-radius, min(var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md))), var(--bk-radius-lg)));
    }
    textarea { resize: vertical; min-height: var(--bk-input-textarea-min-height, 5lh); line-height: var(--bk-line-height-body); }
    /* Unstyled browser UI: the clear and reveal buttons replace it. */
    input::-webkit-search-cancel-button, input::-webkit-search-decoration { appearance: none; display: none; }
    input::-ms-clear, input::-ms-reveal { display: none; }
    :host([autogrow]) textarea {
      field-sizing: content; resize: none; overflow-y: auto;
      min-height: var(--bk-input-textarea-min-height, calc(var(--_bk-input-text-rows) * 1lh)); max-height: calc(var(--_bk-input-text-max-rows) * 1lh);
    }
    .affix { color: var(--bk-input-affix-color, var(--bk-field-affix-color, var(--bk-text-muted))); }
    .action {
      --_bk-interactive-hover: var(--bk-input-button-hover-bg, var(--bk-field-button-hover-bg, var(--bk-hover)));
      --_bk-interactive-pressed: var(--bk-input-button-pressed-bg, var(--bk-field-button-pressed-bg, var(--bk-pressed)));
      --_bk-text-field-size: var(--bk-input-button-size, var(--bk-field-button-size, var(--_bk-control-box-button-size)));
      border-radius: var(--bk-input-button-radius, var(--bk-field-button-radius, var(--_bk-control-box-button-radius)));
      color: var(--bk-input-button-fg, var(--bk-field-button-fg, var(--bk-text-muted)));
    }
    :host(:not([multiline])) .box:has(.action) { padding-inline-end: var(--_bk-control-box-inset); }
    /* A button in the end slot sits as close to the edge as the clear and reveal buttons. */
    :host { --_bk-input-text-end-pad: var(--bk-field-padding-md, var(--bk-space-3)); }
    :host([size="sm"]) { --_bk-input-text-end-pad: var(--bk-field-padding-sm, var(--bk-space-2)); }
    :host([size="lg"]) { --_bk-input-text-end-pad: var(--bk-field-padding-lg, var(--bk-space-4)); }
    :host(:not([multiline])) .box:not(:has(.action)) ::slotted(bk-button[slot="end"]),
    :host(:not([multiline])) .box:not(:has(.action)) ::slotted(bk-button-copy[slot="end"]) { margin-inline-end: calc(var(--_bk-control-box-inset) - var(--_bk-input-text-end-pad)); }
    .foot-end .warn { color: var(--bk-input-counter-warning-color, var(--bk-warning-text)); }
    .foot-end .limit { color: var(--bk-input-counter-limit-color, var(--bk-danger-text)); }
    .foot-end { color: var(--bk-input-counter-color, var(--bk-field-hint-color, var(--bk-text-muted))); font-variant-numeric: tabular-nums; }
    @media (forced-colors: active) { .action { color: ButtonText; } .action:disabled { color: GrayText; } }
  `];
	get control() {
		return this.renderRoot?.querySelector("input, textarea") ?? null;
	}
	formValue() {
		return this.value;
	}
	get formattedValue() {
		return this.mask ? S(this.value, this.mask) : this.value;
	}
	get maskInputmode() {
		return this.mask && b(this.mask) ? "numeric" : void 0;
	}
	computeValidity() {
		let e = super.computeValidity();
		return this.mask && this.value && [...this.value].length < y(this.mask) && !e.flags.patternMismatch ? {
			flags: {
				...e.flags,
				patternMismatch: !0
			},
			message: this.i18n.t("maskIncomplete")
		} : e;
	}
	resetValue() {
		this.value = this.defaultValue, this.revealed = !1;
	}
	restoreValue(e) {
		this.value = e;
	}
	get filled() {
		return !!this.value;
	}
	get changeable() {
		return super.changeable && !this.readonly;
	}
	get showAffixes() {
		return !this.multiline;
	}
	emptyValue() {
		this.value = "";
		let e = this.native;
		e && (e.value = ""), this.growFallback();
	}
	get nativeType() {
		return w.has(this.type) ? this.type : "text";
	}
	counterState = new h();
	willUpdate(e) {
		if (super.willUpdate(e), this.counter && this.counterState.update(this.i18n, this.value.length, this.maxlength, this.hasUpdated), this.mask && (e.has("value") || e.has("mask"))) {
			let e = x(this.value, this.mask);
			e !== this.value && (this.value = e);
		}
		if (e.has("type") && !w.has(this.type) && !E.has(this.type)) {
			E.add(this.type);
			let e = T[this.type];
			console.warn(`<bk-input-text type="${this.type}"> renders as type="text": bk-input-text takes only text types (${[...w].join(", ")}).${e ? ` Use ${e} instead.` : ""}`, this);
		}
	}
	get native() {
		return this.control;
	}
	focus(e) {
		this.native?.focus(e);
	}
	blur() {
		this.native?.blur();
	}
	select() {
		this.native?.select();
	}
	get selectionStart() {
		return this.native?.selectionStart ?? null;
	}
	get selectionEnd() {
		return this.native?.selectionEnd ?? null;
	}
	setSelectionRange(e, t, n) {
		this.native?.setSelectionRange(e, t, n);
	}
	setRangeText(e, t, n, r) {
		let i = this.native;
		i && (t === void 0 ? i.setRangeText(e) : i.setRangeText(e, t, n ?? t, r), this.value = i.value);
	}
	onInput(e) {
		let t = e.target;
		this.mask ? this.applyMask(t) : this.value = t.value, this.growFallback();
	}
	applyMask(e) {
		let t = this.mask, n = e.selectionStart ?? e.value.length, r = [...x(e.value.slice(0, n), t)].length;
		this.value = x(e.value, t);
		let i = S(this.value, t);
		if (e.value !== i) {
			e.value = i;
			try {
				e.setSelectionRange(C(i, t, r), C(i, t, r));
			} catch {}
		}
	}
	growFallback() {
		if (!this.autogrow || !this.multiline || o.fieldSizing) return;
		let e = this.native;
		e && (e.style.height = "auto", e.style.height = `${e.scrollHeight}px`);
	}
	static fieldSizing = typeof CSS < "u" && CSS.supports("field-sizing", "content");
	firstUpdated() {
		this.growFallback();
	}
	toggleReveal() {
		let e = this.native, t = e?.selectionStart ?? null, n = e?.selectionEnd ?? null, r = e?.selectionDirection ?? void 0;
		this.revealed = !this.revealed, this.updateComplete.then(() => {
			e && t !== null && n !== null && e.setSelectionRange(t, n, r);
		});
	}
	onKeydown(e) {
		if (e.key === "Escape" && this.type === "search" && this.value && !this.readonly && !e.isComposing && !e.defaultPrevented) {
			e.preventDefault(), e.stopPropagation(), this.clear();
			return;
		}
		if (e.key !== "Enter" || this.multiline || e.isComposing || e.defaultPrevented) return;
		let t = this.internals.form;
		t && setTimeout(() => p(t));
	}
	onChange() {
		l(this, "change");
	}
	render() {
		let n = this.counter ? this.counterState : void 0, o = this.descriptionIds(n ? "counter" : void 0), s = this.label ? void 0 : this.forwardedName, c = this.type === "password" && !this.multiline, l = c && this.revealed ? "text" : this.nativeType, u = this.autogrow ? {
			"--_bk-input-text-rows": String(this.rows ?? 2),
			"--_bk-input-text-max-rows": this.maxRows ? String(this.maxRows) : "none"
		} : {}, d = this.isDisabled, p = this.showInvalid ? "true" : "false", m = this.shortcut && f(this.shortcut) || void 0, h = this.multiline ? e`<textarea part="input" id="control" .value=${i(this.value)} name=${r(this.name || void 0)}
          placeholder=${r(this.placeholder)} rows=${r(this.rows)} style=${a(u)} ?disabled=${d}
          ?readonly=${this.readonly} ?required=${this.required} ?autofocus=${this.autofocus}
          minlength=${r(this.minlength)} maxlength=${r(this.maxlength)}
          autocomplete=${r(this.autocomplete)} aria-invalid=${p} spellcheck=${r(this.spellcheckAttr)}
          aria-describedby=${r(o)} aria-label=${r(s)} enterkeyhint=${r(this.enterKeyHint || void 0)}
          aria-keyshortcuts=${r(m)} @input=${this.onInput} @change=${this.onChange}></textarea>` : e`<input part="input" id="control" .value=${i(this.formattedValue)} type=${l}
          placeholder=${r(this.placeholder)} ?disabled=${d} ?readonly=${this.readonly}
          ?required=${this.required} ?autofocus=${this.autofocus} minlength=${r(this.minlength)}
          maxlength=${r(this.mask ? void 0 : this.maxlength)} pattern=${r(this.pattern)} autocomplete=${r(this.autocomplete)}
          inputmode=${r(this.inputmode ?? this.maskInputmode)} enterkeyhint=${r(this.enterKeyHint || void 0)} aria-invalid=${p}
          spellcheck=${r(this.spellcheckAttr)} aria-describedby=${r(o)} aria-label=${r(s)} aria-keyshortcuts=${r(m)}
          @input=${this.onInput} @change=${this.onChange} @keydown=${this.onKeydown} />`;
		return this.renderField(e`<div class=${this.boxClass} part="box">
        ${this.renderStart()}
        ${this.renderPrefix()}
        ${h}
        ${this.renderSuffix()}
        ${this.renderClear()}
        ${c ? e`<button class="action interactive reveal" part="reveal-button" type="button"
          aria-label=${this.revealLabel || this.i18n.t("showPassword")} aria-pressed=${this.revealed ? "true" : "false"} ?disabled=${d}
          @pointerdown=${this.keepFocus} @click=${this.toggleReveal}><bk-icon name=${this.revealed ? "visibility-off" : "visibility"}></bk-icon></button>` : t}
        ${this.renderEnd()}
      </div>`, { footEnd: n ? e`<span class=${n.level === 2 ? "limit" : n.level === 1 ? "warn" : ""} part="counter" aria-hidden="true">${n.visible}</span>
        <span class="sr-only" id="counter">${n.label}</span><span class="sr-only" aria-live="polite">${n.live}</span>` : void 0 });
	}
};
o("bk-input-text", D);
export { h as n, D as t };
