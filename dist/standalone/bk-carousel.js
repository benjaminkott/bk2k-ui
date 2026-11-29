import { o as e, p as t, s as n, t as r, u as i } from "./chunks/define-DLAUWXzs.js";
import { t as a } from "./chunks/i18n-BacjvcFA.js";
import { t as o } from "./chunks/announcer-haFcvqbe.js";
import { t as s } from "./chunks/events-DQ4e9cPN.js";
import { t as c } from "./chunks/styles-BOJehZUz.js";
import "./bk-button.js";
import "./bk-carousel-item.js";
// dist/components/bk-carousel.js
var l = class extends e {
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
		userPaused: { state: !0 },
		hold: { state: !0 }
	};
	i18n = new a(this);
	observer;
	timer = 0;
	reduced = typeof matchMedia == "function" ? matchMedia("(prefers-reduced-motion: reduce)") : void 0;
	pointerIn = !1;
	focusIn = !1;
	visible = /* @__PURE__ */ new Map();
	target = null;
	targetTimer = 0;
	started = !1;
	constructor() {
		super(), this.autoplay = !1, this.interval = 5e3, this.loop = !1, this.index = 0, this.count = 0, this.userPaused = this.reduced?.matches ?? !1, this.hold = !1;
	}
	static styles = [c, t`
    :host { display: block; }
    .track {
      display: flex; gap: var(--bk-carousel-gap, var(--bk-space-4)); overflow-x: auto; overscroll-behavior-x: contain;
      scroll-snap-type: x mandatory; scrollbar-width: none; border-radius: var(--bk-carousel-radius, var(--bk-radius-md));
    }
    .track::-webkit-scrollbar { display: none; }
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
	get playing() {
		return this.autoplay && !this.userPaused && !this.hold && this.count > 1;
	}
	goTo(e) {
		let t = this.items.length;
		if (!t) return;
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
		e !== this.index && (this.index = e, s(this, "change"), this.playing || o(this.i18n.t("slideOf", {
			n: e + 1,
			m: this.items.length
		})));
	}
	connectedCallback() {
		super.connectedCallback(), this.addEventListener("pointerenter", this.onEnter), this.addEventListener("pointerleave", this.onLeave), this.addEventListener("focusin", this.onFocusIn), this.addEventListener("focusout", this.onFocusOut);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.removeEventListener("pointerenter", this.onEnter), this.removeEventListener("pointerleave", this.onLeave), this.removeEventListener("focusin", this.onFocusIn), this.removeEventListener("focusout", this.onFocusOut), this.observer?.disconnect(), this.observer = void 0, clearTimeout(this.timer), clearTimeout(this.targetTimer);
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
		if (t && typeof IntersectionObserver < "u") {
			this.observer = new IntersectionObserver((e) => {
				for (let t of e) this.visible.set(t.target, t.intersectionRatio);
				let t = -1, n = .5;
				if (this.items.forEach((e, r) => {
					let i = this.visible.get(e) ?? 0;
					i > n && (t = r, n = i);
				}), this.target !== null) {
					if (t !== this.target) return;
					this.target = null;
				}
				t >= 0 && this.setIndex(t);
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
	willUpdate(e) {
		super.willUpdate(e), e.has("index") && e.get("index") !== void 0 && this.track && this.items[this.index] && this.target !== this.index && (this.visible.get(this.items[this.index]) ?? 0) < .99 && this.scrollToSlide(this.index);
	}
	updated(e) {
		super.updated(e);
		let t = this.items, n = this.renderRoot.querySelectorAll(".dot");
		t.forEach((e, r) => {
			e.setPosition(this.i18n.t("slideOf", {
				n: r + 1,
				m: t.length
			})), e.inert = r !== this.index, n[r] && (n[r].ariaControlsElements = [e]);
		}), clearTimeout(this.timer), this.playing && (this.timer = window.setTimeout(() => {
			let e = this.items.length;
			this.goTo(this.index + 1 >= e ? 0 : this.index + 1), this.requestUpdate();
		}, this.interval));
	}
	onTrackKeydown(e) {
		let t = this.matches(":dir(rtl)");
		if (e.key === "ArrowRight") t ? this.previous() : this.next();
		else if (e.key === "ArrowLeft") t ? this.next() : this.previous();
		else return;
		e.preventDefault();
	}
	onDotKeydown(e) {
		let t = this.count, n = this.matches(":dir(rtl)"), r = -1;
		if (e.key === "ArrowRight") r = this.index + (n ? -1 : 1);
		else if (e.key === "ArrowLeft") r = this.index + (n ? 1 : -1);
		else if (e.key === "Home") r = 0;
		else if (e.key === "End") r = t - 1;
		else return;
		e.preventDefault(), r = (r % t + t) % t, this.goTo(r), this.updateComplete.then(() => this.renderRoot.querySelectorAll(".dot")[r]?.focus());
	}
	render() {
		let e = this.count, t = (e, t) => this.i18n.t(e, t), r = !this.loop && this.index <= 0, a = !this.loop && this.index >= e - 1;
		return i`<section role="region" aria-roledescription="carousel" aria-label=${this.label || t("carousel")}>
      ${this.autoplay && e > 1 ? i`<div class="rotation" part="rotation">
        <bk-button part="pause" variant="quiet" size="sm" icon=${this.userPaused ? "play-circle" : "pause-circle"}
          label=${this.userPaused ? t("playSlides") : t("pauseSlides")} @click=${() => {
			this.userPaused = !this.userPaused;
		}}></bk-button>
      </div>` : n}
      <div class="track" part="track" tabindex="0" @keydown=${this.onTrackKeydown}
        @scrollend=${() => {
			this.target = null;
		}}>
        <slot @slotchange=${this.onSlots}></slot>
      </div>
      ${e > 1 ? i`<div class="controls" part="controls">
        <bk-button part="previous" variant="quiet" size="sm" icon="chevron-left" label=${t("previousSlide")} ?disabled=${r} @click=${() => this.previous()}></bk-button>
        <div class="dots" part="dots" role="tablist" aria-label=${t("slides")}>
          ${this.items.map((e, n) => i`<button class="dot" part="dot" type="button" role="tab" aria-selected=${n === this.index ? "true" : "false"}
            tabindex=${n === this.index ? "0" : "-1"} aria-label=${t("goToSlide", { n: n + 1 })}
            @click=${() => this.goTo(n)} @keydown=${this.onDotKeydown}></button>`)}
        </div>
        <bk-button part="next" variant="quiet" size="sm" icon="chevron-right" label=${t("nextSlide")} ?disabled=${a} @click=${() => this.next()}></bk-button>
      </div>` : n}
    </section>`;
	}
};
r("bk-carousel", l);
export { l as BkCarousel };
