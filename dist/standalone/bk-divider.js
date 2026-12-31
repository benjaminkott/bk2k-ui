import "./chunks/tokens-B-dk20vn.js";
import { a, u as e } from "./chunks/lit-CE6ENMV5.js";
import { i, o, s, t } from "./chunks/define-DhPnT8na.js";
import { t as r } from "./chunks/styles-BzahBZEO.js";
// dist/components/bk-divider.js
var n = /* @__PURE__ */ new Set([
	"bk-stack",
	"bk-cluster",
	"bk-grid",
	"bk-bar",
	"bk-toolbar"
]), c = class extends i {
	static properties = { orientation: { reflect: !0 } };
	internals = this.attachInternals();
	label = "";
	labelled = !1;
	observer = s(() => this.requestUpdate());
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
		let a = this.parentElement;
		return a?.localName === "bk-toolbar" ? a.getAttribute("orientation") === "vertical" ? "horizontal" : "vertical" : "horizontal";
	}
	static styles = [r, e`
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
	willUpdate(a) {
		super.willUpdate(a);
		let e = this.effectiveOrientation === "vertical", i = this.internals.states;
		e ? i.add("vertical") : i.delete("vertical"), n.has(this.parentElement?.localName ?? "") ? i.add("spaced") : i.delete("spaced"), this.internals.ariaOrientation = e ? "vertical" : "horizontal";
		let s = [...o(this)?.childNodes ?? []].some((a) => a.nodeType === Node.ELEMENT_NODE);
		this.label = o(this)?.textContent?.trim().replace(/\s+/g, " ") ?? "", this.internals.ariaLabel = this.label || null, this.labelled = s || !!this.label;
	}
	render() {
		let e = this.labelled;
		return a`<span class="line" part="line"></span><span class="label" part="label" ?hidden=${!e}><slot></slot></span><span class="line" part="line" ?hidden=${!e}></span>`;
	}
};
t("bk-divider", c);
export { c as BkDivider };
