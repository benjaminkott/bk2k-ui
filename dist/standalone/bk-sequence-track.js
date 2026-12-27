import "./chunks/tokens-DZe6--6p.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t as e } from "./chunks/define-Dq2bu-mJ.js";
import { c, l, t as o } from "./chunks/i18n-CdtuYB5A.js";
import { t as s } from "./chunks/host-vars-DdccxEVF.js";
import { t as r } from "./chunks/slots-vm7512S3.js";
import { C as d, t as f, w as p } from "./chunks/styles-BzahBZEO.js";
// dist/i18n/parts/load/components/bk-sequence-track.js
l("en", "components/bk-sequence-track", {
	sequenceLocked: "locked",
	sequenceMuted: "muted"
}), c("components/bk-sequence-track", { de: () => import("./chunks/bk-sequence-track-C8abFgf4.js") });
// dist/components/bk-sequence-track.js
var m = class extends t {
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
		super(), this.value = "", this.label = "", this.size = "md", this.muted = !1, this.locked = !1, this.pinned = !1, this.accept = "", this.overlapping = !1, this.ripple = !1;
	}
	static styles = [
		f,
		d,
		u`
    :host { display: block; --_bk-sequence-track-h: var(--bk-sequence-track-height, var(--bk-space-12)); --_bk-sequence-track-surface: var(--bk-sequence-track-bg, var(--bk-layer-sticky-bg)); }
    :host([size="sm"]) { --_bk-sequence-track-h: var(--bk-sequence-track-height, var(--bk-control-md)); }
    :host([size="lg"]) { --_bk-sequence-track-h: var(--bk-sequence-track-height, var(--bk-space-16)); }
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
    .icon-only .name { ${p} }
    /* The lane starts at the time 0. The clips place themselves in it. */
    .lane { position: relative; isolation: isolate; flex: none; inline-size: var(--_bk-sequence-length, 0px); margin-inline-start: calc(var(--_bk-sequence-start, 0px) - var(--_bk-sequence-head, 0px)); }
    .target { background: var(--bk-sequence-track-target, var(--bk-accent-soft)); }
    /* A clip of this lane shows above another track. So the lane is above the heads too, and it ends where they begin. */
    .away { z-index: 1; clip-path: inset(-100vmax -100vmax -100vmax var(--_bk-sequence-cut, 0px)); }
    .away:dir(rtl) { clip-path: inset(-100vmax var(--_bk-sequence-cut, 0px) -100vmax -100vmax); }
    .over { z-index: 3; }
  `
	];
	get clips() {
		return [...i(this)?.children ?? []].filter((a) => a.localName === "bk-sequence-clip").sort((a, n) => a.start - n.start || a.end - n.end);
	}
	setSequenceState(a) {
		(a.narrow !== this.state.narrow || a.top !== this.state.top) && (this.state = a, this.requestUpdate());
	}
	setSequenceDrag(a) {
		(a.target !== this.drag.target || a.away !== this.drag.away) && (this.drag = a, this.requestUpdate());
	}
	get sequence() {
		return this.parentElement?.localName === "bk-sequence" ? this.parentElement : null;
	}
	updated(a) {
		s(this, { "--_bk-sequence-track-top": this.state.top === void 0 ? "" : `${this.state.top}px` }), a.size && this.sequence?.itemChanged?.();
	}
	render() {
		let t = (a) => this.i18n.t(a), { narrow: u } = this.state, i = this.slots.has("start"), e = [this.locked ? t("sequenceLocked") : "", this.muted ? t("sequenceMuted") : ""].filter(Boolean).join(", ");
		return a`<div class="row" role="row">
      <div class="head ${u ? "narrow" : ""} ${u && i ? "icon-only" : ""}" part="head">
        <span class="start" ?hidden=${!i} aria-hidden="true"><slot name="start"></slot></span>
        <span class="name" role="rowheader" title=${this.label || n}><slot name="heading">${this.label}</slot>${e ? a`<span class="sr-only">, ${e}</span>` : n}</span>
        <span class="actions" role=${this.slots.has("actions") && !u ? "gridcell" : n} ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></span>
      </div>
      <div class="lane ${this.drag.target ? "target" : ""} ${this.drag.away ? `away ${this.drag.away}` : ""}" part="lane"><slot @slotchange=${() => this.sequence?.itemChanged?.()}></slot></div>
    </div>`;
	}
};
e("bk-sequence-track", m);
export { m as BkSequenceTrack };
