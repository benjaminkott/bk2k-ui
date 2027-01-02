import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import { Q as e, X as t, _ as n, at as r, c, et as a, lt as o, nt as s, q as i, t as l } from "./base-BHYrK8c5.js";
import { g, r as d } from "./state-C5jUTwtS.js";
import "./common-DByvcmBg.js";
import "../bk-carousel-item.js";
import "./icons-shared-D12Y9uf9.js";
// dist/internal/carousel-link.js
var f = /* @__PURE__ */ new WeakMap(), p = /* @__PURE__ */ new WeakMap(), m = /* @__PURE__ */ new WeakMap();
function h(e, t) {
	let n = m.get(e);
	n !== t && (n && (p.get(n)?.delete(e), m.delete(e), f.get(n)?.changed()), t && f.has(t) && (p.get(t).add(e), m.set(e, t), f.get(t).changed()), e.requestUpdate());
}
function u(e) {
	let t = m.get(e), n = t && f.get(t);
	return t && n ? {
		carousel: t,
		link: n
	} : null;
}
function _(e) {
	return [...p.get(e) ?? []];
}
// dist/i18n/parts/en/components/bk-carousel.js
c("en", "components/bk-carousel", {
	carousel: "Carousel",
	goToSlide: "Go to slide {n}",
	nextSlide: "Next slide",
	pause: "Pause",
	pauseSlides: "Pause automatic slide show",
	playSlides: "Start automatic slide show",
	previousSlide: "Previous slide",
	slideOf: "Slide {n} of {m}",
	slides: "Slides",
	slidesOf: "Slides {from} to {to} of {m}"
});
// dist/components/bk-carousel.js
var v = class extends t {
	static properties = {
		label: {},
		autoplay: {
			type: Boolean,
			reflect: !0
		},
		interval: { type: Number },
		loop: {
			type: Boolean,
			reflect: !0
		},
		index: { type: Number },
		count: { state: !0 },
		perView: { state: !0 },
		userPaused: { state: !0 },
		hold: { state: !0 },
		external: { state: !0 }
	};
	i18n = new l(this);
	observer;
	timer = 0;
	reduced = typeof matchMedia == "function" ? matchMedia("(prefers-reduced-motion: reduce)") : void 0;
	pointerIn = !1;
	focusIn = !1;
	visible = /* @__PURE__ */ new Map();
	sizes = a(() => this.measure());
	target = null;
	targetTimer = 0;
	started = !1;
	drag = null;
	constructor() {
		super(), this.autoplay = !1, this.interval = 5e3, this.loop = !1, this.index = 0, this.count = 0, this.perView = 1, this.userPaused = this.reduced?.matches ?? !1, this.hold = !1, this.external = !1, function(e, t) {
			f.set(e, t), p.set(e, /* @__PURE__ */ new Set());
		}(this, {
			state: () => ({
				multiple: this.stops > 1,
				atStart: !this.loop && this.index <= 0,
				atEnd: !this.loop && this.index >= this.stops - 1
			}),
			previous: () => this.previous(),
			next: () => this.next(),
			changed: () => {
				this.external = _(this).length > 0;
			}
		});
	}
	static styles = [n, o`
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
		return [...this.children].filter((e) => e.localName === "bk-carousel-item");
	}
	get stops() {
		return Math.max(1, this.count - this.perView + 1);
	}
	measure() {
		let e = this.track, t = this.items[0];
		if (!e || !t) return;
		let n = getComputedStyle(e), r = parseFloat(n.columnGap) || 0, c = e.clientWidth - (parseFloat(n.paddingInlineStart) || 0) - (parseFloat(n.paddingInlineEnd) || 0), a = t.getBoundingClientRect().width;
		this.perView = a > 0 ? Math.max(1, Math.floor((c + r + .5) / (a + r))) : 1;
	}
	get playing() {
		return this.autoplay && !this.userPaused && !this.hold && this.stops > 1;
	}
	goTo(e) {
		let t = this.stops;
		if (!this.items.length) return;
		let n = this.loop ? (e % t + t) % t : Math.min(t - 1, Math.max(0, e));
		this.scrollToSlide(n), this.setIndex(n);
	}
	scrollToSlide(e) {
		let t = this.items[e];
		t && (this.target = e, clearTimeout(this.targetTimer), this.targetTimer = window.setTimeout(() => {
			this.target = null;
		}, 1e3), t.scrollIntoView({
			behavior: this.reduced?.matches ? "auto" : "smooth",
			inline: "start",
			block: "nearest"
		}));
	}
	next() {
		this.goTo(this.index + 1);
	}
	previous() {
		this.goTo(this.index - 1);
	}
	setIndex(e) {
		e !== this.index && (this.index = e, g(this, "change"), this.playing || d(this.position(e)));
	}
	position(e) {
		let t = this.items.length, n = Math.min(t, e + this.perView);
		return n - e > 1 ? this.i18n.t("slidesOf", {
			from: e + 1,
			to: n,
			m: t
		}) : this.i18n.t("slideOf", {
			n: e + 1,
			m: t
		});
	}
	connectedCallback() {
		if (super.connectedCallback(), this.addEventListener("pointerenter", this.onEnter), this.addEventListener("pointerleave", this.onLeave), this.addEventListener("focusin", this.onFocusIn), this.addEventListener("focusout", this.onFocusOut), this.id) for (let e of this.getRootNode().querySelectorAll("bk-carousel-controls")) e.getAttribute("for") === this.id && typeof e.requestUpdate == "function" && h(e, this);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.removeEventListener("pointerenter", this.onEnter), this.removeEventListener("pointerleave", this.onLeave), this.removeEventListener("focusin", this.onFocusIn), this.removeEventListener("focusout", this.onFocusOut);
		for (let e of _(this)) h(e, null);
		this.observer?.disconnect(), this.observer = void 0, this.sizes.disconnect(), clearTimeout(this.timer), clearTimeout(this.targetTimer);
	}
	onEnter = () => {
		this.pointerIn = !0, this.hold = !0;
	};
	onLeave = () => {
		this.pointerIn = !1, this.hold = this.focusIn;
	};
	onFocusIn = () => {
		this.focusIn = !0, this.hold = !0;
	};
	onFocusOut = (e) => {
		e.relatedTarget instanceof Node && this.contains(e.relatedTarget) || (this.focusIn = !1, this.hold = this.pointerIn);
	};
	onSlots() {
		let e = this.items;
		this.count = e.length, e.forEach((t, n) => t.setPosition(this.i18n.t("slideOf", {
			n: n + 1,
			m: e.length
		}))), this.observer?.disconnect(), this.visible.clear(), !this.started && this.index > 0 && e[this.index] && e[this.index].scrollIntoView({
			behavior: "instant",
			inline: "start",
			block: "nearest"
		}), this.started = e.length > 0;
		let t = this.track;
		if (t && (this.sizes.disconnect(), this.sizes.observe(t), e[0] && this.sizes.observe(e[0]), this.measure(), typeof IntersectionObserver < "u")) {
			this.observer = new IntersectionObserver((e) => {
				for (let t of e) this.visible.set(t.target, t.intersectionRatio);
				if (this.drag?.moved) return;
				let t = -1, n = .5;
				if (this.items.forEach((e, r) => {
					let c = this.visible.get(e) ?? 0;
					c > n && (t = r, n = c);
				}), this.target !== null) {
					if (t !== this.target) return;
					this.target = null;
				}
				t >= 0 && this.setIndex(Math.min(t, this.stops - 1));
			}, {
				root: t,
				threshold: [
					.5,
					.6,
					.75,
					1
				]
			});
			for (let t of e) this.observer.observe(t);
		}
	}
	willUpdate(t) {
		super.willUpdate(t), e(this) && (this.count = this.items.length), (t.has("perView") || t.has("count")) && this.count && this.index > this.stops - 1 && (this.index = this.stops - 1), t.has("index") && t.get("index") !== void 0 && this.track && this.items[this.index] && this.target !== this.index && (this.visible.get(this.items[this.index]) ?? 0) < .99 && this.scrollToSlide(this.index);
	}
	updated(e) {
		super.updated(e);
		let t = this.items, n = this.renderRoot.querySelectorAll(".dot");
		t.forEach((e, r) => {
			e.setPosition(this.i18n.t("slideOf", {
				n: r + 1,
				m: t.length
			})), e.inert = r < this.index || r >= this.index + this.perView, n[r] && (n[r].ariaControlsElements = [e]);
		});
		for (let e of _(this)) e.requestUpdate();
		clearTimeout(this.timer), this.playing && (this.timer = window.setTimeout(() => {
			let e = this.stops;
			this.goTo(this.index + 1 >= e ? 0 : this.index + 1), this.requestUpdate();
		}, this.interval));
	}
	onPointerDown(e) {
		e.pointerType !== "mouse" || e.button !== 0 || this.stops < 2 || !this.track || (this.drag = {
			id: e.pointerId,
			x: e.clientX,
			scroll: this.track.scrollLeft,
			from: this.index,
			moved: !1
		});
	}
	onPointerMove(e) {
		let t = this.drag, n = this.track;
		if (!t || t.id !== e.pointerId || !n) return;
		let r = e.clientX - t.x;
		if (!t.moved) {
			if (Math.abs(r) < 6) return;
			t.moved = !0;
			try {
				n.setPointerCapture(e.pointerId);
			} catch {}
			n.classList.add("dragging"), clearTimeout(this.timer);
		}
		n.scrollLeft = t.scroll - r;
	}
	onPointerUp(e) {
		let t = this.drag, n = this.track;
		if (!t || t.id !== e.pointerId || (this.drag = null, !t.moved || !n)) return;
		n.classList.remove("dragging"), n.hasPointerCapture(e.pointerId) && n.releasePointerCapture(e.pointerId);
		let r = (e) => {
			e.preventDefault(), e.stopPropagation();
		};
		n.addEventListener("click", r, {
			capture: !0,
			once: !0
		}), setTimeout(() => n.removeEventListener("click", r, { capture: !0 }), 0);
		let c = (this.items[0]?.getBoundingClientRect().width ?? 0) + (parseFloat(getComputedStyle(n).columnGap) || 0), a = e.type === "pointercancel" ? 0 : e.clientX - t.x, o = c > 0 && Math.abs(a) >= c / 5 ? Math.max(1, Math.round(Math.abs(a) / c)) : 0, s = a < 0 !== this.matches(":dir(rtl)");
		this.goTo(Math.min(this.stops - 1, Math.max(0, t.from + (s ? o : -o)))), this.requestUpdate();
	}
	onTrackKeydown(e) {
		let t = this.matches(":dir(rtl)");
		if (e.key === "ArrowRight") t ? this.previous() : this.next();
		else if (e.key === "ArrowLeft") t ? this.next() : this.previous();
		else return;
		e.preventDefault();
	}
	onDotKeydown(e) {
		let t = this.stops, n = this.matches(":dir(rtl)"), r = -1;
		if (e.key === "ArrowRight") r = this.index + (n ? -1 : 1);
		else if (e.key === "ArrowLeft") r = this.index + (n ? 1 : -1);
		else if (e.key === "Home") r = 0;
		else if (e.key === "End") r = t - 1;
		else return;
		e.preventDefault(), r = (r % t + t) % t, this.goTo(r), this.updateComplete.then(() => this.renderRoot.querySelectorAll(".dot")[r]?.focus());
	}
	render() {
		let e = this.stops, t = (e, t) => this.i18n.t(e, t), n = !this.loop && this.index <= 0, c = !this.loop && this.index >= e - 1;
		return r`<section role="region" aria-roledescription="carousel" aria-label=${this.label || t("carousel")}>
      ${this.autoplay && e > 1 ? r`<div class="rotation" part="rotation">
        <bk-button part="pause" variant="quiet" size="sm" icon=${this.userPaused ? "play-circle" : "pause-circle"}
          label=${this.userPaused ? t("playSlides") : t("pauseSlides")} @click=${() => {
			this.userPaused = !this.userPaused;
		}}></bk-button>
      </div>` : s}
      <div class="track" part="track" tabindex="0" @keydown=${this.onTrackKeydown}
        @pointerdown=${this.onPointerDown} @pointermove=${this.onPointerMove}
        @pointerup=${this.onPointerUp} @pointercancel=${this.onPointerUp}
        @dragstart=${(e) => {
			this.drag && e.preventDefault();
		}}
        @scrollend=${() => {
			this.target = null;
		}}>
        <slot @slotchange=${this.onSlots}></slot>
      </div>
      ${e > 1 && !this.external ? r`<div class="controls" part="controls">
        <bk-button part="previous" variant="quiet" size="sm" icon="chevron-left" label=${t("previousSlide")} ?disabled=${n} @click=${() => this.previous()}></bk-button>
        <div class="dots" part="dots" role="tablist" aria-label=${t("slides")}>
          ${this.items.slice(0, e).map((e, n) => r`<button class="dot" part="dot" type="button" role="tab" aria-selected=${n === this.index ? "true" : "false"}
            tabindex=${n === this.index ? "0" : "-1"} aria-label=${t("goToSlide", { n: n + 1 })}
            @click=${() => this.goTo(n)} @keydown=${this.onDotKeydown}></button>`)}
        </div>
        <bk-button part="next" variant="quiet" size="sm" icon="chevron-right" label=${t("nextSlide")} ?disabled=${c} @click=${() => this.next()}></bk-button>
      </div>` : s}
    </section>`;
	}
};
i("bk-carousel", v);
export { h as n, u as r, v as t };
