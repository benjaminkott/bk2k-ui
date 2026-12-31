import "./chunks/tokens-B-dk20vn.js";
import "./chunks/i18n-CZhU98gG.js";
import { a, n, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DhPnT8na.js";
import { t as e } from "./chunks/same-data-Cn9XjJGn.js";
import { t as o } from "./chunks/styles-BzahBZEO.js";
import { b as c, s } from "./chunks/shortcuts-ZyR_YE_q.js";
import "./bk-kbd.js";
// dist/components/bk-kbd-shortcuts.js
var l = class extends i {
	static properties = { shortcuts: {
		attribute: !1,
		hasChanged: e
	} };
	unsubscribe;
	connectedCallback() {
		super.connectedCallback(), this.unsubscribe = c(() => this.requestUpdate());
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.unsubscribe?.();
	}
	static styles = [o, r`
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
		let r = (this.shortcuts ?? s()).filter((a) => !a.hidden), i = [...new Set(r.map((a) => a.group ?? ""))];
		return a`<div class="groups">${i.map((i, t) => a`<section part="group" aria-labelledby=${i ? `g${t}` : n}>
      ${i ? a`<h3 id=${`g${t}`} part="group-heading">${i}</h3>` : n}
      <dl>${r.filter((a) => (a.group ?? "") === i).map((n) => a`<div class="row" part="row">
        <dt>${n.label}</dt><dd><bk-kbd keys=${n.keys}></bk-kbd></dd>
      </div>`)}</dl>
    </section>`)}</div>`;
	}
};
t("bk-kbd-shortcuts", l);
export { l as BkKbdShortcuts };
