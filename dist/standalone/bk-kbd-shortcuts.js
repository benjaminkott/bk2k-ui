import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/i18n-PfFKELlG.js";
import { a, n, t, u as r } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/define-C1_30Ewy.js";
import { t as e } from "./chunks/styles-BFPFCrrC.js";
import { b as o, s } from "./chunks/shortcuts-YgZS8YMW.js";
import "./bk-kbd.js";
// dist/components/bk-kbd-shortcuts.js
var c = class extends t {
	static properties = { shortcuts: { attribute: !1 } };
	unsubscribe;
	connectedCallback() {
		super.connectedCallback(), this.unsubscribe = o(() => this.requestUpdate());
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.unsubscribe?.();
	}
	static styles = [e, r`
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
		let t = (this.shortcuts ?? s()).filter((a) => !a.hidden), r = [...new Set(t.map((a) => a.group ?? ""))];
		return a`<div class="groups">${r.map((r, i) => a`<section part="group" aria-labelledby=${r ? `g${i}` : n}>
      ${r ? a`<h3 id=${`g${i}`} part="group-heading">${r}</h3>` : n}
      <dl>${t.filter((a) => (a.group ?? "") === r).map((n) => a`<div class="row" part="row">
        <dt>${n.label}</dt><dd><bk-kbd keys=${n.keys}></bk-kbd></dd>
      </div>`)}</dl>
    </section>`)}</div>`;
	}
};
i("bk-kbd-shortcuts", c);
export { c as BkKbdShortcuts };
