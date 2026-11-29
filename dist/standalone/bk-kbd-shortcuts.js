import { o as e, p as t, s as n, t as r, u as i } from "./chunks/define-DLAUWXzs.js";
import { t as a } from "./chunks/styles-BOJehZUz.js";
import { g as o, s } from "./chunks/bk-kbd-D4riaNvg.js";
// dist/components/bk-kbd-shortcuts.js
var c = class extends e {
	static properties = { shortcuts: { attribute: !1 } };
	unsubscribe;
	connectedCallback() {
		super.connectedCallback(), this.unsubscribe = o(() => this.requestUpdate());
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.unsubscribe?.();
	}
	static styles = [a, t`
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
      line-height: var(--bk-leading-tight);
    }
    .row:last-child { border-bottom: 0; }
    dt { min-width: 0; }
    dd { margin: 0; flex: none; }
  `];
	render() {
		let e = (this.shortcuts ?? s()).filter((e) => !e.hidden), t = [...new Set(e.map((e) => e.group ?? ""))];
		return i`<div class="groups">${t.map((t, r) => i`<section part="group" aria-labelledby=${t ? `g${r}` : n}>
      ${t ? i`<h3 id=${`g${r}`} part="group-heading">${t}</h3>` : n}
      <dl>${e.filter((e) => (e.group ?? "") === t).map((e) => i`<div class="row" part="row">
        <dt>${e.label}</dt><dd><bk-kbd keys=${e.keys}></bk-kbd></dd>
      </div>`)}</dl>
    </section>`)}</div>`;
	}
};
r("bk-kbd-shortcuts", c);
export { c as BkKbdShortcuts };
