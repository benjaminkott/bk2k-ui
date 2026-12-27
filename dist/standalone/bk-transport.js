import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/tokens-DZe6--6p.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-Dh8JGv_L.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-CPq5Einy.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import "./bk-divider.js";
import { a as e, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { c } from "./chunks/format-CSYS1wNE.js";
import { c as a, l, t as s } from "./chunks/i18n-CLOFApBy.js";
import { t as i } from "./chunks/announcer-ChnNRclB.js";
import { t as o } from "./chunks/define-Dq2bu-mJ.js";
import { r } from "./chunks/sequence-time-C3cLVHgs.js";
import { t as d } from "./chunks/slots-vm7512S3.js";
import { t as f } from "./chunks/styles-BzahBZEO.js";
import "./bk-button.js";
import "./bk-toolbar.js";
import "./chunks/chevron-left-C4-IZ6bC.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import "./chunks/pause-D6xjJll0.js";
import "./chunks/pause-fill-e67XrvZE.js";
import "./chunks/play-arrow-fill-2mYN1wc2.js";
import "./chunks/skip-next-CV3p9rdc.js";
import "./chunks/skip-previous-G6BHsTlr.js";
// dist/i18n/parts/load/components/bk-transport.js
l("en", "components/bk-transport", {
	pause: "Pause",
	play: "Play",
	transport: "Playback",
	transportBack: "Go one step back",
	transportEnd: "Go to the end",
	transportForward: "Go one step forward",
	transportStart: "Go to the start"
}), a("components/bk-transport", { de: () => import("./chunks/bk-transport-B-40JHVK.js") });
// dist/components/bk-transport.js
var p = class extends t {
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
	slots = new d(this);
	time = 0;
	constructor() {
		super(), this.playing = !1, this.duration = 0, this.rate = 1, this.step = void 0, this.disabled = !1, this.format = void 0, this.label = "";
	}
	static styles = [f, u`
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
		e !== this.time && (this.currentTime = e, this.tell("seeking"), this.tell("seeked"), i(this.text(this.time), { source: this }));
	}
	renderTime() {
		let t = this.duration > 0 ? this.text(this.duration) : "";
		return e`<span class="time" part="time" role="timer" dir="ltr">
      <span class="now"><span class="value">${this.text(this.time)}</span><span class="widest" aria-hidden="true">${t}</span></span>
      ${t ? e`<span class="duration">/ ${t}</span>` : n}
    </span>`;
	}
	tell(e) {
		this.dispatchEvent(new Event(e));
	}
	render() {
		let n = this.i18n, t = this.slots, u = (n, t, u) => e`<bk-button class="mirrored" variant="ghost" icon=${n} label=${t} ?disabled=${this.disabled} @click=${u}></bk-button>`;
		return e`<div class="transport">
      <div class="slot" ?hidden=${!t.has("start")}><slot name="start"></slot></div>
      <bk-toolbar part="controls" label=${this.label || n.t("transport")}>
        ${u("skip-previous", n.t("transportStart"), () => this.seek(0))}
        ${u("chevron-left", n.t("transportBack"), () => this.stepBy(-1))}
        <bk-button class="play" part="play" variant=${this.playing ? "solid" : "soft"} tone=${this.playing ? "accent" : "neutral"} icon=${this.playing ? "pause-fill" : "play-arrow-fill"}
          label=${this.playing ? n.t("pause") : n.t("play")} ?disabled=${this.disabled} @click=${() => this.tell(this.playing ? "pause" : "play")}></bk-button>
        ${u("chevron-right", n.t("transportForward"), () => this.stepBy(1))}
        ${u("skip-next", n.t("transportEnd"), () => this.seek(this.last))}
      </bk-toolbar>
      ${this.renderTime()}
      <div class="slot end" ?hidden=${!t.has("end")}><slot name="end"></slot></div>
    </div>`;
	}
};
o("bk-transport", p);
export { p as BkTransport };
