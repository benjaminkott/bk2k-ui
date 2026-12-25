import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/slots-DwXlEYGR.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-ClxGs0Jf.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-CE-5UvY5.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/command-rZlbOYA9.js";
import "./chunks/sheet-Cq4aw3kI.js";
import "./chunks/popover-base-CtowJGK1.js";
import "./chunks/scope-fis4cw54.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { c, l, t as o } from "./chunks/i18n-D3y5_9G0.js";
import { t as s } from "./chunks/define-bCbYtSG7.js";
import { r } from "./chunks/events-CslF_ewR.js";
import { t as e } from "./chunks/styles-X0gPQvC3.js";
import "./bk-button.js";
import "./bk-popover.js";
import "./chunks/info-oLiVyFm8.js";
// dist/i18n/parts/load/components/bk-popover-help.js
l("en", "components/bk-popover-help", {
	close: "Close",
	content: "Content",
	moreInformation: "More information"
}), c("components/bk-popover-help", { de: () => import("./chunks/bk-popover-help-Bdku0mQG.js") });
// dist/components/bk-popover-help.js
var i = class extends t {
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
	i18n = new o(this);
	constructor() {
		super(), this.placement = "bottom-start", this.size = "sm";
	}
	static styles = [e, u`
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
s("bk-popover-help", i);
export { i as BkPopoverHelp };
