import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./hue-B9O5xeaz.js";
import "./../bk-status-dot.js";
import "./../bk-avatar.js";
import "./../bk-skeleton.js";
import "./sheet-CE9Rpu9q.js";
import "./virtual-A2noZjyY.js";
import "./grid-step-BLtfN_eZ.js";
import { at as e, c as t, lt as n, nt as r, q as i } from "./base-BHYrK8c5.js";
import { p, st as o } from "./common-DByvcmBg.js";
import { f, u } from "./parts-wdcVs4U-.js";
import { n as l, t as c } from "./choice-field-CnAhBV7a.js";
import { _, g } from "./state-C5jUTwtS.js";
import { t as a } from "./options-BABcvuou.js";
import { r as m } from "./match-BtieAuj3.js";
import { t as h } from "./results-keys-BBXDbyPc.js";
import "./icons-shared-D12Y9uf9.js";
// dist/internal/late/bk-input-search.js
var s = { "bk-chip": () => import("../bk-chip.js") };
// dist/i18n/parts/en/components/bk-input-search.js
t("en", "components/bk-input-search", {
	clear: "Clear",
	removeItem: "Remove {item}",
	searchFilters: {
		one: "{count} filter",
		other: "{count} filters"
	},
	searchQualifiers: "Qualifiers",
	searchSuggestions: "Suggestions",
	valueRequired: "Enter a value."
});
// dist/components/bk-input-search.js
function d(e) {
	return e.match(/(?:[^\s"]|"[^"]*"?)+/g) ?? [];
}
function v(e) {
	var t;
	return `${e.negated ? "-" : ""}${e.key}:${t = e.value, /[\s"]/.test(t) ? `"${t.replace(/"/g, "")}"` : t}`;
}
var y = "q:", b = "v:", x = new u(s, "bk-chip"), S = class t extends c {
	static properties = {
		...c.properties,
		qualifiers: { attribute: !1 },
		enterKeyHint: { attribute: "enterkeyhint" },
		suggest: { attribute: !1 },
		resultsId: { attribute: "results" },
		tokens: { state: !0 },
		text: { state: !0 },
		results: { state: !0 }
	};
	defaultValue = "";
	visible = [];
	committed = "";
	timer;
	controller;
	asked = "";
	resultsKeys = new h(this);
	constructor() {
		super(), this.qualifiers = [], this.enterKeyHint = "", this.tokens = [], this.text = "", this.results = [];
	}
	static styles = [...l("input-search"), n`
    :host { --_bk-text-field-font-size: var(--bk-input-search-font-size); }
    .box { cursor: text; padding-inline-end: var(--bk-field-padding-md, var(--bk-space-3)); }
    :host([size="sm"]) .box { padding-inline-end: var(--bk-field-padding-sm, var(--bk-space-2)); }
    /* The clear button is as far from the end of the box as from its top, as in bk-input-text. */
    :host .box:has(.action) { padding-inline-end: var(--_bk-control-box-inset); }
    .values { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-input-search-token-gap, var(--bk-space-1)); }
    .box.has-tokens { padding-block: var(--bk-space-1); }
    :host([size="sm"]) .box.has-tokens { padding-block: var(--bk-space-0); }
    /* With tokens that wrap, the lead icon stays on the middle of the first line, not of the whole box.
       The first line is as tall as the box with one line, without its padding and border. */
    .box.has-tokens {
      --_bk-search-line: calc(var(--bk-field-height-md, var(--bk-control-md)) - 2 * var(--bk-space-1) - 2 * var(--bk-field-border-width, var(--bk-border-width)));
    }
    :host([size="sm"]) .box.has-tokens {
      --_bk-search-line: calc(var(--bk-field-height-sm, var(--bk-control-sm)) - 2 * var(--bk-space-0) - 2 * var(--bk-field-border-width, var(--bk-border-width)));
    }
    :host([size="lg"]) .box.has-tokens {
      --_bk-search-line: calc(var(--bk-field-height-lg, var(--bk-control-lg)) - 2 * var(--bk-space-1) - 2 * var(--bk-field-border-width, var(--bk-border-width)));
    }
    .box.has-tokens bk-icon.lead, .box.has-tokens ::slotted(bk-icon[slot="start"]) {
      align-self: flex-start; margin-block-start: calc((var(--_bk-search-line) - var(--bk-field-icon-size, var(--_bk-control-icon))) / 2);
    }
    .tokens { display: contents; }
    bk-chip { max-width: 100%; }
    .has-tokens input { min-width: var(--bk-input-search-input-min-width, 6ch); width: auto; }
    input:disabled { cursor: not-allowed; }
    /* Disabled with chips: the chips keep their text contrast (a dimmed box fails 4.5:1); the sunken fill and the cursor show the state. */
    :host([disabled]) .box.has-tokens { opacity: 1; }
    :host([disabled]) .box.has-tokens input { opacity: var(--bk-disabled-opacity); }
    [role="option"] .label-text, [role="option"] [part="label"] { font-variant-numeric: tabular-nums; }
  `];
	get value() {
		return [...this.tokens.map(v), this.text.trim()].filter(Boolean).join(" ");
	}
	set value(e) {
		let t = this.value, { tokens: n, text: r } = this.parse(e == null ? "" : String(e));
		this.tokens = n, this.text = r, this.requestUpdate("value", t);
	}
	qualifier(e) {
		let t = e.toLowerCase();
		return this.qualifiers.find((e) => e.key.toLowerCase() === t);
	}
	asClause(e) {
		let t = /^(-?)([^\s:"]+):(.+)$/.exec(e), n = t && this.qualifier(t[2]);
		if (!t || !n) return;
		let r = t[3].replace(/^"/, "").replace(/"$/, "");
		return r ? {
			key: n.key,
			value: r,
			negated: t[1] === "-"
		} : void 0;
	}
	parse(e) {
		let t = [], n = [];
		for (let r of d(e)) {
			let e = this.asClause(r);
			e ? t.push(e) : n.push(r);
		}
		return {
			tokens: t,
			text: n.join(" ")
		};
	}
	formValue() {
		return this.value || null;
	}
	resetValue() {
		this.value = this.defaultValue, this.committed = this.value;
	}
	restoreValue(e) {
		this.value = e;
	}
	computeValidity() {
		return this.required && !this.value ? {
			flags: { valueMissing: !0 },
			message: this.i18n.t("valueRequired")
		} : {
			flags: {},
			message: ""
		};
	}
	get filled() {
		return this.tokens.length > 0 || !!this.text;
	}
	emptyValue() {
		this.tokens = [], this.text = "", this.results = [], this.committed = "";
	}
	get leadIcon() {
		return this.icon ?? "search";
	}
	get control() {
		return this.renderRoot?.querySelector("input") ?? null;
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? "", this.committed = this.value;
	}
	disconnectedCallback() {
		super.disconnectedCallback(), clearTimeout(this.timer), this.controller?.abort();
	}
	get rows() {
		return this.visible;
	}
	get popupShown() {
		return this.expanded && this.visible.length > 0;
	}
	get highlighted() {}
	get word() {
		return /\s$/.test(this.text) ? "" : d(this.text).at(-1) ?? "";
	}
	static normalize(e) {
		return (e ?? []).map((e) => typeof e == "string" ? {
			value: e,
			label: e
		} : {
			value: e.value,
			label: e.label ?? e.value
		});
	}
	computeRows() {
		let e = /^(-?)([^\s:"]*)(?::(.*))?$/.exec(this.word);
		if (!e) return [];
		let n = this.i18n.locale;
		if (e[3] !== void 0) {
			let r = this.qualifier(e[2]);
			if (!r) return [];
			let i = e[3].replace(/^"/, "").replace(/"$/, ""), p = [...t.normalize(r.type === "boolean" && !r.values ? ["true", "false"] : r.values), ...this.results.map((e) => ({
				value: e.value,
				label: e.label
			}))];
			return p.filter((e, t) => p.findIndex((t) => t.value === e.value) === t && (!i || m(e.label, i, n) || m(e.value, i, n))).map((e) => ({
				value: `${b}${r.key}\0${e.value}`,
				label: e.label
			}));
		}
		let r = e[2];
		return this.qualifiers.filter((e) => !r || m(e.key, r, n) || !!e.label && m(e.label, r, n)).map((e) => ({
			value: `${y}${e.key}`,
			label: `${e.key}:`,
			description: e.label
		}));
	}
	renderParts() {
		return this.qualifiers?.length ? x.start() : void 0;
	}
	willUpdate(e) {
		if (super.willUpdate(e), e.has("qualifiers") && this.qualifiers.length) {
			let { tokens: e, text: t } = this.parse(this.value);
			e.length !== this.tokens.length && (this.tokens = e, this.text = t, this.committed = this.value);
		}
		this.visible = this.computeRows(), this.activeIndex >= this.visible.length && (this.activeIndex = -1), this.frameRows(e.has("activeIndex") || e.has("expanded") || e.has("text"));
	}
	scheduleSuggest() {
		let e = /^-?([^\s:"]+):(.*)$/.exec(this.word), t = e && this.qualifier(e[1]);
		if (clearTimeout(this.timer), this.controller?.abort(), !this.suggest || !t) {
			this.results.length && (this.results = []), this.asked = "";
			return;
		}
		let n = e[2].replace(/^"/, "").replace(/"$/, ""), r = `${t.key}\0${n}`;
		r !== this.asked && (this.asked = r, this.loading = !0, this.timer = setTimeout(async () => {
			let e = this.controller = new AbortController();
			try {
				let r = await this.suggest(t.key, n, e.signal);
				if (e.signal.aborted) return;
				this.results = (r ?? []).map((e) => typeof e == "string" ? {
					value: e,
					label: e
				} : {
					value: e.value,
					label: e.label ?? e.value
				});
			} catch {
				e.signal.aborted || (this.results = []);
			}
			e.signal.aborted || (this.loading = !1);
		}, 150));
	}
	pickRow(e) {
		let t = this.visible[e];
		if (!t || t.disabled) return;
		let n = this.word, r = this.text.slice(0, this.text.length - n.length), i = n.startsWith("-");
		if (t.value.startsWith(y)) {
			this.text = `${r}${i ? "-" : ""}${t.value.slice(2)}:`, this.activeIndex = -1, this.expanded = !0, this.scheduleSuggest();
			return;
		}
		let [p, o] = t.value.slice(2).split("\0");
		this.text = r.trimEnd() ? `${r.trimEnd()} ` : "", this.addTokens([{
			key: p,
			value: o,
			negated: i
		}]), this.close();
	}
	addTokens(e) {
		let t = e.filter((e) => !this.tokens.some((t) => v(t) === v(e)));
		t.length && (this.tokens = [...this.tokens, ...t]), this.commit();
	}
	extractTokens() {
		let e = [], t = [];
		for (let n of d(this.text)) {
			let r = this.asClause(n);
			r ? t.push(r) : e.push(n);
		}
		if (!t.length) return !1;
		let n = /\s$/.test(this.text) && e.length > 0;
		return this.text = e.join(" ") + (n ? " " : ""), this.addTokens(t), !0;
	}
	removeToken(e) {
		this.changeable && (this.tokens = this.tokens.filter((t, n) => n !== e), g(this, "input"), this.commit());
	}
	commit() {
		this.value !== this.committed && (this.committed = this.value, g(this, "change"));
	}
	runSearch() {
		this.extractTokens();
		let e = {
			query: this.value,
			clauses: [...this.tokens],
			text: this.text.trim()
		};
		this.commit();
		let t = _(this, "search", e, !0), n = this.internals.form;
		t && n && setTimeout(() => p(n));
	}
	onInput(e) {
		this.text = e.target.value, /\s$/.test(this.text) && (this.text.match(/"/g)?.length ?? 0) % 2 == 0 && this.extractTokens(), this.expanded = !!this.word, this.activeIndex = -1, this.scheduleSuggest();
	}
	open(e) {
		this.changeable && (this.expanded = !0, this.visible = this.computeRows(), this.activeIndex = a(this.visible, e));
	}
	onKeydown(e) {
		if (this.changeable && !e.isComposing && (this.popupShown || !this.resultsKeys.enter(e))) switch (e.key) {
			case "ArrowDown":
			case "ArrowUp":
				this.expanded ? this.listKey(e, !1) : (e.preventDefault(), this.open(e.key === "ArrowDown" ? 1 : -1));
				return;
			case "PageDown":
			case "PageUp":
				this.listKey(e, !1);
				return;
			case "Enter":
				e.preventDefault(), this.popupShown && this.activeIndex >= 0 ? this.pickRow(this.activeIndex) : (this.close(), this.runSearch());
				return;
			case "Backspace": {
				let t = e.target;
				if (this.text === "" && t.selectionStart === 0 && this.tokens.length) {
					e.preventDefault();
					let t = this.tokens.at(-1);
					this.tokens = this.tokens.slice(0, -1), this.text = v(t), g(this, "input"), this.commit(), this.close();
				}
				return;
			}
			case "Escape": this.escape(e);
		}
	}
	onFocusOut(e) {
		this.focusLeft(e) && (this.close(), this.extractTokens(), this.commit());
	}
	onBoxClick(e) {
		this.changeable && (e.composedPath().some((e) => e instanceof Element && (e.localName === "bk-chip" || e.classList.contains("clear") || e.parentElement === this && e.slot === "end")) || this.control?.focus());
	}
	onTokenRemove(e, t) {
		e.stopPropagation(), this.removeToken(t), this.control?.focus();
	}
	render() {
		let t = this.tokens.length > 0, n = this.i18n.t("searchFilters", { count: this.tokens.length }), i = this.descriptionIds(t ? "count" : void 0), p = `${this.key}-list`, u = this.label ? void 0 : this.forwardedName, l = this.popupShown, c = this.changeable;
		return e`<div class="field-root" @focusout=${this.onFocusOut}>
      ${this.renderField(e`<div class="${this.boxClass}${t ? " has-tokens" : ""}${l ? " open" : ""}" part="box" @click=${this.onBoxClick}>
          ${this.renderStart()}
          <div class="values">
            <span class="tokens">${this.tokens.map((t, n) => e`<bk-chip part="token" size=${this.size} ?removable=${c}
              remove-label=${this.i18n.t("removeItem", { item: v(t) })} @remove=${(e) => this.onTokenRemove(e, n)}>${v(t)}</bk-chip>`)}</span>
            <input part="input" id="control" type="search" role="combobox" autocomplete="off" autocapitalize="off" spellcheck="false"
              enterkeyhint=${this.enterKeyHint || "search"} .value=${f(this.text)} placeholder=${o(t ? void 0 : this.placeholder)}
              ?disabled=${this.isDisabled}
              aria-autocomplete="list" aria-expanded=${l ? "true" : "false"} aria-controls=${p}
              aria-activedescendant=${o(this.activeId)} aria-label=${o(u)}
              aria-describedby=${o(i)} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${this.showInvalid ? "true" : "false"}
              @input=${this.onInput} @change=${(e) => e.stopPropagation()} @keydown=${this.onKeydown} />
          </div>
          ${this.renderClear()}
          ${this.renderEnd()}
        </div>`)}
      <div popover="manual" part="popup" @toggle=${this.onPopupToggle} @mousedown=${(e) => e.preventDefault()}>
        <div role="listbox" part="listbox" id=${p} aria-label=${this.word.includes(":") ? this.i18n.t("searchSuggestions") : this.i18n.t("searchQualifiers")}
            aria-busy=${this.loading ? "true" : r}>
          ${this.renderRows()}
        </div>
      </div>
      <div class="sr-only" id="count" role="status">${t ? n : ""}</div>
      <slot></slot>
    </div>`;
	}
};
i("bk-input-search", S);
export { v as n, S as t };
