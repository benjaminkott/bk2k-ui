import "./chunks/tokens-B-dk20vn.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t as r } from "./chunks/define-DGRS8iyw.js";
import { n } from "./chunks/layout-C9YVmIWa.js";
import { t as o } from "./chunks/if-defined-Jy3ojgpy.js";
import { c, t as s } from "./chunks/i18n-B_REup1t.js";
import { t as l } from "./chunks/link--LWXu_Hm.js";
import { n as a } from "./chunks/slots-BPZzc_Aq.js";
import { C as d, t as f } from "./chunks/styles-BzahBZEO.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import { t as p } from "./chunks/own-text-mpZVnMyX.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/description-f66FNSjr.js";
// dist/i18n/parts/en/components/bk-item.js
c("en", "components/bk-item", { unread: "Unread" });
// dist/components/bk-item.js
var m = /* @__PURE__ */ new Set(["bk-stack", "bk-lines"]), h = !1, g = class extends i {
	static properties = {
		icon: {},
		description: {},
		href: {},
		overflow: { reflect: !0 },
		align: { reflect: !0 },
		target: {},
		rel: {},
		download: {},
		value: {},
		unread: {
			type: Boolean,
			reflect: !0
		},
		swipe: { state: !0 },
		editing: { state: !0 },
		selectable: { state: !0 },
		selected: { state: !0 },
		hideCheck: { state: !0 }
	};
	slots = new a(this);
	i18n = new s(this);
	internals = this.attachInternals();
	links = new l(this);
	constructor() {
		super(), this.unread = !1, this.swipe = null, this.editing = !1, this.description = "", this.selectable = !1, this.selected = !1, this.hideCheck = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.selectable || (this.internals.role = this.parentElement?.localName === "bk-item-group" ? "listitem" : null), this.warnSpaced();
	}
	warnSpaced() {
		!h && m.has(this.parentElement?.localName ?? "") && requestAnimationFrame(() => {
			let e = this.parentElement;
			!h && e && m.has(e.localName) && ([...e.children].filter((e) => e.localName === "bk-item").length < 2 || (h = !0, console.warn(`<bk-item>: rows in a <${e.localName}> get its gap in addition to their own padding. Put the rows in a <bk-item-group>.`, e)));
		});
	}
	get itemValue() {
		return this.value ?? p(this).trim();
	}
	setSelectState(e) {
		let t = this.internals;
		this.hideCheck = !!e?.hideCheck, this.selectable = !!e, this.selected = !!e?.selected, t.role = e ? "row" : this.parentElement?.localName === "bk-item-group" ? "listitem" : null, t.ariaSelected = e ? String(this.selected) : null, e ? (t.states.add("selectable"), this.selected ? t.states.add("selected") : t.states.delete("selected")) : (t.states.delete("selectable"), t.states.delete("selected"));
	}
	focus(e) {
		let t = this.selectable ? null : this.renderRoot?.querySelector(".link");
		t ? t.focus(e) : super.focus(e);
	}
	openSwipe(e = "end") {
		let t = this.shadowRoot?.querySelector(".swipe"), u = this.shadowRoot?.querySelector(`.swipe-${e}`);
		if (!t || !u) return;
		let i = this.matches(":dir(rtl)") ? -1 : 1;
		t.scrollTo({
			left: i * (e === "end" ? u.offsetWidth + this.startWidth() : 0),
			behavior: "instant"
		});
	}
	closeSwipe(e = this.startWidth()) {
		let t = this.shadowRoot?.querySelector(".swipe");
		t && t.scrollTo({
			left: (this.matches(":dir(rtl)") ? -1 : 1) * e,
			behavior: "instant"
		});
	}
	startWidth() {
		return this.shadowRoot?.querySelector(".swipe-start")?.offsetWidth ?? 0;
	}
	onSwipeScroll = (e) => {
		let t = e.currentTarget, u = Math.abs(t.scrollLeft) - this.startWidth(), i = u > (this.shadowRoot.querySelector(".swipe-end")?.offsetWidth ?? 0) / 2 ? "end" : u < -this.startWidth() / 2 && this.startWidth() ? "start" : null;
		i !== this.swipe && (this.swipe = i, this.dispatchEvent(new ToggleEvent("toggle", {
			oldState: i ? "closed" : "open",
			newState: i ? "open" : "closed"
		})));
	};
	onSwipeKey = (e) => {
		e.key === "Escape" && this.swipe && (e.stopPropagation(), this.closeSwipe());
	};
	updated(e) {
		super.updated(e), this.slots.has("swipe-start") && !this.swipeReady && (this.swipeReady = !0, n(() => {
			let e = this.startWidth();
			return () => this.closeSwipe(e);
		}));
	}
	swipeReady = !1;
	setEditing(e) {
		this.editing = e, e ? this.internals.states.add("editing") : this.internals.states.delete("editing");
	}
	static styles = [
		f,
		d,
		u`
    /* The align attribute is also a legacy HTML presentational hint that aligns text; only !important beats it. */
    /* The row is in the middle of a host that is taller than it: a cell of a grid beside a neighbour with more lines. */
    :host { display: block; align-content: safe center; text-align: inherit !important; }
    :host([align="start"]) { align-content: normal; }
    .swipe { display: contents; }
    .swipe.on { display: flex; overflow-x: hidden; overscroll-behavior-x: contain; scrollbar-width: none; scroll-snap-type: x mandatory; }
    .swipe.on::-webkit-scrollbar { display: none; }
    /* Only a finger scrolls the row sideways: with a mouse or the keyboard the row stays closed. */
    @media (pointer: coarse) { .swipe.on { overflow-x: auto; } }
    @media (prefers-reduced-motion: no-preference) { .swipe.on { scroll-behavior: smooth; } }
    .swipe.on > .row { flex: 0 0 100%; min-inline-size: 0; scroll-snap-align: start; }
    .swipe-start, .swipe-end { flex: none; display: flex; align-items: stretch; }
    .swipe-start[hidden], .swipe-end[hidden] { display: none; }
    .swipe-start { scroll-snap-align: start; }
    .swipe-end { scroll-snap-align: end; }
    .swipe-start ::slotted(*), .swipe-end ::slotted(*) { inline-size: var(--bk-item-swipe-action-width, calc(var(--bk-control-lg) * 2)); }
    .row {
      /* Set here, not inherited: a private padding of a container around the item must not reach it. */
      --_bk-item-pad-inline: 0px;
      position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-item-gap, var(--bk-space-3));
      /* --_bk-item-inset: the inset that a group with a surface gives to all its rows (see bk-item-group). */
      padding: var(--bk-item-pad-block, var(--bk-row-pad)) var(--bk-item-pad-inline, var(--_bk-item-inset, var(--_bk-item-pad-inline)));
      border-radius: var(--bk-item-radius, var(--_bk-item-link-radius, var(--bk-radius-md)));
      transition: background-color var(--bk-duration-fast);
    }
    /* Under the start visual of a card (--_bk-card-start-size), the visual takes the width of that column and centres in
       it, and the text starts where the heading of the card starts. */
    .start { flex: none; display: inline-flex; justify-content: center; min-inline-size: var(--_bk-card-start-size, 0px); color: var(--bk-item-icon-color, var(--bk-text-muted)); --bk-icon-size: var(--bk-icon-md); }
    /* A spinner takes the place of an icon (a running state among other states), so it has the size of one. */
    ::slotted(bk-spinner[slot="start"]) { --bk-spinner-size: var(--bk-icon-md); }
    /* An image in start is a thumbnail of a fixed box: the token sets its height, the ratio its width; the image covers the box. */
    ::slotted(img[slot="start"]) {
      display: block; block-size: var(--bk-item-media-size, var(--bk-control-md)); inline-size: auto;
      aspect-ratio: var(--bk-item-media-ratio, 1); object-fit: cover;
      border-radius: var(--bk-item-media-radius, var(--bk-radius-md)); background: var(--bk-item-media-bg, var(--bk-layer-sunken-bg));
    }
    ::slotted(bk-picture[slot="start"]) {
      --bk-picture-width: calc(var(--bk-item-media-size, var(--bk-control-md)) * var(--bk-item-media-ratio, 1));
      --bk-picture-ratio: var(--bk-item-media-ratio, 1);
      --bk-picture-radius: var(--bk-item-media-radius, var(--bk-radius-md));
      --bk-picture-bg: var(--bk-item-media-bg, var(--bk-layer-sunken-bg));
    }
    /* Start and text stay on one line. With too little room, only the end moves to a line of its own. */
    .lead {
      /* The basis is the visual plus the smallest text (the width of .text), so a wide visual does not take room from the text. */
      flex: 1 1 auto; inline-size: min-content; min-inline-size: 0;
      display: flex; align-items: center; gap: var(--bk-item-gap, var(--_bk-card-start-gap, var(--bk-space-3)));
    }
    /* One column that never grows past the row: a description with a truncated text in it (a long prompt) cuts the text
       instead of running under the end. */
    .text { flex: 1 1 auto; inline-size: var(--bk-item-text-min, var(--bk-measure-min)); min-inline-size: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-item-text-gap, var(--bk-space-0)); }
    .start:not([hidden]) + .text { inline-size: var(--bk-item-text-min, calc(var(--bk-measure-min) * 0.75)); }
    .title {
      color: var(--bk-item-fg, var(--bk-text)); font-size: var(--bk-item-font-size, var(--bk-type-body));
      font-weight: var(--bk-item-font-weight, var(--bk-weight-medium)); line-height: var(--bk-line-height-heading);
      text-decoration: none; overflow-wrap: anywhere; text-wrap-style: var(--bk-body-wrap);
    }
    .desc {
      color: var(--bk-item-description-fg, var(--bk-text-muted)); font-size: var(--bk-item-description-font-size, var(--bk-type-small));
      line-height: var(--bk-line-height-body); overflow-wrap: anywhere; text-wrap-style: var(--bk-body-wrap);
    }
    /* align="start": the visual and the end line up with the title, not with the middle of a long text. */
    :host([align="start"]) .row, :host([align="start"]) .lead { align-items: flex-start; }
    :host([align="start"]) .start {
      margin-block-start: max(0px, round(calc((var(--bk-line-height-heading) - var(--bk-icon-md)) / 2), 1px));
    }
    /* overflow="ellipsis": one line each. The row does not wrap: the text gives way with an ellipsis.
       solo: only the check is at the end. It stays beside the text at each width. */
    :host([overflow="ellipsis"]) .row, .row.solo { flex-wrap: nowrap; }
    :host([overflow="ellipsis"]) .lead { flex-basis: 0; }
    :host([overflow="ellipsis"]) .title, :host([overflow="ellipsis"]) .desc { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; overflow-wrap: normal; }
    /* The end content, the handle and the check are one unit at the end of the row: with too little room they move below the
       text together. Content as wide as the row puts the handle below it, also at the end. */
    .tail { flex: none; max-inline-size: 100%; margin-inline-start: auto; display: flex; flex-wrap: wrap; justify-content: flex-end; align-items: center; gap: inherit; }
    :host([align="start"]) .tail { align-items: flex-start; }
    .end { flex: none; max-inline-size: 100%; display: inline-flex; flex-wrap: wrap; justify-content: flex-end; align-items: center; gap: var(--bk-space-cluster); color: var(--bk-text-muted); font-size: var(--bk-type-small); }
    :host([overflow="ellipsis"]) :is(.tail, .end) { flex-wrap: nowrap; }
    .end-first { display: contents; }
    /* Two lines at the end: each has the font and the line height of the title or of the description, and an empty text in
       this font. The content aligns with its baseline. So the baselines agree, whatever the size of the content. */
    .end.lines { display: grid; justify-items: end; gap: var(--bk-item-text-gap, var(--bk-space-0)); white-space: nowrap; }
    /* align="start": the middle of the end is on the first line of the title, whatever its height. An empty text in the font of
       the title gives the end its baseline, and the row aligns the baselines. The negative margin lets a small control extend above
       the title, so it does not push the title down. */
    :host([align="start"]) .text, :host([align="start"]) .lead, :host([align="start"]) .tail:not(:has(> .end[hidden])) { align-self: first baseline; }
    :host([align="start"]) .end:not(.lines) {
      --_bk-item-line: round(up, calc(var(--bk-leading-heading) * var(--bk-item-font-size, var(--bk-type-body))), 1px);
      line-height: var(--_bk-item-line);
      margin-block-start: min(0px, round(calc((var(--_bk-item-line) - var(--bk-control-sm)) / 2), 1px));
    }
    :host([align="start"]) .end:not(.lines)::before { content: "\\200b"; inline-size: 0; margin-inline-end: calc(-1 * var(--bk-space-cluster)); font-size: var(--bk-item-font-size, var(--bk-type-body)); }
    .lines > * { display: flex; align-items: baseline; justify-content: flex-end; block-size: 1lh; }
    .lines > *::before { content: "\\200b"; inline-size: 0; }
    .lines > .end-first { column-gap: var(--bk-space-cluster); font-size: var(--bk-item-font-size, var(--bk-type-body)); line-height: var(--bk-line-height-heading); }
    .lines > .end-first::before { margin-inline-end: calc(-1 * var(--bk-space-cluster)); }
    .lines > .end-second { font-size: var(--bk-item-description-font-size, var(--bk-type-small)); line-height: var(--bk-line-height-body); }
    .lines slot { font-size: var(--bk-type-small); }
    /* A larger line height of the content would push its baseline below the baseline of the empty text. */
    .lines ::slotted(*) { line-height: 1; }

    /* href: the title link covers the row; end controls sit above it */
    .link { outline: none; }
    .link::after { content: ""; position: absolute; inset: 0; border-radius: inherit; }
    /* A press on the title text lands on the link, so the row drags like a link (Chromium starts no drag from text slotted into a link). */
    .link slot { pointer-events: none; }
    .end { position: relative; z-index: 1; }
    :host([href]) .row { --_bk-item-pad-inline: var(--_bk-item-link-pad, var(--bk-space-3)); }
    :host([unread]) .row { --_bk-item-pad-inline: var(--bk-space-3); }
    :host([unread]) .row { background: var(--bk-item-unread-bg, var(--bk-accent-soft)); }
    /* In a group with unread rows, a read row keeps the dot's room, so its title starts where the others start. */
    :host(:not([unread])) .row { padding-inline-start: calc(var(--bk-item-pad-inline, var(--_bk-item-inset, var(--_bk-item-pad-inline))) + var(--_bk-item-dot-reserve, 0px)); }
    .dot { flex: none; inline-size: var(--bk-item-unread-dot-size, var(--bk-space-2)); block-size: var(--bk-item-unread-dot-size, var(--bk-space-2)); border-radius: 50%; background: var(--bk-item-unread-dot, var(--bk-accent-solid)); }
    @media (forced-colors: active) { .dot { background: Highlight; } }
    @media (hover: hover) { :host([href]) .row:hover { background: var(--bk-item-hover-bg, var(--bk-hover)); } }
    :host([href]) .row:active { background: var(--bk-item-pressed-bg, var(--bk-pressed)); }
    .row:has(.link:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }

    /* A row of a selectable group: the host takes focus, the ring sits on the row. */
    :host(:state(selectable)) { outline: none; }
    :host(:state(selectable)) .row { --_bk-item-pad-inline: var(--bk-space-3); cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent; }
    @media (hover: hover) { :host(:state(selectable)) .row:hover { background: var(--bk-item-hover-bg, var(--bk-hover)); } }
    :host(:state(selectable)) .row:active { background: var(--bk-item-pressed-bg, var(--bk-pressed)); }
    :host(:state(selected)) .row { background: var(--bk-item-selected-bg, var(--bk-selected)); }
    :host(:state(selected)) .title { color: var(--bk-item-selected-fg, var(--bk-accent-text)); }
    :host(:state(selectable):focus-visible) .row { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    /* Edit mode: a checkbox at the start (the selection), the handle at the end. */
    .box {
      flex: none; display: inline-grid; place-items: center; inline-size: var(--bk-item-edit-box-size, var(--bk-icon-md)); block-size: var(--bk-item-edit-box-size, var(--bk-icon-md));
      border: var(--bk-border-width) solid var(--bk-item-edit-box-border, var(--bk-line-strong)); border-radius: var(--bk-radius-sm); color: transparent; --bk-icon-size: var(--bk-icon-sm);
    }
    :host(:state(selected)) .box { background: var(--bk-item-edit-box-checked-bg, var(--bk-accent-solid)); border-color: var(--bk-item-edit-box-checked-bg, var(--bk-accent-solid)); color: var(--bk-item-edit-box-checked-fg, var(--bk-on-accent)); }
    :host(:state(editing)) .check { display: none; }
    :host(:state(editing)) .row { gap: var(--bk-item-edit-gap, var(--bk-space-3)); }
    .handle { flex: none; display: inline-flex; align-items: center; }
    .check { flex: none; display: inline-flex; visibility: hidden; color: var(--bk-item-selected-fg, var(--bk-accent-text)); --bk-icon-size: var(--bk-icon-sm); }
    :host(:state(selected)) .check { visibility: inherit; }
    @media (forced-colors: active) {
      .row:has(.link:focus-visible), :host(:state(selectable):focus-visible) .row { outline-color: Highlight; }
      :host(:state(selected)) .row { outline: var(--bk-border-width) solid Highlight; }
      :host(:state(selected)) .check { color: Highlight; }
      :host(:state(selected)) .box { background: Highlight; border-color: Highlight; color: HighlightText; }
    }
  `
	];
	render() {
		let u = !!this.icon || this.slots.has("start"), i = !!this.description || this.slots.has("description"), r = this.slots.has("end-description"), n = r || this.slots.has("end"), c = this.unread ? e`<span class="sr-only">${this.i18n.t("unread")}, </span>` : t, s = this.slots.has("swipe-start"), l = this.slots.has("swipe-end"), a = this.href ? e`<a class="title link" part="title" href=${this.links.href(this.href)} @click=${this.links.click} target=${o(this.target)}
          rel=${o(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
          download=${o(this.download)}>${c}<slot></slot></a>` : e`<span class="title" part="title">${c}<slot></slot></span>`, d = this.selectable ? "gridcell" : t, f = this.selectable && !this.hideCheck, p = e`<div class=${this.selectable && !this.editing && !n ? "row solo" : "row"} part="base">
      ${this.editing && this.selectable ? e`<span class="box" part="box" aria-hidden="true"><bk-icon name="check"></bk-icon></span>` : t}
      ${this.unread ? e`<span class="dot" aria-hidden="true"></span>` : t}
      <span class="lead" role=${d}><span class="start" part="start" ?hidden=${!u}><slot name="start">${this.icon ? e`<bk-icon name=${this.icon}></bk-icon>` : t}</slot></span>
      <span class="text">
        ${a}
        <span class="desc" part="description" ?hidden=${!i}><slot name="description">${this.description}</slot></span>
      </span></span>
      <span class="tail" ?hidden=${!n && !this.editing && !f}><span class=${r ? "end lines" : "end"} part="end" role=${d} ?hidden=${!n}><span class="end-first"><slot name="end"></slot></span><span class="end-second" part="end-description" ?hidden=${!r}><slot name="end-description"></slot></span></span>
      ${this.editing ? e`<span class="handle" part="handle"><slot name="handle"></slot></span>` : t}
      ${f ? e`<span class="check" part="check" aria-hidden="true"><bk-icon name="check"></bk-icon></span>` : t}</span>
    </div>`;
		return e`<div class=${s || l ? "swipe on" : "swipe"} @scroll=${this.onSwipeScroll} @keydown=${this.onSwipeKey}>
      <div class="swipe-start" part="swipe-start" ?hidden=${!s} ?inert=${this.swipe !== "start"}><slot name="swipe-start"></slot></div>
      ${p}
      <div class="swipe-end" part="swipe-end" ?hidden=${!l} ?inert=${this.swipe !== "end"}><slot name="swipe-end"></slot></div>
    </div>`;
	}
};
r("bk-item", g);
export { g as BkItem };
