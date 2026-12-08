import "./chunks/tokens-oFJsUuMP.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { a as r, i, t as a } from "./chunks/define-CbD8c8_C.js";
import { t as o } from "./chunks/styles-3vLLuSM_.js";
// dist/components/bk-divider.js
var s = /* @__PURE__ */ new Set([
	"bk-stack",
	"bk-cluster",
	"bk-grid",
	"bk-bar",
	"bk-toolbar"
]), c = class extends t {
	static properties = { orientation: { reflect: !0 } };
	internals = this.attachInternals();
	label = "";
	labelled = !1;
	observer = r(() => this.requestUpdate());
	constructor() {
		super(), this.internals.role = "separator";
	}
	connectedCallback() {
		super.connectedCallback(), this.requestUpdate(), this.observer.observe(this, {
			childList: !0,
			characterData: !0,
			subtree: !0
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	get effectiveOrientation() {
		if (this.orientation === "horizontal" || this.orientation === "vertical") return this.orientation;
		let e = this.parentElement;
		return e?.localName === "bk-toolbar" ? e.getAttribute("orientation") === "vertical" ? "horizontal" : "vertical" : "horizontal";
	}
	static styles = [o, n`
    :host {
      --_bk-divider-c: var(--bk-divider-color, var(--bk-line));
      --_bk-divider-w: var(--bk-divider-width, var(--bk-border-width));
      display: flex; align-items: center; gap: var(--bk-divider-gap, var(--bk-space-inline));
      margin-block: var(--bk-divider-spacing, var(--bk-space-flow));
      color: var(--bk-divider-label-fg, var(--bk-text-muted));
      font-size: var(--bk-divider-label-size, var(--bk-type-small)); line-height: var(--bk-line-height-tight);
    }
    .line { flex: 1 1 0; min-inline-size: 0; block-size: var(--_bk-divider-w); background: var(--_bk-divider-c); }
    .label { flex: none; max-inline-size: 80%; text-align: center; }

    :host(:state(vertical)) {
      flex-direction: column; align-self: stretch; flex: none;
      min-block-size: 1em; margin-block: var(--bk-divider-inset, var(--bk-space-1));
      margin-inline: var(--bk-divider-spacing, var(--bk-space-inline));
    }
    :host(:state(vertical)) .line { inline-size: var(--_bk-divider-w); block-size: auto; min-block-size: 0; }
    :host(:state(vertical)) .label { max-inline-size: none; }
    :host(:state(spaced)) { margin-block: 0; }
    :host(:state(spaced):state(vertical)) { margin-inline: 0; margin-block: var(--bk-divider-inset, var(--bk-space-1)); }

    @media (forced-colors: active) { .line { background: CanvasText; } }
  `];
	willUpdate(e) {
		super.willUpdate(e);
		let t = this.effectiveOrientation === "vertical", n = this.internals.states;
		t ? n.add("vertical") : n.delete("vertical"), s.has(this.parentElement?.localName ?? "") ? n.add("spaced") : n.delete("spaced"), this.internals.ariaOrientation = t ? "vertical" : "horizontal";
		let r = [...i(this)?.childNodes ?? []].some((e) => e.nodeType === Node.ELEMENT_NODE);
		this.label = i(this)?.textContent?.trim().replace(/\s+/g, " ") ?? "", this.internals.ariaLabel = this.label || null, this.labelled = r || !!this.label;
	}
	render() {
		let t = this.labelled;
		return e`<span class="line" part="line"></span><span class="label" part="label" ?hidden=${!t}><slot></slot></span><span class="line" part="line" ?hidden=${!t}></span>`;
	}
};
a("bk-divider", c);
export { c as BkDivider };
