import "./tokens-DG-CTQUZ.js";
import { a as e, n as t, t as n, u as r } from "./lit-D8x-qXgH.js";
import { c as i, l as a, t as o } from "./i18n-C25ICsGB.js";
import { t as s } from "./define-CYHCtjnB.js";
import { t as c } from "./late-DpoFpsLI.js";
import { C as l, t as u } from "./styles-R5Ao6OjN.js";
// dist/internal/late/bk-code-display.js
var d = { "bk-button-copy": () => import("../bk-button-copy.js") };
// dist/i18n/parts/load/components/bk-code-display.js
a("en", "components/bk-code-display", {
	copy: "Copy",
	copyItem: "Copy {item}"
}), i("components/bk-code-display", { de: () => import("./bk-code-display-DbouiQsn.js") });
// dist/components/bk-code-display.js
var f = new c(d, "bk-button-copy"), p = class extends n {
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
		u,
		l,
		r`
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
		let e = [...this.code], t = Math.floor(this.group) > 0 ? Math.floor(this.group) : e.length, n = [];
		for (let r = 0; r < e.length; r += t) n.push(e.slice(r, r + t));
		return n;
	}
	willUpdate(e) {
		e.has("label") && (this.internals.role = this.label ? "group" : null, this.internals.ariaLabel = this.label || null), this.copyable && f.start();
	}
	async getUpdateComplete() {
		let e = await super.getUpdateComplete();
		return this.copyable && await f.start(), e;
	}
	render() {
		let n = this.code;
		return e`<span class="code" part="code" translate="no" aria-hidden="true">${this.groups.map((t) => e`<span class="group" part="group">${t.map((t) => e`<span class="char" part="char">${t}</span>`)}</span>`)}</span>
      <span class="sr-only">${[...n].join(" ")}</span>
      ${this.copyable && n ? e`<bk-button-copy part="copy" value=${n} size=${this.size === "lg" ? "md" : "sm"}
        label=${this.label ? this.i18n.t("copyItem", { item: this.label }) : t}></bk-button-copy>` : t}`;
	}
};
s("bk-code-display", p);
export { p as t };
