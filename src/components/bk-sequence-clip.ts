import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import type { BkSequence } from "./bk-sequence.js";

/** What the sequence tells a clip: the state of its track, and its times in words. */
interface ClipState {
  locked: boolean;
  muted: boolean;
  times: string;
  selected: boolean;
  tabbable: boolean;
}

/**
 * One clip on a `<bk-sequence-track>`: a stretch of time with a name and any content.
 *
 * ```html
 * <bk-sequence-clip value="shot-1" label="Opening" start="0" end="60" tone="accent"></bk-sequence-clip>
 * ```
 *
 * - **Time**: `start` and `end` are in the unit of the sequence. `end` is not part of the clip: two clips touch when the `end` of
 *   one is the `start` of the next. The clip places itself.
 * - **Content**: the default slot is below the name and fills the rest of the clip, for example a `<bk-audio-waveform>` in a track with
 *   `size="lg"`. It is decoration: the name says what the clip is.
 * - **Name**: it stays in view while the clip is longer than the view.
 * - **Colour**: `tone`, or a class of the app with the tokens `--bk-sequence-clip-*` for its kinds of clips.
 *
 * @slot - Content below the name: pictures, a waveform.
 * @slot start - An icon before the name.
 * @slot end - Marks after the name.
 * @csspart base - The box of the clip.
 * @csspart label - The name.
 * @csspart content - The box of the content.
 * @cssprop --bk-sequence-clip-bg - Background (default the soft colour of `tone`).
 * @cssprop --bk-sequence-clip-fg - Text colour (default the text colour of `tone`).
 * @cssprop --bk-sequence-clip-border - Colour of the border (default the solid colour of `tone`, weak).
 * @cssprop --bk-sequence-clip-selected - Colour of the ring of a selected clip (default --bk-text).
 * @cssprop --bk-sequence-clip-radius - Corner radius (default --bk-radius-sm).
 * @a11y A `gridcell` with the name and the times in words, and `aria-selected`. In a locked track it is read-only. The keys are those of `bk-sequence`.
 * @tag bk-sequence-clip
 */
export class BkSequenceClip extends LitElement {
  static properties = {
    value: { reflect: true, useDefault: true },
    label: {},
    start: { type: Number },
    end: { type: Number },
    tone: { reflect: true, useDefault: true },
    fadeIn: { type: Number, attribute: "fade-in" },
    fadeOut: { type: Number, attribute: "fade-out" },
  };

  /** Identity of the clip in the data of the app. */
  declare value: string;
  /** Name of the clip. */
  declare label: string;
  /** The first moment of the clip, in the unit of the sequence. */
  declare start: number;
  /** The first moment after the clip. */
  declare end: number;
  /** Colour of the clip: `neutral` (default), `accent`, `info`, `success`, `warning`, `danger` or `attention`. */
  declare tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
  /** Length of the fade at the start, shown as a ramp. */
  declare fadeIn: number;
  /** Length of the fade at the end, shown as a ramp. */
  declare fadeOut: number;

  private slots = new SlotController(this);
  private state: ClipState = { locked: false, muted: false, times: "", selected: false, tabbable: false };

  constructor() {
    super();
    this.value = "";
    this.label = "";
    this.start = 0;
    this.end = 0;
    this.tone = "neutral";
    this.fadeIn = 0;
    this.fadeOut = 0;
  }

  static styles = [base, css`
    /* Both ends are rounded to whole px on their own, so two clips that touch have no gap and no overlap. */
    :host {
      --_bk-sequence-clip-x: round(calc(var(--_bk-sequence-unit, 0px) * var(--_bk-sequence-clip-from, 0)), 1px);
      display: block; position: absolute; inset-block: var(--bk-space-1); inset-inline-start: var(--_bk-sequence-clip-x);
      /* One hairline less: the line between two clips that touch. */
      inline-size: max(calc(round(calc(var(--_bk-sequence-unit, 0px) * var(--_bk-sequence-clip-to, 0)), 1px) - var(--_bk-sequence-clip-x) - var(--bk-border-width)), var(--bk-space-0));
      --_bk-sequence-clip-soft: var(--bk-neutral-soft); --_bk-sequence-clip-text: var(--bk-neutral-text); --_bk-sequence-clip-solid: var(--bk-neutral-solid);
    }
    :host([tone="accent"]) { --_bk-sequence-clip-soft: var(--bk-accent-soft); --_bk-sequence-clip-text: var(--bk-accent-text); --_bk-sequence-clip-solid: var(--bk-accent-solid); }
    :host([tone="info"]) { --_bk-sequence-clip-soft: var(--bk-info-soft); --_bk-sequence-clip-text: var(--bk-info-text); --_bk-sequence-clip-solid: var(--bk-info-solid); }
    :host([tone="success"]) { --_bk-sequence-clip-soft: var(--bk-success-soft); --_bk-sequence-clip-text: var(--bk-success-text); --_bk-sequence-clip-solid: var(--bk-success-solid); }
    :host([tone="warning"]) { --_bk-sequence-clip-soft: var(--bk-warning-soft); --_bk-sequence-clip-text: var(--bk-warning-text); --_bk-sequence-clip-solid: var(--bk-warning-solid); }
    :host([tone="danger"]) { --_bk-sequence-clip-soft: var(--bk-danger-soft); --_bk-sequence-clip-text: var(--bk-danger-text); --_bk-sequence-clip-solid: var(--bk-danger-solid); }
    :host([tone="attention"]) { --_bk-sequence-clip-soft: var(--bk-attention-soft); --_bk-sequence-clip-text: var(--bk-attention-text); --_bk-sequence-clip-solid: var(--bk-attention-solid); }
    .clip {
      --_bk-sequence-clip-edge: var(--bk-sequence-clip-border, color-mix(in oklch, var(--_bk-sequence-clip-solid) 45%, transparent));
      position: relative; display: flex; flex-direction: column; justify-content: center; block-size: 100%; overflow: clip; border-radius: var(--bk-sequence-clip-radius, var(--bk-radius-sm));
      background: var(--bk-sequence-clip-bg, var(--_bk-sequence-clip-soft)); color: var(--bk-sequence-clip-fg, var(--_bk-sequence-clip-text));
      border: var(--bk-border-width) solid var(--_bk-sequence-clip-edge); font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight);
    }
    .clip { outline: none; user-select: none; -webkit-tap-highlight-color: transparent; }
    @media (hover: hover) { .clip:hover { border-color: var(--_bk-sequence-clip-solid); } }
    /* The ring of a selected clip has the colour of the text: it differs from every tone. */
    .clip.selected { border-color: var(--bk-sequence-clip-selected, var(--bk-text)); border-style: solid; box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-sequence-clip-selected, var(--bk-text)); }
    :host(:focus-within) { z-index: 1; }
    .clip:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* A muted track: the clips lose their colour. The text keeps its contrast. */
    .muted { background: none; color: var(--bk-text-muted); border-color: var(--bk-line-strong); border-style: dashed; }
    .muted .content { opacity: var(--bk-disabled-opacity); }
    /* A locked track: a weak hatch over the clips. */
    .locked { background-image: repeating-linear-gradient(135deg, transparent 0 var(--bk-space-1-5), color-mix(in oklch, var(--_bk-sequence-clip-solid) 10%, transparent) var(--bk-space-1-5) var(--bk-space-3)); }
    .filled .bar { padding-block-start: var(--bk-space-1-5); }
    /* The name slides along a long clip and stays beside the heads of the tracks. */
    .bar { position: sticky; inset-inline-start: calc(var(--_bk-sequence-head, 0px) + var(--bk-space-0)); z-index: 1; align-self: flex-start; max-inline-size: 100%; display: flex; align-items: center; gap: var(--bk-space-1); padding-inline: var(--bk-space-1-5); --bk-icon-size: var(--bk-text-xs); }
    .label { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: var(--bk-weight-medium); }
    .content { flex: 1; min-block-size: 0; overflow: clip; display: flex; flex-direction: column; justify-content: center; }
    .fade { position: absolute; inset-block: 0; inline-size: round(calc(var(--_bk-sequence-unit, 0px) * var(--_bk-sequence-clip-fade)), 1px); background: color-mix(in oklch, var(--_bk-sequence-clip-solid) 30%, transparent); }
    .in { --_bk-sequence-clip-fade: var(--_bk-sequence-clip-fade-in); inset-inline-start: 0; clip-path: polygon(0 0, 100% 0, 0 100%); }
    .out { --_bk-sequence-clip-fade: var(--_bk-sequence-clip-fade-out); inset-inline-end: 0; clip-path: polygon(0 0, 100% 0, 100% 100%); }
    :host(:dir(rtl)) .fade { scale: -1 1; }
    @media (forced-colors: active) { .clip { border-color: CanvasText; } .clip.selected { border-color: Highlight; box-shadow: inset 0 0 0 var(--bk-border-width) Highlight; } .fade { background: GrayText; } }
  `];

  /** The clip is in the `selection` of the sequence. */
  get selected() { return this.state.selected; }

  /** Focuses the clip. */
  focus(options?: FocusOptions) {
    this.renderRoot?.querySelector<HTMLElement>(".clip")?.focus(options);
  }

  /** The sequence gives the clip its state. @internal */
  setSequenceState(state: ClipState) {
    if ((Object.keys(state) as (keyof ClipState)[]).every((key) => state[key] === this.state[key])) return;
    this.state = state;
    this.requestUpdate();
  }

  protected updated(changed: PropertyValues) {
    setHostVars(this, {
      "--_bk-sequence-clip-from": String(this.start || 0), "--_bk-sequence-clip-to": String(this.end || 0),
      "--_bk-sequence-clip-fade-in": String(this.fadeIn || 0), "--_bk-sequence-clip-fade-out": String(this.fadeOut || 0),
    });
    if (changed.size) this.closest<BkSequence>("bk-sequence")?.itemChanged?.();
  }

  render() {
    const { locked, muted, times, selected, tabbable } = this.state;
    return html`<div class="clip ${muted ? "muted" : ""} ${locked ? "locked" : ""} ${selected ? "selected" : ""} ${this.slots.has("") ? "filled" : ""}" part="base" role="gridcell" tabindex=${tabbable ? "0" : "-1"} aria-selected=${selected ? "true" : "false"} data-bk-leaves-space title=${this.label || nothing}
        aria-label=${[this.label, times].filter(Boolean).join(", ") || nothing} aria-readonly=${locked ? "true" : nothing}>
      ${this.fadeIn > 0 ? html`<span class="fade in"></span>` : nothing}${this.fadeOut > 0 ? html`<span class="fade out"></span>` : nothing}
      <span class="bar"><slot name="start"></slot><span class="label" part="label">${this.label}</span><slot name="end"></slot></span>
      <div class="content" part="content" aria-hidden="true" ?hidden=${!this.slots.has("")}><slot></slot></div>
    </div>`;
  }
}

define("bk-sequence-clip", BkSequenceClip);

declare global {
  interface HTMLElementTagNameMap { "bk-sequence-clip": BkSequenceClip; }
}
