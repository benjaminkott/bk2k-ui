import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/i18n-BcvrIcOe.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/slots-CMcjrBqF.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-EHqYTWca.js";
import "./bk-spinner.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/block-BnkC6tdx.js";
import "./chunks/check-circle-DYcaKS5n.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import "./chunks/description-DXoJ8atg.js";
import "./chunks/do-not-disturb-on-BTVzpQ16.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/front-hand-DK5FZLl4.js";
import "./chunks/radio-button-unchecked-foezL01z.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-Bn9pvQ8I.js";
import { t as i } from "./chunks/styles-DasXxGNe.js";
import { BkTasksItem as a } from "./bk-tasks-item.js";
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
		super(), this.label = "", this.divided = !1, this.internals.role = "list", this.addEventListener("keydown", (e) => this.onKeydown(e));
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
	willUpdate(e) {
		super.willUpdate(e), this.internals.ariaLabel = this.label || null;
	}
	get rows() {
		return [...this.children].filter((e) => e instanceof a && !e.hidden && !!e.shadowRoot?.querySelector("button.row"));
	}
	onKeydown(e) {
		let t = e.composedPath()[0];
		if (!(t instanceof HTMLElement) || !t.matches("button.row")) return;
		let n = this.rows, r = n.findIndex((e) => e.shadowRoot === t.getRootNode());
		if (r < 0) return;
		let i = n.length - 1, a = {
			ArrowDown: Math.min(r + 1, i),
			ArrowUp: Math.max(r - 1, 0),
			Home: 0,
			End: i
		}[e.key];
		a !== void 0 && (e.preventDefault(), e.stopPropagation(), n[a].focus());
	}
	render() {
		return e`<slot></slot>`;
	}
};
r("bk-tasks", o);
export { o as BkTasks };
