import { d as e, u as t } from "./lit-D8x-qXgH.js";
// dist/internal/tags.js
var n = /[,;\n\t]+/;
function r(e) {
	return e.split(n).map((e) => e.trim()).filter(Boolean);
}
function i(e, t) {
	let i = e.clipboardData?.getData("text") ?? "";
	if (n.test(i)) return e.preventDefault(), r(t + i);
}
function a(n) {
	let r = e(`--bk-${n}`);
	return t`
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
export { a as n, i as t };
