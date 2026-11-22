import { a as e, f as t, l as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { t as i } from "./chunks/slots-CS9tU4ID.js";
import { t as a } from "./chunks/styles-DGcyDZbc.js";
// dist/components/bk-badged.js
var o = class extends e {
	slots = new i(this);
	static styles = [a, t`
    :host {
      position: relative; display: inline-flex; flex: none; vertical-align: middle;
      padding-inline-end: var(--bk-badged-offset-inline, var(--bk-space-1-5));
    }
    .badge {
      position: absolute; inset-inline-end: 0; bottom: calc(-1 * var(--bk-badged-offset-block, var(--bk-space-1)));
      display: inline-flex; border-radius: var(--bk-badged-radius, var(--bk-radius-sm));
      background: var(--bk-badged-bg, var(--bk-layer-raised-bg));
      box-shadow: var(--bk-badged-ring, var(--bk-ring-separator));
    }
    .badge[hidden] { display: none; }
    @media (forced-colors: active) { .badge { box-shadow: none; outline: var(--bk-border-width) solid Canvas; } }
  `];
	render() {
		return n`<slot></slot><span class="badge" part="badge" ?hidden=${!this.slots.has("badge")}><slot name="badge"></slot></span>`;
	}
};
r("bk-badged", o);
export { o as BkBadged };
