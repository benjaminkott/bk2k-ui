import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/parts-wdcVs4U-.js";
import "./bk-divider.js";
import { G as e, X as i, _ as n, at as u, c, lt as a, nt as o, q as s, t } from "./chunks/base-BHYrK8c5.js";
import { c as l } from "./chunks/format-Hr3ZRHoc.js";
import { r } from "./chunks/state-C5jUTwtS.js";
import { r as d } from "./chunks/sequence-time-C52bBcdr.js";
import "./chunks/common-DByvcmBg.js";
import "./bk-toolbar.js";
import "./chunks/icons-shared-D12Y9uf9.js";
import "./chunks/skip-next-BoOCUghe.js";
import "./chunks/skip-previous-CCN-g5cJ.js";
// dist/i18n/parts/en/components/bk-transport.js
c("en", "components/bk-transport", {
	pause: "Pause",
	play: "Play",
	transport: "Playback",
	transportBack: "Go one step back",
	transportEnd: "Go to the end",
	transportForward: "Go one step forward",
	transportStart: "Go to the start"
});
// dist/components/bk-transport.js
var f = class extends i {
	static properties = {
		playing: {
			type: Boolean,
			reflect: !0
		},
		currentTime: {
			type: Number,
			attribute: "current-time",
			noAccessor: !0
		},
		duration: { type: Number },
		rate: { type: Number },
		step: { type: Number },
		disabled: {
			type: Boolean,
			reflect: !0
		},
		format: { attribute: !1 },
		label: {}
	};
	i18n = new t(this);
	slots = new e(this);
	time = 0;
	constructor() {
		super(), this.playing = !1, this.duration = 0, this.rate = 1, this.step = void 0, this.disabled = !1, this.format = void 0, this.label = "";
	}
	static styles = [n, a`
    :host { display: block; }
    .transport { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-transport-gap, var(--bk-space-cluster)); }
    bk-toolbar { flex: none; }
    .play { --bk-button-radius: var(--bk-transport-play-radius, var(--bk-radius-full)); }
    /* The time runs with the writing direction, so the start is on its first side. */
    :host(:dir(rtl)) .mirrored { scale: -1 1; }
    .time { flex: none; display: flex; gap: var(--bk-space-1); font-size: var(--bk-transport-time-size, var(--bk-type-small)); line-height: var(--bk-line-height-tight); font-variant-numeric: tabular-nums; white-space: nowrap; color: var(--bk-transport-time-color, var(--bk-text)); }
    /* The position keeps the width of the duration, so nothing moves while the app plays. */
    .now { display: grid; text-align: end; }
    .now > * { grid-area: 1 / 1; }
    .widest { visibility: hidden; }
    .duration { color: var(--bk-transport-duration-color, var(--bk-text-muted)); }
    .slot { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-transport-gap, var(--bk-space-cluster)); min-inline-size: 0; }
    .slot[hidden] { display: none; }
    .slot.end { flex: 1 1 auto; justify-content: end; }
  `];
	get currentTime() {
		return this.time;
	}
	set currentTime(e) {
		let i = Number.isFinite(e) ? Math.max(0, e) : 0;
		i !== this.time && (this.time = i, this.show());
	}
	focus(e) {
		this.renderRoot?.querySelector("bk-toolbar")?.focus(e);
	}
	text(e) {
		return this.format ? this.format(e) : l(e, {
			rate: this.rate,
			locale: this.i18n.locale
		});
	}
	show() {
		let e = [...this.renderRoot?.querySelector(".value")?.childNodes ?? []].find((e) => e.nodeType === 3);
		if (!e) return;
		let i = this.text(this.time);
		e.data !== i && (e.data = i);
	}
	updated() {
		this.show();
	}
	get unit() {
		return this.step && this.step > 0 ? this.step : this.rate > 1 ? 1 : .01;
	}
	get last() {
		let e = d(this.duration, this.unit);
		return Math.max(0, e > this.duration ? d(e - this.unit, this.unit) : e);
	}
	stepBy(e) {
		let i = Math.min(this.last, Math.max(0, d(this.time + e * this.unit, this.unit)));
		e * (i - this.time) > 0 && this.seek(i);
	}
	seek(e) {
		e !== this.time && (this.currentTime = e, this.tell("seeking"), this.tell("seeked"), r(this.text(this.time), { source: this }));
	}
	renderTime() {
		let e = this.duration > 0 ? this.text(this.duration) : "";
		return u`<span class="time" part="time" role="timer" dir="ltr">
      <span class="now"><span class="value">${this.text(this.time)}</span><span class="widest" aria-hidden="true">${e}</span></span>
      ${e ? u`<span class="duration">/ ${e}</span>` : o}
    </span>`;
	}
	tell(e) {
		this.dispatchEvent(new Event(e));
	}
	render() {
		let e = this.i18n, i = this.slots, n = (e, i, n) => u`<bk-button class="mirrored" variant="ghost" icon=${e} label=${i} ?disabled=${this.disabled} @click=${n}></bk-button>`;
		return u`<div class="transport">
      <div class="slot" ?hidden=${!i.has("start")}><slot name="start"></slot></div>
      <bk-toolbar part="controls" label=${this.label || e.t("transport")}>
        ${n("skip-previous", e.t("transportStart"), () => this.seek(0))}
        ${n("chevron-left", e.t("transportBack"), () => this.stepBy(-1))}
        <bk-button class="play" part="play" variant=${this.playing ? "solid" : "soft"} tone=${this.playing ? "accent" : "neutral"} icon=${this.playing ? "pause-fill" : "play-arrow-fill"}
          label=${this.playing ? e.t("pause") : e.t("play")} ?disabled=${this.disabled} @click=${() => this.tell(this.playing ? "pause" : "play")}></bk-button>
        ${n("chevron-right", e.t("transportForward"), () => this.stepBy(1))}
        ${n("skip-next", e.t("transportEnd"), () => this.seek(this.last))}
      </bk-toolbar>
      ${this.renderTime()}
      <div class="slot end" ?hidden=${!i.has("end")}><slot name="end"></slot></div>
    </div>`;
	}
};
s("bk-transport", f);
export { f as BkTransport };
