import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { K as e, Y as t, _ as f, c, ct as i, it as l, t as o, tt as s } from "./chunks/base-DaKMC_vQ.js";
import { g } from "./chunks/state-C5jUTwtS.js";
import { a, lt as u, t as d } from "./chunks/common-YuB8hGS8.js";
import { n, t as p } from "./chunks/scroll-edges-CnIZPgDL.js";
import { O as m } from "./chunks/parts-QQiPdDw7.js";
import { n as h } from "./chunks/virtual-BNKPIAFv.js";
// dist/i18n/parts/en/components/bk-image-strip.js
c("en", "components/bk-image-strip", {
	imageStrip: "Pictures",
	imageStripPinned: "Compared"
});
// dist/components/bk-image-strip.js
var r = class extends t {
	static shadowRootOptions = {
		...t.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		items: {
			type: Array,
			hasChanged: a
		},
		value: {},
		pinned: {},
		label: {}
	};
	i18n = new o(this);
	virtual = new h(this, {
		axis: "inline",
		scroller: () => this.renderRoot.querySelector(".strip"),
		track: () => this.renderRoot.querySelector(".track"),
		rowHeight: "var(--_bk-image-strip-w)",
		gap: "var(--_bk-image-strip-gap)"
	});
	constructor() {
		super(), this.items = [], this.value = "", this.pinned = "";
	}
	static styles = [
		f,
		p,
		i`
    :host {
      display: block; min-inline-size: 0;
      --_bk-image-strip-h: round(var(--bk-image-strip-size, calc(1.5 * var(--bk-control-lg))), 1px);
      --_bk-image-strip-w: round(calc(var(--_bk-image-strip-h) * (var(--bk-image-strip-ratio, 3/2))), 1px);
      --_bk-image-strip-gap: var(--bk-image-strip-gap, var(--bk-space-1));
    }
    .bk-edges { position: relative; }
    .strip { overflow: auto hidden; overscroll-behavior-x: contain; scrollbar-width: none; outline: none; padding: var(--bk-image-strip-padding, var(--bk-space-1)); --_bk-scroll-edges-size: calc(var(--_bk-image-strip-w) / 2); }
    /* The neighbours of the current picture show too. */
    .strip { scroll-padding-inline: calc(1.25 * var(--_bk-image-strip-w)); }
    .track { inline-size: max-content; }
    .window { display: flex; gap: var(--_bk-image-strip-gap); inline-size: max-content; }
    .item {
      position: relative; flex: none; display: block; inline-size: var(--_bk-image-strip-w); block-size: var(--_bk-image-strip-h); overflow: hidden; cursor: pointer; -webkit-tap-highlight-color: transparent;
      border-radius: var(--bk-image-strip-radius, var(--bk-radius-sm)); background: var(--bk-image-strip-bg, var(--bk-layer-sunken-bg));
    }
    img { display: block; inline-size: 100%; block-size: 100%; object-fit: var(--bk-image-strip-fit, cover); transition: opacity var(--bk-duration-fast) var(--bk-ease); }
    .muted :is(img, .marks) { opacity: var(--bk-image-strip-muted, 0.4); }
    /* The rings and the tint of the pointer are over the picture. */
    .item::after { content: ""; position: absolute; inset: 0; border: calc(2 * var(--bk-border-width)) solid transparent; border-radius: inherit; }
    @media (hover: hover) { .item:hover::after { background: color-mix(in oklab, var(--bk-on-media) 12%, transparent); } }
    .item:active::after { background: color-mix(in oklab, var(--bk-on-media) 20%, transparent); }
    .item.pinned::after { border: calc(2 * var(--bk-border-width)) dashed var(--bk-image-strip-pinned-ring, var(--bk-text)); }
    .item[aria-selected="true"]::after { border: calc(3 * var(--bk-border-width)) solid var(--bk-image-strip-ring, var(--bk-accent-solid)); }
    /* One ring at a time: the focus ring takes the place of the ring of the current picture. */
    .strip:focus-visible .item[aria-selected="true"] { outline: var(--bk-focus-ring); outline-offset: calc(-1 * var(--bk-border-width)); }
    .strip:focus-visible .item[aria-selected="true"]::after { border-color: transparent; }
    .marks {
      position: absolute; inset-block-end: var(--bk-space-1); inset-inline-end: var(--bk-space-1); display: flex; align-items: center; gap: var(--bk-space-1); max-inline-size: calc(100% - 2 * var(--bk-space-1));
      padding: var(--bk-space-0) var(--bk-space-1); border-radius: var(--bk-radius-xs, var(--bk-radius-sm)); background: var(--bk-image-strip-mark-bg, var(--bk-media-control-bg)); color: var(--bk-image-strip-mark-fg, var(--bk-on-media));
      font-size: var(--bk-text-xs); font-variant-numeric: tabular-nums; line-height: var(--bk-line-height-tight); white-space: nowrap;
    }
    .mark { display: flex; align-items: center; gap: var(--bk-space-0); }
    .success { color: var(--bk-on-media-success); }
    .danger { color: var(--bk-on-media-danger); }
    @media (forced-colors: active) { .item[aria-selected="true"]::after { border-color: Highlight; } .marks { background: Canvas; } }
  `
	];
	get index() {
		return this.items.findIndex((e) => e.value === this.value);
	}
	willUpdate(e) {
		super.willUpdate(e), this.virtual.setCount(this.items.length), (e.has("value") || e.has("items")) && this.virtual.reveal(this.index);
	}
	updated(e) {
		super.updated(e), (e.has("value") || e.has("items")) && (this.virtual.active ? this.scrollSoon() : m(this, () => this.renderRoot.querySelector("[aria-selected=\"true\"]")));
	}
	scrollSoon() {
		u(() => {
			let e = this.renderRoot.querySelector(".strip"), t = e?.clientWidth ?? 0, f = e?.scrollLeft ?? 0;
			return () => {
				let { virtual: c, index: i } = this, l = c.top(1) - c.top(0), o = c.top(i - 1), s = c.top(i + 2);
				if (!e || i < 0) return;
				let g = Math.abs(f), a = o < g || s - o > t ? o : s > g + t ? s - t + l / 2 : g;
				a !== g && (e.scrollLeft = getComputedStyle(e).direction === "rtl" ? -a : a);
			};
		});
	}
	step(e = 1) {
		return this.to(Math.min(this.items.length - 1, Math.max(0, this.index + e)));
	}
	to(e) {
		let t = this.items[e]?.value;
		return t === void 0 || t === this.value ? !1 : (this.value = t, !0);
	}
	choose(e) {
		this.to(e) && (g(this, "input"), g(this, "change"));
	}
	onKeydown(e) {
		if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
		let t = this.items.length - 1, f = this.index, c = getComputedStyle(this).direction === "rtl" ? -1 : 1, i = {
			ArrowLeft: f - c,
			ArrowRight: f + c,
			PageUp: f - 10,
			PageDown: f + 10,
			Home: 0,
			End: t
		}[e.key];
		i !== void 0 && (e.preventDefault(), this.choose(Math.min(t, Math.max(0, i))));
	}
	onClick(e) {
		let t = e.target.closest(".item");
		t && this.choose(Number(t.dataset.index));
	}
	onWheel(e) {
		let t = e.currentTarget;
		if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
		let f = t.scrollLeft;
		t.scrollLeft += e.deltaY * (getComputedStyle(t).direction === "rtl" ? -1 : 1), t.scrollLeft !== f && e.preventDefault();
	}
	item(e, t) {
		let f = e.value === this.value, c = e.value === this.pinned, i = e.marks ?? [], o = [
			e.alt,
			c ? this.i18n.t("imageStripPinned") : "",
			...i.map((e) => e.label && e.text && !e.label.includes(e.text) ? `${e.label} ${e.text}` : e.label ?? e.text ?? "")
		].filter(Boolean).join(", ");
		return l`<span class="item ${c ? "pinned" : ""} ${e.muted ? "muted" : ""}" part="item" role="option" id="item-${t}" data-index=${t} aria-label=${o}
      aria-selected=${String(f)} aria-posinset=${t + 1} aria-setsize=${this.items.length}><img part="image" src=${e.src} alt="" loading="lazy" decoding="async" draggable="false">${i.length ? l`<span class="marks" part="marks">${i.map((e) => l`<span class="mark ${e.tone ?? ""}" title=${e.label ?? s}>${e.icon ? l`<bk-icon name=${e.icon} size="sm"></bk-icon>` : s}${e.text}</span>`)}</span>` : s}</span>`;
	}
	render() {
		let { start: e, end: t, active: f, total: c, offset: i } = this.virtual, o = this.index, g = (e) => `${e}px`;
		return l`<div class="bk-edges"><div class="strip bk-edges-viewport" part="base" role="listbox" tabindex="0" aria-orientation="horizontal" aria-label=${this.label || this.i18n.t("imageStrip")}
      aria-activedescendant=${o >= e && o < t ? `item-${o}` : s} @keydown=${this.onKeydown} @click=${this.onClick} @wheel=${this.onWheel}>
      <div class="track" role="presentation" style=${d(f ? { inlineSize: g(c) } : {})}><div class="window" role="presentation" style=${d(f ? { marginInlineStart: g(i) } : {})}>
        ${this.items.slice(e, t).map((t, f) => this.item(t, e + f))}
      </div></div></div>${n("inline")}</div>`;
	}
};
e("bk-image-strip", r);
export { r as BkImageStrip };
