import { o as e, p as t, s as n, t as r, u as i } from "./chunks/define-DLAUWXzs.js";
import { t as a } from "./chunks/i18n-Da_0Hx4k.js";
import { t as o } from "./chunks/styles-cWiQpthe.js";
import "./bk-avatar.js";
// dist/components/bk-avatar-group.js
var s = class extends e {
	static properties = {
		max: { type: Number },
		hiddenCount: { state: !0 }
	};
	constructor() {
		super(), this.hiddenCount = 0;
	}
	static styles = [o, t`
    /* Earlier avatars sit on top (z-index from layout()), so their initials stay readable. */
    :host { display: inline-flex; align-items: center; isolation: isolate; --_bk-avatar-group-overlap: var(--bk-avatar-group-overlap, calc(-1 * var(--bk-space-1))); }
    ::slotted(bk-avatar) { box-shadow: 0 0 0 var(--bk-space-0) var(--bk-avatar-ring, transparent), var(--bk-ring-separator); }
    /* The avatar before covers the start of the next one, with its body and its ring: the next one reads the covered
       width and centres its initials in the rest. */
    ::slotted(bk-avatar:not(:first-child)) { margin-inline-start: var(--_bk-avatar-group-overlap); --_bk-avatar-group-cover: calc(var(--bk-space-0) - var(--_bk-avatar-group-overlap)); }
    .more {
      display: inline-grid; place-items: center; min-width: var(--_bk-avatar-group-size, var(--bk-avatar-size-md)); height: var(--_bk-avatar-group-size, var(--bk-avatar-size-md)); padding: 0 var(--bk-space-1-5); padding-inline-start: calc(var(--bk-space-1-5) + var(--bk-space-0) - var(--_bk-avatar-group-overlap)); margin-inline-start: var(--_bk-avatar-group-overlap);
      border-radius: var(--bk-radius-full); background: var(--bk-surface-3); color: var(--bk-text-muted);
      font-size: var(--bk-text-xs); font-weight: var(--bk-weight-semibold); box-shadow: 0 0 0 var(--bk-space-0) var(--bk-avatar-ring, transparent), var(--bk-ring-separator);
    }
  `];
	i18n = new a(this);
	avatars = [];
	willUpdate(e) {
		e.has("max") && this.layout();
	}
	onSlot(e) {
		this.avatars = e.target.assignedElements(), this.layout();
	}
	layout() {
		let { avatars: e } = this, t = this.max ?? Infinity;
		e.forEach((n, r) => {
			n.hidden = r >= t, n.style.zIndex = String(e.length - r);
		}), this.hiddenCount = Math.max(0, e.length - t), this.style.setProperty("--_bk-avatar-group-size", `var(--bk-avatar-size-${e[0]?.getAttribute("size") || "md"})`);
	}
	render() {
		return i`<slot @slotchange=${this.onSlot}></slot>${this.hiddenCount ? i`<span class="more" role="img" aria-label=${this.i18n.t("moreCount", { count: this.hiddenCount })}>+${this.hiddenCount}</span>` : n}`;
	}
};
r("bk-avatar-group", s);
export { s as BkAvatarGroup };
