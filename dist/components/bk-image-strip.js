import { css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { BkElement } from "../internal/element.js";
import { emit } from "../internal/events.js";
import { dataChanged } from "../internal/same-data.js";
import { scrollEdges, scrollEdgeStyles } from "../internal/scroll-edges.js";
import { readSoon } from "../internal/layout.js";
import { revealSoon } from "../internal/scroll.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
import { VirtualController } from "../internal/virtual.js";
import "./bk-icon.js";
import "#bk/i18n/parts/en/components/bk-image-strip.js";
import "#bk/i18n/parts/de/components/bk-image-strip.js";
class BkImageStrip extends BkElement {
  static shadowRootOptions = { ...BkElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    items: { type: Array, hasChanged: dataChanged },
    value: {},
    pinned: {},
    label: {}
  };
  i18n = new LocalizeController(this);
  virtual = new VirtualController(this, {
    axis: "inline",
    scroller: () => this.renderRoot.querySelector(".strip"),
    track: () => this.renderRoot.querySelector(".track"),
    rowHeight: "var(--_bk-image-strip-w)",
    gap: "var(--_bk-image-strip-gap)"
  });
  constructor() {
    super();
    this.items = [];
    this.value = "";
    this.pinned = "";
  }
  static styles = [base, scrollEdgeStyles, css`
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
  `];
  get index() {
    return this.items.findIndex((item) => item.value === this.value);
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    this.virtual.setCount(this.items.length);
    if (changed.has("value") || changed.has("items"))
      this.virtual.reveal(this.index);
  }
  updated(changed) {
    super.updated(changed);
    if (!changed.has("value") && !changed.has("items"))
      return;
    if (this.virtual.active)
      this.scrollSoon();
    else
      revealSoon(this, () => this.renderRoot.querySelector('[aria-selected="true"]'));
  }
  /** In a long strip the current picture can be outside the page: its place comes from its number. */
  scrollSoon() {
    readSoon(() => {
      const strip = this.renderRoot.querySelector(".strip"), width = strip?.clientWidth ?? 0, left = strip?.scrollLeft ?? 0;
      return () => {
        const { virtual, index } = this, place = virtual.top(1) - virtual.top(0), from = virtual.top(index - 1), to = virtual.top(index + 2);
        if (!strip || index < 0)
          return;
        const now = Math.abs(left), next = from < now || to - from > width ? from : to > now + width ? to - width + place / 2 : now;
        if (next !== now)
          strip.scrollLeft = getComputedStyle(strip).direction === "rtl" ? -next : next;
      };
    });
  }
  /** Goes `by` pictures on (or back, below 0) and stays at the ends. It returns whether the picture changed. No event fires. */
  step(by = 1) {
    return this.to(Math.min(this.items.length - 1, Math.max(0, this.index + by)));
  }
  to(index) {
    const next = this.items[index]?.value;
    if (next === void 0 || next === this.value)
      return false;
    this.value = next;
    return true;
  }
  choose(index) {
    if (!this.to(index))
      return;
    emit(this, "input");
    emit(this, "change");
  }
  onKeydown(e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)
      return;
    const last = this.items.length - 1, now = this.index, way = getComputedStyle(this).direction === "rtl" ? -1 : 1;
    const to = { ArrowLeft: now - way, ArrowRight: now + way, PageUp: now - 10, PageDown: now + 10, Home: 0, End: last }[e.key];
    if (to === void 0)
      return;
    e.preventDefault();
    this.choose(Math.min(last, Math.max(0, to)));
  }
  onClick(e) {
    const item = e.target.closest(".item");
    if (item)
      this.choose(Number(item.dataset.index));
  }
  /** The wheel of a mouse moves the strip sideways. At its ends the page scrolls on. */
  onWheel(e) {
    const strip = e.currentTarget;
    if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX))
      return;
    const before = strip.scrollLeft;
    strip.scrollLeft += e.deltaY * (getComputedStyle(strip).direction === "rtl" ? -1 : 1);
    if (strip.scrollLeft !== before)
      e.preventDefault();
  }
  item(item, index) {
    const current = item.value === this.value, pinned = item.value === this.pinned, marks = item.marks ?? [];
    const name = [item.alt, pinned ? this.i18n.t("imageStripPinned") : "", ...marks.map((m) => m.label && m.text && !m.label.includes(m.text) ? `${m.label} ${m.text}` : m.label ?? m.text ?? "")].filter(Boolean).join(", ");
    return html`<span class="item ${pinned ? "pinned" : ""} ${item.muted ? "muted" : ""}" part="item" role="option" id="item-${index}" data-index=${index} aria-label=${name}
      aria-selected=${String(current)} aria-posinset=${index + 1} aria-setsize=${this.items.length}><img part="image" src=${item.src} alt="" loading="lazy" decoding="async" draggable="false">${marks.length ? html`<span class="marks" part="marks">${marks.map((m) => html`<span class="mark ${m.tone ?? ""}" title=${m.label ?? nothing}>${m.icon ? html`<bk-icon name=${m.icon} size="sm"></bk-icon>` : nothing}${m.text}</span>`)}</span>` : nothing}</span>`;
  }
  render() {
    const { start, end, active, total, offset } = this.virtual, index = this.index, px = (n) => `${n}px`;
    return html`<div class="bk-edges"><div class="strip bk-edges-viewport" part="base" role="listbox" tabindex="0" aria-orientation="horizontal" aria-label=${this.label || this.i18n.t("imageStrip")}
      aria-activedescendant=${index >= start && index < end ? `item-${index}` : nothing} @keydown=${this.onKeydown} @click=${this.onClick} @wheel=${this.onWheel}>
      <div class="track" role="presentation" style=${styleMap(active ? { inlineSize: px(total) } : {})}><div class="window" role="presentation" style=${styleMap(active ? { marginInlineStart: px(offset) } : {})}>
        ${this.items.slice(start, end).map((item, i) => this.item(item, start + i))}
      </div></div></div>${scrollEdges("inline")}</div>`;
  }
}
define("bk-image-strip", BkImageStrip);
export {
  BkImageStrip
};
//# sourceMappingURL=bk-image-strip.js.map
