import "./tokens-yUStV4Ic.js";
import { a, n, t, u } from "./lit-CE6ENMV5.js";
import { c, l, t as o } from "./i18n-PfFKELlG.js";
import { t as s } from "./define-C1_30Ewy.js";
import { t as i } from "./late-DddvZkiF.js";
import { C as e, t as r } from "./styles-BFPFCrrC.js";
// dist/internal/late/bk-code-display.js
var d = { "bk-button-copy": () => import("../bk-button-copy.js") };
// dist/i18n/parts/load/components/bk-code-display.js
l("en", "components/bk-code-display", {
	copy: "Copy",
	copyItem: "Copy {item}"
}), c("components/bk-code-display", { de: () => import("./bk-code-display-BU10nIds.js") });
// dist/components/bk-code-display.js
var f = new i(d, "bk-button-copy"), p = class extends t {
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
		r,
		e,
		u`
    :host {
      display: inline-flex; align-items: center; flex-wrap: wrap; vertical-align: top; max-inline-size: 100%;
      gap: var(--bk-code-display-gap, var(--bk-space-2));
      --_bk-code-display-fs: var(--bk-type-h2); --_bk-code-display-box: var(--bk-control-md);
      --_bk-code-display-char-gap: var(--bk-space-0);
    }
    :host([size="sm"]) { --_bk-code-display-fs: var(--bk-type-h3); --_bk-code-display-box: var(--bk-control-sm); }
    :host([size="lg"]) { --_bk-code-display-fs: var(--bk-type-h1); --_bk-code-display-box: var(--bk-control-lg); }
    /* A box contains its character: the text is one step smaller than without boxes. */
    :host([variant="boxes"]) { --_bk-code-display-char-gap: var(--bk-space-1); --_bk-code-display-fs: var(--bk-type-h3); }
    :host([variant="boxes"][size="sm"]) { --_bk-code-display-fs: var(--bk-type-lead); }
    :host([variant="boxes"][size="lg"]) { --_bk-code-display-fs: var(--bk-type-h2); }
    /* A code reads from left to right, also in a right to left page. */
    .code {
      display: inline-flex; flex-wrap: wrap; gap: var(--bk-code-display-group-gap, var(--bk-space-3)); direction: ltr; unicode-bidi: isolate;
      font-family: var(--bk-code-display-font-family, var(--bk-font-mono)); font-size: var(--bk-code-display-font-size, var(--_bk-code-display-fs));
      font-weight: var(--bk-code-display-font-weight, var(--bk-weight-semibold)); line-height: var(--bk-line-height-heading);
      font-variant-numeric: tabular-nums slashed-zero; color: var(--bk-code-display-fg, var(--bk-text)); white-space: nowrap;
    }
    .group { display: inline-flex; gap: var(--bk-code-display-char-gap, var(--_bk-code-display-char-gap)); }
    :host([variant="boxes"]) .char {
      display: inline-grid; place-items: center; flex: none;
      inline-size: var(--bk-code-display-box-size, var(--_bk-code-display-box)); block-size: var(--bk-code-display-box-size, var(--_bk-code-display-box));
      background: var(--bk-code-display-box-bg, var(--bk-layer-sunken-bg));
      border: var(--bk-border-width) solid var(--bk-code-display-box-border, var(--bk-line));
      border-radius: var(--bk-code-display-box-radius, var(--bk-radius-control, var(--bk-radius-md)));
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
		let a = [...this.code], n = Math.floor(this.group) > 0 ? Math.floor(this.group) : a.length, t = [];
		for (let u = 0; u < a.length; u += n) t.push(a.slice(u, u + n));
		return t;
	}
	willUpdate(a) {
		a.has("label") && (this.internals.role = this.label ? "group" : null, this.internals.ariaLabel = this.label || null), this.copyable && f.start();
	}
	async getUpdateComplete() {
		let a = await super.getUpdateComplete();
		return this.copyable && await f.start(), a;
	}
	render() {
		let t = this.code;
		return a`<span class="code" part="code" translate="no" aria-hidden="true">${this.groups.map((n) => a`<span class="group" part="group">${n.map((n) => a`<span class="char" part="char">${n}</span>`)}</span>`)}</span>
      <span class="sr-only">${[...t].join(" ")}</span>
      ${this.copyable && t ? a`<bk-button-copy part="copy" value=${t} size=${this.size === "lg" ? "md" : "sm"}
        label=${this.label ? this.i18n.t("copyItem", { item: this.label }) : n}></bk-button-copy>` : n}`;
	}
};
s("bk-code-display", p);
export { p as t };
