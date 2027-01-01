import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/icons-shared-BTLH2kHh.js";
import { K as e, Y as t, _ as n, ct as r, it as i } from "./chunks/base-DaKMC_vQ.js";
import { lt as a } from "./chunks/common-B4VP6NqQ.js";
import { BkTasksItem as o } from "./bk-tasks-item.js";
// dist/components/bk-tasks.js
var s = class extends t {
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
		let e = [...this.children].filter((e) => e instanceof o).map((e) => e.columns);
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
		return [...this.children].filter((e) => e instanceof o && !e.hidden && !!e.shadowRoot?.querySelector("button.row, a.row"));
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
	places = /* @__PURE__ */ new Map();
	onSlot = () => {
		this.updateColumns();
		let e = [...this.children], t = this.places, n = [...t.keys()].filter((e) => e.parentElement === this), r = e.filter((e) => t.has(e)).filter((e, t) => e !== n[t]);
		e.length < 2 ? this.places = /* @__PURE__ */ new Map() : a(() => {
			let n = new Map(e.filter((e) => e.isConnected).map((e) => [e, e.offsetTop]));
			return this.places = n, () => {
				if (r.length && !matchMedia("(prefers-reduced-motion: reduce)").matches) for (let e of r) {
					let r = t.get(e) - (n.get(e) ?? t.get(e));
					r && e.animate({ translate: [`0 ${r}px`, "0 0"] }, {
						duration: 300,
						easing: "cubic-bezier(0.2, 0, 0, 1)"
					});
				}
			};
		});
	};
	render() {
		return i`<slot @slotchange=${this.onSlot}></slot>`;
	}
};
e("bk-tasks", s);
export { s as BkTasks };
