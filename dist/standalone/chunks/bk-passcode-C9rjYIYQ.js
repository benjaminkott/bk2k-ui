import "./tokens-B-dk20vn.js";
import { a, n, u } from "./lit-CE6ENMV5.js";
import { i, t } from "./define-DGRS8iyw.js";
import { c, t as o } from "./i18n-B_REup1t.js";
import { t as s } from "./late-Czs2vxvw.js";
import { C as e, t as l } from "./styles-BzahBZEO.js";
// dist/internal/late/bk-passcode.js
var r = { "bk-button-copy": () => import("../bk-button-copy.js") };
// dist/i18n/parts/en/components/bk-passcode.js
c("en", "components/bk-passcode", {
	copy: "Copy",
	copyItem: "Copy {item}"
});
// dist/components/bk-passcode.js
var d = new s(r, "bk-button-copy"), f = class extends i {
	static properties = {
		value: {},
		group: { type: Number },
		label: {},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		},
		copyable: {
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new o(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.value = "", this.group = 3, this.label = "", this.variant = "plain", this.size = "md", this.copyable = !1;
	}
	static styles = [
		l,
		e,
		u`
    :host {
      display: inline-flex; align-items: center; flex-wrap: wrap; vertical-align: top; max-inline-size: 100%;
      gap: var(--bk-passcode-gap, var(--bk-space-2));
      --_bk-passcode-fs: var(--bk-type-h2); --_bk-passcode-box: var(--bk-control-md);
      --_bk-passcode-char-gap: var(--bk-space-0);
    }
    :host([size="sm"]) { --_bk-passcode-fs: var(--bk-type-h3); --_bk-passcode-box: var(--bk-control-sm); }
    :host([size="lg"]) { --_bk-passcode-fs: var(--bk-type-h1); --_bk-passcode-box: var(--bk-control-lg); }
    /* A box contains its character: the text is one step smaller than without boxes. */
    :host([variant="boxes"]) { --_bk-passcode-char-gap: var(--bk-space-1); --_bk-passcode-fs: var(--bk-type-h3); }
    :host([variant="boxes"][size="sm"]) { --_bk-passcode-fs: var(--bk-type-lead); }
    :host([variant="boxes"][size="lg"]) { --_bk-passcode-fs: var(--bk-type-h2); }
    /* A code reads from left to right, also in a right to left page. */
    .code {
      display: inline-flex; flex-wrap: wrap; gap: var(--bk-passcode-group-gap, var(--bk-space-3)); direction: ltr; unicode-bidi: isolate;
      font-family: var(--bk-passcode-font-family, var(--bk-font-mono)); font-size: var(--bk-passcode-font-size, var(--_bk-passcode-fs));
      font-weight: var(--bk-passcode-font-weight, var(--bk-weight-semibold)); line-height: var(--bk-line-height-heading);
      font-variant-numeric: tabular-nums slashed-zero; color: var(--bk-passcode-fg, var(--bk-text)); white-space: nowrap;
    }
    .group { display: inline-flex; gap: var(--bk-passcode-char-gap, var(--_bk-passcode-char-gap)); }
    :host([variant="boxes"]) .char {
      display: inline-grid; place-items: center; flex: none;
      inline-size: var(--bk-passcode-box-size, var(--_bk-passcode-box)); block-size: var(--bk-passcode-box-size, var(--_bk-passcode-box));
      background: var(--bk-passcode-box-bg, var(--bk-layer-sunken-bg));
      border: var(--bk-border-width) solid var(--bk-passcode-box-border, var(--bk-line));
      border-radius: var(--bk-passcode-box-radius, var(--bk-radius-control, var(--bk-radius-md)));
    }
    /* The text for screen readers is not part of a selection: a copy by hand contains the code once. */
    .sr-only { user-select: none; }
    bk-button-copy:not(:defined) { display: none; }
  `
	];
	get code() {
		return (this.value ?? "").replace(/\s+/gu, "");
	}
	get groups() {
		let a = [...this.code], n = Math.floor(this.group) > 0 ? Math.floor(this.group) : a.length, u = [];
		for (let i = 0; i < a.length; i += n) u.push(a.slice(i, i + n));
		return u;
	}
	willUpdate(a) {
		a.has("label") && (this.internals.role = this.label ? "group" : null, this.internals.ariaLabel = this.label || null), this.copyable && d.start();
	}
	async settling() {
		this.copyable && await d.start();
	}
	render() {
		let u = this.code;
		return a`<span class="code" part="code" translate="no" aria-hidden="true">${this.groups.map((n) => a`<span class="group" part="group">${n.map((n) => a`<span class="char" part="char">${n}</span>`)}</span>`)}</span>
      <span class="sr-only">${[...u].join(" ")}</span>
      ${this.copyable && u ? a`<bk-button-copy part="copy" value=${u} size=${this.size === "lg" ? "md" : "sm"}
        label=${this.label ? this.i18n.t("copyItem", { item: this.label }) : n}></bk-button-copy>` : n}`;
	}
};
t("bk-passcode", f);
export { f as t };
