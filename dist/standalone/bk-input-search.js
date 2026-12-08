import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-BWELZlCh.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./chunks/style-map-BMvn17E7.js";
import "./chunks/styles-3vLLuSM_.js";
import "./chunks/tokens-oFJsUuMP.js";
import "./chunks/host-vars-DTKbhBPu.js";
import "./chunks/slots-DualW99_.js";
import "./chunks/hue-vLbNdAEl.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/info-DxwIeCXS.js";
import "./chunks/warning-BxRrPipZ.js";
import "./bk-status-dot.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/image-t401521J.js";
import "./chunks/person-DE-elrsL.js";
import "./chunks/remove-3A4Fpn3J.js";
import "./chunks/schedule-DyvwyPft.js";
import "./bk-avatar.js";
import "./chunks/loading-B37QBUkv.js";
import "./bk-skeleton.js";
import "./chunks/description-DXoJ8atg.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/sheet-BFSt2x3d.js";
import "./chunks/field-DkBkSgJI.js";
import "./chunks/form-control-BDxAaLxz.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/text-field-CrNW17I2.js";
import "./chunks/scroll-CB6-StUs.js";
import "./chunks/virtual-BnA2BXgu.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/late-BHe9NkKA.js";
import "./chunks/shortcuts-D7-yA44n.js";
import "./chunks/clipboard-kC6D0p-w.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/undo-BqrhmdQf.js";
import { a as e, n as t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/if-defined-z_20pBRr.js";
import { t as i } from "./chunks/live-CgLyfc6z.js";
import { n as a, t as o } from "./chunks/choice-field-BxsbdkXG.js";
import { t as s } from "./chunks/define-CbD8c8_C.js";
import { n as c, t as l } from "./chunks/events-CslF_ewR.js";
import { t as u } from "./chunks/options-BeM3iZQR.js";
import "./bk-chip.js";
import "./chunks/bk-icon-CebgjnQr.js";
import "./bk-spinner.js";
import { r as d } from "./chunks/match-LFjjftW5.js";
import { r as f } from "./chunks/submit-BjBGB8OW.js";
import "./chunks/search-Cm9mOqRy.js";
import { c as p, l as m } from "./chunks/i18n-C25ICsGB.js";
// dist/i18n/parts/load/components/bk-input-search.js
m("en", "components/bk-input-search", {
	clear: "Clear",
	removeItem: "Remove {item}",
	searchFilters: {
		one: "{count} filter",
		other: "{count} filters"
	},
	searchQualifiers: "Qualifiers",
	searchSuggestions: "Suggestions",
	valueRequired: "Enter a value."
}), p("components/bk-input-search", { de: () => import("./chunks/bk-input-search-f9biN01g.js") });
// dist/components/bk-input-search.js
function h(e) {
	return e.match(/(?:[^\s"]|"[^"]*"?)+/g) ?? [];
}
function g(e) {
	return /[\s"]/.test(e) ? `"${e.replace(/"/g, "")}"` : e;
}
function _(e) {
	return `${e.negated ? "-" : ""}${e.key}:${g(e.value)}`;
}
var v = "q:", y = "v:", b = class s extends o {
	static properties = {
		...o.properties,
		qualifiers: { attribute: !1 },
		enterKeyHint: { attribute: "enterkeyhint" },
		suggest: { attribute: !1 },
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
	constructor() {
		super(), this.qualifiers = [], this.enterKeyHint = "", this.tokens = [], this.text = "", this.results = [];
	}
	static styles = [...a("input-search"), n`
    :host { --_bk-text-field-font-size: var(--bk-input-search-font-size); }
    .box { cursor: text; padding-inline-end: var(--bk-field-padding-md, var(--bk-space-3)); }
    :host([size="sm"]) .box { padding-inline-end: var(--bk-field-padding-sm, var(--bk-space-2)); }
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
      align-self: flex-start; margin-block-start: calc((var(--_bk-search-line) - var(--_bk-control-icon)) / 2);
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
		return [...this.tokens.map(_), this.text.trim()].filter(Boolean).join(" ");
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
		for (let r of h(e)) {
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
	get word() {
		return /\s$/.test(this.text) ? "" : h(this.text).at(-1) ?? "";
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
		let t = this.i18n.locale;
		if (e[3] !== void 0) {
			let n = this.qualifier(e[2]);
			if (!n) return [];
			let r = e[3].replace(/^"/, "").replace(/"$/, ""), i = [...s.normalize(n.type === "boolean" && !n.values ? ["true", "false"] : n.values), ...this.results.map((e) => ({
				value: e.value,
				label: e.label
			}))];
			return i.filter((e, n) => i.findIndex((t) => t.value === e.value) === n && (!r || d(e.label, r, t) || d(e.value, r, t))).map((e) => ({
				value: `${y}${n.key}\u0000${e.value}`,
				label: e.label
			}));
		}
		let n = e[2];
		return this.qualifiers.filter((e) => !n || d(e.key, n, t) || !!e.label && d(e.label, n, t)).map((e) => ({
			value: `${v}${e.key}`,
			label: `${e.key}:`,
			description: e.label
		}));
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
		let n = e[2].replace(/^"/, "").replace(/"$/, ""), r = `${t.key}\u0000${n}`;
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
		if (t.value.startsWith(v)) {
			this.text = `${r}${i ? "-" : ""}${t.value.slice(2)}:`, this.activeIndex = -1, this.expanded = !0, this.scheduleSuggest();
			return;
		}
		let [a, o] = t.value.slice(2).split("\0");
		this.text = r.trimEnd() ? `${r.trimEnd()} ` : "", this.addTokens([{
			key: a,
			value: o,
			negated: i
		}]), this.close();
	}
	addTokens(e) {
		let t = e.filter((e) => !this.tokens.some((t) => _(t) === _(e)));
		t.length && (this.tokens = [...this.tokens, ...t]), this.commit();
	}
	extractTokens() {
		let e = [], t = [];
		for (let n of h(this.text)) {
			let r = this.asClause(n);
			r ? t.push(r) : e.push(n);
		}
		if (!t.length) return !1;
		let n = /\s$/.test(this.text) && e.length > 0;
		return this.text = e.join(" ") + (n ? " " : ""), this.addTokens(t), !0;
	}
	removeToken(e) {
		this.changeable && (this.tokens = this.tokens.filter((t, n) => n !== e), l(this, "input"), this.commit());
	}
	commit() {
		this.value !== this.committed && (this.committed = this.value, l(this, "change"));
	}
	runSearch() {
		this.extractTokens();
		let e = {
			query: this.value,
			clauses: [...this.tokens],
			text: this.text.trim()
		};
		this.commit();
		let t = c(this, "search", e, !0), n = this.internals.form;
		t && n && setTimeout(() => f(n));
	}
	onInput(e) {
		this.text = e.target.value, /\s$/.test(this.text) && (this.text.match(/"/g)?.length ?? 0) % 2 == 0 && this.extractTokens(), this.expanded = !!this.word, this.activeIndex = -1, this.scheduleSuggest();
	}
	open(e) {
		this.changeable && (this.expanded = !0, this.visible = this.computeRows(), this.activeIndex = u(this.visible, e));
	}
	onKeydown(e) {
		if (this.changeable && !e.isComposing) switch (e.key) {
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
					this.tokens = this.tokens.slice(0, -1), this.text = _(t), l(this, "input"), this.commit(), this.close();
				}
				return;
			}
			case "Escape":
				this.escape(e);
				return;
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
		let n = this.tokens.length > 0, a = this.i18n.t("searchFilters", { count: this.tokens.length }), o = this.descriptionIds(n ? "count" : void 0), s = `${this.key}-list`, c = this.label ? void 0 : this.forwardedName, l = this.popupShown, u = this.changeable;
		return e`<div class="field-root" @focusout=${this.onFocusOut}>
      ${this.renderField(e`<div class="${this.boxClass}${n ? " has-tokens" : ""}${l ? " open" : ""}" part="box" @click=${this.onBoxClick}>
          ${this.renderStart()}
          <div class="values">
            <span class="tokens">${this.tokens.map((t, n) => e`<bk-chip part="token" size=${this.size} ?removable=${u}
              remove-label=${this.i18n.t("removeItem", { item: _(t) })} @remove=${(e) => this.onTokenRemove(e, n)}>${_(t)}</bk-chip>`)}</span>
            <input part="input" id="control" type="search" role="combobox" autocomplete="off" autocapitalize="off" spellcheck="false"
              enterkeyhint=${this.enterKeyHint || "search"} .value=${i(this.text)} placeholder=${r(n ? void 0 : this.placeholder)}
              ?disabled=${this.isDisabled}
              aria-autocomplete="list" aria-expanded=${l ? "true" : "false"} aria-controls=${s}
              aria-activedescendant=${r(this.activeId)} aria-label=${r(c)}
              aria-describedby=${r(o)} aria-required=${this.required ? "true" : "false"}
              aria-invalid=${this.showInvalid ? "true" : "false"}
              @input=${this.onInput} @change=${(e) => e.stopPropagation()} @keydown=${this.onKeydown} />
          </div>
          ${this.renderClear()}
          ${this.renderEnd()}
        </div>`)}
      <div popover="manual" part="popup" @toggle=${this.onPopupToggle} @mousedown=${(e) => e.preventDefault()}>
        <div role="listbox" part="listbox" id=${s} aria-label=${this.word.includes(":") ? this.i18n.t("searchSuggestions") : this.i18n.t("searchQualifiers")}
            aria-busy=${this.loading ? "true" : t}>
          ${this.renderRows()}
        </div>
      </div>
      <div class="sr-only" id="count" role="status">${n ? a : ""}</div>
      <slot></slot>
    </div>`;
	}
};
s("bk-input-search", b);
export { b as BkInputSearch, _ as clauseText };
