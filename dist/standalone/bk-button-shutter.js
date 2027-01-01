import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { K as e, Y as s, _ as n, c, ct as i, it as a, ot as o, t, tt as u } from "./chunks/base-s3v2ML2a.js";
import { _ as l, r, v as d } from "./chunks/state-C5jUTwtS.js";
import { t as f } from "./chunks/common-_JV9Pund.js";
// dist/i18n/parts/en/components/bk-button-shutter.js
c("en", "components/bk-button-shutter", {
	cancel: "Cancel",
	cancelTimer: "Cancel the timer",
	recordVideo: "Record a video",
	stopRecording: "Stop the recording",
	takePicture: "Take a picture",
	timerCancelled: "Timer cancelled",
	timerStarted: {
		one: "The timer runs: {count} second",
		other: "The timer runs: {count} seconds"
	},
	video: "Video"
});
// dist/components/bk-button-shutter.js
var p = class extends s {
	static shadowRootOptions = {
		...s.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		label: {},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		recording: {
			type: Boolean,
			reflect: !0
		},
		delay: { type: Number },
		remaining: { state: !0 },
		busy: {
			type: Boolean,
			reflect: !0
		},
		disabled: {
			type: Boolean,
			reflect: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		}
	};
	i18n = new t(this);
	constructor() {
		super(), this.busy = !1, this.disabled = !1, this.size = "md", this.variant = "photo", this.recording = !1, this.delay = 0, this.remaining = 0;
	}
	timer;
	due = !1;
	disconnectedCallback() {
		super.disconnectedCallback(), clearTimeout(this.timer), this.remaining = 0;
	}
	willUpdate(e) {
		super.willUpdate(e), this.remaining && (this.disabled || this.busy || this.recording) && this.stop();
	}
	stop() {
		clearTimeout(this.timer), this.remaining = 0, l(this, "tick", { remaining: 0 });
	}
	cancel() {
		this.stop(), r(this.i18n.t("timerCancelled")), d(this, "cancel");
	}
	count() {
		let e = Math.ceil(this.delay), s = performance.now(), n = () => {
			this.remaining = Math.max(0, e - Math.round((performance.now() - s) / 1e3)), l(this, "tick", { remaining: this.remaining }), this.remaining ? this.timer = setTimeout(n, s + (e - this.remaining + 1) * 1e3 - performance.now()) : (this.due = !0, this.click(), this.due = !1);
		};
		r(this.i18n.t("timerStarted", { count: e })), n();
	}
	static styles = [n, i`
    :host { display: inline-block; vertical-align: top; --_bk-button-shutter-size: var(--bk-button-shutter-size, calc(1.75 * var(--bk-control-lg))); }
    :host([size="sm"]) { --_bk-button-shutter-size: var(--bk-button-shutter-size, calc(1.4 * var(--bk-control-lg))); }
    :host([size="lg"]) { --_bk-button-shutter-size: var(--bk-button-shutter-size, calc(2 * var(--bk-control-lg))); }
    .control {
      --_bk-button-shutter-color: var(--bk-button-shutter-color, var(--bk-text));
      display: grid; inline-size: round(var(--_bk-button-shutter-size), 2px); block-size: round(var(--_bk-button-shutter-size), 2px); margin: 0;
      padding: var(--bk-button-shutter-gap, var(--bk-space-1)); background: none; cursor: pointer; -webkit-tap-highlight-color: transparent; touch-action: manipulation;
      border: var(--bk-button-shutter-ring, calc(var(--bk-indicator-width) + var(--bk-border-width))) solid var(--_bk-button-shutter-color); border-radius: var(--bk-radius-full);
    }
    /* The face has a layer of its own, so the edge of the ring keeps its pixels while the face moves. */
    .face { will-change: scale; border-radius: inherit; background: var(--_bk-button-shutter-color); transition: scale var(--bk-duration-fast) var(--bk-ease), opacity var(--bk-duration-fast); }
    @media (hover: hover) { .control:hover:not(:disabled, [aria-disabled="true"]) .face { scale: 0.95; } }
    .control:active:not(:disabled, [aria-disabled="true"]) .face { scale: 0.86; }
    :host(:is([variant="video"], [recording])) .face { background: var(--bk-button-shutter-video-color, var(--bk-danger-solid)); transition: scale var(--bk-duration) var(--bk-ease), border-radius var(--bk-duration) var(--bk-ease), opacity var(--bk-duration-fast); }
    :host([recording]) .control .face { scale: 0.5; border-radius: 22%; }
    .control { position: relative; }
    .control > * { grid-area: 1 / 1; }
    /* The countdown: the number in place of the face, and a ring that runs out. */
    .count { place-self: center; font-size: var(--bk-button-shutter-count-size, calc(0.4 * var(--_bk-button-shutter-size))); line-height: 1; font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; color: var(--_bk-button-shutter-color); }
    .control.counting { border-color: color-mix(in oklab, var(--_bk-button-shutter-color) 30%, transparent); }
    .left {
      --_bk-button-shutter-line: var(--bk-button-shutter-ring, calc(var(--bk-indicator-width) + var(--bk-border-width)));
      position: absolute; inset: calc(-1 * var(--_bk-button-shutter-line)); inline-size: calc(100% + 2 * var(--_bk-button-shutter-line)); block-size: calc(100% + 2 * var(--_bk-button-shutter-line)); overflow: visible; rotate: -90deg; pointer-events: none;
    }
    .left circle {
      cx: 50%; cy: 50%; r: calc(50% - var(--_bk-button-shutter-line) / 2); fill: none; stroke: var(--_bk-button-shutter-color); stroke-width: var(--_bk-button-shutter-line);
      stroke-dasharray: 1; animation: run-out var(--_bk-button-shutter-delay) linear forwards;
    }
    @keyframes run-out { to { stroke-dashoffset: 1; } }
    @media (prefers-reduced-motion: reduce) { .left { display: none; } }
    :host([busy]) .face { scale: 0.86; opacity: 0.5; }
    .control:focus { outline: none; }
    .control:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .control:disabled { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    .control[aria-disabled="true"] { cursor: progress; }
    @media (forced-colors: active) { .control { border-color: ButtonText; } .face { background: ButtonText; forced-color-adjust: none; } }
  `];
	click() {
		this.renderRoot?.querySelector(".control")?.click();
	}
	onClick(e) {
		let s = !this.busy && !this.recording && !this.due && (this.remaining > 0 || this.delay > 0);
		(this.busy || s) && (e.preventDefault(), e.stopImmediatePropagation(), s && (this.remaining ? this.cancel() : this.count()));
	}
	onKeydown(e) {
		e.key === "Escape" && this.remaining && (e.preventDefault(), e.stopPropagation(), this.cancel());
	}
	get text() {
		return this.remaining ? this.i18n.t("cancelTimer") : this.label || this.i18n.t(this.recording ? "stopRecording" : this.variant === "video" ? "recordVideo" : "takePicture");
	}
	render() {
		return a`<button class="control ${this.remaining ? "counting" : ""}" part="control" type="button" aria-label=${this.text} ?disabled=${this.disabled}
      aria-disabled=${this.busy ? "true" : u} aria-busy=${this.busy ? "true" : u} @click=${this.onClick} @keydown=${this.onKeydown}>${this.remaining ? a`<span class="count" aria-hidden="true">${new Intl.NumberFormat(this.i18n.locale).format(this.remaining)}</span><svg class="left" aria-hidden="true" style=${f({ "--_bk-button-shutter-delay": `${Math.ceil(this.delay)}s` })}>${o`<circle pathLength="1"></circle>`}</svg>` : a`<span class="face"></span>`}</button>`;
	}
};
e("bk-button-shutter", p);
export { p as BkButtonShutter };
