import "./chunks/tokens-DZe6--6p.js";
import { a, t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/define-BzWimtG1.js";
import { t as i } from "./chunks/host-vars-DdccxEVF.js";
import { t as e } from "./chunks/styles-BzahBZEO.js";
// dist/components/bk-stage.js
var o = 16 / 9, s = class extends t {
	static properties = {
		ratio: {
			reflect: !0,
			useDefault: !0
		},
		label: {}
	};
	internals = this.attachInternals();
	constructor() {
		super(), this.ratio = "16/9", this.label = "";
	}
	static styles = [e, n`
    /* The size containment makes the free space readable (cqw, cqh). Without a height of the container, 100% is auto,
       and the ratio gives the height. */
    :host {
      display: block; position: relative; container-type: size;
      flex: 1 1 auto; inline-size: 100%; block-size: 100%; min-inline-size: 0; min-block-size: 0;
      aspect-ratio: var(--_bk-stage-ratio, 16 / 9); padding: var(--_bk-stage-pad);
      --_bk-stage-pad: var(--bk-stage-padding, 0px);
    }
    /* Whole pixels: the size and the place of the frame. */
    .frame, .overlay {
      --_bk-stage-width: round(down, min(100cqw, 100cqh * var(--_bk-stage-ratio, 16 / 9)), 1px);
      --_bk-stage-height: min(100cqh, round(var(--_bk-stage-width) / (var(--_bk-stage-ratio, 16 / 9)), 1px));
      position: absolute; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr);
      inline-size: var(--_bk-stage-width); block-size: var(--_bk-stage-height);
      inset-inline-start: calc(var(--_bk-stage-pad) + round(down, (100cqw - var(--_bk-stage-width)) / 2, 1px));
      inset-block-start: calc(var(--_bk-stage-pad) + round(down, (100cqh - var(--_bk-stage-height)) / 2, 1px));
    }
    .frame {
      overflow: hidden; isolation: isolate;
      border-radius: var(--bk-stage-radius, var(--bk-radius-md)); background: var(--bk-stage-bg, var(--bk-media-backdrop));
    }
    /* The box itself does not take the pointer from the content. */
    .overlay { pointer-events: none; }
    ::slotted(*) { grid-area: 1 / 1; display: block; inline-size: 100%; block-size: 100%; max-inline-size: none; min-inline-size: 0; min-block-size: 0; object-fit: contain; }
    .overlay ::slotted(*) { pointer-events: auto; }
    @media (forced-colors: active) { .frame { outline: var(--bk-border-width) solid CanvasText; } }
  `];
	willUpdate(a) {
		(a.has("ratio") || !this.hasUpdated) && i(this, { "--_bk-stage-ratio": String(function(a) {
			let [t, n = 1, ...r] = String(a ?? "").split("/").map((a) => a.trim() ? Number(a) : NaN), i = t / n;
			return !r.length && i > 0 && Number.isFinite(i) ? i : o;
		}(this.ratio)) }), this.internals.role = this.label ? "group" : null, this.internals.ariaLabel = this.label || null;
	}
	pointAt(a, t) {
		let n = this.renderRoot?.querySelector(".frame")?.getBoundingClientRect(), r = (a, t, n) => n > 0 ? Math.min(1, Math.max(0, (a - t) / n)) : 0;
		return {
			x: r(a, n?.left ?? 0, n?.width ?? 0),
			y: r(t, n?.top ?? 0, n?.height ?? 0)
		};
	}
	render() {
		return a`<div class="frame" part="frame"><slot></slot></div><div class="overlay" part="overlay"><slot name="overlay"></slot></div>`;
	}
};
r("bk-stage", s);
export { s as BkStage };
