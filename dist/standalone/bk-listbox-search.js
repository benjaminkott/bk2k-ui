import "./chunks/tokens-B-dk20vn.js";
import "./chunks/slots-BPZzc_Aq.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/host-vars-DdccxEVF.js";
import "./chunks/hue-BGQ_SqsS.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/info-oLiVyFm8.js";
import "./chunks/warning-BcdURHAe.js";
import "./bk-status-dot.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/image-zgX7Vxhn.js";
import "./chunks/person-HLMahhIH.js";
import "./chunks/remove-DYF_4AwL.js";
import "./chunks/schedule-DXn2cRCi.js";
import "./bk-avatar.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/loading-DJ3qrupp.js";
import "./bk-skeleton.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-D-2u6MTc.js";
import "./bk-spinner.js";
import "./chunks/shortcuts-CDgliryp.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/live-ISisUpQe.js";
import "./chunks/counter-DSXV31aH.js";
import "./chunks/dictation-CEq-RQbu.js";
import "./chunks/late-Czs2vxvw.js";
import "./chunks/grid-step-BLtfN_eZ.js";
import "./chunks/results-keys-BBXDbyPc.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/text-field-CxZr2V37.js";
import "./chunks/mic-CA-L195M.js";
import "./chunks/search-JvoKTUkt.js";
import "./chunks/stop-CkBF7AT2.js";
import "./chunks/visibility-BCKLCZoa.js";
import "./chunks/visibility-off-qyusA7Pv.js";
import "./chunks/typeahead-CTUSPo-a.js";
import "./chunks/virtual-BfyoFUao.js";
import "./chunks/scroll-hck0Kpe9.js";
import { a as e, n, u } from "./chunks/lit-CE6ENMV5.js";
import { c, t } from "./chunks/i18n-B_REup1t.js";
import { t as a } from "./chunks/same-data-Cn9XjJGn.js";
import { t as o } from "./chunks/announcer-ChnNRclB.js";
import { t as s } from "./chunks/define-DGRS8iyw.js";
import { t as r } from "./chunks/events-CslF_ewR.js";
import { t as l } from "./chunks/form-control-6Z_JN_KC.js";
import { i } from "./chunks/options-wMAaBD6z.js";
import { t as d } from "./chunks/styles-BzahBZEO.js";
import "./bk-button.js";
import { n as f } from "./chunks/match-DS3rgT72.js";
import "./chunks/bk-input-text-uAXsV6_p.js";
import "./bk-listbox.js";
// dist/i18n/parts/en/components/bk-listbox-search.js
c("en", "components/bk-listbox-search", {
	listSearchApply: "Apply",
	listSearchLabel: "Search",
	listSearchNone: "No options found",
	listSearchPlaceholder: "Search",
	listSearchReset: "Reset",
	listSearchResults: {
		one: "{count} option",
		other: "{count} options"
	},
	options: "Options",
	selectRequired: "Select an item in the list.",
	selectedCount: "{count} selected"
});
// dist/components/bk-listbox-search.js
var p = class extends l {
	static properties = {
		...l.properties,
		label: {},
		options: {
			attribute: !1,
			hasChanged: a
		},
		values: {
			attribute: !1,
			hasChanged: a
		},
		size: {
			reflect: !0,
			useDefault: !0
		},
		pinSelected: {
			type: Boolean,
			reflect: !0,
			attribute: "pin-selected"
		},
		placeholder: {},
		resetLabel: { attribute: "reset-label" },
		applyLabel: { attribute: "apply-label" },
		query: { state: !0 },
		childOptions: {
			state: !0,
			hasChanged: a
		}
	};
	i18n = new t(this);
	defaultValues = null;
	matched = [];
	shown = [];
	lastAnnounced = "";
	constructor() {
		super(), this.label = "", this.options = [], this.values = [], this.size = "md", this.pinSelected = !1, this.placeholder = "", this.resetLabel = "", this.applyLabel = "", this.query = "", this.childOptions = [];
	}
	get allOptions() {
		return this.childOptions.length ? this.childOptions : this.options;
	}
	focus(e) {
		this.renderRoot.querySelector("bk-input-text")?.focus(e);
	}
	get control() {
		return this.renderRoot?.querySelector("bk-listbox") ?? null;
	}
	formValue() {
		if (!this.name || !this.values.length) return null;
		let e = new FormData();
		for (let n of this.values) e.append(this.name, n);
		return e;
	}
	formState() {
		return this.values.length ? JSON.stringify(this.values) : void 0;
	}
	resetValue() {
		this.values = [...this.defaultValues ?? []];
	}
	restoreValue(e) {
		try {
			let n = JSON.parse(e);
			Array.isArray(n) && (this.values = n.map(String));
		} catch {}
	}
	computeValidity() {
		return this.required && !this.values.length ? {
			flags: { valueMissing: !0 },
			message: this.i18n.t("selectRequired")
		} : {
			flags: {},
			message: ""
		};
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValues ??= [...this.values];
	}
	static styles = [d, u`
    :host { display: flex; flex-direction: column; gap: var(--bk-listbox-search-gap, var(--bk-space-2)); min-width: 0; }
    bk-listbox { --bk-listbox-max-height: var(--bk-listbox-search-max-height, var(--bk-popup-height-md)); overflow-y: auto; max-height: var(--bk-listbox-max-height); }
    .footer { display: flex; align-items: center; flex-wrap: wrap; gap: var(--bk-space-cluster); }
    .count { flex: 1; min-width: 0; color: var(--bk-listbox-search-count-fg, var(--bk-text-muted)); font-size: var(--bk-type-small); }
    .empty { padding: var(--bk-row-pad) var(--bk-row-pad-inline); color: var(--bk-text-muted); font-size: var(--bk-type-small); }
    .empty[hidden], bk-listbox[hidden] { display: none; }
  `];
	willUpdate(e) {
		if (e.has("options") || e.has("childOptions") || e.has("query") || e.has("values") || e.has("pinSelected")) {
			let e = this.query.trim(), n = this.i18n.locale, u = this.allOptions, c = e ? u.filter((u) => f(u.label, e, n) !== null) : u;
			if (this.matched = c, this.pinSelected) {
				let e = new Set(this.values);
				c = [...c.filter((n) => e.has(n.value)), ...c.filter((n) => !e.has(n.value))];
			}
			this.shown = c;
		}
	}
	updated(e) {
		if (super.updated(e), e.has("query") && e.get("query") !== void 0) {
			let e = this.matched.length ? this.i18n.t("listSearchResults", { count: this.matched.length }) : this.i18n.t("listSearchNone");
			(e !== this.lastAnnounced || this.query) && o(e), this.lastAnnounced = e;
		}
	}
	readChildren = () => {
		this.childOptions = i(this);
	};
	onSearch = (e) => {
		e.stopPropagation(), this.query = e.target.value ?? "";
	};
	onList = (e) => {
		e.stopPropagation();
		let n = e.target, u = new Set(this.shown.map((e) => e.value)), c = this.values.filter((e) => !u.has(e)), t = /* @__PURE__ */ new Set([...c, ...n.values.filter((e) => u.has(e))]);
		this.setValues(this.allOptions.map((e) => e.value).filter((e) => t.has(e))), r(this, "input");
	};
	setValues(e) {
		this.values = [...new Set(e)];
	}
	reset = () => {
		this.isDisabled || (this.setValues([]), r(this, "input"), r(this, "change"));
	};
	apply = () => {
		this.isDisabled || r(this, "change");
	};
	onSearchKey = (e) => {
		if (e.key !== "ArrowDown" || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
		let n = this.renderRoot.querySelector("bk-listbox");
		n && this.shown.length && (e.preventDefault(), n.focus());
	};
	onListKey = (e) => {
		if (e.key !== "ArrowUp" || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return;
		let n = e.currentTarget.shadowRoot?.querySelector("[role=listbox]"), u = n?.getAttribute("aria-activedescendant"), c = n?.querySelector("[role=option]:not([aria-disabled=true])");
		u && c?.id !== u || (e.preventDefault(), e.stopPropagation(), this.focus());
	};
	render() {
		let u = this.label || this.i18n.t("listSearchLabel"), c = new Set(this.values), t = this.shown.filter((e) => c.has(e.value)).map((e) => e.value), a = this.values.length;
		return e`<slot @slotchange=${this.readChildren} hidden></slot>
      <bk-input-text part="search" type="search" size=${this.size} aria-label=${u} .value=${this.query} ?disabled=${this.isDisabled}
        placeholder=${this.placeholder || this.i18n.t("listSearchPlaceholder")} autocomplete="off"
        @input=${this.onSearch} @keydown=${this.onSearchKey}></bk-input-text>
      <bk-listbox part="listbox" multiple label=${u} size=${this.size} ?hidden=${!this.shown.length}
        ?disabled=${this.isDisabled} ?required=${this.required} error=${this.invalid ? this.validationText : ""}
        .options=${this.shown} .values=${t} @input=${this.onList} @change=${(e) => e.stopPropagation()}
        @keydown=${this.onListKey}></bk-listbox>
      ${this.shown.length ? n : e`<div class="empty" role="status">${this.i18n.t("listSearchNone")}</div>`}
      <div class="footer" part="footer">
        <span class="count" part="count">${a ? this.i18n.t("selectedCount", { count: a }) : n}</span>
        <bk-button variant="ghost" size="sm" ?disabled=${!a || this.isDisabled} @click=${this.reset}>${this.resetLabel || this.i18n.t("listSearchReset")}</bk-button>
        <bk-button variant="solid" tone="accent" size="sm" ?disabled=${this.isDisabled} @click=${this.apply}>${this.applyLabel || this.i18n.t("listSearchApply")}</bk-button>
      </div>`;
	}
};
s("bk-listbox-search", p);
export { p as BkListboxSearch };
