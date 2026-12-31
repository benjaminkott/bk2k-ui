import "./chunks/tokens-B-dk20vn.js";
import { a, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DGRS8iyw.js";
import { n } from "./chunks/slots-BPZzc_Aq.js";
import { t as e } from "./chunks/styles-BzahBZEO.js";
// dist/components/bk-badge.js
var o = class extends i {
	slots = new n(this);
	static styles = [e, r`
    :host {
      position: relative; display: inline-flex; flex: none; vertical-align: middle;
      padding-inline-end: var(--bk-badge-offset-inline, var(--bk-space-1-5));
    }
    .badge {
      position: absolute; inset-inline-end: 0; bottom: calc(-1 * var(--bk-badge-offset-block, var(--bk-space-1)));
      display: inline-flex; border-radius: var(--bk-badge-radius, var(--bk-radius-sm));
      /* The colour under the badge: the tint over the ground, as a gradient over a colour and as two stacked rings. */
      --_bk-badge-ground: var(--bk-ground, var(--bk-layer-raised-bg));
      --_bk-badge-tint: var(--bk-ground-tint, transparent);
      background: var(--bk-badge-bg, linear-gradient(var(--_bk-badge-tint), var(--_bk-badge-tint)) var(--_bk-badge-ground));
      box-shadow: var(--bk-badge-ring, 0 0 0 var(--bk-ring-separator-width) var(--_bk-badge-tint), 0 0 0 var(--bk-ring-separator-width) var(--_bk-badge-ground));
    }
    .badge[hidden] { display: none; }
    @media (forced-colors: active) { .badge { box-shadow: none; outline: var(--bk-border-width) solid Canvas; } }
  `];
	render() {
		return a`<slot></slot><span class="badge" part="badge" ?hidden=${!this.slots.has("badge")}><slot name="badge"></slot></span>`;
	}
};
t("bk-badge", o);
export { o as BkBadge };
