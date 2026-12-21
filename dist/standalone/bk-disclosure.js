import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { t as i } from "./chunks/define-C0eNrWwq.js";
import { i as a } from "./chunks/events-CslF_ewR.js";
import { t as o } from "./chunks/slots-BtFY2vtW.js";
import { t as s } from "./chunks/state-Dlor7ZAx.js";
import { t as c, y as l } from "./chunks/styles-QZza-cKi.js";
import "./chunks/bk-icon-4P29r_Z8.js";
import "./chunks/arrow-right-BpHbedfW.js";
import "./chunks/chevron-down-CpVEjEyi.js";
// dist/components/bk-disclosure.js
var u = class extends n {
	static shadowRootOptions = {
		...n.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		label: {},
		open: {
			type: Boolean,
			reflect: !0
		},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		},
		faint: {
			type: Boolean,
			reflect: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		persistKey: { attribute: "persist-key" }
	};
	slots = new o(this);
	authored;
	stored = new s(this, () => this.persistKey && `disclosure:${this.persistKey}`, { onChange: (e) => {
		this.authored ??= this.open, this.open = typeof e == "boolean" ? e : this.authored;
	} });
	constructor() {
		super(), this.label = "", this.open = !1, this.variant = "inline", this.size = "md", this.faint = !1, this.disabled = !1;
	}
	static styles = [
		c,
		l,
		r`
    :host {
      display: block; min-width: 0;
      --_bk-disclosure-pad-i: var(--bk-disclosure-padding-inline, var(--bk-space-1));
      --_bk-disclosure-pad-b: var(--bk-disclosure-padding-block, var(--bk-space-1));
      --_bk-disclosure-icon: var(--bk-disclosure-icon-size, var(--bk-icon-sm));
      --_bk-disclosure-gap: var(--bk-disclosure-gap, var(--bk-space-1));
      --_bk-disclosure-fs: initial; --_bk-disclosure-fg: var(--bk-text-muted); --_bk-disclosure-hover-fg: var(--bk-text);
    }
    :host([size="sm"]) { --_bk-disclosure-fs: var(--bk-text-sm); }
    :host([size="lg"]) { --_bk-disclosure-fs: var(--bk-text-lg); }
    :host([faint]) { --_bk-disclosure-fg: var(--bk-text-faint); --_bk-disclosure-hover-fg: var(--bk-text-muted); }
    :host([variant="row"]) {
      --_bk-disclosure-pad-i: var(--bk-disclosure-padding-inline, var(--bk-space-3));
      --_bk-disclosure-pad-b: var(--bk-disclosure-padding-block, var(--bk-space-2));
    }
    :host([variant="row"]:not(:first-child)) { border-block-start: var(--bk-border-width) solid var(--bk-disclosure-divider, var(--bk-line)); }
    .button {
      display: flex; align-items: center; gap: var(--_bk-disclosure-gap);
      inline-size: fit-content; max-inline-size: calc(100% + var(--_bk-disclosure-pad-i)); min-inline-size: 0; min-block-size: var(--bk-control-sm);
      /* The text lines up with the text around it; the hover reaches past it by the padding. */
      margin: 0; margin-inline-start: calc(-1 * var(--_bk-disclosure-pad-i)); padding: var(--_bk-disclosure-pad-b) var(--_bk-disclosure-pad-i);
      border: 0; border-radius: var(--bk-disclosure-radius, var(--bk-radius-sm)); background: none; text-align: start;
      font: inherit; font-size: var(--bk-disclosure-font-size, var(--_bk-disclosure-fs, inherit)); color: var(--bk-disclosure-fg, var(--_bk-disclosure-fg));
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
      --_bk-interactive-hover: var(--bk-disclosure-hover-bg, var(--bk-hover));
      --_bk-interactive-pressed: var(--bk-disclosure-hover-bg, var(--bk-pressed));
    }
    .button:focus-visible { outline: var(--bk-disclosure-focus-ring, var(--bk-focus-ring)); }
    :host([variant="row"]) .button { inline-size: 100%; max-inline-size: none; margin-inline-start: 0; border-radius: var(--bk-disclosure-radius, 0); }
    /* The text lines up with the text around it; the hover reaches past it on both sides. */
    :host([variant="thread"]) .button { inline-size: calc(100% + 2 * var(--_bk-disclosure-pad-i)); max-inline-size: none; margin-inline: calc(-1 * var(--_bk-disclosure-pad-i)); }
    /* A row or a thread ends with its status and a chevron, as an accordion does, so the chevrons line up. */
    :host(:is([variant="row"], [variant="thread"])) .end { margin-inline-start: auto; }
    :host(:is([variant="row"], [variant="thread"])) .caret { order: 1; }
    :host(:is([variant="row"], [variant="thread"])[open]) .caret,
    :host(:is([variant="row"], [variant="thread"]):dir(rtl)[open]) .caret { rotate: 180deg; }
    @media (hover: hover) { .button:hover:not(:disabled) { color: var(--bk-disclosure-hover-fg, var(--_bk-disclosure-hover-fg)); } }
    .start { display: inline-flex; flex: none; --bk-icon-size: var(--_bk-disclosure-icon); }
    .start[hidden] { display: none; }
    /* The text gives way first: a short status at the end ("42 s") stays whole. */
    .text { flex: 0 1000 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .caret { flex: none; --bk-icon-size: var(--bk-icon-md); color: var(--bk-text-faint); transition: rotate var(--bk-duration-fast) var(--bk-ease); }
    :host([open]) .caret { rotate: 90deg; }
    :host(:dir(rtl)) .caret { scale: -1 1; }
    :host(:dir(rtl)[open]) .caret { rotate: -90deg; }
    /* The end content can give way, but never runs past the line. */
    .end { display: inline-flex; align-items: center; gap: var(--bk-disclosure-gap, var(--bk-space-1)); flex: 0 1 auto; min-width: 0; overflow: hidden; }
    /* A text in it that can be cut (overflow=ellipsis) gives way before the label and the rest of the end content.
       The end takes only the free room (basis 0): a shrink factor alone also takes a fraction of a pixel from the label. */
    .end.cut { flex: 1 1 0; }
    :host(:is([variant="row"], [variant="thread"])) .end.cut { justify-content: flex-end; }
    .end.cut ::slotted(*) { flex: none; }
    .end.cut ::slotted([overflow="ellipsis"]) { flex: 0 1 auto; min-width: 0; }
    .content { padding-block-start: var(--bk-disclosure-content-gap, var(--bk-space-1)); }
    :host([variant="row"]) .content { padding: 0 var(--_bk-disclosure-pad-i) var(--_bk-disclosure-pad-b); }
    /* The guide line runs down from the middle of the start icon; the content starts where the text does. */
    :host([variant="thread"]) .content {
      margin-inline-start: calc(var(--_bk-disclosure-icon) / 2); margin-block-start: var(--bk-disclosure-content-gap, var(--bk-space-1));
      padding-block-start: 0; padding-inline-start: calc(var(--_bk-disclosure-icon) / 2 + var(--_bk-disclosure-gap) - var(--bk-border-width));
      border-inline-start: var(--bk-border-width) solid var(--bk-disclosure-guide, var(--bk-line-strong));
    }
    /* Closed: hidden="until-found" skips the content but find-in-page reaches it. */
    :host .content[hidden="until-found"] { display: block; padding: 0; margin: 0; border: 0; }
    @media (forced-colors: active) { .button:focus-visible { outline-color: Highlight; } }
  `
	];
	toggle(e = !this.open) {
		e !== this.open && (this.open = e, this.stored.set(e), a(this, e));
	}
	onFound() {
		this.disabled || this.toggle(!0);
	}
	onEnd(e) {
		let t = e.target;
		t.parentElement.classList.toggle("cut", t.assignedElements({ flatten: !0 }).some((e) => e.hasAttribute("truncate") || e.getAttribute("overflow") === "ellipsis"));
	}
	render() {
		return e`<button class="button interactive" part="button" type="button" aria-expanded=${String(this.open)} aria-controls="content"
        ?disabled=${this.disabled} @click=${() => this.toggle()}>
        <span class="start" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span>
        <span class="text"><slot name="summary">${this.label}</slot></span>
        <bk-icon class="caret" part="caret" name=${this.variant === "inline" ? "arrow-right" : "chevron-down"}></bk-icon>
        <span class="end"><slot name="end" @slotchange=${this.onEnd}></slot></span>
      </button>
      <div class="content" part="content" id="content" hidden=${this.open ? t : "until-found"} @beforematch=${this.onFound}><slot></slot></div>`;
	}
};
i("bk-disclosure", u);
export { u as BkDisclosure };
