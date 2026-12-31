import "./chunks/tokens-B-dk20vn.js";
import { a, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DhPnT8na.js";
import { t as n } from "./chunks/host-vars-DdccxEVF.js";
import { t as e } from "./chunks/styles-BzahBZEO.js";
// dist/components/bk-stage.js
var o = 16 / 9, s = class extends i {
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
	static styles = [e, r`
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
		(a.has("ratio") || !this.hasUpdated) && n(this, { "--_bk-stage-ratio": String(function(a) {
			let [r, i = 1, ...t] = String(a ?? "").split("/").map((a) => a.trim() ? Number(a) : NaN), n = r / i;
			return !t.length && n > 0 && Number.isFinite(n) ? n : o;
		}(this.ratio)) }), this.internals.role = this.label ? "group" : null, this.internals.ariaLabel = this.label || null;
	}
	pointAt(a, r) {
		let i = this.renderRoot?.querySelector(".frame")?.getBoundingClientRect(), t = (a, r, i) => i > 0 ? Math.min(1, Math.max(0, (a - r) / i)) : 0;
		return {
			x: t(a, i?.left ?? 0, i?.width ?? 0),
			y: t(r, i?.top ?? 0, i?.height ?? 0)
		};
	}
	render() {
		return a`<div class="frame" part="frame"><slot></slot></div><div class="overlay" part="overlay"><slot name="overlay"></slot></div>`;
	}
};
t("bk-stage", s);
export { s as BkStage };
