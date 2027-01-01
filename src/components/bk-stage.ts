import { css, html, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { base } from "../internal/styles.js";

const DEFAULT_RATIO = 16 / 9;

/** Reads `16/9`, `16 / 9` or `1.78`. A text without a ratio gives 16/9. */
function parseRatio(text: string): number {
  const [width, height = 1, ...rest] = String(text ?? "").split("/").map((part) => (part.trim() ? Number(part) : Number.NaN));
  const ratio = width / height;
  return !rest.length && ratio > 0 && Number.isFinite(ratio) ? ratio : DEFAULT_RATIO;
}

/**
 * A frame with a fixed ratio, as large as the free space allows: the preview of a film, a slide or a page in an editor.
 * The frame is in the middle, and the stage never squeezes it.
 *
 * ```html
 * <bk-panel heading="Preview">
 *   <bk-stage ratio="16/9" label="Preview">
 *     <canvas width="1920" height="1080"></canvas>
 *     <svg slot="overlay" viewBox="0 0 16 9">…</svg>
 *   </bk-stage>
 * </bk-panel>
 * ```
 *
 * - **Space**: the stage fills the width and the height of its container. In a container without a height, the width
 *   and the ratio give the height.
 * - **Content**: each child fills the frame. A picture or a canvas with another ratio stays whole, with
 *   `--bk-stage-bg` beside it. The frame cuts what is larger than it.
 * - **Layers**: each child in the slot `overlay` is one layer that covers the frame, in the order of the children. The
 *   frame does not cut a layer, so a grip on the edge stays whole. A layer takes the pointer from the layers below it.
 *   Set `pointer-events: none` on a layer that only shows something.
 * - **Points**: `pointAt(clientX, clientY)` gives the place in the frame for a pointer event.
 *
 * No surface: put it into a `bk-panel` or a `bk-pane`. For a picture that the user zooms use `bk-image-viewer`.
 *
 * @slot - The picture, the video or the canvas. It fills the frame.
 * @slot overlay - Layers above the content. Each child covers the frame.
 * @csspart frame - The frame with the ratio.
 * @csspart overlay - The box of the layers. It has the place and the size of the frame.
 * @cssprop --bk-stage-bg - Background of the frame, behind the content (default --bk-media-backdrop).
 * @cssprop --bk-stage-radius - Corner radius of the frame (default --bk-radius-md).
 * @cssprop --bk-stage-padding - Space between the edges of the stage and the frame (default 0; in a `bk-panel` the padding of its body).
 * @a11y With `label`, a `group` with this name. The app gives the content its own text alternative.
 * @tag bk-stage
 */
export class BkStage extends BkElement {
  static properties = {
    ratio: { reflect: true, useDefault: true },
    label: {},
  };

  /** Width / height of the frame, as a CSS aspect-ratio: `16/9` (default), `1`, `1080/1920`. */
  declare ratio: string;
  /** Accessible name of the stage. */
  declare label: string;

  private internals = this.attachInternals();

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

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("ratio") || !this.hasUpdated) setHostVars(this, { "--_bk-stage-ratio": String(parseRatio(this.ratio)) });
    this.internals.role = this.label ? "group" : null;
    this.internals.ariaLabel = this.label || null;
  }

  /**
   * The place of a point of the screen in the frame, as fractions from 0 to 1: `x` from the left, `y` from the top, in
   * each writing direction. A point outside the frame gives the nearest edge.
   */
  pointAt(clientX: number, clientY: number): { x: number; y: number } {
    const box = this.renderRoot?.querySelector(".frame")?.getBoundingClientRect();
    const part = (at: number, start: number, size: number) => (size > 0 ? Math.min(1, Math.max(0, (at - start) / size)) : 0);
    return { x: part(clientX, box?.left ?? 0, box?.width ?? 0), y: part(clientY, box?.top ?? 0, box?.height ?? 0) };
  }

  render() {
    return html`<div class="frame" part="frame"><slot></slot></div><div class="overlay" part="overlay"><slot name="overlay"></slot></div>`;
  }
}

define("bk-stage", BkStage);

declare global {
  interface HTMLElementTagNameMap { "bk-stage": BkStage; }
}
