import "./chunks/tokens-B-dk20vn.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/i18n-B_REup1t.js";
import "./chunks/slots-BPZzc_Aq.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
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
import { a as e, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DGRS8iyw.js";
import { t as n } from "./chunks/styles-BzahBZEO.js";
import { BkTasksItem as a } from "./bk-tasks-item.js";
// dist/components/bk-tasks.js
var o = class extends i {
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
	connectedCallback() {
		super.connectedCallback(), this.updateColumns();
	}
	updateColumns() {
		let e = [...this.children].filter((e) => e instanceof a).map((e) => e.columns);
		e.some((e) => e.job || e.button) && !e.some((e) => e.chevron) && !this.parentElement?.closest("bk-tasks-item") ? this.internals.states.add("flat") : this.internals.states.delete("flat");
	}
	static styles = [n, r`
    /* In the content of a task the list gives back the inset of the content, so its rows line up with the task's. */
    :host { display: block; margin-inline: calc(-1 * var(--_bk-tasks-nest, 0px)); }
    /* With hairlines the rows keep a small inset, so the tint of an open row does not touch a line. */
    :host { --_bk-tasks-inset: 0px; }
    :host { --_bk-tasks-chevron: grid; }
    :host(:state(flat)) { --_bk-tasks-chevron: none; }
    :host([divided]) { --_bk-tasks-inset: var(--bk-tasks-inset, var(--bk-space-1)); }
    :host([divided]) ::slotted(bk-tasks-item:not(:first-child)) {
      border-block-start: var(--bk-border-width) solid var(--bk-tasks-divider, var(--bk-line));
    }
  `];
	willUpdate(e) {
		super.willUpdate(e), this.internals.ariaLabel = this.label || null;
	}
	get rows() {
		return [...this.children].filter((e) => e instanceof a && !e.hidden && !!e.shadowRoot?.querySelector("button.row, a.row"));
	}
	onKeydown(e) {
		let r = e.composedPath()[0];
		if (!(r instanceof HTMLElement) || !r.matches("button.row, a.row, button.toggle")) return;
		let i = this.rows, t = i.findIndex((e) => e.shadowRoot === r.getRootNode());
		if (t < 0) return;
		let n = i.length - 1, a = {
			ArrowDown: Math.min(t + 1, n),
			ArrowUp: Math.max(t - 1, 0),
			Home: 0,
			End: n
		}[e.key];
		a !== void 0 && (e.preventDefault(), e.stopPropagation(), i[a].focus());
	}
	render() {
		return e`<slot @slotchange=${this.updateColumns}></slot>`;
	}
};
t("bk-tasks", o);
export { o as BkTasks };
