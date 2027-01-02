import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/first-focus-BWNeTXOY.js";
import "./chunks/command-DsBfHD9-.js";
import "./chunks/sheet-CE9Rpu9q.js";
import "./chunks/popover-base-hCDINhF1.js";
import "./chunks/scope-NXoTYaEA.js";
import { X as e, _ as s, at as n, c, lt as i, nt as a, q as o, t, tt as r } from "./chunks/base-BHYrK8c5.js";
import { v as l } from "./chunks/state-C5jUTwtS.js";
import "./chunks/common-DByvcmBg.js";
import "./bk-popover.js";
import "./chunks/icons-shared-D12Y9uf9.js";
// dist/i18n/parts/en/components/bk-popover-help.js
c("en", "components/bk-popover-help", {
	close: "Close",
	content: "Content",
	moreInformation: "More information"
});
// dist/components/bk-popover-help.js
var u = class extends e {
	static shadowRootOptions = {
		...r.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		heading: {},
		label: {},
		placement: {
			reflect: !0,
			useDefault: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		}
	};
	i18n = new t(this);
	constructor() {
		super(), this.placement = "bottom-start", this.size = "sm";
	}
	static styles = [s, i`
    :host { display: inline-flex; vertical-align: middle; }
    bk-button { --bk-button-quiet-fg: var(--bk-popover-help-fg, var(--bk-text-muted)); }
    bk-popover { --bk-popover-max-width: var(--bk-popover-help-max-width, var(--bk-popup-width-sm)); }
    .content { display: grid; gap: var(--bk-popover-help-gap, var(--bk-space-1)); }
    .heading {
      margin: 0; font-size: var(--bk-popover-help-heading-size, var(--bk-type-body));
      font-weight: var(--bk-popover-help-heading-weight, var(--bk-weight-semibold));
    }
  `];
	show() {
		this.inner?.show();
	}
	hide() {
		this.inner?.hide();
	}
	get inner() {
		return this.renderRoot?.querySelector("bk-popover") ?? null;
	}
	render() {
		let e = this.label || this.i18n.t("moreInformation");
		return n`<bk-popover part="popover" placement=${this.placement} label=${this.heading || e}
      @open=${() => l(this, "open")} @close=${() => l(this, "close")}>
      <bk-button slot="trigger" part="button" variant="quiet" size=${this.size} icon="info" label=${e}></bk-button>
      <div class="content">${this.heading ? n`<p class="heading" part="heading">${this.heading}</p>` : a}<slot></slot></div>
    </bk-popover>`;
	}
};
o("bk-popover-help", u);
export { u as BkPopoverHelp };
