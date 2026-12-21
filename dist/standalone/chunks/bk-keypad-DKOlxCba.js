import "./directive-CwRgozUW.js";
import "./directive-helpers-C4vAJHj5.js";
import "./tokens-CMJc0nX-.js";
import "./registry-BTiSxoP0.js";
import "./bk-icon-4P29r_Z8.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./image-t401521J.js";
import "./label-cokyRPHN.js";
import { a as e, n as t, t as n, u as r } from "./lit-DhzMfPbw.js";
import { t as i } from "./repeat-uattpm7y.js";
import { c as a, l as o, t as s } from "./i18n-BSqUlzdX.js";
import { t as c } from "./define-C0eNrWwq.js";
import { n as l } from "./events-CslF_ewR.js";
import { t as u } from "./late-DPCOhvZi.js";
import { t as d } from "./style-map-B97Ikipr.js";
import { t as f } from "./styles-QZza-cKi.js";
import "../bk-keypad-key.js";
import "./add-CUFUzxGc.js";
import "./close-CcDDKPf9.js";
import "./edit-B25Qbm65.js";
// dist/internal/late/bk-keypad.js
var p = {
	"bk-button": () => import("../bk-button.js"),
	"bk-sortable": () => import("../bk-sortable.js")
};
// dist/i18n/parts/load/components/bk-keypad.js
o("en", "components/bk-keypad", {
	close: "Close",
	edit: "Edit",
	keypadAdd: "New key on place {place}",
	keypadChange: "Change {key}",
	keypadDelete: "Delete {key}",
	remove: "Remove"
}), a("components/bk-keypad", { de: () => import("./bk-keypad-DF4fXzPi.js") });
// dist/components/bk-keypad.js
var m = new u(p, "bk-button", "bk-sortable"), h = class extends n {
	static properties = {
		keys: { attribute: !1 },
		columns: {
			type: Number,
			reflect: !0,
			useDefault: !0
		},
		rows: {
			type: Number,
			reflect: !0
		},
		label: {},
		selected: { reflect: !0 },
		editable: {
			type: Boolean,
			reflect: !0
		},
		realSize: {
			type: Boolean,
			reflect: !0,
			attribute: "real-size"
		},
		off: {
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new s(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.keys = [], this.columns = 3, this.editable = !1, this.realSize = !1, this.off = !1, this.internals.states.add("bk-scope");
	}
	static styles = [f, r`
    :host {
      color-scheme: dark; display: block; block-size: fit-content; min-inline-size: 0; inline-size: 100%; max-inline-size: var(--bk-keypad-width, var(--bk-width-xl)); margin-inline: auto;
      padding: var(--bk-keypad-padding, var(--bk-space-4));
      --_bk-keypad-gap: var(--bk-space-2-5);
      background: var(--bk-keypad-bg, var(--bk-layer-raised-bg)); color: var(--bk-text);
      --bk-ground: var(--bk-keypad-bg, var(--bk-layer-raised-bg)); --bk-ground-tint: transparent;
      border: var(--bk-border-width) solid var(--bk-keypad-border, var(--bk-layer-raised-border));
      border-radius: var(--bk-keypad-radius, var(--bk-radius-xl));
      box-shadow: var(--bk-keypad-shadow, var(--bk-layer-raised-shadow));
    }
    .keys { display: grid; grid-template-columns: repeat(var(--_bk-keypad-columns, 3), minmax(0, 1fr)); gap: var(--bk-keypad-gap, var(--_bk-keypad-gap)); }
    .keys.tight { --_bk-keypad-gap: var(--bk-space-2); }
    :host([real-size]) { padding: var(--bk-keypad-padding, 3mm); max-inline-size: min(100%, var(--bk-keypad-real-width, 72mm)); }
    :host([real-size]) .keys { --_bk-keypad-gap: 2mm; }
    .place { position: relative; display: grid; container-type: inline-size; min-inline-size: 0; aspect-ratio: 1; border-radius: var(--bk-keypad-key-radius, min(50%, 16% * var(--bk-radius-scale))); }
    .place > bk-keypad-key { --bk-keypad-key-size: 100%; }
    .place:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .empty { place-items: center; background: var(--bk-keypad-empty-bg, var(--bk-layer-sunken-bg)); }
    /* "Change" is for the keyboard and shows on its focus: a click anywhere on the key does the same. "Delete" also shows on the key under the pointer and on the key in use. A button that does not show takes no pointer: a tap on its place chooses the key. */
    .change-key, .delete-key { position: absolute; inset-block-start: var(--bk-space-1); opacity: 0; pointer-events: none; }
    .change-key { inset-inline-start: var(--bk-space-1); }
    .delete-key { inset-inline-end: var(--bk-space-1); }
    .change-key:focus-within, .place:focus-within > .delete-key { opacity: 1; pointer-events: auto; }
    @media (hover: hover) { .place:hover > .delete-key { opacity: 1; pointer-events: auto; } }
    /* On a small key the button stands over the corner: the middle of the key stays free for a click that chooses it. */
    @container (max-width: 72px) { .delete-key { inset-block-start: calc(-1 * var(--bk-space-1-5)); inset-inline-end: calc(-1 * var(--bk-space-1-5)); } }
    .place[data-sortable-dragging] > .delete-key { opacity: 0; }
    /* Until the late elements are there, the keypad is the same picture without its controls. */
    bk-button:not(:defined) { display: none; }
    @media (forced-colors: active) { .empty { border: var(--bk-border-width) dashed GrayText; } }
  `];
	async getUpdateComplete() {
		let e = await super.getUpdateComplete();
		return this.editable && await m.start(), e;
	}
	willUpdate(e) {
		this.editable && m.start(), (e.has("editable") || e.has("label") || !this.hasUpdated) && (this.internals.role = this.editable ? "group" : "img", this.internals.ariaLabel = this.label || null);
	}
	get focusedKey() {
		return this.keyOf(this.shadowRoot?.activeElement ?? null)?.id;
	}
	async focusPlace(e) {
		await this.updateComplete, await new Promise(requestAnimationFrame);
		let t = this.renderRoot.querySelectorAll(".place")[e];
		(t?.querySelector(":scope > .add") ?? t)?.focus();
	}
	at(e) {
		return this.keys.find((t) => t.place === e);
	}
	keyOf(e) {
		let t = e?.closest(".place");
		return t ? this.at([...this.renderRoot.querySelectorAll(".place")].indexOf(t)) : void 0;
	}
	choose(e, t) {
		e.target.closest(".delete-key") || l(this, "select", { key: t });
	}
	deleteKey(e) {
		l(this, "remove", { key: e }), this.focusPlace(e.place);
	}
	onReorder = (e) => {
		e.stopPropagation();
		let { from: t, to: n } = e.detail, r = this.at(t);
		r && l(this, "move", {
			key: r,
			from: t,
			to: n,
			other: this.at(n)
		}, !0) || e.preventDefault();
	};
	onKeyDown = (e) => {
		if (e.key !== "Delete" && e.key !== "Backspace" || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.defaultPrevented || this.renderRoot.querySelector("[data-sortable-dragging]")) return;
		let t = this.keyOf(e.target);
		t && (e.preventDefault(), this.deleteKey(t));
	};
	renderKey(n) {
		let r = e`<bk-keypad-key icon=${n.icon ?? t} label=${n.label} image=${n.image ?? t} hue=${n.hue ?? t}
      ?show-label=${n.showLabel} ?selected=${n.id === this.selected} ?off=${this.off}></bk-keypad-key>`;
		return this.editable ? e`<div class="place" role=group aria-label=${n.label} aria-current=${n.id === this.selected ? "true" : t} data-sortable-label=${n.label} @click=${(e) => this.choose(e, n)}>
      ${r}
      <bk-button class="change-key" variant="outline" size="sm" icon="edit" label=${this.i18n.t("keypadChange", { key: n.label })}></bk-button>
      <bk-button class="delete-key" variant="outline" size="sm" icon="close" label=${this.i18n.t("keypadDelete", { key: n.label })} @click=${() => this.deleteKey(n)}></bk-button>
    </div>` : e`<div class="place">${r}</div>`;
	}
	renderEmpty(t) {
		return this.editable ? e`<div class="place empty" data-sortable-empty>
      <bk-button class="add" variant="ghost" icon="add" label=${this.i18n.t("keypadAdd", { place: t + 1 })} @click=${() => l(this, "add", { place: t })}></bk-button>
    </div>` : e`<div class="place empty"></div>`;
	}
	render() {
		let t = Math.max(1, Math.trunc(this.columns) || 3), n = t * Math.max(1, Math.trunc(this.rows ?? t) || t), r = i(Array.from({ length: n }, (e, t) => this.at(t)), (e, t) => e ? `key-${e.id}` : `empty-${t}`, (e, t) => e ? this.renderKey(e) : this.renderEmpty(t)), a = t > 4 ? "keys tight" : "keys", o = { "--_bk-keypad-columns": String(t) };
		return this.editable ? e`<bk-sortable class=${a} style=${d(o)} part="keys" orientation="grid" swap @reorder=${this.onReorder} @keydown=${this.onKeyDown}>${r}</bk-sortable>` : e`<div class=${a} style=${d(o)} part="keys">${r}</div>`;
	}
};
c("bk-keypad", h);
export { h as t };
