import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./grid-step-BLtfN_eZ.js";
import { K as e, c as t, ct as n, it as r, tt as i } from "./base-BmP-RTiA.js";
import { C, F, M, R, a, m, ot as d, st as h, t as p, y } from "./common-CB91Ehn2.js";
import { f, t as k, u } from "./parts-Ck7O1K0a.js";
import { n as v, r as O, t as b } from "./counter-CNpx149y.js";
import { a as x, i as S, n as l, o, r as T, s, t as D } from "./dictation-OCAuLQpA.js";
import { _, g } from "./state-C5jUTwtS.js";
import { t as A } from "./results-keys-BBXDbyPc.js";
import "./icons-shared-CPoecUeC.js";
// dist/internal/mask.js
var j = {
	9: /[0-9]/,
	a: /\p{L}/u,
	"*": /\S/u
}, E = /* @__PURE__ */ new Map();
function N(e) {
	let t = E.get(e);
	if (t) return t;
	t = [];
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		r === "\\" && n + 1 < e.length ? t.push({ fixed: e[++n] }) : j[r] ? t.push({ slot: j[r] }) : t.push({ fixed: r });
	}
	return E.set(e, t), t;
}
function P(e, t) {
	let n = N(t), r = [...e], i = "", C = 0;
	for (let e of n) {
		if (C >= r.length) break;
		if (e.fixed !== void 0) r[C] === e.fixed && C++;
		else {
			for (; C < r.length && !e.slot.test(r[C]);) C++;
			C < r.length && (i += r[C++]);
		}
	}
	return i;
}
function w(e, t) {
	let n = N(t), r = [...e], i = "", C = "", F = 0;
	for (let e of n) {
		if (F >= r.length) break;
		e.fixed === void 0 ? (i += C + r[F++], C = "") : C += e.fixed;
	}
	return i;
}
function I(e, t, n) {
	if (n <= 0) return 0;
	let r = N(t), i = [...e], C = 0, F = 0;
	for (let e of r) {
		if (F >= i.length) break;
		if (e.fixed !== void 0) i[F] === e.fixed && F++;
		else if (F++, ++C === n) return i.slice(0, F).join("").length;
	}
	return e.length;
}
// dist/internal/late/bk-input-text.js
var L = { "bk-spinner": () => import("../bk-spinner.js") };
// dist/i18n/parts/en/components/bk-input-text.js
t("en", "components/bk-input-text", {
	content: "Content",
	dictate: "Dictate",
	maskIncomplete: "Enter the complete value.",
	showPassword: "Show password"
});
// dist/components/bk-input-text.js
var c = new u(L, "bk-spinner"), z = 48, B = 0, V = /* @__PURE__ */ new Set([
	"text",
	"email",
	"password",
	"search",
	"url",
	"tel"
]), H = {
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
}, U = /* @__PURE__ */ new Set(), W = class e extends k {
	static properties = {
		...k.properties,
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
		resultsId: { attribute: "results" },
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
		dictation: { reflect: !0 },
		levels: {
			attribute: !1,
			hasChanged: a
		},
		dictateLabel: { attribute: "dictate-label" },
		dictateStopLabel: { attribute: "dictate-stop-label" },
		revealed: { state: !0 }
	};
	get leadIcon() {
		return this.icon ?? (this.type === "search" ? "search" : void 0);
	}
	defaultValue = "";
	constructor() {
		super(), this.value = "", this.type = "text", this.readonly = !1, this.multiline = !1, this.mono = !1, this.autofocus = !1, this.enterKeyHint = "", this.counter = !1, this.autogrow = !1, this.levels = [], this.revealed = !1;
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
		super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? "", this.unsubscribeShortcuts = R(() => {
			this.shortcut && (this.bindShortcut(), this.requestUpdate());
		}), this.bindShortcut();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.unsubscribeShortcuts?.(), this.bindShortcut();
	}
	updated(e) {
		super.updated(e), e.has("shortcut") && this.bindShortcut(), e.has("dictation") && this.dictation === "recording" && (D(this.i18n), x(this.native));
	}
	async settling() {
		this.dictation && await c.start();
	}
	boundShortcut = "";
	unbindShortcut;
	ownShortcutId = `bk-input-text-shortcut-${++B}`;
	bindShortcut() {
		let e = this.isConnected ? this.shortcut?.trim() ?? "" : "", t = !!e && !!C(e), n = e ? `${t ? "id" : "keys"}:${e}` : "";
		if (n === this.boundShortcut || (this.unbindShortcut?.(), this.unbindShortcut = void 0, this.boundShortcut = n, !e)) return;
		let r = t ? e : this.ownShortcutId, i = t ? void 0 : F([{
			id: r,
			keys: e,
			label: this.label || e,
			hidden: !0
		}]), R = M(r, this.onShortcut);
		this.unbindShortcut = () => {
			R(), i?.();
		};
	}
	onShortcut = () => {
		if (this.disabled || !this.checkVisibility()) return !1;
		this.focus();
	};
	static styles = [
		k.styles,
		v,
		o,
		n`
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
    /* The buttons of a field with several lines stay on the first line, also a button in the end slot: each one has its centre on the centre of the line. */
    :host([multiline]) .action, :host([multiline]) .waveform,
    :host([multiline]) ::slotted(:is(bk-button, bk-button-copy)[slot="end"]) {
      font-size: max(var(--_bk-text-field-fs), var(--bk-field-font-min, 0px)); line-height: var(--bk-line-height-body);
      /* Whole pixels: the two margins are the difference to the line, so a button adds no height to the box. */
      --_bk-input-text-rise: round(down, calc((1lh - var(--_bk-input-text-tool)) / 2), 1px);
      margin-block: var(--_bk-input-text-rise) calc(1lh - var(--_bk-input-text-tool) - var(--_bk-input-text-rise));
    }
    .action { --_bk-input-text-tool: var(--_bk-text-field-size); }
    /* A button in the end slot has the size, the corner and the icon of the buttons of the field, for each size of its own. */
    :host([multiline]) .box { --_bk-input-text-icon: var(--_bk-control-icon); }
    :host([multiline]) ::slotted(:is(bk-button, bk-button-copy)[slot="end"]) {
      --_bk-input-text-tool: var(--bk-input-button-size, var(--bk-field-button-size, var(--_bk-control-box-button-size)));
      --bk-button-height-sm: var(--_bk-input-text-tool); --bk-button-height-md: var(--_bk-input-text-tool); --bk-button-height-lg: var(--_bk-input-text-tool);
      --bk-button-radius: var(--bk-input-button-radius, var(--bk-field-button-radius, var(--_bk-control-box-button-radius)));
      --bk-button-icon-size: var(--_bk-input-text-icon);
      flex: none;
    }
    /* The last button is as far from the end of the box as from its top. */
    :host([multiline]) ::slotted(:is(bk-button, bk-button-copy):nth-last-child(1 of [slot="end"]:not([hidden]))),
    :host([multiline]) .box:not(.has-end) .action:last-of-type { margin-inline-end: calc(var(--bk-space-2) + var(--_bk-input-text-rise) - var(--_bk-input-text-end-pad)); }
    .dictate.active {
      --_bk-interactive-bg: var(--bk-input-dictate-active-bg, var(--bk-neutral-soft));
      color: var(--bk-input-dictate-active-fg, var(--bk-text));
    }
    /* The button waits: it keeps the focus and shows the pulse line at full strength. */
    .dictate[aria-busy="true"] { opacity: 1; cursor: progress; }
    .dictate bk-spinner { --bk-spinner-size: var(--_bk-control-icon); }
    .dictate bk-spinner:not(:defined) { display: none; }
    /* The text is not final. It keeps its width: with less room, the waveform gets narrower first. */
    .recording :is(input, textarea) {
      flex-basis: var(--bk-input-dictation-text-width, var(--bk-width-sm));
      font-style: italic; color: var(--bk-input-dictation-fg, var(--bk-text-muted));
    }
    .waveform {
      --_bk-dictation-waveform-gap: var(--bk-input-waveform-gap, var(--bk-space-1));
      --_bk-dictation-waveform-fg: var(--bk-input-waveform-fg, var(--bk-text-muted));
      --_bk-input-text-tool: var(--bk-input-button-size, var(--bk-field-button-size, var(--_bk-control-box-button-size)));
      flex: 0 999 var(--bk-input-waveform-width, var(--bk-space-16)); height: var(--_bk-input-text-tool);
    }
    @media (forced-colors: active) {
      .action { color: ButtonText; } .action:disabled { color: GrayText; }
      .dictate.active { color: ButtonText; }
    }
  `
	];
	get control() {
		return this.renderRoot?.querySelector("input, textarea") ?? null;
	}
	formValue() {
		return this.value;
	}
	get formattedValue() {
		return this.mask ? w(this.value, this.mask) : this.value;
	}
	get maskInputmode() {
		return this.mask && function(e) {
			let t = N(e).filter((e) => e.slot);
			return t.length > 0 && t.every((e) => e.slot === j[9]);
		}(this.mask) ? "numeric" : void 0;
	}
	computeValidity() {
		let e = super.computeValidity();
		return this.mask && this.value && [...this.value].length < function(e) {
			return N(e).filter((e) => e.slot).length;
		}(this.mask) && !e.flags.patternMismatch ? {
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
		return V.has(this.type) ? this.type : "text";
	}
	counterState = new b();
	resultsKeys = new A(this);
	dictationLoader = new d(this);
	get dictationBusy() {
		return this.dictation === "starting" || this.dictation === "finishing";
	}
	onDictate() {
		!this.dictationBusy && this.changeable && (_(this, "dictate", { active: !T(this.dictation) }), this.focus());
	}
	willUpdate(e) {
		super.willUpdate(e), this.dictation && c.start(), e.has("dictation") && this.dictationLoader.set(this.dictationBusy);
		let t = e.has("dictation") ? e.get("dictation") : this.dictation;
		if (e.has("value") && (T(t) || T(this.dictation)) && S(this.native, this.formattedValue, this.updateComplete, !T(t)), this.counter && this.counterState.update(this.i18n, this.value.length, this.maxlength, this.hasUpdated), this.mask && (e.has("value") || e.has("mask"))) {
			let e = P(this.value, this.mask);
			e !== this.value && (this.value = e);
		}
		if (e.has("type") && !V.has(this.type) && !U.has(this.type)) {
			U.add(this.type);
			let e = H[this.type];
			console.warn(`<bk-input-text type="${this.type}"> renders as type="text": bk-input-text takes only text types (${[...V].join(", ")}).${e ? ` Use ${e} instead.` : ""}`, this);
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
		let t = this.mask, n = e.selectionStart ?? e.value.length, r = [...P(e.value.slice(0, n), t)].length;
		this.value = P(e.value, t);
		let i = w(this.value, t);
		if (e.value !== i) {
			e.value = i;
			try {
				e.setSelectionRange(I(i, t, r), I(i, t, r));
			} catch {}
		}
	}
	growFallback() {
		if (!this.autogrow || !this.multiline || e.fieldSizing) return;
		let t = this.native;
		t && (t.style.height = "auto", t.style.height = `${t.scrollHeight}px`);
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
		this.resultsKeys.enter(e) || (e.key === "Escape" && this.type === "search" && this.value && !this.readonly && !e.isComposing && !e.defaultPrevented ? (e.preventDefault(), e.stopPropagation(), this.clear()) : e.key !== "Enter" || this.multiline || e.isComposing || e.defaultPrevented || m(e, this.internals.form));
	}
	onChange() {
		g(this, "change");
	}
	renderDictation() {
		if (!this.dictation) return i;
		let e = T(this.dictation), t = this.dictationBusy, n = l(this.i18n, this.dictation, this.dictateLabel, this.dictateStopLabel);
		return r`${e ? s(this.levels, z) : i}
      <button class="action interactive dictate ${e ? "filled active" : ""}" part="dictate-button" type="button" aria-label=${n} title=${n}
        ?disabled=${!this.changeable} aria-disabled=${h(t ? "true" : void 0)} aria-busy=${h(t ? "true" : void 0)}
        @pointerdown=${this.keepFocus} @click=${this.onDictate}>${this.dictationLoader.visible ? r`<bk-spinner variant="pulse"></bk-spinner>` : r`<bk-icon name=${e ? "stop" : "mic"}></bk-icon>`}</button>`;
	}
	render() {
		let e = this.counter ? this.counterState : void 0, t = this.descriptionIds(e ? "counter" : void 0), n = this.label ? void 0 : this.forwardedName, C = this.type === "password" && !this.multiline, F = C && this.revealed ? "text" : this.nativeType, M = this.autogrow ? {
			"--_bk-input-text-rows": String(this.rows ?? 2),
			"--_bk-input-text-max-rows": this.maxRows ? String(this.maxRows) : "none"
		} : {}, R = this.isDisabled, a = this.showInvalid ? "true" : "false", m = this.shortcut && y(this.shortcut) || void 0, d = this.multiline ? r`<textarea part="input" id="control" .value=${f(this.value)} name=${h(this.name || void 0)}
          placeholder=${h(this.placeholder)} rows=${h(this.rows)} style=${p(M)} ?disabled=${R}
          ?readonly=${this.readonly} ?required=${this.required} ?autofocus=${this.autofocus}
          minlength=${h(this.minlength)} maxlength=${h(this.maxlength)}
          autocomplete=${h(this.autocomplete)} aria-invalid=${a} spellcheck=${h(this.spellcheckAttr)}
          aria-describedby=${h(t)} aria-label=${h(n)} enterkeyhint=${h(this.enterKeyHint || void 0)}
          aria-keyshortcuts=${h(m)} @input=${this.onInput} @change=${this.onChange}></textarea>` : r`<input part="input" id="control" .value=${f(this.formattedValue)} type=${F}
          placeholder=${h(this.placeholder)} ?disabled=${R} ?readonly=${this.readonly}
          ?required=${this.required} ?autofocus=${this.autofocus} minlength=${h(this.minlength)}
          maxlength=${h(this.mask ? void 0 : this.maxlength)} pattern=${h(this.pattern)} autocomplete=${h(this.autocomplete)}
          inputmode=${h(this.inputmode ?? this.maskInputmode)} enterkeyhint=${h(this.enterKeyHint || void 0)} aria-invalid=${a}
          spellcheck=${h(this.spellcheckAttr)} aria-describedby=${h(t)} aria-label=${h(n)} aria-keyshortcuts=${h(m)}
          @input=${this.onInput} @change=${this.onChange} @keydown=${this.onKeydown} />`;
		return this.renderField(r`<div class="${this.boxClass}${T(this.dictation) ? " recording" : ""}${this.hasSlotted("end") ? " has-end" : ""}" part="box">
        ${this.renderStart()}
        ${this.renderPrefix()}
        ${d}
        ${this.renderSuffix()}
        ${this.renderClear()}
        ${C ? r`<button class="action interactive reveal" part="reveal-button" type="button"
          aria-label=${this.revealLabel || this.i18n.t("showPassword")} aria-pressed=${this.revealed ? "true" : "false"} ?disabled=${R}
          @pointerdown=${this.keepFocus} @click=${this.toggleReveal}><bk-icon name=${this.revealed ? "visibility-off" : "visibility"}></bk-icon></button>` : i}
        ${this.renderDictation()}
        ${this.renderEnd()}
      </div>`, { footEnd: e ? O(e) : void 0 });
	}
};
e("bk-input-text", W);
export { W as t };
