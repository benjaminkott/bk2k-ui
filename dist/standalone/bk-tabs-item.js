import { p as e, t, u as n } from "./chunks/define-DLAUWXzs.js";
import { n as r } from "./chunks/events-DQ4e9cPN.js";
import { t as i } from "./chunks/i18n-Da_0Hx4k.js";
import { n as a, t as o } from "./chunks/choice-item-DM-V2gRm.js";
import "./chunks/bk-icon-ClvvbaBL.js";
// dist/components/bk-tabs-item.js
var s = class extends o {
	static properties = {
		...o.properties,
		selected: {
			type: Boolean,
			reflect: !0
		},
		removable: {
			type: Boolean,
			reflect: !0
		},
		closeLabel: { attribute: "close-label" }
	};
	i18n = new i(this);
	hinted = !1;
	constructor() {
		super(), this.selected = !1, this.removable = !1;
	}
	get text() {
		return this.label || this.textContent?.replace(/\s+/g, " ").trim() || this.value;
	}
	requestRemove() {
		return !this.removable || this.disabled ? !1 : r(this, "remove", { value: this.value }, !0);
	}
	updated(e) {
		super.updated(e);
		let t = this.removable && !this.href && !this.disabled;
		if (t) {
			this.setAttribute("aria-keyshortcuts", "Delete");
			let e = this.i18n.t("tabCloseHint");
			this.getAttribute("aria-description") !== e && this.setAttribute("aria-description", e);
		} else this.hinted && (this.removeAttribute("aria-keyshortcuts"), this.removeAttribute("aria-description"));
		this.hinted = t;
	}
	render() {
		if (!this.removable || this.href) return super.render();
		let e = this.closeLabel || this.i18n.t("tabClose", { item: this.text });
		return n`${super.render()}<span class="close" part="close" aria-hidden="true" title=${e}
      @click=${(e) => {
			e.stopPropagation(), this.requestRemove();
		}}><bk-icon name="close"></bk-icon></span>`;
	}
	get current() {
		return this.selected;
	}
	static styles = [...a, e`
    :host {
      flex: none;
      --_ci-height: var(--_tab-h, var(--bk-control-md));
      --_ci-min-width: var(--bk-space-6);
      --_ci-padding: var(--_tab-px, var(--bk-space-3));
      --_ci-gap: var(--bk-tabs-tab-gap, var(--bk-space-2));
      --_ci-justify: var(--_tab-justify, center);
      --_ci-radius: var(--_tab-radius, var(--bk-tabs-tab-radius, var(--bk-radius-sm)));
      --_ci-font-size: var(--_tab-fs, var(--bk-type-body));
      --_ci-font-weight: var(--bk-tabs-tab-font-weight, var(--bk-control-weight, var(--bk-weight-medium)));
      --_ci-icon-size: var(--_tab-icon, var(--bk-control-icon-md));
      --_ci-icon-color: var(--bk-tabs-tab-icon-color, currentColor);
      --_ci-fg: var(--bk-tabs-tab-fg, var(--bk-text-muted));
      --_ci-hover-fg: var(--bk-tabs-tab-hover-fg, var(--bk-text));
      --_ci-hover-bg: var(--bk-tabs-tab-hover-bg, var(--bk-hover));
      --_ci-pressed-bg: var(--bk-tabs-tab-pressed-bg, var(--bk-pressed));
      --_ci-selected-fg: var(--_tab-fg-selected, var(--bk-tabs-tab-selected-fg, var(--bk-text)));
      --_ci-selected-bg: var(--_tab-bg-selected, transparent);
      --_ci-count-bg: var(--bk-tabs-count-bg, var(--bk-count-bg));
      --_ci-count-fg: var(--bk-tabs-count-fg, var(--bk-count-fg));
      --_ci-count-selected-bg: var(--bk-tabs-count-selected-bg, var(--bk-count-selected-bg));
      --_ci-count-selected-fg: var(--bk-tabs-count-selected-fg, var(--bk-count-selected-fg));
    }
    .icon-only { inline-size: var(--_ci-height); }
    /* The close button sits at the end of the tab; the label leaves room for it. */
    :host([removable]) .item { padding-inline-end: calc(var(--bk-tabs-close-size, var(--bk-space-6)) + var(--bk-space-2)); }
    .close {
      position: absolute; inset-block: 0; inset-inline-end: var(--bk-space-1); margin-block: auto; padding: 0;
      display: inline-grid; place-items: center; inline-size: var(--bk-tabs-close-size, var(--bk-space-6)); block-size: var(--bk-tabs-close-size, var(--bk-space-6));
      border-radius: var(--bk-tabs-close-radius, var(--bk-radius-sm)); background: transparent;
      color: var(--bk-tabs-close-fg, var(--bk-text-muted)); cursor: pointer; --bk-icon-size: var(--bk-icon-xs);
      transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    @media (hover: hover) { .close:hover { background: var(--bk-tabs-close-hover-bg, var(--bk-hover)); color: var(--bk-text); } }
    .close::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    .close:active { background: var(--bk-tabs-tab-pressed-bg, var(--bk-pressed)); }
    :host([disabled]) .close { display: none; }
    /* Selection indicator (underline variant): a bar on the edge facing the panels */
    .item::after {
      content: ""; position: absolute; pointer-events: none; inset: var(--_tab-indicator-inset, auto 0 0 0);
      block-size: var(--_tab-indicator-block, var(--bk-tabs-indicator-width, var(--bk-indicator-width))); inline-size: var(--_tab-indicator-inline, auto);
      border-radius: var(--bk-radius-full); background: var(--bk-tabs-indicator, var(--bk-accent-solid));
      display: var(--_tab-indicator-display, block); opacity: 0; scale: var(--_tab-indicator-scale, 0.5 1);
      transition: opacity var(--bk-duration) var(--bk-ease), scale var(--bk-duration) var(--bk-ease);
    }
    :host([selected]) .item::after { opacity: 1; scale: 1; }
    @media (forced-colors: active) {
      .item::after { background: Highlight; }
      :host([selected]) .item { outline: var(--bk-border-width) solid Highlight; }
    }
  `];
};
t("bk-tabs-item", s);
export { s as BkTabsItem };
