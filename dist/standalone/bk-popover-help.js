import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/if-defined-Cl56BkEC.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-D_ZNj2WS.js";
import "./chunks/slots-BtFY2vtW.js";
import "./chunks/anchor-CTm-xIGo.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-4P29r_Z8.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-BB4vMBTX.js";
import "./chunks/shortcuts-CnYSErhI.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/command-rZlbOYA9.js";
import "./chunks/sheet-Bmfw20qP.js";
import "./chunks/popover-base-Chv2J-mk.js";
import "./chunks/scope-DQL8ZmwS.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { c as i, l as a, t as o } from "./chunks/i18n-BSqUlzdX.js";
import { t as s } from "./chunks/define-C0eNrWwq.js";
import { r as c } from "./chunks/events-CslF_ewR.js";
import { t as l } from "./chunks/styles-QZza-cKi.js";
import "./bk-button.js";
import "./bk-popover.js";
import "./chunks/info-DxwIeCXS.js";
// dist/i18n/parts/load/components/bk-popover-help.js
a("en", "components/bk-popover-help", {
	close: "Close",
	content: "Content",
	moreInformation: "More information"
}), i("components/bk-popover-help", { de: () => import("./chunks/bk-popover-help-Bugr_4Ln.js") });
// dist/components/bk-popover-help.js
var u = class extends n {
	static shadowRootOptions = {
		...n.shadowRootOptions,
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
	static styles = [l, r`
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
		let n = this.label || this.i18n.t("moreInformation");
		return e`<bk-popover part="popover" placement=${this.placement} label=${this.heading || n}
      @open=${() => c(this, "open")} @close=${() => c(this, "close")}>
      <bk-button slot="trigger" part="button" variant="quiet" size=${this.size} icon="info" label=${n}></bk-button>
      <div class="content">${this.heading ? e`<p class="heading" part="heading">${this.heading}</p>` : t}<slot></slot></div>
    </bk-popover>`;
	}
};
s("bk-popover-help", u);
export { u as BkPopoverHelp };
