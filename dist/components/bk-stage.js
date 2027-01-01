import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { base } from "../internal/styles.js";
const DEFAULT_RATIO = 16 / 9;
function parseRatio(text) {
  const [width, height = 1, ...rest] = String(text ?? "").split("/").map((part) => part.trim() ? Number(part) : Number.NaN);
  const ratio = width / height;
  return !rest.length && ratio > 0 && Number.isFinite(ratio) ? ratio : DEFAULT_RATIO;
}
class BkStage extends BkElement {
  static properties = {
    ratio: { reflect: true, useDefault: true },
    label: {}
  };
  internals = this.attachInternals();
  constructor() {
    super();
    this.ratio = "16/9";
    this.label = "";
  }
  static styles = [base, css`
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
    .overlay { pointer-events: none; border-radius: var(--bk-stage-radius, var(--bk-radius-md)); }
    /* A layer that ends at the edge of the frame (the dark part of bk-image-crops) takes the corners of the frame with "inherit". */
    .overlay slot { border-radius: inherit; }
    ::slotted(*) { grid-area: 1 / 1; display: block; inline-size: 100%; block-size: 100%; max-inline-size: none; min-inline-size: 0; min-block-size: 0; object-fit: contain; }
    .overlay ::slotted(*) { pointer-events: auto; }
    @media (forced-colors: active) { .frame { outline: var(--bk-border-width) solid CanvasText; } }
  `];
  willUpdate(changed) {
    if (changed.has("ratio") || !this.hasUpdated)
      setHostVars(this, { "--_bk-stage-ratio": String(parseRatio(this.ratio)) });
    this.internals.role = this.label ? "group" : null;
    this.internals.ariaLabel = this.label || null;
  }
  /**
   * The place of a point of the screen in the frame, as fractions from 0 to 1: `x` from the left, `y` from the top, in
   * each writing direction. A point outside the frame gives the nearest edge.
   */
  pointAt(clientX, clientY) {
    const box = this.renderRoot?.querySelector(".frame")?.getBoundingClientRect();
    const part = (at, start, size) => size > 0 ? Math.min(1, Math.max(0, (at - start) / size)) : 0;
    return { x: part(clientX, box?.left ?? 0, box?.width ?? 0), y: part(clientY, box?.top ?? 0, box?.height ?? 0) };
  }
  render() {
    return html`<div class="frame" part="frame"><slot></slot></div><div class="overlay" part="overlay"><slot name="overlay"></slot></div>`;
  }
}
define("bk-stage", BkStage);
export {
  BkStage
};
//# sourceMappingURL=bk-stage.js.map
