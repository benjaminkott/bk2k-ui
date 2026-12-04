import { a as e, l as t, t as n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/define-nYcWf8OA.js";
import { t as i } from "./chunks/slots-CS9tU4ID.js";
import { t as a } from "./chunks/styles-QDmRJ8kG.js";
// dist/components/bk-badge.js
var o = class extends n {
	slots = new i(this);
	static styles = [a, t`
    :host {
      position: relative; display: inline-flex; flex: none; vertical-align: middle;
      padding-inline-end: var(--bk-badge-offset-inline, var(--bk-space-1-5));
    }
    .badge {
      position: absolute; inset-inline-end: 0; bottom: calc(-1 * var(--bk-badge-offset-block, var(--bk-space-1)));
      display: inline-flex; border-radius: var(--bk-badge-radius, var(--bk-radius-sm));
      background: var(--bk-badge-bg, var(--bk-layer-raised-bg));
      box-shadow: var(--bk-badge-ring, var(--bk-ring-separator));
    }
    .badge[hidden] { display: none; }
    @media (forced-colors: active) { .badge { box-shadow: none; outline: var(--bk-border-width) solid Canvas; } }
  `];
	render() {
		return e`<slot></slot><span class="badge" part="badge" ?hidden=${!this.slots.has("badge")}><slot name="badge"></slot></span>`;
	}
};
r("bk-badge", o);
export { o as BkBadge };
