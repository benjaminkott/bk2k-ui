import "./chunks/tokens-bv_cwaDR.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-Bn9pvQ8I.js";
import { t as i } from "./chunks/slots-CMcjrBqF.js";
import { t as a } from "./chunks/styles-DasXxGNe.js";
// dist/components/bk-badge.js
var o = class extends t {
	slots = new i(this);
	static styles = [a, n`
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
		return e`<slot></slot><span class="badge" part="badge" ?hidden=${!this.slots.has("badge")}><slot name="badge"></slot></span>`;
	}
};
r("bk-badge", o);
export { o as BkBadge };
