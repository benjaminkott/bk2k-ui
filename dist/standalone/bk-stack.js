import "./chunks/look-DOEVNJBy.js";
import { I as e, K as t, X as n, Y as r, Z as i, ct as a, it as o } from "./chunks/base-s3v2ML2a.js";
// dist/components/bk-stack.js
var s = /* @__PURE__ */ new Set([
	"bk-card",
	"bk-surface",
	"bk-panel"
]), c = class extends r {
	static properties = { align: { reflect: !0 } };
	internals = this.attachInternals();
	content = n(this, () => this.look());
	connectedCallback() {
		super.connectedCallback(), this.content.observe(this, {
			childList: !0,
			characterData: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: ["hidden", "slot"]
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.content.disconnect();
	}
	willUpdate() {
		this.look();
	}
	look() {
		let e = [...i(this)?.children ?? []].filter((e) => !e.hasAttribute("hidden") && !(e.getAttribute("slot") ?? ""));
		![...i(this)?.childNodes ?? []].some((e) => e.nodeType === 3 && !!e.textContent?.trim()) && e.length > 0 && e.every((e) => s.has(e.localName)) ? this.internals.states.add("containers") : this.internals.states.delete("containers");
	}
	static styles = [e, a`
    /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. inherit = as if it weren't there. */
    :host { display: flex; flex-direction: column; gap: var(--bk-stack-gap, var(--bk-space-flow)); min-width: 0; text-align: inherit !important; align-items: var(--_bk-page-section-items, normal); }
    :host(:state(containers)) { gap: var(--bk-stack-gap, calc(2.5 * var(--bk-page-space, calc(var(--bk-space-components) / 2.5)))); }
    :host([hidden]) { display: none; }
    :host([align="start"]) { align-items: flex-start; }
    :host([align="center"]) { align-items: center; }
    :host([align="end"]) { align-items: flex-end; }
    /* A grid counts its columns from its width: it takes the whole width, also in a centred stack (a centred band). */
    ::slotted(bk-grid) { align-self: stretch; }
  `];
	render() {
		return o`<slot></slot>`;
	}
};
t("bk-stack", c);
export { c as BkStack };
