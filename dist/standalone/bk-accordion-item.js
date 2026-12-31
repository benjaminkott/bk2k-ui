import "./chunks/tokens-B-dk20vn.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { t } from "./chunks/heading-text-CUC9ZRIJ.js";
import { a, n, t as r, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t as o } from "./chunks/define-DGRS8iyw.js";
import { i as s } from "./chunks/events-CslF_ewR.js";
import { n as c } from "./chunks/slots-BPZzc_Aq.js";
import { t as l } from "./chunks/state-C-udOcvX.js";
import { t as e, y as d } from "./chunks/styles-BzahBZEO.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./chunks/chevron-down-EqO1rUOU.js";
// dist/components/bk-accordion-item.js
var f = class extends i {
	static shadowRootOptions = {
		...r.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		heading: {},
		description: {},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		level: { type: Number },
		open: {
			type: Boolean,
			reflect: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		persistKey: { attribute: "persist-key" }
	};
	slots = new c(this);
	authored;
	stored = new l(this, () => this.persistKey && `accordion-item:${this.persistKey}`, { onChange: (t) => {
		this.authored ??= this.open, this.open = typeof t == "boolean" ? t : this.authored;
	} });
	get headingText() {
		return t(this);
	}
	constructor() {
		super(), this.heading = "", this.description = "", this.variant = "row", this.level = 3, this.open = !1, this.disabled = !1;
	}
	static styles = [
		e,
		d,
		u`
    :host {
      display: block; border-block-end: var(--_bk-accordion-line, var(--bk-border-width)) solid var(--bk-accordion-border, var(--bk-line));
      --_bk-accordion-item-pad: var(--bk-accordion-trigger-pad-block, var(--bk-space-3));
      --_bk-accordion-item-pad-inline: var(--bk-accordion-pad-inline, var(--bk-space-3));
      /* The hover tint of the button keeps off the hairlines: the item has an inset, the button gives it back. */
      --_bk-accordion-item-inset: var(--_bk-accordion-inset, var(--bk-accordion-inset, var(--bk-space-1)));
      padding-block: var(--_bk-accordion-item-inset);
    }
    /* In a container without padding, the hover tint and the focus ring keep off the sides too. The text stays in its place. */
    .row { display: flex; align-items: center; gap: var(--bk-accordion-actions-gap, var(--bk-space-1)); padding-inline: var(--_bk-accordion-inset-inline, 0px); }
    .heading { flex: 1; min-inline-size: 0; margin: 0; }
    .actions { display: flex; align-items: center; flex: none; gap: var(--bk-accordion-actions-gap, var(--bk-space-1)); }
    .actions[hidden] { display: none; }
    .trigger {
      --_bk-interactive-hover: var(--bk-accordion-hover-bg, var(--bk-hover));
      --_bk-interactive-pressed: var(--bk-accordion-pressed-bg, var(--bk-pressed));
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
      display: flex; align-items: center; gap: var(--bk-accordion-gap, var(--bk-space-2)); inline-size: 100%;
      min-block-size: var(--bk-control-md); margin: 0; border: 0; background: none; text-align: start;
      padding: calc(var(--_bk-accordion-item-pad) - var(--_bk-accordion-item-inset)) calc(var(--_bk-accordion-item-pad-inline) - var(--_bk-accordion-inset-inline, 0px));
      border-radius: var(--bk-accordion-radius, var(--bk-radius-md));
      font: inherit; font-family: var(--bk-font); font-size: var(--bk-accordion-font-size, var(--bk-type-body));
      font-weight: var(--bk-accordion-font-weight, var(--_bk-accordion-weight, var(--bk-weight-medium))); line-height: var(--bk-line-height-heading);
      color: var(--bk-accordion-fg, var(--bk-text));
    }
    .label { flex: 1; min-inline-size: 0; display: flex; flex-direction: column; gap: var(--bk-space-0); }
    /* In a plain list a row is one line: the title ends in an ellipsis (the accordion sets it). */
    .title { overflow: hidden; text-overflow: ellipsis; white-space: var(--_bk-accordion-title-wrap, normal); }
    .description {
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      color: var(--bk-accordion-description-fg, var(--bk-text-muted));
      font-size: var(--bk-accordion-description-font-size, var(--bk-type-small)); font-weight: var(--bk-weight-regular); line-height: var(--bk-line-height-body);
    }
    .description[hidden] { display: none; }
    .chevron {
      flex: none; color: var(--bk-accordion-chevron-color, var(--bk-text-muted)); --bk-icon-size: var(--bk-icon-md);
      transition: rotate var(--bk-duration) var(--bk-ease);
    }
    :host([open]) .chevron { rotate: var(--_bk-accordion-chevron-open, 180deg); }
    /* In a plain list the chevron leads (order, rotation from the accordion), so it lines up in rows with and without actions. */
    .chevron { order: var(--_bk-accordion-chevron-order, 0); rotate: calc(var(--_bk-accordion-item-dir, 1) * var(--_bk-accordion-chevron-closed, 0deg)); }
    :host(:dir(rtl)) { --_bk-accordion-item-dir: -1; }
    ::slotted([slot="start"]) { flex: none; }
    .panel { display: grid; grid-template-rows: 0fr; transition: grid-template-rows var(--bk-duration) var(--bk-ease); }
    :host([open]) .panel { grid-template-rows: 1fr; }
    .clip { min-block-size: 0; overflow: hidden; }
    /* Closed: hidden="until-found" skips the content (no focus, no reading) but find-in-page still reaches it.
       The content stays shown until the close animation ends. */
    .clip[hidden] { content-visibility: hidden; transition: content-visibility var(--bk-duration) allow-discrete; }
    .content {
      padding: var(--bk-accordion-content-pad-block-start, var(--bk-space-1)) var(--bk-accordion-content-pad-inline, var(--_bk-accordion-item-pad-inline)) var(--bk-accordion-content-pad-block-end, calc(var(--_bk-accordion-item-pad) + var(--bk-space-1)));
      color: var(--bk-accordion-content-fg, var(--bk-text-muted)); font-size: var(--bk-type-body); line-height: var(--bk-line-height-body);
    }
    /* In a plain list the content starts after the row's chevron (the accordion sets the indent). Lists inside the
       content do not take it over. */
    .content { padding-inline-start: calc(var(--bk-accordion-content-pad-inline, var(--_bk-accordion-item-pad-inline)) + var(--_bk-accordion-content-indent, 0px)); }
    ::slotted(*) { --_bk-accordion-content-indent: 0px; }
    /* The edges of the container around this accordion are not the edges of an accordion in the content. */
    .content { --_bk-accordion-edge-start: initial; --_bk-accordion-edge-end: initial; --_bk-accordion-inset-inline: initial; }
    /* card: the item is the whole card; the surface around it draws the frame. */
    :host([variant="card"]) { border-block-end: 0; --_bk-accordion-item-inset: 0px; --_bk-accordion-item-pad-inline: var(--bk-accordion-pad-inline, var(--bk-space-4)); }
    :host([variant="card"]) .trigger {
      font-weight: var(--bk-accordion-font-weight, var(--bk-weight-heading, var(--bk-weight-semibold)));
      border-radius: var(--bk-accordion-radius, var(--bk-radius-container, var(--bk-radius-lg)));
    }
    :host([variant="card"]) .content { color: var(--bk-accordion-content-fg, var(--bk-text)); }
    @media (forced-colors: active) { .trigger:focus-visible { outline-color: Highlight; } }
  `
	];
	toggle(t = !this.open) {
		t !== this.open && (this.open = t, this.stored.set(t), s(this, t));
	}
	onFound() {
		this.disabled || this.toggle(!0);
	}
	onClick() {
		this.disabled || this.toggle();
	}
	render() {
		let t = !!this.description || this.slots.has("description");
		return a`<div class="row"><div class="heading" part="heading" role="heading" aria-level=${this.level}>
        <button part="trigger" class="trigger interactive" id="trigger" type="button" aria-expanded=${String(this.open)}
          aria-controls="panel" ?disabled=${this.disabled} @click=${this.onClick}>
          <slot name="start"></slot>
          <span class="label"><span class="title"><slot name="heading">${this.heading}</slot></span>
            <span class="description" part="description" ?hidden=${!t}><slot name="description">${this.description}</slot></span></span>
          <slot name="end"></slot>
          <bk-icon class="chevron" part="chevron" name="chevron-down"></bk-icon>
        </button>
      </div><span class="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></span></div>
      <div class="panel" part="panel" id="panel" role="region" aria-labelledby="trigger">
        <div class="clip" hidden=${this.open ? n : "until-found"} @beforematch=${this.onFound}><div class="content" part="content"><slot></slot></div></div>
      </div>`;
	}
};
o("bk-accordion-item", f);
export { f as BkAccordionItem };
