import "./look-DOEVNJBy.js";
import { ct as e, lt as t } from "./base-s3v2ML2a.js";
// dist/internal/tags.js
var n = class {
	typed;
	pasted;
	split;
	constructor(e) {
		let t = e || void 0;
		this.typed = t ?? ",", this.split = RegExp(`[${r(this.typed)}]+`), this.pasted = RegExp(`[${r(t ?? ",;")}\\n\\r\\t]+`);
	}
	ends(e) {
		return e.length === 1 && this.typed.includes(e);
	}
	join(e) {
		let t = [...this.typed][0];
		return e.join(t === " " ? " " : `${t} `);
	}
};
function r(e) {
	return [...e].map((e) => e === " " ? "\\s" : e.replace(/[\\\]^-]/g, "\\$&")).join("");
}
function i(e, t) {
	return e.split(t).map((e) => e.trim()).filter(Boolean);
}
function a(e, t, n) {
	let r = e.clipboardData?.getData("text") ?? "";
	if (n.pasted.test(r)) return e.preventDefault(), i(t + r, n.pasted);
}
function o(n) {
	let r = t(`--bk-${n}`);
	return e`
    .box { cursor: text; }
    .values { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; align-items: center; gap: var(${r}-tag-gap, var(--bk-space-1)); }
    /*
     * The chips sit in the box as its buttons do: the same gap above, below and at the start (the inset of the
     * control box), the height of a button and a concentric corner. One row of chips keeps the height of the field.
     */
    .box.has-tags { padding-block: var(${r}-tags-padding, var(--_bk-control-box-inset)); }
    :host .box.tags-first { padding-inline-start: var(${r}-tags-padding, var(--_bk-control-box-inset)); }
    .has-tags bk-chip, .has-tags ::slotted(bk-chip) {
      --bk-chip-height: var(--_bk-control-box-button-size);
      --bk-chip-radius: var(--_bk-control-box-button-radius);
    }
    .tags { display: contents; }
    bk-chip, ::slotted(bk-chip) { max-width: 100%; }
    input { text-overflow: ellipsis; }
    /* The text after the chips needs only the width of a pointer target: it stays in the row of the chips while it can. */
    .has-tags input { min-width: var(${r}-input-min-width, var(--bk-target-min)); width: auto; }
    input:disabled { cursor: not-allowed; }
    /* Disabled with chips: the chips keep their text contrast (a dimmed box fails 4.5:1); the sunken fill and the cursor show the state. */
    :host([disabled]) .box.has-tags { opacity: 1; }
    :host([disabled]) .box.has-tags input { opacity: var(--bk-disabled-opacity); }
  `;
}
export { o as i, a as n, i as r, n as t };
