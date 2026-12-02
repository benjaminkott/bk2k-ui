import { o as e, p as t, s as n, t as r, u as i } from "./chunks/define-D5nfJz_H.js";
import { t as a } from "./chunks/i18n-CzvfUhTl.js";
import { t as o } from "./chunks/styles-D8KtnTo9.js";
import "./bk-button.js";
import "./bk-popover.js";
// dist/components/bk-popover-help.js
var s = class extends e {
	static shadowRootOptions = {
		...e.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		heading: {},
		label: {},
		placement: { reflect: !0 },
		size: { reflect: !0 }
	};
	i18n = new a(this);
	constructor() {
		super(), this.placement = "bottom-start", this.size = "sm";
	}
	static styles = [o, t`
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
		return i`<bk-popover part="popover" placement=${this.placement} label=${this.heading || e}>
      <bk-button slot="trigger" part="button" variant="quiet" size=${this.size} icon="info" label=${e}></bk-button>
      <div class="content">${this.heading ? i`<p class="heading" part="heading">${this.heading}</p>` : n}<slot></slot></div>
    </bk-popover>`;
	}
};
r("bk-popover-help", s);
export { s as BkPopoverHelp };
