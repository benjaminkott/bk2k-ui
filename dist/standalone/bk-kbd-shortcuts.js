import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/i18n-BcvrIcOe.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/define-Bn9pvQ8I.js";
import { t as a } from "./chunks/styles-DasXxGNe.js";
import { _ as o, o as s } from "./chunks/shortcuts-CYSs3Tkf.js";
import "./bk-kbd.js";
// dist/components/bk-kbd-shortcuts.js
var c = class extends n {
	static properties = { shortcuts: { attribute: !1 } };
	unsubscribe;
	connectedCallback() {
		super.connectedCallback(), this.unsubscribe = o(() => this.requestUpdate());
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.unsubscribe?.();
	}
	static styles = [a, r`
    :host { display: block; }
    .groups { display: grid; gap: var(--bk-kbd-shortcuts-gap, var(--bk-space-5)); }
    section { display: grid; }
    h3 {
      margin: 0 0 var(--bk-space-1); font-size: var(--bk-kbd-shortcuts-heading-size, var(--bk-type-eyebrow));
      font-weight: var(--bk-weight-semibold); letter-spacing: var(--bk-tracking-label); text-transform: uppercase;
      color: var(--bk-kbd-shortcuts-heading-color, var(--bk-text-muted));
    }
    dl { margin: 0; display: grid; }
    .row {
      display: flex; align-items: center; justify-content: space-between; gap: var(--bk-space-4);
      padding-block: var(--bk-kbd-shortcuts-row-padding, var(--bk-space-2));
      border-bottom: var(--bk-border-width) solid var(--bk-kbd-shortcuts-divider, var(--bk-line));
      font-size: var(--bk-kbd-shortcuts-font-size, var(--bk-text-md)); color: var(--bk-kbd-shortcuts-fg, var(--bk-text));
      line-height: var(--bk-line-height-tight);
    }
    .row:last-child { border-bottom: 0; }
    dt { min-width: 0; }
    dd { margin: 0; flex: none; }
  `];
	render() {
		let n = (this.shortcuts ?? s()).filter((e) => !e.hidden), r = [...new Set(n.map((e) => e.group ?? ""))];
		return e`<div class="groups">${r.map((r, i) => e`<section part="group" aria-labelledby=${r ? `g${i}` : t}>
      ${r ? e`<h3 id=${`g${i}`} part="group-heading">${r}</h3>` : t}
      <dl>${n.filter((e) => (e.group ?? "") === r).map((t) => e`<div class="row" part="row">
        <dt>${t.label}</dt><dd><bk-kbd keys=${t.keys}></bk-kbd></dd>
      </div>`)}</dl>
    </section>`)}</div>`;
	}
};
i("bk-kbd-shortcuts", c);
export { c as BkKbdShortcuts };
