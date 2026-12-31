import "./chunks/tokens-B-dk20vn.js";
import "./chunks/slots-BPZzc_Aq.js";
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
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/dictation-CEq-RQbu.js";
import "./chunks/late-Czs2vxvw.js";
import "./chunks/grid-step-BLtfN_eZ.js";
import "./chunks/results-keys-BBXDbyPc.js";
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
import { a as e, n as t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { t as _ } from "./chunks/if-defined-Jy3ojgpy.js";
import { c, t as a } from "./chunks/i18n-B_REup1t.js";
import { t as o } from "./chunks/same-data-Cn9XjJGn.js";
import { s, t as p } from "./chunks/define-DGRS8iyw.js";
import { t as l } from "./chunks/events-CslF_ewR.js";
import { n as u, t as d } from "./chunks/field-DvN_kc6t.js";
import { t as f } from "./chunks/form-control-6Z_JN_KC.js";
import { i } from "./chunks/options-wMAaBD6z.js";
import { C as m, c as h, t as g } from "./chunks/styles-BzahBZEO.js";
import "./bk-button.js";
import "./chunks/bk-input-text-uAXsV6_p.js";
import "./bk-listbox.js";
import { r } from "./chunks/match-DS3rgT72.js";
import "./chunks/arrow-down-CaU2LOAq.js";
import "./chunks/arrow-up-BebhA1Kr.js";
import "./chunks/chevron-left-C4-IZ6bC.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import "./chunks/keyboard-double-arrow-left-DMMgjFWn.js";
import "./chunks/keyboard-double-arrow-right-CTI-AVk2.js";
// dist/i18n/parts/en/components/bk-listbox-transfer.js
c("en", "components/bk-listbox-transfer", {
	listSearchLabel: "Search",
	listSearchPlaceholder: "Search",
	selectRequired: "Select an item in the list.",
	transferAdd: "Add selected",
	transferAddAll: "Add all",
	transferAvailable: "Available",
	transferChosen: "Added",
	transferMoveDown: "Move down",
	transferMoveUp: "Move up",
	transferMoved: {
		one: "{label} moved to {list}",
		other: "{count} items moved to {list}"
	},
	transferRemove: "Remove selected",
	transferRemoveAll: "Remove all",
	transferReordered: "{label} moved to position {position} of {count}"
});
// dist/components/bk-listbox-transfer.js
var v = class extends f {
	static properties = {
		...f.properties,
		optional: {
			type: Boolean,
			reflect: !0
		},
		values: {
			attribute: !1,
			noAccessor: !0
		},
		options: {
			attribute: !1,
			hasChanged: o
		},
		label: {},
		hint: {},
		error: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		reorder: {
			type: Boolean,
			reflect: !0
		},
		filter: {
			type: Boolean,
			reflect: !0
		},
		availableLabel: { attribute: "available-label" },
		chosenLabel: { attribute: "chosen-label" },
		childOptions: {
			state: !0,
			hasChanged: o
		},
		queries: { state: !0 },
		marked: {
			state: !0,
			hasChanged: o
		},
		announcement: { state: !0 }
	};
	defaultValues = [];
	chosen = [];
	observer = s(() => this.childOptions = i(this));
	i18n = new a(this);
	constructor() {
		super(), this.options = [], this.label = "", this.hint = "", this.error = "", this.optional = !1, this.size = "md", this.reorder = !1, this.filter = !1, this.availableLabel = "", this.chosenLabel = "", this.childOptions = [], this.queries = {
			available: "",
			chosen: ""
		}, this.marked = {
			available: 0,
			chosen: 0
		}, this.announcement = "";
	}
	get allOptions() {
		return this.childOptions.length ? this.childOptions : this.options;
	}
	get values() {
		if (this.reorder) return [...this.chosen];
		let e = new Set(this.chosen);
		return this.allOptions.filter((t) => e.has(t.value)).map((e) => e.value);
	}
	set values(e) {
		let t = this.values;
		this.chosen = [...new Set((e ?? []).map(String))], this.requestUpdate("values", t);
	}
	connectedCallback() {
		super.connectedCallback(), this.childOptions = i(this), this.chosen.length || (this.chosen = [...this.querySelectorAll("option")].filter((e) => e.hasAttribute("selected")).map((e) => e.value)), this.defaultValues.length || (this.defaultValues = [...this.chosen]), this.observer.observe(this, {
			childList: !0,
			subtree: !0,
			attributes: !0,
			characterData: !0
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	static styles = [
		g,
		h,
		m,
		n`
    :host { display: block; }
    slot:not([name]) { display: none; }
    .transfer {
      display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: stretch;
      gap: var(--bk-listbox-transfer-gap, var(--bk-space-3));
    }
    .pane {
      display: flex; flex-direction: column; gap: var(--bk-space-1); min-width: 0; padding: var(--bk-listbox-transfer-pane-padding, var(--bk-space-1-5));
      background: var(--bk-field-bg, var(--bk-field-surface)); color: var(--bk-field-fg, var(--bk-text));
      border: var(--bk-field-border-width, var(--bk-border-width)) solid var(--bk-field-border, var(--bk-line-strong));
      border-radius: var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md)));
    }
    .pane.has-error { border-color: var(--bk-danger-solid); }
    bk-listbox { --bk-listbox-max-height: var(--bk-listbox-transfer-list-height, var(--bk-popup-height-sm)); }
    .actions, .order { display: flex; flex-direction: column; justify-content: center; gap: var(--bk-space-1); }
    .order { flex-direction: row; justify-content: flex-end; }
    :host(:dir(rtl)) .actions bk-button { scale: -1 1; }
    :host([disabled]) .transfer { opacity: var(--bk-disabled-opacity); }
    @container (max-width: 480px) {
      .transfer { grid-template-columns: minmax(0, 1fr); }
      .actions { flex-direction: row; justify-content: center; }
      .actions bk-button { rotate: 90deg; }
      :host(:dir(rtl)) .actions bk-button { rotate: -90deg; }
    }
  `
	];
	get control() {
		return this.renderRoot?.querySelector("bk-listbox") ?? null;
	}
	formValue() {
		if (!this.name || !this.chosen.length) return null;
		let e = new FormData();
		for (let t of this.values) e.append(this.name, t);
		return e;
	}
	formState() {
		return JSON.stringify(this.values);
	}
	resetValue() {
		this.values = [...this.defaultValues];
	}
	restoreValue(e) {
		try {
			let t = JSON.parse(e);
			Array.isArray(t) && (this.values = t);
		} catch {}
	}
	computeValidity() {
		return this.required && !this.chosen.length ? {
			flags: { valueMissing: !0 },
			message: this.i18n.t("selectRequired")
		} : {
			flags: {},
			message: ""
		};
	}
	focus(e) {
		this.control?.focus(e);
	}
	paneLabel(e) {
		return e === "available" ? this.availableLabel || this.i18n.t("transferAvailable") : this.chosenLabel || this.i18n.t("transferChosen");
	}
	shown(e) {
		let t = this.allOptions, n = new Set(this.chosen), _ = e === "chosen" ? this.values.map((e) => t.find((t) => t.value === e) ?? {
			value: e,
			label: e
		}) : t.filter((e) => !n.has(e.value)), c = this.queries[e].trim();
		return c ? _.filter((e) => r(e.label, c, this.i18n.locale)) : _;
	}
	listOf(e) {
		return this.renderRoot?.querySelector(`bk-listbox[data-pane="${e}"]`) ?? null;
	}
	selectedIn(e) {
		let t = new Set(this.shown(e).map((e) => e.value));
		return (this.listOf(e)?.values ?? []).filter((e) => t.has(e));
	}
	activeIn(e) {
		return this.listOf(e)?.activeValue;
	}
	targetsFor(e, t) {
		let n = this.selectedIn(e);
		return t === void 0 || n.includes(t) ? n : [t];
	}
	syncMarked() {
		this.marked = {
			available: this.selectedIn("available").length,
			chosen: this.selectedIn("chosen").length
		};
	}
	clearSelection(e) {
		let t = this.listOf(e);
		t && (t.values = []);
	}
	changed() {
		l(this, "input"), l(this, "change");
	}
	labelOf(e) {
		return this.allOptions.find((t) => t.value === e)?.label ?? e;
	}
	announceMove(e, t) {
		this.announcement = this.i18n.t("transferMoved", {
			count: e.length,
			label: this.labelOf(e[0]),
			list: this.paneLabel(t)
		});
	}
	move(e, t) {
		let n = e.filter((e) => !this.allOptions.find((t) => t.value === e)?.disabled);
		if (n.length && !this.isDisabled) {
			if (t === "chosen") this.values = [...this.values, ...n.filter((e) => !this.chosen.includes(e))];
			else {
				let e = new Set(n);
				this.values = this.values.filter((t) => !e.has(t));
			}
			this.clearSelection(t === "chosen" ? "available" : "chosen"), this.announceMove(n, t), this.changed(), this.syncMarked();
		}
	}
	shift(e, t) {
		if (!this.reorder || !e.length || this.isDisabled) return;
		let n = [...this.chosen], _ = new Set(e), c = t === -1 ? n.keys() : [...n.keys()].reverse(), a = !1;
		for (let e of c) {
			let c = e + t;
			!_.has(n[e]) || c < 0 || c >= n.length || _.has(n[c]) || ([n[e], n[c]] = [n[c], n[e]], a = !0);
		}
		a && (this.values = n, this.announcement = this.i18n.t("transferReordered", {
			label: this.labelOf(e[0]),
			position: n.indexOf(e[0]) + 1,
			count: n.length
		}), this.changed());
	}
	onKeydown(e, t) {
		e.target instanceof HTMLInputElement || (e.key === "Enter" ? (e.preventDefault(), e.stopPropagation(), this.move(this.targetsFor(t, this.activeIn(t)), t === "available" ? "chosen" : "available")) : t === "chosen" && this.reorder && e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown") && (e.preventDefault(), e.stopPropagation(), this.shift(this.targetsFor(t, this.activeIn(t)), e.key === "ArrowUp" ? -1 : 1)));
	}
	onDblClick(e, t) {
		let n = e.composedPath().find((e) => e instanceof HTMLElement && e.getAttribute("role") === "option"), _ = n ? Number(/-opt-(\d+)$/.exec(n.id)?.[1]) : NaN, c = this.shown(t)[_]?.value;
		c !== void 0 && this.move(this.targetsFor(t, c), t === "available" ? "chosen" : "available");
	}
	setQuery(e, t) {
		this.queries = {
			...this.queries,
			[e]: t
		};
	}
	updated(e) {
		super.updated(e), (e.has("queries") || e.has("childOptions")) && this.syncMarked();
	}
	renderPane(n) {
		let c = this.shown(n), a = n === "chosen" ? this.chosen.length : this.allOptions.length - this.chosen.length, o = new Intl.NumberFormat(this.i18n.locale).format(this.queries[n].trim() ? c.length : a), s = `${this.paneLabel(n)} (${o})`;
		return e`<div class="pane ${this.invalid || this.error ? "has-error" : ""}" part=${n} @keydown=${(e) => this.onKeydown(e, n)} @dblclick=${(e) => this.onDblClick(e, n)}>
      ${this.filter ? e`<bk-input-text part="filter" type="search" size="sm" clearable .value=${this.queries[n]}
          placeholder=${this.i18n.t("listSearchPlaceholder")} aria-label=${`${this.i18n.t("listSearchLabel")}: ${this.paneLabel(n)}`}
          @input=${(e) => {
			e.stopPropagation(), this.setQuery(n, e.target.value);
		}}
          @change=${(e) => e.stopPropagation()}></bk-input-text>` : t}
      <bk-listbox part="list" id=${_(n === "available" ? "available" : void 0)} data-pane=${n} multiple label=${s} size=${this.size} .options=${c}
          ?disabled=${this.isDisabled} @input=${(e) => e.stopPropagation()}
          @change=${(e) => {
			e.stopPropagation(), this.syncMarked();
		}}></bk-listbox>
      ${n === "chosen" && this.reorder ? e`<div class="order" part="order">
        <bk-button size="sm" variant="ghost" icon="arrow-up" label=${this.i18n.t("transferMoveUp")} ?disabled=${this.isDisabled || !this.marked.chosen}
          @click=${() => this.shift(this.selectedIn("chosen"), -1)}></bk-button>
        <bk-button size="sm" variant="ghost" icon="arrow-down" label=${this.i18n.t("transferMoveDown")} ?disabled=${this.isDisabled || !this.marked.chosen}
          @click=${() => this.shift(this.selectedIn("chosen"), 1)}></bk-button>
      </div>` : t}
    </div>`;
	}
	render() {
		let n = this.error || this.validationText, c = d(this.fieldHint(this.hint), n), a = this.shown("available").some((e) => !e.disabled), o = this.shown("chosen").some((e) => !e.disabled), s = this.isDisabled;
		return e`<div role="group" aria-labelledby=${_(this.label ? "label" : void 0)} aria-label=${_(this.label ? void 0 : this.forwardedName)}
        aria-describedby=${_(c)} aria-invalid=${this.invalid || this.error ? "true" : t}>
      ${u({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: n,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "available",
			control: e`<div class="transfer">
          ${this.renderPane("available")}
          <div class="actions" part="actions">
            <bk-button variant="outline" icon="chevron-right" label=${this.i18n.t("transferAdd")} ?disabled=${s || !this.marked.available} @click=${() => this.move(this.selectedIn("available"), "chosen")}></bk-button>
            <bk-button variant="outline" icon="keyboard-double-arrow-right" label=${this.i18n.t("transferAddAll")} ?disabled=${s || !a} @click=${() => this.move(this.shown("available").filter((e) => !e.disabled).map((e) => e.value), "chosen")}></bk-button>
            <bk-button variant="outline" icon="chevron-left" label=${this.i18n.t("transferRemove")} ?disabled=${s || !this.marked.chosen} @click=${() => this.move(this.selectedIn("chosen"), "available")}></bk-button>
            <bk-button variant="outline" icon="keyboard-double-arrow-left" label=${this.i18n.t("transferRemoveAll")} ?disabled=${s || !o} @click=${() => this.move(this.shown("chosen").filter((e) => !e.disabled).map((e) => e.value), "available")}></bk-button>
          </div>
          ${this.renderPane("chosen")}
        </div>`
		})}
      <div class="sr-only" role="status" aria-live="polite">${this.announcement}</div>
      <slot></slot>
    </div>`;
	}
};
p("bk-listbox-transfer", v);
export { v as BkListboxTransfer };
