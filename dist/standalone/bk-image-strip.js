import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { K as e, Y as t, _ as n, c, ct as i, it as l, t as o, tt as s } from "./chunks/base-BmP-RTiA.js";
import { g } from "./chunks/state-C5jUTwtS.js";
import { a, lt as u, t as d } from "./chunks/common-CB91Ehn2.js";
import { n as f, t as p } from "./chunks/scroll-edges-DIdpj1jJ.js";
import { O as m } from "./chunks/parts-Ck7O1K0a.js";
import { n as h } from "./chunks/virtual-CjvaAuJn.js";
import "./chunks/icons-shared-CPoecUeC.js";
// dist/i18n/parts/en/components/bk-image-strip.js
c("en", "components/bk-image-strip", {
	imageStrip: "Pictures",
	imageStripPinned: "Compared"
});
// dist/components/bk-image-strip.js
var r = 500, _ = 10, v = class extends t {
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
		label: {},
		selectable: {
			type: Boolean,
			reflect: !0
		},
		selected: {
			type: Array,
			hasChanged: a
		}
	};
	anchor = "";
	press;
	i18n = new o(this);
	virtual = new h(this, {
		axis: "inline",
		scroller: () => this.renderRoot.querySelector(".strip"),
		track: () => this.renderRoot.querySelector(".track"),
		rowHeight: "var(--_bk-image-strip-w)",
		gap: "var(--_bk-image-strip-gap)"
	});
	constructor() {
		super(), this.items = [], this.value = "", this.pinned = "", this.selectable = !1, this.selected = [];
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.endPress();
	}
	static styles = [
		n,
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
      position: relative; flex: none; display: block; inline-size: var(--_bk-image-strip-w); block-size: var(--_bk-image-strip-h); overflow: hidden; cursor: pointer; user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent;
      border-radius: var(--bk-image-strip-radius, var(--bk-radius-sm)); background: var(--bk-image-strip-bg, var(--bk-layer-sunken-bg));
    }
    img { display: block; inline-size: 100%; block-size: 100%; object-fit: var(--bk-image-strip-fit, cover); transition: opacity var(--bk-duration-fast) var(--bk-ease); }
    .waiting { position: absolute; inset: 0; margin: auto; color: var(--bk-text-muted); }
    .muted :is(img, .marks) { opacity: var(--bk-image-strip-muted, 0.4); }
    /* The rings and the tint of the pointer are over the picture. */
    .item::after { content: ""; position: absolute; inset: 0; border: calc(2 * var(--bk-border-width)) solid transparent; border-radius: inherit; }
    @media (hover: hover) { .item:hover::after { background: color-mix(in oklab, var(--bk-on-media) 12%, transparent); } }
    .item:active::after { background: color-mix(in oklab, var(--bk-on-media) 20%, transparent); }
    .item.pinned::after { border: calc(2 * var(--bk-border-width)) dashed var(--bk-image-strip-pinned-ring, var(--bk-text)); }
    /* A dark line inside the ring: the ring stands out from a light picture too. */
    .item:is(.selected, .current)::after { box-shadow: inset 0 0 0 calc(2 * var(--bk-border-width)) var(--bk-image-strip-mark-bg, var(--bk-media-control-bg)); }
    .item.selected::after { border: calc(3 * var(--bk-border-width)) solid var(--bk-image-strip-selected-ring, var(--bk-text)); }
    /* While the user selects, the other pictures step back. */
    .selecting .item:not(.selected) img { opacity: var(--bk-image-strip-rest, 0.45); }
    .selecting .item.selected img { opacity: 1; }
    .item.current::after { border: calc(3 * var(--bk-border-width)) solid var(--bk-image-strip-ring, var(--bk-accent-solid)); }
    /* One ring at a time: the focus ring takes the place of the ring of the current picture. */
    .strip:focus-visible .item.current { outline: var(--bk-focus-ring); outline-offset: calc(-1 * var(--bk-border-width)); }
    .strip:focus-visible .item.current::after { border-color: transparent; }
    /* White with a dark edge: it reads on a light picture and on a dark one. */
    .check {
      position: absolute; z-index: 1; inset-block-start: var(--bk-space-1); inset-inline-start: var(--bk-space-1); display: grid; place-items: center; box-sizing: border-box;
      inline-size: var(--bk-image-strip-check-size, var(--bk-icon-md)); block-size: var(--bk-image-strip-check-size, var(--bk-icon-md));
      border: calc(2 * var(--bk-border-width)) solid var(--bk-image-strip-check-bg, var(--bk-on-media)); border-radius: var(--bk-radius-full);
      outline: calc(2 * var(--bk-border-width)) solid var(--bk-image-strip-mark-bg, var(--bk-media-control-bg)); background: var(--bk-image-strip-mark-bg, var(--bk-media-control-bg)); color: transparent;
    }
    /* The place to press is larger than the circle. */
    .check::after { content: ""; position: absolute; inset: calc(-1 * var(--bk-space-1-5)); }
    .selected .check { background: var(--bk-image-strip-check-bg, var(--bk-on-media)); color: var(--bk-image-strip-check-fg, var(--bk-media-backdrop)); --bk-icon-size: var(--bk-icon-sm); }
    .strip:not(.selecting) .check { opacity: 0; }
    @media (hover: hover) { .strip:not(.selecting) .item:hover .check { opacity: 1; } }
    .marks {
      position: absolute; inset-block-end: var(--bk-space-1); inset-inline-end: var(--bk-space-1); display: flex; align-items: center; gap: var(--bk-space-1); max-inline-size: calc(100% - 2 * var(--bk-space-1));
      padding: var(--bk-space-0) var(--bk-space-1); border-radius: var(--bk-radius-xs, var(--bk-radius-sm)); background: var(--bk-image-strip-mark-bg, var(--bk-media-control-bg)); color: var(--bk-image-strip-mark-fg, var(--bk-on-media));
      font-size: var(--bk-text-xs); font-variant-numeric: tabular-nums; line-height: var(--bk-line-height-tight); white-space: nowrap;
    }
    .mark { display: flex; align-items: center; gap: var(--bk-space-0); }
    .success { color: var(--bk-on-media-success); }
    .danger { color: var(--bk-on-media-danger); }
    @media (forced-colors: active) { .item:is(.current, .selected)::after { border-color: Highlight; } .marks { background: Canvas; } }
  `
	];
	get index() {
		return this.items.findIndex((e) => e.value === this.value);
	}
	willUpdate(e) {
		super.willUpdate(e), this.virtual.setCount(this.items.length), this.selected.length && (e.has("items") || e.has("selected")) && (this.selected = this.ordered(new Set(this.selected))), (e.has("value") || e.has("items")) && this.virtual.reveal(this.index);
	}
	updated(e) {
		super.updated(e), (e.has("value") || e.has("items")) && (this.virtual.active ? this.scrollSoon() : m(this, () => this.renderRoot.querySelector(".current")));
	}
	scrollSoon() {
		u(() => {
			let e = this.renderRoot.querySelector(".strip"), t = e?.clientWidth ?? 0, n = e?.scrollLeft ?? 0;
			return () => {
				let { virtual: c, index: i } = this, l = c.top(1) - c.top(0), o = c.top(i - 1), s = c.top(i + 2);
				if (!e || i < 0) return;
				let g = Math.abs(n), a = o < g || s - o > t ? o : s > g + t ? s - t + l / 2 : g;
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
		let t = this.selected.length > 0;
		t && (this.selected = []);
		let n = this.to(e);
		this.anchor = this.value, (n || t) && this.tell();
	}
	tell() {
		g(this, "input"), g(this, "change");
	}
	ordered(e) {
		return this.items.filter((t) => e.has(t.value)).map((e) => e.value);
	}
	select(e) {
		let t = this.ordered(e);
		a(t, this.selected) && (this.selected = t, this.tell());
	}
	toggle(e) {
		let t = this.items[e]?.value;
		if (t === void 0) return;
		let n = new Set(this.selected.length || t === this.value ? this.selected : [this.value]);
		n.delete(t) || n.add(t), this.anchor = t, this.select(n);
	}
	range(e, t) {
		let n = this.items.findIndex((e) => e.value === this.anchor), c = n < 0 ? this.index : n, i = this.items.slice(Math.max(0, Math.min(c, e)), Math.max(c, e) + 1).map((e) => e.value);
		c >= 0 && (this.anchor = this.items[c].value), this.select(/* @__PURE__ */ new Set([...t ? this.selected : [], ...i]));
	}
	aim = (e) => {
		let t = this.indexOf(e), n = this.items[t]?.value;
		n !== void 0 && !this.selected.includes(n) && this.choose(t);
	};
	indexOf(e) {
		let t = e instanceof Element ? e.closest(".item") : null;
		return t ? Number(t.dataset.index) : -1;
	}
	onContextMenu(e) {
		this.selectable && this.aim(e.target);
	}
	onPointerdown(e) {
		if (this.endPress(), !this.selectable || e.pointerType !== "touch" || !e.isPrimary) return;
		let t = e.target;
		this.press = {
			x: e.clientX,
			y: e.clientY,
			timer: setTimeout(() => this.aim(t), r)
		};
	}
	onPointermove(e) {
		this.press && Math.hypot(e.clientX - this.press.x, e.clientY - this.press.y) > _ && this.endPress();
	}
	endPress = () => {
		clearTimeout(this.press?.timer), this.press = void 0;
	};
	onKeydown(e) {
		if (this.selectable && this.onSelectKey(e)) return e.preventDefault();
		if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey && !this.selectable) return;
		let t = this.items.length - 1, n = this.index, c = getComputedStyle(this).direction === "rtl" ? -1 : 1, i = {
			ArrowLeft: n - c,
			ArrowRight: n + c,
			PageUp: n - 10,
			PageDown: n + 10,
			Home: 0,
			End: t
		}[e.key];
		if (i === void 0) return;
		e.preventDefault();
		let l = Math.min(t, Math.max(0, i));
		if (!e.shiftKey) return this.choose(l);
		this.selected.length || (this.anchor = this.value), this.to(l) && this.range(l, !1);
	}
	onSelectKey(e) {
		let t = e.ctrlKey || e.metaKey;
		if (e.altKey || e.shiftKey) return !1;
		if (t && e.key.toLowerCase() === "a") this.select(new Set(this.items.map((e) => e.value)));
		else if (!t && e.key === " ") this.toggle(this.index);
		else if (!t && e.key === "Escape" && this.selected.length) this.select(/* @__PURE__ */ new Set());
		else return !1;
		return !0;
	}
	onCircle(e) {
		return e.pointerType !== "touch" && !!e.target.closest(".check");
	}
	onClick(e) {
		let t = this.indexOf(e.target);
		if (t < 0) return;
		let n = e.ctrlKey || e.metaKey;
		this.selected.length || (this.anchor = this.value), this.selectable && e.shiftKey ? this.range(t, n) : this.selectable && (n || this.onCircle(e) || e.pointerType === "touch" && this.selected.length) ? this.toggle(t) : this.choose(t);
	}
	onWheel(e) {
		let t = e.currentTarget;
		if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
		let n = t.scrollLeft;
		t.scrollLeft += e.deltaY * (getComputedStyle(t).direction === "rtl" ? -1 : 1), t.scrollLeft !== n && e.preventDefault();
	}
	item(e, t) {
		let n = e.value === this.value, c = e.value === this.pinned, i = e.marks ?? [], o = this.selectable && this.selected.includes(e.value), g = [
			e.alt,
			c ? this.i18n.t("imageStripPinned") : "",
			...i.map((e) => e.label && e.text && !e.label.includes(e.text) ? `${e.label} ${e.text}` : e.label ?? e.text ?? "")
		].filter(Boolean).join(", ");
		return l`<span class="item ${c ? "pinned" : ""} ${o ? "selected" : ""} ${n ? "current" : ""} ${e.muted ? "muted" : ""}" part="item" role="option" id="item-${t}" data-index=${t} aria-label=${g}
      aria-selected=${String(this.selectable && this.selected.length ? o : n)} aria-current=${this.selectable && n ? "true" : s} aria-posinset=${t + 1} aria-setsize=${this.items.length}>${e.src ? l`<img part="image" src=${e.src} alt="" loading="lazy" decoding="async" draggable="false">` : l`<bk-icon class="waiting" name="image"></bk-icon>`}${this.selectable ? l`<span class="check" part="check">${o ? l`<bk-icon name="check"></bk-icon>` : s}</span>` : s}${i.length ? l`<span class="marks" part="marks">${i.map((e) => l`<span class="mark ${e.tone ?? ""}" title=${e.label ?? s}>${e.icon ? l`<bk-icon name=${e.icon} size="sm"></bk-icon>` : s}${e.text}</span>`)}</span>` : s}</span>`;
	}
	render() {
		let { start: e, end: t, active: n, total: c, offset: i } = this.virtual, o = this.index, g = (e) => `${e}px`;
		return l`<div class="bk-edges"><div class="strip bk-edges-viewport ${this.selected.length ? "selecting" : ""}" part="base" role="listbox" tabindex="0" data-bk-only-navigates=${this.selected.length ? "Escape" : ""} ?data-bk-leaves-space=${!this.selectable} aria-orientation="horizontal" aria-label=${this.label || this.i18n.t("imageStrip")}
      aria-activedescendant=${o >= e && o < t ? `item-${o}` : s} @keydown=${this.onKeydown} aria-multiselectable=${this.selectable ? "true" : s} @click=${this.onClick} @contextmenu=${this.onContextMenu}
      @pointerdown=${this.onPointerdown} @pointermove=${this.onPointermove} @pointerup=${this.endPress} @pointercancel=${this.endPress} @wheel=${this.onWheel}>
      <div class="track" role="presentation" style=${d(n ? { inlineSize: g(c) } : {})}><div class="window" role="presentation" style=${d(n ? { marginInlineStart: g(i) } : {})}>
        ${this.items.slice(e, t).map((t, n) => this.item(t, e + n))}
      </div></div></div>${f("inline")}</div>`;
	}
};
e("bk-image-strip", v);
export { v as BkImageStrip };
