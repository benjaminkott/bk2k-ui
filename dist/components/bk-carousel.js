import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { LocalizeController } from "../i18n.js";
import { lightDom } from "../internal/server.js";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { resizeObserver } from "../internal/server.js";
import { base } from "../internal/styles.js";
import { attachControls, controlsOf, registerCarousel } from "../internal/carousel-link.js";
import "./bk-button.js";
import "./bk-carousel-item.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/pause.js";
import "../icons/set/pause-circle.js";
import "../icons/set/play-circle.js";
import "#bk/i18n/parts/en/components/bk-carousel.js";
import "#bk/i18n/parts/de/components/bk-carousel.js";
class BkCarousel extends BkElement {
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
    external: { state: true }
  };
  i18n = new LocalizeController(this);
  observer;
  timer = 0;
  reduced = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : void 0;
  pointerIn = false;
  focusIn = false;
  visible = /* @__PURE__ */ new Map();
  sizes = resizeObserver(() => this.measure());
  /** The slide that a scroll goes to (set by code). The component ignores the scroll position until the scroll arrives there. */
  target = null;
  targetTimer = 0;
  /** The component set up the slides once (a start `index` scrolled there). */
  started = false;
  /** A mouse drag on the track: where it started, and whether it moved far enough to pan. */
  drag = null;
  constructor() {
    super();
    this.autoplay = false;
    this.interval = 5e3;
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
      changed: () => {
        this.external = controlsOf(this).length > 0;
      }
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
  get track() {
    return this.renderRoot?.querySelector(".track") ?? null;
  }
  get items() {
    return [...this.children].filter((c) => c.localName === "bk-carousel-item");
  }
  /** The number of stops: one for each first visible slide, up to the one that shows the last slide. */
  get stops() {
    return Math.max(1, this.count - this.perView + 1);
  }
  /** Counts the slides that fit side by side. */
  measure() {
    const track = this.track;
    const first = this.items[0];
    if (!track || !first)
      return;
    const cs = getComputedStyle(track);
    const gap = parseFloat(cs.columnGap) || 0;
    const inner = track.clientWidth - (parseFloat(cs.paddingInlineStart) || 0) - (parseFloat(cs.paddingInlineEnd) || 0);
    const size = first.getBoundingClientRect().width;
    this.perView = size > 0 ? Math.max(1, Math.floor((inner + gap + 0.5) / (size + gap))) : 1;
  }
  /** Whether the slides advance on their own right now. */
  get playing() {
    return this.autoplay && !this.userPaused && !this.hold && this.stops > 1;
  }
  /** Scrolls to slide `i` (0-based; out-of-range values wrap with `loop`, else clamp). */
  goTo(i) {
    const n = this.stops;
    if (!this.items.length)
      return;
    const next = this.loop ? (i % n + n) % n : Math.min(n - 1, Math.max(0, i));
    this.scrollToSlide(next);
    this.setIndex(next);
  }
  /** Scrolls to slide `i`. Until the scroll arrives, the scroll position does not reset `index`. */
  scrollToSlide(i) {
    const el = this.items[i];
    if (!el)
      return;
    this.target = i;
    clearTimeout(this.targetTimer);
    this.targetTimer = window.setTimeout(() => {
      this.target = null;
    }, 1e3);
    el.scrollIntoView({ behavior: this.reduced?.matches ? "auto" : "smooth", inline: "start", block: "nearest" });
  }
  /** Goes to the next slide. */
  next() {
    this.goTo(this.index + 1);
  }
  /** Goes to the previous slide. */
  previous() {
    this.goTo(this.index - 1);
  }
  setIndex(i) {
    if (i === this.index)
      return;
    this.index = i;
    emit(this, "change");
    if (!this.playing)
      announce(this.position(i));
  }
  /** "Slide 2 of 8", or "Slides 2 to 4 of 8" while several are in view. */
  position(i) {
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
    if (this.id) {
      for (const c of this.getRootNode().querySelectorAll("bk-carousel-controls")) {
        if (c.getAttribute("for") === this.id && typeof c.requestUpdate === "function") {
          attachControls(c, this);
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
    for (const c of controlsOf(this))
      attachControls(c, null);
    this.observer?.disconnect();
    this.observer = void 0;
    this.sizes.disconnect();
    clearTimeout(this.timer);
    clearTimeout(this.targetTimer);
  }
  onEnter = () => {
    this.pointerIn = true;
    this.hold = true;
  };
  onLeave = () => {
    this.pointerIn = false;
    this.hold = this.focusIn;
  };
  onFocusIn = () => {
    this.focusIn = true;
    this.hold = true;
  };
  onFocusOut = (e) => {
    if (e.relatedTarget instanceof Node && this.contains(e.relatedTarget))
      return;
    this.focusIn = false;
    this.hold = this.pointerIn;
  };
  /** The slides changed: name the slides and observe them. */
  onSlots() {
    const items = this.items;
    this.count = items.length;
    items.forEach((el, k) => el.setPosition(this.i18n.t("slideOf", { n: k + 1, m: items.length })));
    this.observer?.disconnect();
    this.visible.clear();
    if (!this.started && this.index > 0 && items[this.index])
      items[this.index].scrollIntoView({ behavior: "instant", inline: "start", block: "nearest" });
    this.started = items.length > 0;
    const track = this.track;
    if (!track)
      return;
    this.sizes.disconnect();
    this.sizes.observe(track);
    if (items[0])
      this.sizes.observe(items[0]);
    this.measure();
    if (typeof IntersectionObserver === "undefined")
      return;
    this.observer = new IntersectionObserver((entries) => {
      for (const e of entries)
        this.visible.set(e.target, e.intersectionRatio);
      if (this.drag?.moved)
        return;
      let best = -1;
      let ratio = 0.5;
      this.items.forEach((el, k) => {
        const r = this.visible.get(el) ?? 0;
        if (r > ratio) {
          best = k;
          ratio = r;
        }
      });
      if (this.target !== null) {
        if (best !== this.target)
          return;
        this.target = null;
      }
      if (best >= 0)
        this.setIndex(Math.min(best, this.stops - 1));
    }, { root: track, threshold: [0.5, 0.6, 0.75, 1] });
    for (const el of items)
      this.observer.observe(el);
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (lightDom(this))
      this.count = this.items.length;
    if ((changed.has("perView") || changed.has("count")) && this.count && this.index > this.stops - 1)
      this.index = this.stops - 1;
    if (changed.has("index") && changed.get("index") !== void 0 && this.track && this.items[this.index]) {
      if (this.target !== this.index && (this.visible.get(this.items[this.index]) ?? 0) < 0.99)
        this.scrollToSlide(this.index);
    }
  }
  updated(changed) {
    super.updated(changed);
    const items = this.items;
    const dotEls = this.renderRoot.querySelectorAll(".dot");
    items.forEach((el, k) => {
      el.setPosition(this.i18n.t("slideOf", { n: k + 1, m: items.length }));
      el.inert = k < this.index || k >= this.index + this.perView;
      if (dotEls[k])
        dotEls[k].ariaControlsElements = [el];
    });
    for (const c of controlsOf(this))
      c.requestUpdate();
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
  onPointerDown(e) {
    if (e.pointerType !== "mouse" || e.button !== 0 || this.stops < 2 || !this.track)
      return;
    this.drag = { id: e.pointerId, x: e.clientX, scroll: this.track.scrollLeft, from: this.index, moved: false };
  }
  onPointerMove(e) {
    const d = this.drag;
    const track = this.track;
    if (!d || d.id !== e.pointerId || !track)
      return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < 6)
        return;
      d.moved = true;
      try {
        track.setPointerCapture(e.pointerId);
      } catch {
      }
      track.classList.add("dragging");
      clearTimeout(this.timer);
    }
    track.scrollLeft = d.scroll - dx;
  }
  onPointerUp(e) {
    const d = this.drag;
    const track = this.track;
    if (!d || d.id !== e.pointerId)
      return;
    this.drag = null;
    if (!d.moved || !track)
      return;
    track.classList.remove("dragging");
    if (track.hasPointerCapture(e.pointerId))
      track.releasePointerCapture(e.pointerId);
    const swallow = (c) => {
      c.preventDefault();
      c.stopPropagation();
    };
    track.addEventListener("click", swallow, { capture: true, once: true });
    setTimeout(() => track.removeEventListener("click", swallow, { capture: true }), 0);
    const first = this.items[0];
    const step = (first?.getBoundingClientRect().width ?? 0) + (parseFloat(getComputedStyle(track).columnGap) || 0);
    const dx = e.type === "pointercancel" ? 0 : e.clientX - d.x;
    const k = step > 0 && Math.abs(dx) >= step / 5 ? Math.max(1, Math.round(Math.abs(dx) / step)) : 0;
    const forward = dx < 0 !== this.matches(":dir(rtl)");
    this.goTo(Math.min(this.stops - 1, Math.max(0, d.from + (forward ? k : -k))));
    this.requestUpdate();
  }
  onTrackKeydown(e) {
    const rtl = this.matches(":dir(rtl)");
    if (e.key === "ArrowRight")
      rtl ? this.previous() : this.next();
    else if (e.key === "ArrowLeft")
      rtl ? this.next() : this.previous();
    else
      return;
    e.preventDefault();
  }
  onDotKeydown(e) {
    const n = this.stops;
    const rtl = this.matches(":dir(rtl)");
    let to = -1;
    if (e.key === "ArrowRight")
      to = this.index + (rtl ? -1 : 1);
    else if (e.key === "ArrowLeft")
      to = this.index + (rtl ? 1 : -1);
    else if (e.key === "Home")
      to = 0;
    else if (e.key === "End")
      to = n - 1;
    else
      return;
    e.preventDefault();
    to = (to % n + n) % n;
    this.goTo(to);
    this.updateComplete.then(() => this.renderRoot.querySelectorAll(".dot")[to]?.focus());
  }
  render() {
    const n = this.stops;
    const t = (k, p) => this.i18n.t(k, p);
    const atStart = !this.loop && this.index <= 0;
    const atEnd = !this.loop && this.index >= n - 1;
    return html`<section role="region" aria-roledescription="carousel" aria-label=${this.label || t("carousel")}>
      ${this.autoplay && n > 1 ? html`<div class="rotation" part="rotation">
        <bk-button part="pause" variant="quiet" size="sm" icon=${this.userPaused ? "play-circle" : "pause-circle"}
          label=${this.userPaused ? t("playSlides") : t("pauseSlides")} @click=${() => {
      this.userPaused = !this.userPaused;
    }}></bk-button>
      </div>` : nothing}
      <div class="track" part="track" tabindex="0" @keydown=${this.onTrackKeydown}
        @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove}
        @pointerup=${this.onPointerUp} @pointercancel=${this.onPointerUp}
        @dragstart=${(e) => {
      if (this.drag)
        e.preventDefault();
    }}
        @scrollend=${() => {
      this.target = null;
    }}>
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
export {
  BkCarousel
};
//# sourceMappingURL=bk-carousel.js.map
