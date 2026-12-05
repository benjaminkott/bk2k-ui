import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/i18n-CVGeNNBO.js";
import { t as a } from "./chunks/define-CzVPD4Zi.js";
import { r as o } from "./chunks/events-DQ4e9cPN.js";
import { t as s } from "./chunks/styles-DwSR-9a3.js";
import "./bk-button.js";
import "./bk-popover.js";
import "./chunks/info-DxwIeCXS.js";
// dist/components/bk-popover-help.js
var c = class extends n {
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
	i18n = new i(this);
	constructor() {
		super(), this.placement = "bottom-start", this.size = "sm";
	}
	static styles = [s, r`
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
      @open=${() => o(this, "open")} @close=${() => o(this, "close")}>
      <bk-button slot="trigger" part="button" variant="quiet" size=${this.size} icon="info" label=${n}></bk-button>
      <div class="content">${this.heading ? e`<p class="heading" part="heading">${this.heading}</p>` : t}<slot></slot></div>
    </bk-popover>`;
	}
};
a("bk-popover-help", c);
export { c as BkPopoverHelp };
