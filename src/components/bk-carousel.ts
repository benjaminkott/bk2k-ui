import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { LocalizeController } from "../i18n.js";
import { lightDom } from "../internal/server.js";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { resizeObserver } from "../internal/server.js";
import { base } from "../internal/styles.js";
import { attachControls, controlsOf, registerCarousel } from "../internal/carousel-link.js";
import type { BkCarouselItem } from "./bk-carousel-item.js";
import "./bk-button.js";
import "./bk-carousel-item.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/pause.js";
import "../icons/set/pause-circle.js";
import "../icons/set/play-circle.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-carousel.js";
import "#bk/i18n/parts/de/components/bk-carousel.js";
import "#bk/i18n/parts/load/components/bk-carousel.js";
// end of texts

/**
 * A row of slides that the user steps through: pictures, cards, tips. It is content without a surface.
 * A slide can contain any content, and a `<bk-card>` in a slide has its own frame.
 *
 * ```html
 * <bk-carousel label="Highlights">
 *   <bk-carousel-item>…</bk-carousel-item>
 *   <bk-carousel-item>…</bk-carousel-item>
 * </bk-carousel>
 * ```
 *
 * It follows the WAI-ARIA APG carousel pattern with tabbed controls: a region named by `label`
 * (`aria-roledescription="carousel"`), slides named "Slide n of m", previous and next buttons, and
 * pagination dots as a tab list (arrow keys, Home and End move between the dots). The slides are
 * in a scroll-snap track, so a swipe, a trackpad or the arrow keys on the track also move them.
 *
 * `autoplay` steps through the slides every `interval` ms and shows a pause button. It stops while the
 * pointer is over the carousel or the focus is inside. It does not start when the user prefers
 * reduced motion (the pause button then shows "start"). While it plays, the element does not announce
 * the slides. At rest, a change is announced as "Slide n of m" through the shared live region
 * (`announce()`, also in a modal dialog). Slides other than the current one are `inert`. They stay
 * visible for the scroll, but their links and fields are not in the tab order. The pause button is
 * first in the tab order (APG). Each dot has `aria-controls` that refers to its slide. `loop` lets previous and next wrap around. Autoplay always wraps.
 *
 * **Several slides at once.** `--bk-carousel-item-size` on the carousel or on a slide makes the slides
 * narrower than the carousel (`280px`), so several slides are side by side. The carousel measures how many fit.
 * It steps slide by slide and stops when the last slide is in view. The dots, the buttons, `loop` and
 * autoplay count these stops. `index` is the first visible slide. The user can operate every slide in view.
 * Only the hidden slides are `inert`. When all slides fit, the controls are hidden. The element
 * announces a change as "Slides 2 to 4 of 8".
 *
 * **Controls in another place.** A `<bk-carousel-controls for="<id>">` shows the previous and next buttons of the
 * carousel with that `id` somewhere else in the same root, for example in the `actions` of a `<bk-page-section>`.
 * While such controls refer to the carousel, the carousel hides its own buttons and dots. The pause button of `autoplay` stays visible.
 *
 * The element fires `change` when the visible slide changes. Read `index`.
 *
 * i18n keys: `carousel` (default name), `slideOf`, `slidesOf`, `slides`, `previousSlide`, `nextSlide`, `goToSlide`,
 * `pauseSlides`, `playSlides`.
 *
 * @slot - `<bk-carousel-item>` elements.
 * @csspart track - The scrolling track.
 * @csspart controls - The row with buttons and dots.
 * @csspart previous - The previous button.
 * @csspart next - The next button.
 * @csspart dots - The tab list of the dots.
 * @csspart dot - One dot.
 * @csspart rotation - The row above the track with the pause button (first in the tab order).
 * @csspart pause - The pause or start button of `autoplay`.
 * @cssprop --bk-carousel-gap - Space between slides (default --bk-space-4).
 * @cssprop --bk-carousel-controls-gap - Space between the track and the controls (default --bk-space-3).
 * @cssprop --bk-carousel-controls-spacing - Space between the buttons and dots (default --bk-space-1).
 * @cssprop --bk-carousel-dot-size - Visible size of a dot (default --bk-space-2).
 * @cssprop --bk-carousel-dot-color - Colour of a dot (default --bk-line-strong).
 * @cssprop --bk-carousel-dot-current-color - Colour of the current dot (default --bk-accent-solid).
 * @cssprop --bk-carousel-dot-hover-color - Colour of a dot on hover (default --bk-text-muted).
 * @cssprop --bk-carousel-bleed - Space around the slides inside the track, so that their shadows show. A negative margin keeps the layout (default --bk-space-3).
 * @cssprop --bk-carousel-radius - Corner radius of the track and its focus ring (default --bk-radius-md).
 * @cssprop --bk-carousel-duration - Duration of the slide animation of the dots (default --bk-duration).
 * @fires {Event} change - The visible slide changed (swipe, buttons, dots, keys, autoplay). The event bubbles. It does not cross a shadow root.
 *
 * @tag bk-carousel
 * @keyboard ←, → - On the track: the previous or next slide. The arrows follow the writing direction.
 * @keyboard ←, →, Home, End - On the dots: move to the previous, next, first or last slide.
 * @a11y WAI-ARIA APG carousel: the pause button is first in the tab order, the dots are a tab list, and each dot refers to its slide with `aria-controls`. Autoplay stops while the pointer or the focus is in the carousel.
 */
export class BkCarousel extends BkElement {
  static properties = {
    label: {},
    autoplay: { type: Boolean, reflect: true },
    interval: { type: Number },
    loop: { type: Boolean, reflect: true },
    index: { type: Number },
    count: { state: true },
    perView: { state: true },
    userPaused: { state: true },
    hold: { state: true },
    external: { state: true },
  };

  /** Accessible name of the carousel (default: i18n `carousel`). */
  declare label: string | undefined;
  /** Steps through the slides automatically and shows a pause button. It stops on hover and focus, and it is off for reduced motion. */
  declare autoplay: boolean;
  /** Time between two slides in ms with `autoplay` (default 5000). */
  declare interval: number;
  /** Previous on the first slide goes to the last slide, and next on the last slide goes to the first slide. */
  declare loop: boolean;
  /** Index of the visible slide (0-based). Set it to move; `goTo()` does the same. */
  declare index: number;
  private declare count: number;
  /** How many slides fit side by side (measured). */
  private declare perView: number;
  /** The user pressed pause (or reduced motion keeps autoplay off). */
  private declare userPaused: boolean;
  /** Pointer or focus is in the carousel: autoplay waits. */
  private declare hold: boolean;
  /** A `<bk-carousel-controls>` refers to the carousel. The carousel then hides its own controls. */
  private declare external: boolean;

  private readonly i18n = new LocalizeController(this);
  private observer?: IntersectionObserver;
  private timer = 0;
  private reduced = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : undefined;
  private pointerIn = false;
  private focusIn = false;
  private visible = new Map<Element, number>();
  private sizes = resizeObserver(() => this.measure());
  /** The slide that a scroll goes to (set by code). The component ignores the scroll position until the scroll arrives there. */
  private target: number | null = null;
  private targetTimer = 0;
  /** The component set up the slides once (a start `index` scrolled there). */
  private started = false;
  /** A mouse drag on the track: where it started, and whether it moved far enough to pan. */
  private drag: { id: number; x: number; scroll: number; from: number; moved: boolean } | null = null;

  constructor() {
    super();
    this.autoplay = false;
    this.interval = 5000;
    this.loop = false;
    this.index = 0;
    this.count = 0;
    this.perView = 1;
    this.userPaused = this.reduced?.matches ?? false;
    this.hold = false;
    this.external = false;
    registerCarousel(this, {
      state: () => ({ multiple: this.stops > 1, atStart: !this.loop && this.index <= 0, atEnd: !this.loop && this.index >= this.stops - 1 }),
      previous: () => this.previous(),
      next: () => this.next(),
      changed: () => { this.external = controlsOf(this).length > 0; },
    });
  }

  static styles = [base, css`
    /* Flex: the negative margin of the track must not collapse with the margins of the rows around it. */
    :host { display: flex; flex-direction: column; }
    .track {
      display: flex; gap: var(--bk-carousel-gap, var(--bk-space-4)); overflow-x: auto; overscroll-behavior-x: contain;
      scroll-snap-type: x mandatory; scrollbar-width: none; border-radius: var(--bk-carousel-radius, var(--bk-radius-md));
      /* A scroll container clips on both axes: the bleed gives the shadows of the slides room. */
      --_bk-carousel-bleed: var(--bk-carousel-bleed, var(--bk-space-3));
      padding: var(--_bk-carousel-bleed); margin: calc(-1 * var(--_bk-carousel-bleed));
      scroll-padding-inline: var(--_bk-carousel-bleed);
    }
    .track::-webkit-scrollbar { display: none; }
    /* While the mouse pans, the track follows the pointer: no snap, no text selection. */
    .track.dragging { scroll-snap-type: none; scroll-behavior: auto; cursor: grabbing; user-select: none; }
    .track:focus { outline: none; }
    .track:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .rotation { display: flex; justify-content: flex-end; margin-block-end: var(--bk-carousel-controls-gap, var(--bk-space-3)); }
    .controls { display: flex; align-items: center; justify-content: center; gap: var(--bk-carousel-controls-spacing, var(--bk-space-1)); margin-block-start: var(--bk-carousel-controls-gap, var(--bk-space-3)); }
    .dots { display: flex; align-items: center; }
    .dot {
      all: unset; box-sizing: border-box; display: grid; place-items: center; cursor: pointer;
      inline-size: var(--bk-target-min); block-size: var(--bk-target-min); border-radius: var(--bk-radius-full);
    }
    .dot::before {
      content: ""; inline-size: var(--bk-carousel-dot-size, var(--bk-space-2)); block-size: var(--bk-carousel-dot-size, var(--bk-space-2));
      border-radius: var(--bk-radius-full); background: var(--bk-carousel-dot-color, var(--bk-line-strong));
      transition: background-color var(--bk-carousel-duration, var(--bk-duration)) var(--bk-ease);
    }
    @media (hover: hover) { .dot:hover::before { background: var(--bk-carousel-dot-hover-color, var(--bk-text-muted)); } }
    .dot[aria-selected="true"]::before { background: var(--bk-carousel-dot-current-color, var(--bk-accent-solid)); }
    .dot:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    @media (prefers-reduced-motion: reduce) { .dot::before { transition: none; } }
    @media (forced-colors: active) {
      .dot::before { background: GrayText; }
      .dot[aria-selected="true"]::before { background: Highlight; }
    }
  `];

  private get track() {
    return this.renderRoot?.querySelector<HTMLElement>(".track") ?? null;
  }

  private get items() {
    return [...this.children].filter((c): c is BkCarouselItem => c.localName === "bk-carousel-item");
  }

  /** The number of stops: one for each first visible slide, up to the one that shows the last slide. */
  private get stops() {
    return Math.max(1, this.count - this.perView + 1);
  }

  /** Counts the slides that fit side by side. */
  private measure() {
    const track = this.track;
    const first = this.items[0];
    if (!track || !first) return;
    const cs = getComputedStyle(track);
    const gap = parseFloat(cs.columnGap) || 0;
    const inner = track.clientWidth - (parseFloat(cs.paddingInlineStart) || 0) - (parseFloat(cs.paddingInlineEnd) || 0);
    const size = first.getBoundingClientRect().width;
    // A slide that fits to the half pixel counts: rounding of the widths must not drop one.
    this.perView = size > 0 ? Math.max(1, Math.floor((inner + gap + 0.5) / (size + gap))) : 1;
  }

  /** Whether the slides advance on their own right now. */
  get playing() {
    return this.autoplay && !this.userPaused && !this.hold && this.stops > 1;
  }

  /** Scrolls to slide `i` (0-based; out-of-range values wrap with `loop`, else clamp). */
  goTo(i: number) {
    const n = this.stops;
    if (!this.items.length) return;
    const next = this.loop ? ((i % n) + n) % n : Math.min(n - 1, Math.max(0, i));
    this.scrollToSlide(next);
    this.setIndex(next);
  }

  /** Scrolls to slide `i`. Until the scroll arrives, the scroll position does not reset `index`. */
  private scrollToSlide(i: number) {
    const el = this.items[i];
    if (!el) return;
    this.target = i;
    clearTimeout(this.targetTimer);
    this.targetTimer = window.setTimeout(() => { this.target = null; }, 1000);
    // structure-ok: the app or the user goes to another slide.
    el.scrollIntoView({ behavior: this.reduced?.matches ? "auto" : "smooth", inline: "start", block: "nearest" });
  }

  /** Goes to the next slide. */
  next() { this.goTo(this.index + 1); }
  /** Goes to the previous slide. */
  previous() { this.goTo(this.index - 1); }

  private setIndex(i: number) {
    if (i === this.index) return;
    this.index = i;
    emit(this, "change");
    if (!this.playing) announce(this.position(i));
  }

  /** "Slide 2 of 8", or "Slides 2 to 4 of 8" while several are in view. */
  private position(i: number) {
    const m = this.items.length;
    const to = Math.min(m, i + this.perView);
    return to - i > 1 ? this.i18n.t("slidesOf", { from: i + 1, to, m }) : this.i18n.t("slideOf", { n: i + 1, m });
  }

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener("pointerenter", this.onEnter);
    this.addEventListener("pointerleave", this.onLeave);
    this.addEventListener("focusin", this.onFocusIn);
    this.addEventListener("focusout", this.onFocusOut);
    // Controls before the carousel in the document connect first: the carousel attaches them when it comes.
    if (this.id) {
      for (const c of (this.getRootNode() as Document | ShadowRoot).querySelectorAll("bk-carousel-controls")) {
        if (c.getAttribute("for") === this.id && typeof (c as Partial<{ requestUpdate(): void }>).requestUpdate === "function") {
          attachControls(c as HTMLElement & { requestUpdate(): void }, this);
        }
      }
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener("pointerenter", this.onEnter);
    this.removeEventListener("pointerleave", this.onLeave);
    this.removeEventListener("focusin", this.onFocusIn);
    this.removeEventListener("focusout", this.onFocusOut);
    for (const c of controlsOf(this)) attachControls(c, null);
    this.observer?.disconnect();
    this.observer = undefined;
    this.sizes.disconnect();
    clearTimeout(this.timer);
    clearTimeout(this.targetTimer);
  }

  private onEnter = () => { this.pointerIn = true; this.hold = true; };
  private onLeave = () => { this.pointerIn = false; this.hold = this.focusIn; };
  private onFocusIn = () => { this.focusIn = true; this.hold = true; };
  private onFocusOut = (e: FocusEvent) => {
    if (e.relatedTarget instanceof Node && this.contains(e.relatedTarget)) return;
    this.focusIn = false;
    this.hold = this.pointerIn;
  };

  /** The slides changed: name the slides and observe them. */
  private onSlots() {
    const items = this.items;
    this.count = items.length;
    items.forEach((el, k) => el.setPosition(this.i18n.t("slideOf", { n: k + 1, m: items.length })));
    this.observer?.disconnect();
    this.visible.clear();
    // A start `index` shows its slide at once.
    if (!this.started && this.index > 0 && items[this.index]) items[this.index].scrollIntoView({ behavior: "instant", inline: "start", block: "nearest" });
    this.started = items.length > 0;
    const track = this.track;
    if (!track) return;
    this.sizes.disconnect();
    this.sizes.observe(track);
    if (items[0]) this.sizes.observe(items[0]);
    this.measure();
    if (typeof IntersectionObserver === "undefined") return;
    this.observer = new IntersectionObserver((entries) => {
      for (const e of entries) this.visible.set(e.target, e.intersectionRatio);
      // While the mouse pans, the release picks the slide.
      if (this.drag?.moved) return;
      let best = -1;
      let ratio = 0.5;
      this.items.forEach((el, k) => {
        const r = this.visible.get(el) ?? 0;
        if (r > ratio) { best = k; ratio = r; }
      });
      if (this.target !== null) {
        if (best !== this.target) return;
        this.target = null;
      }
      if (best >= 0) this.setIndex(Math.min(best, this.stops - 1));
    }, { root: track, threshold: [0.5, 0.6, 0.75, 1] });
    for (const el of items) this.observer.observe(el);
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (lightDom(this)) this.count = this.items.length;
    // A wider carousel shows more slides: the index stays within the stops.
    if ((changed.has("perView") || changed.has("count")) && this.count && this.index > this.stops - 1) this.index = this.stops - 1;
    if (changed.has("index") && changed.get("index") !== undefined && this.track && this.items[this.index]) {
      // A set `index` scrolls there; a scroll or `goTo()` that set it is already on its way.
      if (this.target !== this.index && (this.visible.get(this.items[this.index]) ?? 0) < 0.99) this.scrollToSlide(this.index);
    }
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    // Names follow the count and the language.
    const items = this.items;
    const dotEls = this.renderRoot.querySelectorAll<HTMLElement>(".dot");
    items.forEach((el, k) => {
      el.setPosition(this.i18n.t("slideOf", { n: k + 1, m: items.length }));
      el.inert = k < this.index || k >= this.index + this.perView;
      if (dotEls[k]) dotEls[k].ariaControlsElements = [el];
    });
    for (const c of controlsOf(this)) c.requestUpdate();
    clearTimeout(this.timer);
    if (this.playing) {
      this.timer = window.setTimeout(() => {
        const n = this.stops;
        this.goTo(this.index + 1 >= n ? 0 : this.index + 1);
        this.requestUpdate();
      }, this.interval);
    }
  }

  /**
   * A mouse cannot swipe a scroll container: the carousel pans the track with a drag.
   * Touch and trackpads scroll it natively.
   */
  private onPointerDown(e: PointerEvent) {
    if (e.pointerType !== "mouse" || e.button !== 0 || this.stops < 2 || !this.track) return;
    this.drag = { id: e.pointerId, x: e.clientX, scroll: this.track.scrollLeft, from: this.index, moved: false };
  }

  private onPointerMove(e: PointerEvent) {
    const d = this.drag;
    const track = this.track;
    if (!d || d.id !== e.pointerId || !track) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      // A small movement stays a click.
      if (Math.abs(dx) < 6) return;
      d.moved = true;
      // A pointer that is gone cannot be captured; the pan goes on without the capture.
      try { track.setPointerCapture(e.pointerId); } catch { /* not active */ }
      track.classList.add("dragging");
      clearTimeout(this.timer);
    }
    track.scrollLeft = d.scroll - dx;
  }

  private onPointerUp(e: PointerEvent) {
    const d = this.drag;
    const track = this.track;
    if (!d || d.id !== e.pointerId) return;
    this.drag = null;
    if (!d.moved || !track) return;
    track.classList.remove("dragging");
    if (track.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId);
    // The click after a pan does not activate the slide under the pointer.
    const swallow = (c: Event) => { c.preventDefault(); c.stopPropagation(); };
    track.addEventListener("click", swallow, { capture: true, once: true });
    setTimeout(() => track.removeEventListener("click", swallow, { capture: true }), 0);
    const first = this.items[0];
    const step = (first?.getBoundingClientRect().width ?? 0) + (parseFloat(getComputedStyle(track).columnGap) || 0);
    const dx = e.type === "pointercancel" ? 0 : e.clientX - d.x;
    // A pan of a fifth of a slide goes on in its direction; a longer one passes more slides.
    const k = step > 0 && Math.abs(dx) >= step / 5 ? Math.max(1, Math.round(Math.abs(dx) / step)) : 0;
    const forward = (dx < 0) !== this.matches(":dir(rtl)");
    this.goTo(Math.min(this.stops - 1, Math.max(0, d.from + (forward ? k : -k))));
    this.requestUpdate();
  }

  private onTrackKeydown(e: KeyboardEvent) {
    const rtl = this.matches(":dir(rtl)");
    if (e.key === "ArrowRight") rtl ? this.previous() : this.next();
    else if (e.key === "ArrowLeft") rtl ? this.next() : this.previous();
    else return;
    e.preventDefault();
  }

  private onDotKeydown(e: KeyboardEvent) {
    const n = this.stops;
    const rtl = this.matches(":dir(rtl)");
    let to = -1;
    if (e.key === "ArrowRight") to = this.index + (rtl ? -1 : 1);
    else if (e.key === "ArrowLeft") to = this.index + (rtl ? 1 : -1);
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = n - 1;
    else return;
    e.preventDefault();
    to = ((to % n) + n) % n;
    this.goTo(to);
    this.updateComplete.then(() => this.renderRoot.querySelectorAll<HTMLElement>(".dot")[to]?.focus());
  }

  render() {
    const n = this.stops;
    const t = (k: Parameters<typeof this.i18n.t>[0], p?: Record<string, string | number>) => this.i18n.t(k, p);
    const atStart = !this.loop && this.index <= 0;
    const atEnd = !this.loop && this.index >= n - 1;
    return html`<section role="region" aria-roledescription="carousel" aria-label=${this.label || t("carousel")}>
      ${this.autoplay && n > 1 ? html`<div class="rotation" part="rotation">
        <bk-button part="pause" variant="quiet" size="sm" icon=${this.userPaused ? "play-circle" : "pause-circle"}
          label=${this.userPaused ? t("playSlides") : t("pauseSlides")} @click=${() => { this.userPaused = !this.userPaused; }}></bk-button>
      </div>` : nothing}
      <div class="track" part="track" tabindex="0" @keydown=${this.onTrackKeydown}
        @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove}
        @pointerup=${this.onPointerUp} @pointercancel=${this.onPointerUp}
        @dragstart=${(e: DragEvent) => { if (this.drag) e.preventDefault(); }}
        @scrollend=${() => { this.target = null; }}>
        <slot @slotchange=${this.onSlots}></slot>
      </div>
      ${n > 1 && !this.external ? html`<div class="controls" part="controls">
        <bk-button part="previous" variant="quiet" size="sm" icon="chevron-left" label=${t("previousSlide")} ?disabled=${atStart} @click=${() => this.previous()}></bk-button>
        <div class="dots" part="dots" role="tablist" aria-label=${t("slides")}>
          ${this.items.slice(0, n).map((_, k) => html`<button class="dot" part="dot" type="button" role="tab" aria-selected=${k === this.index ? "true" : "false"}
            tabindex=${k === this.index ? "0" : "-1"} aria-label=${t("goToSlide", { n: k + 1 })}
            @click=${() => this.goTo(k)} @keydown=${this.onDotKeydown}></button>`)}
        </div>
        <bk-button part="next" variant="quiet" size="sm" icon="chevron-right" label=${t("nextSlide")} ?disabled=${atEnd} @click=${() => this.next()}></bk-button>
      </div>` : nothing}
    </section>`;
  }
}

define("bk-carousel", BkCarousel);

declare global {
  interface HTMLElementTagNameMap { "bk-carousel": BkCarousel; }
}
