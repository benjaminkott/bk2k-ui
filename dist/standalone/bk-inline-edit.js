import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/i18n-1ETkcsDi.js";
import { n as o, r as s } from "./chunks/events-DQ4e9cPN.js";
import { p as c, t as l } from "./chunks/styles-DGcyDZbc.js";
import { h as u } from "./chunks/bk-kbd-BtFQo0gb.js";
import "./bk-icon-button.js";
import "./bk-input.js";
// dist/components/bk-inline-edit.js
var d = class extends e {
	static properties = {
		value: {},
		label: {},
		placeholder: {},
		size: { reflect: !0 },
		disabledReason: { attribute: "disabled-reason" },
		required: {
			type: Boolean,
			reflect: !0
		},
		editLabel: { attribute: "edit-label" },
		editing: {
			type: Boolean,
			reflect: !0
		},
		busy: { state: !0 },
		error: { state: !0 }
	};
	i18n = new a(this);
	restoreFocus = !1;
	constructor() {
		super(), this.value = "", this.label = "", this.placeholder = "", this.size = "md", this.disabledReason = "", this.required = !1, this.editLabel = "", this.editing = !1, this.busy = !1, this.error = "";
	}
	static styles = [
		l,
		c,
		t`
    :host { display: inline-flex; align-items: center; gap: var(--bk-inline-edit-gap, var(--bk-space-1)); min-width: 0; max-width: 100%; vertical-align: middle; }
    :host([editing]) { display: flex; }
    :host([size="sm"]) .text { font-size: var(--bk-type-small); }
    :host([size="lg"]) .text { font-size: var(--bk-type-lead); }
    .text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .text.empty { color: var(--bk-inline-edit-placeholder-color, var(--bk-text-faint)); }
    /* The pencil is a control, often taller than the line of text it sits on (a title, a tab): it reaches over the
       line by the same amount above and below instead of making the line taller, so the text stays where it is. */
    .pencil {
      display: inline-flex; opacity: 0; transition: opacity var(--bk-duration-fast);
      --_ctl: var(--bk-control-md);
      margin-block: min(0px, calc((1lh - var(--_ctl)) / 2));
    }
    :host([size="sm"]) .pencil { --_ctl: var(--bk-control-sm); }
    :host([size="lg"]) .pencil { --_ctl: var(--bk-control-lg); }
    :host(:focus-within) .pencil, .pencil[open] { opacity: 1; }
    @media (hover: hover) { :host(:hover) .pencil { opacity: 1; } }
    @media (hover: none) { .pencil { opacity: 1; } }
    .edit { display: grid; gap: var(--bk-space-1); flex: 1; min-width: 0; }
    .field { display: flex; align-items: center; gap: var(--bk-inline-edit-gap, var(--bk-space-1)); min-width: 0; }
    bk-input { flex: 1; min-width: 0; }
    bk-input::part(error) { color: var(--bk-inline-edit-error-color, var(--bk-danger-text)); }
    @media (forced-colors: active) { .pencil { opacity: 1; } }
  `
	];
	get controlSize() {
		return this.size === "sm" || this.size === "lg" ? this.size : "md";
	}
	get input() {
		return this.renderRoot?.querySelector("bk-input") ?? null;
	}
	get pencil() {
		return this.renderRoot?.querySelector("bk-icon-button.pencil-button") ?? null;
	}
	edit() {
		this.disabledReason || (this.error = "", this.editing = !0);
	}
	cancel() {
		!this.busy && this.editing && (this.close(), s(this, "cancel"));
	}
	close() {
		this.error = "", this.restoreFocus = this.matches(":focus-within"), this.editing = !1;
	}
	willUpdate(e) {
		e.has("editing") && !this.editing && (this.busy = !1);
	}
	async updated(e) {
		if (e.has("editing")) {
			if (this.editing) {
				let e = this.input;
				await e?.updateComplete, e?.focus(), e?.select();
			} else if (this.restoreFocus) {
				this.restoreFocus = !1;
				let e = this.pencil;
				await e?.updateComplete, e?.focus();
			}
		}
	}
	save() {
		if (this.busy || !this.editing) return;
		let e = (this.input?.value ?? "").trim();
		if (!e && this.required) {
			this.error = this.i18n.t("valueRequired"), this.input?.focus();
			return;
		}
		if (e === this.value) {
			this.cancel();
			return;
		}
		let t = !1, n = (n) => {
			t || (t = !0, this.busy = !1, n ? (this.error = n, this.updateComplete.then(() => this.input?.updateComplete).then(() => this.input?.focus())) : (this.value = e, this.close()));
		};
		this.error = "";
		let r = o(this, "save", {
			value: e,
			done: n
		}, !0);
		t || (r ? n() : this.busy = !0);
	}
	onKeydown(e) {
		e.isComposing || (e.key === "Enter" ? (e.preventDefault(), this.save()) : e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), this.cancel()));
	}
	renderPencil() {
		let e = this.editLabel || (this.label ? this.i18n.t("editItem", { item: this.label }) : this.i18n.t("edit")), t = n`<bk-icon-button class="pencil-button" part="edit-button" icon="edit" size=${this.controlSize}
      label=${e} disabled-reason=${this.disabledReason || r} @click=${() => this.edit()}></bk-icon-button>`;
		return n`<span class="pencil">${t}</span>`;
	}
	render() {
		if (!this.editing) {
			let e = !this.value;
			return n`<span class="text ${e ? "empty" : ""}" part="text" title=${this.value || r}>${this.value || this.placeholder}</span>${this.renderPencil()}`;
		}
		let e = this.controlSize, t = this.i18n.locale;
		return n`<div class="edit">
      <div class="field" @keydown=${{
			handleEvent: (e) => this.onKeydown(e),
			capture: !0
		}}>
        <bk-input part="input" .value=${this.value} placeholder=${this.placeholder || r} aria-label=${this.label || this.i18n.t("edit")}
          size=${e} ?required=${this.required} ?disabled=${this.busy} error=${this.error}></bk-input>
        <bk-icon-button part="save-button" icon="check" size=${e} label=${u(this.i18n.t("save"), "Enter", { locale: t })}
          ?loading=${this.busy} @click=${() => this.save()}></bk-icon-button>
        <bk-icon-button part="cancel-button" icon="close" size=${e} label=${u(this.i18n.t("cancel"), "Escape", { locale: t })}
          ?disabled=${this.busy} @click=${() => this.cancel()}></bk-icon-button>
      </div>
      <div class="sr-only" role="alert">${this.error}</div>
    </div>`;
	}
};
i("bk-inline-edit", d);
export { d as BkInlineEdit };
