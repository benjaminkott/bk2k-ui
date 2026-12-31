import "./chunks/tokens-B-dk20vn.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/loading-DJ3qrupp.js";
import "./chunks/slots-BPZzc_Aq.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-D-2u6MTc.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./bk-spinner.js";
import "./chunks/shortcuts-CDgliryp.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/first-focus-BWNeTXOY.js";
import "./chunks/command-DsBfHD9-.js";
import "./chunks/sheet-CWfzZdsI.js";
import "./chunks/popover-base-C51Kz-gF.js";
import "./chunks/scope-CMT3wj2Y.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t as e } from "./chunks/define-DGRS8iyw.js";
import { c, t as s } from "./chunks/i18n-B_REup1t.js";
import { r } from "./chunks/events-CslF_ewR.js";
import { t as l } from "./chunks/styles-BzahBZEO.js";
import "./bk-button.js";
import "./bk-popover.js";
import "./chunks/info-oLiVyFm8.js";
// dist/i18n/parts/en/components/bk-popover-help.js
c("en", "components/bk-popover-help", {
	close: "Close",
	content: "Content",
	moreInformation: "More information"
});
// dist/components/bk-popover-help.js
var o = class extends i {
	static shadowRootOptions = {
		...t.shadowRootOptions,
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
	i18n = new s(this);
	constructor() {
		super(), this.placement = "bottom-start", this.size = "sm";
	}
	static styles = [l, u`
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
		let t = this.label || this.i18n.t("moreInformation");
		return a`<bk-popover part="popover" placement=${this.placement} label=${this.heading || t}
      @open=${() => r(this, "open")} @close=${() => r(this, "close")}>
      <bk-button slot="trigger" part="button" variant="quiet" size=${this.size} icon="info" label=${t}></bk-button>
      <div class="content">${this.heading ? a`<p class="heading" part="heading">${this.heading}</p>` : n}<slot></slot></div>
    </bk-popover>`;
	}
};
e("bk-popover-help", o);
export { o as BkPopoverHelp };
