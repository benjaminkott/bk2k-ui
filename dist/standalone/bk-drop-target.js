import { a as e, l as t, t as n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/define-nYcWf8OA.js";
import { t as i } from "./chunks/styles-QDmRJ8kG.js";
// dist/components/bk-drop-target.js
var a = class extends n {
	static properties = {
		accept: {},
		effect: {},
		disabled: {
			type: Boolean,
			reflect: !0
		}
	};
	internals = this.attachInternals();
	depth = 0;
	constructor() {
		super(), this.accept = "", this.effect = "move", this.disabled = !1, this.addEventListener("dragenter", this.onEnter), this.addEventListener("dragover", this.onOver), this.addEventListener("dragleave", this.onLeave), this.addEventListener("drop", this.onDrop);
	}
	static styles = [i, t`
    :host { display: block; }
    :host(:state(receiving)) {
      outline: var(--bk-drop-target-width, 2px) dashed var(--bk-drop-target-color, var(--bk-accent-solid));
      outline-offset: var(--bk-drop-target-offset, var(--bk-focus-offset));
      border-radius: var(--bk-drop-target-radius, var(--bk-radius-container, var(--bk-radius-lg)));
    }
    @media (forced-colors: active) { :host(:state(receiving)) { outline-color: Highlight; } }
  `];
	takes(e) {
		if (this.disabled || !e.dataTransfer) return !1;
		let t = this.accept.split(/[\s,]+/).filter(Boolean);
		return !t.length || t.some((t) => e.dataTransfer.types.includes(t));
	}
	set receiving(e) {
		e ? this.internals.states.add("receiving") : this.internals.states.delete("receiving");
	}
	onEnter = (e) => {
		this.takes(e) && (e.preventDefault(), this.depth++, this.receiving = !0);
	};
	onOver = (e) => {
		this.takes(e) && (e.preventDefault(), e.dataTransfer.dropEffect = this.effect, this.receiving = !0);
	};
	onLeave = (e) => {
		this.takes(e) && (this.depth = Math.max(0, this.depth - 1), this.depth || (this.receiving = !1));
	};
	onDrop = (e) => {
		this.takes(e) && (e.preventDefault(), this.depth = 0, this.receiving = !1);
	};
	updated() {
		this.disabled && (this.depth = 0, this.receiving = !1);
	}
	render() {
		return e`<slot></slot>`;
	}
};
r("bk-drop-target", a);
export { a as BkDropTarget };
