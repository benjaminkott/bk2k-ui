import "./chunks/look-DOEVNJBy.js";
import { K as e, W as t, Y as n, _ as r, ct as i, it as a } from "./chunks/base-BmP-RTiA.js";
// dist/components/bk-badge.js
var o = class extends n {
	slots = new t(this);
	static styles = [r, i`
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
e("bk-badge", o);
export { o as BkBadge };
