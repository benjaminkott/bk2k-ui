import { css, html, nothing, type PropertyValues } from "lit";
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
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-image-strip.js";
import "#bk/i18n/parts/de/components/bk-image-strip.js";
// end of texts

/** A mark on a picture of `<bk-image-strip>`: a decision, a state, a duration. */
export interface ImageStripMark {
  /** Name of an icon. The app registers it. */
  icon?: string;
  /** A short text, for example `0:24` or `3`. */
  text?: string;
  /** What the mark means, for a screen reader and the tooltip. Without it, a screen reader reads `text`. */
  label?: string;
  /** Colour of the mark (default: the colour of text on a picture). */
  tone?: "success" | "danger";
}

/** One picture of `<bk-image-strip>`. */
export interface ImageStripItem {
  /** Identifies the picture; `value` and `pinned` of the strip name it. */
  value: string;
  /** Address of a small picture. */
  src: string;
  /** What the picture shows, or its name. */
  alt: string;
  /** Marks at the lower edge of the picture. */
  marks?: ImageStripMark[];
  /** The picture is quiet, for example because the user rejected it. */
  muted?: boolean;
}

/**
 * A strip of small pictures, one of them the current one: the film strip under a large picture. The user goes through
 * the pictures of a session and sees what comes before and after.
 *
 * ```html
 * <bk-image-strip value="12"></bk-image-strip>
 * <script type="module">
 *   strip.items = [{ value: "12", src: "12-small.jpg", alt: "Cups", marks: [{ icon: "star-fill", label: "Pick" }] }, …];
 *   strip.addEventListener("change", () => (viewer.items = [large(strip.value)]));
 * </script>
 * ```
 *
 * It is content: it has no surface of its own. Put it under the picture, across the whole width. The large picture is another element:
 * `<bk-image-viewer>`, `<bk-image-compare>` or `<bk-image-editor>`. A `<bk-image-viewer>` alone has a simple strip of its own (`filmstrip`).
 * For a collection of pictures that the user opens and selects use `<bk-image-tile>` in a `<bk-grid>`.
 *
 * **Compare.** `pinned` names a second picture, for example the best one until now. It has a ring in another form, and the
 * current picture moves on beside it. Show both in a `<bk-image-compare variant="side" zoomable>`.
 *
 * **Keys of the page.** `step(1)` and `step(-1)` move to the next and the previous picture, for a key that works anywhere on
 * the page. As with `stepUp()` of an input, no event fires.
 *
 * The strip scrolls by itself: the current picture stays in view with its neighbours. The wheel moves it sideways. A strip of more
 * than 100 pictures renders only those in view.
 *
 * i18n keys: `imageStrip`, `imageStripPinned`; `label` overrides the name of the strip.
 *
 * @csspart base - The box that scrolls (the listbox).
 * @csspart item - One picture (an option).
 * @csspart image - The `<img>` of a picture.
 * @csspart marks - The marks of a picture.
 * @cssprop --bk-image-strip-size - Height of a picture (default 1.5 × --bk-control-lg).
 * @cssprop --bk-image-strip-ratio - Width to height of each place, for example `3/2` (default) or `1`.
 * @cssprop --bk-image-strip-fit - How a picture of another shape fills its place: `cover` (default, cuts it) or `contain` (shows all of it).
 * @cssprop --bk-image-strip-gap - Space between two pictures (default --bk-space-1).
 * @cssprop --bk-image-strip-padding - Space around the pictures (default --bk-space-1).
 * @cssprop --bk-image-strip-radius - Corners of a picture (default --bk-radius-sm).
 * @cssprop --bk-image-strip-bg - Ground behind a picture (default --bk-layer-sunken-bg).
 * @cssprop --bk-image-strip-ring - Ring of the current picture (default --bk-accent-solid).
 * @cssprop --bk-image-strip-pinned-ring - Ring of the pinned picture (default --bk-text).
 * @cssprop --bk-image-strip-muted - Opacity of a `muted` picture (default 0.4).
 * @cssprop --bk-image-strip-mark-bg - Ground of the marks (default --bk-media-control-bg).
 * @cssprop --bk-image-strip-mark-fg - Colour of the marks (default --bk-on-media).
 * @fires {Event} input - The user goes to another picture.
 * @fires {Event} change - The user goes to another picture. Read `value`.
 * @keyboard ←, → - Go to the previous or next picture. They follow the writing direction.
 * @keyboard Page Up, Page Down - Go ten pictures back or on.
 * @keyboard Home, End - Go to the first or the last picture.
 * @a11y A `listbox` with one Tab stop and an `option` for each picture: its name is `alt` and the marks. The current picture has `aria-selected`; the name of the pinned one says "Compared".
 * @tag bk-image-strip
 */
export class BkImageStrip extends BkElement {
  static shadowRootOptions: ShadowRootInit = { ...BkElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    items: { type: Array, hasChanged: dataChanged },
    value: {},
    pinned: {},
    label: {},
  };

  /** The pictures, in their order. */
  declare items: ImageStripItem[];
  /** The current picture: the `value` of an item. */
  declare value: string;
  /** A second picture that the user compares with the current one: the `value` of an item. */
  declare pinned: string;
  /** Accessible name (default: i18n `imageStrip`). */
  declare label: string | undefined;

  private i18n = new LocalizeController(this);
  private virtual = new VirtualController(this, {
    axis: "inline",
    scroller: () => this.renderRoot.querySelector<HTMLElement>(".strip"),
    track: () => this.renderRoot.querySelector<HTMLElement>(".track"),
    rowHeight: "var(--_bk-image-strip-w)",
    gap: "var(--_bk-image-strip-gap)",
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

  private get index() {
    return this.items.findIndex((item) => item.value === this.value);
  }

  protected willUpdate(changed: PropertyValues<this>) {
    super.willUpdate(changed);
    this.virtual.setCount(this.items.length);
    if (changed.has("value") || changed.has("items")) this.virtual.reveal(this.index);
  }

  protected updated(changed: PropertyValues<this>) {
    super.updated(changed);
    if (!changed.has("value") && !changed.has("items")) return;
    if (this.virtual.active) this.scrollSoon();
    else revealSoon(this, () => this.renderRoot.querySelector('[aria-selected="true"]'));
  }

  /** In a long strip the current picture can be outside the page: its place comes from its number. */
  private scrollSoon() {
    readSoon(() => {
      const strip = this.renderRoot.querySelector<HTMLElement>(".strip"), width = strip?.clientWidth ?? 0, left = strip?.scrollLeft ?? 0;
      return () => {
        const { virtual, index } = this, place = virtual.top(1) - virtual.top(0), from = virtual.top(index - 1), to = virtual.top(index + 2);
        if (!strip || index < 0) return;
        const now = Math.abs(left), next = from < now || to - from > width ? from : to > now + width ? to - width + place / 2 : now;
        if (next !== now) strip.scrollLeft = getComputedStyle(strip).direction === "rtl" ? -next : next;
      };
    });
  }

  /** Goes `by` pictures on (or back, below 0) and stays at the ends. It returns whether the picture changed. No event fires. */
  step(by = 1): boolean {
    return this.to(Math.min(this.items.length - 1, Math.max(0, this.index + by)));
  }

  private to(index: number) {
    const next = this.items[index]?.value;
    if (next === undefined || next === this.value) return false;
    this.value = next;
    return true;
  }

  private choose(index: number) {
    if (!this.to(index)) return;
    emit(this, "input");
    emit(this, "change");
  }

  private onKeydown(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const last = this.items.length - 1, now = this.index, way = getComputedStyle(this).direction === "rtl" ? -1 : 1;
    const to = { ArrowLeft: now - way, ArrowRight: now + way, PageUp: now - 10, PageDown: now + 10, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    this.choose(Math.min(last, Math.max(0, to)));
  }

  private onClick(e: Event) {
    const item = (e.target as Element).closest<HTMLElement>(".item");
    if (item) this.choose(Number(item.dataset.index));
  }

  /** The wheel of a mouse moves the strip sideways. At its ends the page scrolls on. */
  private onWheel(e: WheelEvent) {
    const strip = e.currentTarget as HTMLElement;
    if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    const before = strip.scrollLeft;
    strip.scrollLeft += e.deltaY * (getComputedStyle(strip).direction === "rtl" ? -1 : 1);
    if (strip.scrollLeft !== before) e.preventDefault();
  }

  private item(item: ImageStripItem, index: number) {
    const current = item.value === this.value, pinned = item.value === this.pinned, marks = item.marks ?? [];
    const name = [item.alt, pinned ? this.i18n.t("imageStripPinned") : "", ...marks.map((m) => (m.label && m.text && !m.label.includes(m.text) ? `${m.label} ${m.text}` : m.label ?? m.text ?? ""))].filter(Boolean).join(", ");
    return html`<span class="item ${pinned ? "pinned" : ""} ${item.muted ? "muted" : ""}" part="item" role="option" id="item-${index}" data-index=${index} aria-label=${name}
      aria-selected=${String(current)} aria-posinset=${index + 1} aria-setsize=${this.items.length}><img part="image" src=${item.src} alt="" loading="lazy" decoding="async" draggable="false">${marks.length
        ? html`<span class="marks" part="marks">${marks.map((m) => html`<span class="mark ${m.tone ?? ""}" title=${m.label ?? nothing}>${m.icon ? html`<bk-icon name=${m.icon} size="sm"></bk-icon>` : nothing}${m.text}</span>`)}</span>` : nothing}</span>`;
  }

  render() {
    const { start, end, active, total, offset } = this.virtual, index = this.index, px = (n: number) => `${n}px`;
    return html`<div class="bk-edges"><div class="strip bk-edges-viewport" part="base" role="listbox" tabindex="0" aria-orientation="horizontal" aria-label=${this.label || this.i18n.t("imageStrip")}
      aria-activedescendant=${index >= start && index < end ? `item-${index}` : nothing} @keydown=${this.onKeydown} @click=${this.onClick} @wheel=${this.onWheel}>
      <div class="track" role="presentation" style=${styleMap(active ? { inlineSize: px(total) } : {})}><div class="window" role="presentation" style=${styleMap(active ? { marginInlineStart: px(offset) } : {})}>
        ${this.items.slice(start, end).map((item, i) => this.item(item, start + i))}
      </div></div></div>${scrollEdges("inline")}</div>`;
  }
}

define("bk-image-strip", BkImageStrip);

declare global {
  interface HTMLElementTagNameMap { "bk-image-strip": BkImageStrip; }
}
