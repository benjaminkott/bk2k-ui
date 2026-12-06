import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-BM8h1JiS.js";
import { t as i } from "./chunks/styles-DasXxGNe.js";
// dist/components/bk-drop-target.js
var a = class extends t {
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
	static styles = [i, n`
    :host { display: block; }
    :host(:state(receiving)) {
      outline: var(--bk-drop-target-width, 2px) dashed var(--bk-drop-target-color, var(--bk-accent-solid));
      outline-offset: var(--bk-drop-target-offset, var(--bk-focus-offset));
      border-radius: var(--bk-drop-target-radius, var(--bk-radius-container, var(--bk-radius-lg)));
    }
    @media (forced-colors: active) { :host(:state(receiving)) { outline-color: Highlight; } }
  `];
	acceptsType(e) {
		if (!e.dataTransfer) return !1;
		let t = this.accept.split(/[\s,]+/).filter(Boolean);
		return !t.length || t.some((t) => e.dataTransfer.types.includes(t));
	}
	takes(e) {
		return !this.disabled && this.acceptsType(e);
	}
	refuse(e) {
		return !this.disabled || !this.acceptsType(e) ? !1 : (e.preventDefault(), e.dataTransfer.dropEffect = "none", !0);
	}
	set receiving(e) {
		e ? this.internals.states.add("receiving") : this.internals.states.delete("receiving");
	}
	onEnter = (e) => {
		this.takes(e) && (e.preventDefault(), this.depth++, this.receiving = !0);
	};
	onOver = (e) => {
		!this.refuse(e) && this.takes(e) && (e.preventDefault(), e.dataTransfer.dropEffect = this.effect, this.receiving = !0);
	};
	onLeave = (e) => {
		this.takes(e) && (this.depth = Math.max(0, this.depth - 1), this.depth || (this.receiving = !1));
	};
	onDrop = (e) => {
		this.refuse(e) ? e.stopImmediatePropagation() : this.takes(e) && (e.preventDefault(), this.depth = 0, this.receiving = !1);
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
