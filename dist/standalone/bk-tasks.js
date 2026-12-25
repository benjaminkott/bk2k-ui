import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/i18n-D3y5_9G0.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/slots-DwXlEYGR.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-ClxGs0Jf.js";
import "./bk-spinner.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/block-pepxl00k.js";
import "./chunks/check-circle-BkiyQkao.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/do-not-disturb-on-DvbhTTgM.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/front-hand-4Uq8JwSh.js";
import "./chunks/radio-button-unchecked-BX7SiRnO.js";
import { a, t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/define-bCbYtSG7.js";
import { t as i } from "./chunks/styles-X0gPQvC3.js";
import { BkTasksItem as e } from "./bk-tasks-item.js";
// dist/components/bk-tasks.js
var o = class extends t {
	static properties = {
		label: {},
		divided: {
			type: Boolean,
			reflect: !0
		}
	};
	internals = this.attachInternals();
	constructor() {
		super(), this.label = "", this.divided = !1, this.internals.role = "list", this.addEventListener("keydown", (a) => this.onKeydown(a));
	}
	static styles = [i, n`
    /* In the content of a task the list gives back the inset of the content, so its rows line up with the task's. */
    :host { display: block; margin-inline: calc(-1 * var(--_bk-tasks-nest, 0px)); }
    /* With hairlines the rows keep a small inset, so the tint of an open row does not touch a line. */
    :host { --_bk-tasks-inset: 0px; }
    :host([divided]) { --_bk-tasks-inset: var(--bk-tasks-inset, var(--bk-space-1)); }
    :host([divided]) ::slotted(bk-tasks-item:not(:first-child)) {
      border-block-start: var(--bk-border-width) solid var(--bk-tasks-divider, var(--bk-line));
    }
  `];
	willUpdate(a) {
		super.willUpdate(a), this.internals.ariaLabel = this.label || null;
	}
	get rows() {
		return [...this.children].filter((a) => a instanceof e && !a.hidden && !!a.shadowRoot?.querySelector("button.row"));
	}
	onKeydown(a) {
		let t = a.composedPath()[0];
		if (!(t instanceof HTMLElement) || !t.matches("button.row")) return;
		let n = this.rows, r = n.findIndex((a) => a.shadowRoot === t.getRootNode());
		if (r < 0) return;
		let i = n.length - 1, e = {
			ArrowDown: Math.min(r + 1, i),
			ArrowUp: Math.max(r - 1, 0),
			Home: 0,
			End: i
		}[a.key];
		e !== void 0 && (a.preventDefault(), a.stopPropagation(), n[e].focus());
	}
	render() {
		return a`<slot></slot>`;
	}
};
r("bk-tasks", o);
export { o as BkTasks };
