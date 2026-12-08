import "./chunks/tokens-oFJsUuMP.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/link-CIun9N24.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/if-defined-z_20pBRr.js";
import { i as a, t as o } from "./chunks/define-CbD8c8_C.js";
import { n as s } from "./chunks/events-CslF_ewR.js";
import { c, l, t as u } from "./chunks/i18n-C25ICsGB.js";
import { n as d, t as f } from "./chunks/choice-item-DL_a6-ST.js";
import { C as p } from "./chunks/styles-3vLLuSM_.js";
import "./chunks/bk-icon-CebgjnQr.js";
import "./chunks/close-CcDDKPf9.js";
// dist/i18n/parts/load/components/bk-tabs-item.js
l("en", "components/bk-tabs-item", {
	close: "Close",
	remove: "Remove",
	tabClose: "Close {item}",
	tabCloseHint: "Press Delete to close",
	tabDot: "New activity"
}), c("components/bk-tabs-item", { de: () => import("./chunks/bk-tabs-item-BodBC-3O.js") });
// dist/components/bk-tabs-item.js
var m = class extends f {
	static shadowRootOptions = {
		...n.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		...f.properties,
		selected: { type: Boolean },
		tabRole: { state: !0 },
		tabStop: { state: !0 },
		controls: { state: !0 },
		removable: {
			type: Boolean,
			reflect: !0
		},
		closeLabel: { attribute: "close-label" },
		dot: {
			type: Boolean,
			reflect: !0
		},
		dotLabel: { attribute: "dot-label" }
	};
	i18n = new u(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.selected = !1, this.removable = !1, this.dot = !1, this.tabRole = !0, this.tabStop = !1, this.controls = null;
	}
	setTabState(e) {
		this.selected = e.selected, this.tabRole = e.tab, this.tabStop = e.tabStop, this.controls = e.controls, this.internals.states[e.overflow ? "add" : "delete"]("overflow");
	}
	get overflowed() {
		return this.internals.states.has("overflow");
	}
	get labelOnHost() {
		return !1;
	}
	willUpdate(e) {
		super.willUpdate(e), e.has("selected") && this.internals.states[this.selected ? "add" : "delete"]("selected");
	}
	renderBox(t, n) {
		if (!this.tabRole) return super.renderBox(t, n);
		let r = this.removable && !this.disabled;
		return e`<span class=${t} part="base" title=${i(this.tip)} role="tab" tabindex=${this.tabStop && !this.disabled ? "0" : "-1"}
      aria-selected=${this.selected ? "true" : "false"} aria-disabled=${i(this.disabled ? "true" : void 0)}
      aria-label=${i(this.label || void 0)} aria-keyshortcuts=${i(r ? "Delete" : void 0)}
      aria-description=${i(r ? this.i18n.t("tabCloseHint") : void 0)}
      .ariaControlsElements=${this.controls ? [this.controls] : null}>${n}</span>`;
	}
	renderMark() {
		return this.dot ? e`<span class="dot" part="dot"></span><span class="sr-only">${this.dotLabel || this.i18n.t("tabDot")}</span>` : t;
	}
	get text() {
		return this.label || a(this)?.textContent?.replace(/\s+/g, " ").trim() || this.value;
	}
	requestRemove() {
		return !this.removable || this.disabled ? !1 : s(this, "remove", { value: this.value }, !0);
	}
	render() {
		if (!this.removable || this.href) return super.render();
		let t = this.closeLabel || this.i18n.t("tabClose", { item: this.text });
		return e`${super.render()}<span class="close" part="close" aria-hidden="true" title=${t}
      @click=${(e) => {
			e.stopPropagation(), this.requestRemove();
		}}><bk-icon name="close"></bk-icon></span>`;
	}
	get current() {
		return this.selected;
	}
	static styles = [
		...d,
		p,
		r`
    /* A tab in the "More" menu keeps its box for the measurement but takes no space. The rule is in the item:
       Chromium crashes with :state() inside ::slotted() of the tabs. */
    :host(:state(overflow)) {
      position: absolute !important; inset-block-start: 0 !important; inset-inline-start: 0 !important;
      visibility: hidden !important; pointer-events: none !important;
    }
    :host {
      flex: none;
      --_bk-ci-height: var(--_bk-tab-h, var(--bk-control-md));
      --_bk-ci-min-width: var(--bk-space-6);
      --_bk-ci-padding: var(--_bk-tab-px, var(--bk-space-3));
      --_bk-ci-gap: var(--bk-tabs-tab-gap, var(--bk-space-2));
      --_bk-ci-justify: var(--_bk-tab-justify, center);
      --_bk-ci-radius: var(--_bk-tab-radius, var(--bk-tabs-tab-radius, var(--bk-radius-sm)));
      --_bk-ci-font-size: var(--_bk-tab-fs, var(--bk-type-body));
      --_bk-ci-font-weight: var(--bk-tabs-tab-font-weight, var(--bk-control-weight, var(--bk-weight-medium)));
      --_bk-ci-icon-size: var(--_bk-tab-icon, var(--bk-control-icon-md));
      --_bk-ci-icon-color: var(--bk-tabs-tab-icon-color, currentColor);
      --_bk-ci-fg: var(--bk-tabs-tab-fg, var(--bk-text-muted));
      --_bk-ci-hover-fg: var(--bk-tabs-tab-hover-fg, var(--bk-text));
      --_bk-ci-hover-bg: var(--bk-tabs-tab-hover-bg, var(--bk-hover));
      --_bk-ci-pressed-bg: var(--bk-tabs-tab-pressed-bg, var(--bk-pressed));
      --_bk-ci-selected-fg: var(--_bk-tab-fg-selected, var(--bk-tabs-tab-selected-fg, var(--bk-text)));
      --_bk-ci-selected-bg: var(--_bk-tab-bg-selected, transparent);
      --_bk-ci-count-bg: var(--bk-tabs-count-bg, var(--bk-count-bg));
      --_bk-ci-count-fg: var(--bk-tabs-count-fg, var(--bk-count-fg));
      --_bk-ci-count-selected-bg: var(--bk-tabs-count-selected-bg, var(--bk-count-selected-bg));
      --_bk-ci-count-selected-fg: var(--bk-tabs-count-selected-fg, var(--bk-count-selected-fg));
    }
    /* Tabs stand on the line of the row: the corners on the side of the line are square. */
    .item {
      border-end-start-radius: var(--_bk-tab-radius-es, var(--_bk-ci-radius));
      border-end-end-radius: var(--_bk-tab-radius-ee, var(--_bk-ci-radius));
      border-start-end-radius: var(--_bk-tab-radius-se, var(--_bk-ci-radius));
    }
    .icon-only { inline-size: var(--_bk-ci-height); }
    /* Vertical list (bk-tabs sets the variables): a grid of mark, start, label and end; the end column lines up. */
    .item { display: var(--_bk-tab-display, inline-flex); grid-template-columns: var(--_bk-tab-columns, none); column-gap: var(--_bk-tab-column-gap, var(--_bk-ci-gap)); }
    .dot { grid-row: var(--_bk-tab-row, auto); grid-column: var(--_bk-tab-col-mark, auto); }
    .label { grid-row: var(--_bk-tab-row, auto); grid-column: var(--_bk-tab-col-label, auto); }
    slot[name="start"] > bk-icon, ::slotted([slot="start"]) { grid-row: var(--_bk-tab-row, auto); grid-column: var(--_bk-tab-col-start, auto); }
    .count, ::slotted([slot="end"]) { grid-row: var(--_bk-tab-row, auto); grid-column: var(--_bk-tab-col-end, auto); }
    .dot { margin-inline-end: var(--_bk-tab-dot-gap, var(--_bk-tab-mark-gap, 0)); justify-self: center; }
    slot[name="start"] > bk-icon, ::slotted([slot="start"]) { margin-inline-end: var(--_bk-tab-mark-gap, 0); }
    .count, ::slotted([slot="end"]) { margin-inline-start: var(--_bk-tab-mark-gap, 0); }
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
    .dot {
      flex: none; inline-size: var(--bk-tabs-dot-size, var(--bk-space-2)); block-size: var(--bk-tabs-dot-size, var(--bk-space-2));
      border-radius: var(--bk-radius-full); background: var(--bk-tabs-dot-bg, var(--bk-attention-solid));
    }
    @media (forced-colors: active) { .dot { background: Highlight; border: var(--bk-border-width) solid CanvasText; } }
    /* Selection indicator (underline variant): a bar on the edge facing the panels */
    .item::after {
      content: ""; position: absolute; pointer-events: none; inset: var(--_bk-tab-indicator-inset, auto 0 0 0);
      block-size: var(--_bk-tab-indicator-block, var(--bk-tabs-indicator-width, var(--bk-indicator-width))); inline-size: var(--_bk-tab-indicator-inline, auto);
      border-radius: var(--bk-radius-full); background: var(--bk-tabs-indicator, var(--bk-accent-solid));
      display: var(--_bk-tab-indicator-display, block); opacity: 0; scale: var(--_bk-tab-indicator-scale, 0.5 1);
      transition: opacity var(--bk-duration) var(--bk-ease), scale var(--bk-duration) var(--bk-ease);
    }
    .item.current::after { opacity: 1; scale: 1; }
    @media (forced-colors: active) {
      .item::after { background: Highlight; }
      .item.current { outline: var(--bk-border-width) solid Highlight; }
      span.item:focus-visible { outline: var(--bk-focus-ring); }
    }
  `
	];
};
o("bk-tabs-item", m);
export { m as BkTabsItem };
