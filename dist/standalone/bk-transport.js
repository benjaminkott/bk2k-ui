import "./chunks/tokens-B-dk20vn.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/loading-DJ3qrupp.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-Dv7Zhfv4.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-B8wE5OBX.js";
import "./bk-spinner.js";
import "./chunks/shortcuts-ZyR_YE_q.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import "./bk-divider.js";
import { a as e, n, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DhPnT8na.js";
import { c } from "./chunks/format-CSYS1wNE.js";
import { c as o, t as s } from "./chunks/i18n-CZhU98gG.js";
import { t as a } from "./chunks/announcer-ChnNRclB.js";
import { r } from "./chunks/sequence-time-C3cLVHgs.js";
import { n as l } from "./chunks/slots-C2tjcZWf.js";
import { t as d } from "./chunks/styles-BzahBZEO.js";
import "./bk-button.js";
import "./bk-toolbar.js";
import "./chunks/chevron-left-C4-IZ6bC.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import "./chunks/pause-D6xjJll0.js";
import "./chunks/pause-fill-e67XrvZE.js";
import "./chunks/play-arrow-fill-2mYN1wc2.js";
import "./chunks/skip-next-CV3p9rdc.js";
import "./chunks/skip-previous-G6BHsTlr.js";
// dist/i18n/parts/en/components/bk-transport.js
o("en", "components/bk-transport", {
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
	i18n = new s(this);
	slots = new l(this);
	time = 0;
	constructor() {
		super(), this.playing = !1, this.duration = 0, this.rate = 1, this.step = void 0, this.disabled = !1, this.format = void 0, this.label = "";
	}
	static styles = [d, u`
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
		let n = Number.isFinite(e) ? Math.max(0, e) : 0;
		n !== this.time && (this.time = n, this.show());
	}
	focus(e) {
		this.renderRoot?.querySelector("bk-toolbar")?.focus(e);
	}
	text(e) {
		return this.format ? this.format(e) : c(e, {
			rate: this.rate,
			locale: this.i18n.locale
		});
	}
	show() {
		let e = [...this.renderRoot?.querySelector(".value")?.childNodes ?? []].find((e) => e.nodeType === 3);
		if (!e) return;
		let n = this.text(this.time);
		e.data !== n && (e.data = n);
	}
	updated() {
		this.show();
	}
	get unit() {
		return this.step && this.step > 0 ? this.step : this.rate > 1 ? 1 : .01;
	}
	get last() {
		let e = r(this.duration, this.unit);
		return Math.max(0, e > this.duration ? r(e - this.unit, this.unit) : e);
	}
	stepBy(e) {
		let n = Math.min(this.last, Math.max(0, r(this.time + e * this.unit, this.unit)));
		e * (n - this.time) > 0 && this.seek(n);
	}
	seek(e) {
		e !== this.time && (this.currentTime = e, this.tell("seeking"), this.tell("seeked"), a(this.text(this.time), { source: this }));
	}
	renderTime() {
		let u = this.duration > 0 ? this.text(this.duration) : "";
		return e`<span class="time" part="time" role="timer" dir="ltr">
      <span class="now"><span class="value">${this.text(this.time)}</span><span class="widest" aria-hidden="true">${u}</span></span>
      ${u ? e`<span class="duration">/ ${u}</span>` : n}
    </span>`;
	}
	tell(e) {
		this.dispatchEvent(new Event(e));
	}
	render() {
		let n = this.i18n, u = this.slots, i = (n, u, i) => e`<bk-button class="mirrored" variant="ghost" icon=${n} label=${u} ?disabled=${this.disabled} @click=${i}></bk-button>`;
		return e`<div class="transport">
      <div class="slot" ?hidden=${!u.has("start")}><slot name="start"></slot></div>
      <bk-toolbar part="controls" label=${this.label || n.t("transport")}>
        ${i("skip-previous", n.t("transportStart"), () => this.seek(0))}
        ${i("chevron-left", n.t("transportBack"), () => this.stepBy(-1))}
        <bk-button class="play" part="play" variant=${this.playing ? "solid" : "soft"} tone=${this.playing ? "accent" : "neutral"} icon=${this.playing ? "pause-fill" : "play-arrow-fill"}
          label=${this.playing ? n.t("pause") : n.t("play")} ?disabled=${this.disabled} @click=${() => this.tell(this.playing ? "pause" : "play")}></bk-button>
        ${i("chevron-right", n.t("transportForward"), () => this.stepBy(1))}
        ${i("skip-next", n.t("transportEnd"), () => this.seek(this.last))}
      </bk-toolbar>
      ${this.renderTime()}
      <div class="slot end" ?hidden=${!u.has("end")}><slot name="end"></slot></div>
    </div>`;
	}
};
t("bk-transport", f);
export { f as BkTransport };
