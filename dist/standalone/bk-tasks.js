import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/i18n-PfFKELlG.js";
import "./chunks/slots-BVo3O-Mr.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-CV9Kr1gS.js";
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
import { a as e, t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/define-WfZfIn-y.js";
import { t as i } from "./chunks/styles-BFPFCrrC.js";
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
	connectedCallback() {
		super.connectedCallback(), this.updateColumns();
	}
	updateColumns() {
		let e = [...this.children].filter((e) => e instanceof a).map((e) => e.columns);
		e.some((e) => e.job || e.button) && !e.some((e) => e.chevron) && !this.parentElement?.closest("bk-tasks-item") ? this.internals.states.add("flat") : this.internals.states.delete("flat");
	}
	static styles = [i, n`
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
		let t = e.composedPath()[0];
		if (!(t instanceof HTMLElement) || !t.matches("button.row, a.row, button.toggle")) return;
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
		return e`<slot @slotchange=${this.updateColumns}></slot>`;
	}
};
r("bk-tasks", o);
export { o as BkTasks };
