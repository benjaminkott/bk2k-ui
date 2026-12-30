import "./chunks/tokens-B-dk20vn.js";
import "./chunks/directive-CwRgozUW.js";
import { a as e, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t as a } from "./chunks/define-Bsyxro1s.js";
import { c, l, t as o } from "./chunks/i18n-CkStqZHT.js";
import { t as s } from "./chunks/host-vars-DdccxEVF.js";
import { t as r } from "./chunks/slots-Czs52KPS.js";
import { t as d } from "./chunks/style-map-BYZZXTL2.js";
import { C as f, t as p, w as m } from "./chunks/styles-BzahBZEO.js";
// dist/i18n/parts/load/components/bk-sequence-track.js
l("en", "components/bk-sequence-track", {
	sequenceHidden: "hidden",
	sequenceLocked: "locked",
	sequenceMuted: "muted"
}), c("components/bk-sequence-track", { de: () => import("./chunks/bk-sequence-track-YEdZCq02.js") });
// dist/components/bk-sequence-track.js
var h = class extends t {
	static properties = {
		value: {
			reflect: !0,
			useDefault: !0
		},
		label: {},
		size: {
			reflect: !0,
			useDefault: !0
		},
		muted: {
			type: Boolean,
			reflect: !0
		},
		invisible: {
			type: Boolean,
			reflect: !0
		},
		locked: {
			type: Boolean,
			reflect: !0
		},
		pinned: {
			type: Boolean,
			reflect: !0
		},
		accept: {},
		overlapping: {
			type: Boolean,
			reflect: !0
		},
		ripple: {
			type: Boolean,
			reflect: !0
		},
		shifting: {
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new o(this);
	slots = new r(this);
	drag = {};
	state = {
		narrow: !1,
		top: void 0
	};
	constructor() {
		super(), this.value = "", this.label = "", this.size = "md", this.muted = !1, this.invisible = !1, this.locked = !1, this.pinned = !1, this.accept = "", this.overlapping = !1, this.ripple = !1, this.shifting = !1;
	}
	static styles = [
		p,
		f,
		u`
    /* The height grows with the text of the user: 36px is the height of a control. At the root font size of 16px it is the space step. */
    :host { display: block; --_bk-sequence-track-h: var(--bk-sequence-track-height, calc(var(--bk-space-12) + 36 * (var(--bk-text-px) - 1px))); --_bk-sequence-track-surface: var(--bk-sequence-track-bg, var(--bk-layer-sticky-bg)); }
    :host([size="sm"]) { --_bk-sequence-track-h: var(--bk-sequence-track-height, var(--bk-control-md)); }
    :host([size="lg"]) { --_bk-sequence-track-h: var(--bk-sequence-track-height, calc(var(--bk-space-16) + 36 * (var(--bk-text-px) - 1px))); }
    :host([pinned]) { position: sticky; z-index: 2; inset-block-start: calc(var(--_bk-sequence-ruler, 0px) + var(--_bk-sequence-track-top, 0px)); background: var(--_bk-sequence-track-surface); }
    .row { display: flex; block-size: var(--_bk-sequence-track-h); border-block-end: var(--bk-border-width) solid var(--bk-sequence-track-line, var(--bk-line)); }
    .head {
      position: sticky; inset-inline-start: 0; z-index: 1; flex: none; inline-size: var(--_bk-sequence-head, var(--bk-width-sm)); overflow: clip;
      display: flex; align-items: center; gap: var(--bk-space-inline); padding-inline: var(--bk-space-3) var(--bk-space-1-5);
      background: var(--_bk-sequence-track-surface); border-inline-end: var(--bk-border-width) solid var(--bk-sequence-track-line, var(--bk-line));
      font-size: var(--bk-type-small); line-height: var(--bk-line-height-tight); color: var(--bk-text);
    }
    .name { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: var(--bk-weight-medium); }
    .start { flex: none; display: flex; color: var(--bk-text-muted); }
    .actions { flex: none; display: flex; align-items: center; }
    .narrow { padding-inline: var(--bk-space-1); justify-content: center; }
    .narrow .actions { display: none; }
    .narrow .name { font-size: var(--bk-text-xs); text-align: center; }
    /* The icon stands for the name. The name stays for assistive technology. */
    .icon-only .name { ${m} }
    /* The lane starts at the time 0. The clips place themselves in it. */
    .lane { position: relative; isolation: isolate; flex: none; margin-inline-start: calc(var(--_bk-sequence-start, 0px) - var(--_bk-sequence-head, 0px)); }
    .target { background: var(--bk-sequence-track-target, var(--bk-accent-soft)); }
    /* A clip of this lane shows above another track. So the lane is above the heads too, and it ends where they begin. */
    .away { z-index: 1; clip-path: inset(-100vmax -100vmax -100vmax var(--_bk-sequence-cut, 0px)); }
    .away:dir(rtl) { clip-path: inset(-100vmax var(--_bk-sequence-cut, 0px) -100vmax -100vmax); }
    .over { z-index: 3; }
    .place {
      --_bk-sequence-track-x: round(calc(100% * var(--_bk-sequence-track-from)), 1px);
      position: absolute; z-index: 3; inset-block: var(--bk-space-1); inset-inline-start: var(--_bk-sequence-track-x); pointer-events: none; overflow: clip;
      inline-size: max(calc(round(calc(100% * var(--_bk-sequence-track-to)), 1px) - var(--_bk-sequence-track-x)), var(--bk-space-0));
      display: grid; align-items: center; padding-inline: var(--bk-space-2); border: var(--bk-space-0) dashed var(--bk-sequence-track-place-border, var(--bk-accent-solid)); border-radius: var(--bk-radius-sm);
      background: linear-gradient(var(--bk-sequence-track-place-bg, var(--bk-accent-soft)) 0 0), var(--_bk-sequence-track-surface); color: var(--bk-sequence-track-place-fg, var(--bk-accent-text));
      font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight); font-weight: var(--bk-weight-medium);
    }
    .place span { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: center; }
    .held { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  `
	];
	get clips() {
		return [...i(this)?.children ?? []].filter((e) => e.localName === "bk-sequence-clip").sort((e, n) => e.start - n.start || e.end - n.end);
	}
	get gaps() {
		return [...i(this)?.children ?? []].filter((e) => e.localName === "bk-sequence-gap");
	}
	laneWidth = "";
	setSequenceLane(e) {
		this.laneWidth = `${e}px`, this.sizeLane();
	}
	sizeLane() {
		let e = this.renderRoot?.querySelector(".lane");
		e && e.style.inlineSize !== this.laneWidth && (e.style.inlineSize = this.laneWidth);
	}
	setSequenceState(e) {
		(e.narrow !== this.state.narrow || e.top !== this.state.top) && (this.state = e, this.requestUpdate());
	}
	setSequenceDrag(e) {
		(e.target !== this.drag.target || e.away !== this.drag.away || JSON.stringify(e.places ?? []) !== JSON.stringify(this.drag.places ?? [])) && (this.drag = e, this.requestUpdate());
	}
	get sequence() {
		return this.parentElement?.localName === "bk-sequence" ? this.parentElement : null;
	}
	updated(e) {
		this.sizeLane(), s(this, { "--_bk-sequence-track-top": this.state.top === void 0 ? "" : `${this.state.top}px` }), e.size && this.sequence?.itemChanged?.(this, !0);
	}
	render() {
		let t = (e) => this.i18n.t(e), { narrow: u } = this.state, i = this.slots.has("start"), a = [
			this.locked ? t("sequenceLocked") : "",
			this.muted ? t("sequenceMuted") : "",
			this.invisible ? t("sequenceHidden") : ""
		].filter(Boolean).join(", ");
		return e`<div class="row" role="row">
      <div class="head ${u ? "narrow" : ""} ${u && i ? "icon-only" : ""}" part="head">
        <span class="start" ?hidden=${!i} aria-hidden="true"><slot name="start"></slot></span>
        <span class="name" role="rowheader" aria-label=${this.label && this.slots.has("heading") ? [this.label, a].filter(Boolean).join(", ") : n} title=${this.label || n}><slot name="heading">${this.label}</slot>${a ? e`<span class="sr-only">, ${a}</span>` : n}</span>
        <span class="actions" role=${this.slots.has("actions") && !u ? "gridcell" : n} ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></span>
      </div>
      <div class="lane ${this.drag.target ? "target" : ""} ${this.drag.away ? `away ${this.drag.away}` : ""}" part="lane"><slot @slotchange=${() => this.sequence?.itemChanged?.(this)}></slot>${this.drag.places?.map(({ start: n, end: t, label: u, held: i }) => e`<div class="place ${i ? "held" : ""}" part="place" aria-hidden="true" style=${d({
			"--_bk-sequence-track-from": String(n),
			"--_bk-sequence-track-to": String(t)
		})}><span>${u}</span></div>`)}</div>
    </div>`;
	}
};
a("bk-sequence-track", h);
export { h as BkSequenceTrack };
