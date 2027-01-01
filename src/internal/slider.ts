import { css, html, nothing, type ReactiveController, type ReactiveControllerHost } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { showAnchored } from "./anchor.js";
import { styleMap } from "./style-map.js";
import { submitOnEnter } from "./submit.js";

/**
 * Shared parts of bk-input-slider and bk-input-slider-range: the styles of row, track, rail, fill, thumb and
 * the number fields of `editable`, the keyboard model of a thumb, the pointer drag and the
 * templates of a thumb and of a number field.
 *
 * Positions are custom properties: the row sets `--_bk-slider-from`/`--_bk-slider-to` (the filled part, 0–1), each
 * thumb `--_bk-slider-pos` (0–1). The rail runs over the whole track, so every size starts and ends at the
 * same edge. The thumb centres and the ends of the fill run between half a thumb from each end, so a thumb
 * never leaves the rail.
 */
export const sliderStyles = css`
  /* Round at the default --bk-radius-scale; a look with sharper corners makes the thumb and the rail squarer, as the switch. */
  :host { --_bk-slider-thumb-radius: var(--bk-input-slider-thumb-radius, calc(var(--_bk-slider-thumb) / 2 * min(1, var(--bk-radius-scale)))); }
  :host {
    display: block; --_bk-slider-thumb: var(--bk-input-slider-thumb-size, var(--bk-icon-md)); --_bk-slider-h: var(--bk-input-slider-height, var(--bk-control-md));
    --_bk-slider-track-h: var(--bk-input-slider-track-height, var(--bk-space-1-5));
  }
  :host([size="sm"]) {
    --_bk-slider-thumb: var(--bk-input-slider-thumb-size, var(--bk-icon-sm)); --_bk-slider-h: var(--bk-input-slider-height, var(--bk-control-sm));
    --_bk-slider-track-h: var(--bk-input-slider-track-height, var(--bk-space-1));
  }
  :host([size="lg"]) {
    --_bk-slider-thumb: var(--bk-input-slider-thumb-size, var(--bk-icon-lg)); --_bk-slider-h: var(--bk-input-slider-height, var(--bk-control-lg));
    --_bk-slider-track-h: var(--bk-input-slider-track-height, var(--bk-space-2));
  }
  /* Under the pointer the knob shows a soft accent halo (--_bk-slider-ring); the whole track takes the pointer. */
  @media (hover: hover) {
    :host(:not([disabled])) .track:hover .knob { --_bk-slider-ring: var(--bk-input-slider-thumb-hover, var(--bk-accent-soft)); }
  }
  /* A label at the start stands on the line of the track (fieldStyles reads the height). */
  :host { --_bk-control-box-h: var(--_bk-slider-h); }
  .row {
    display: flex; align-items: center; gap: var(--bk-input-slider-gap, var(--bk-space-inline)); min-height: var(--_bk-slider-h);
  }
  ::slotted([slot="start"]), ::slotted([slot="end"]) { flex: none; color: var(--bk-text-muted); --bk-icon-size: var(--_bk-control-icon); }
  slot[hidden] { display: none; }
  /* The track area is as high as the row, so the whole row takes the pointer. Its inline padding keeps the thumb inside. */
  .track {
    position: relative; flex: 1; min-width: 0; align-self: stretch; cursor: pointer; touch-action: pan-y;
    -webkit-tap-highlight-color: transparent; user-select: none;
  }
  /*
   * The rail runs over the whole track: a soft tint of the accent, which the accent fill covers. A position
   * p (0–1) lies at half a thumb plus p of the rest: --_bk-slider-run is that rest.
   */
  .rail {
    --_bk-slider-run: calc(100% - var(--_bk-slider-thumb));
    position: absolute; inset-inline: 0; top: 50%; translate: 0 -50%; height: var(--_bk-slider-track-h);
    border-radius: var(--bk-input-slider-track-radius, calc(var(--_bk-slider-track-h) / 2 * min(1, var(--bk-radius-scale))));
    background: var(--bk-input-slider-track, color-mix(in oklch, var(--bk-accent-soft), var(--bk-accent-solid) 20%)); overflow: hidden;
  }
  /* The fill of one value starts at the start of the rail (--_bk-slider-from is unset); a range fills between its thumb centres. */
  .fill {
    position: absolute; inset-block: 0;
    inset-inline-start: var(--_bk-slider-from-at, calc(var(--_bk-slider-thumb) / 2 + var(--_bk-slider-from) * var(--_bk-slider-run)));
    inset-inline-end: calc(100% - var(--_bk-slider-thumb) / 2 - var(--_bk-slider-to) * var(--_bk-slider-run));
    background: var(--bk-input-slider-fill, var(--bk-accent-fill));
  }
  /* The thumb element is at least the minimum target; the visible knob sits inside it. */
  .thumb {
    --_bk-slider-hit: max(var(--_bk-slider-thumb), var(--bk-target-min));
    position: absolute; top: 50%; inset-inline-start: calc(var(--_bk-slider-pos) * (100% - var(--_bk-slider-thumb)) + var(--_bk-slider-thumb) / 2);
    width: var(--_bk-slider-hit); height: var(--_bk-slider-hit); translate: -50% -50%;
    display: grid; place-items: center; border-radius: var(--_bk-slider-thumb-radius); outline: none;
  }
  :host(:dir(rtl)) .thumb { translate: 50% -50%; }
  /* The thumb in use lies on top of the other one. */
  .thumb.dragging, .thumb:focus-visible { z-index: 1; }
  /*
   * The knob: a white disc with a soft edge and a shadow, and an accent dot in its centre. While the user
   * holds it, it grows a little and the halo gets stronger.
   */
  /*
   * The dot is a radial gradient in the background of the knob, not an element: a gradient stays concentric,
   * while a child element snaps to other pixels than the knob. With closest-side, 100 % is half the knob, so
   * a stop at the dot size gives a dot of that share of the knob.
   */
  .knob {
    --_bk-slider-dot: var(--bk-input-slider-thumb-dot-size, 45%);
    width: var(--_bk-slider-thumb); height: var(--_bk-slider-thumb); border-radius: var(--_bk-slider-thumb-radius);
    background:
      radial-gradient(circle closest-side, var(--bk-input-slider-thumb-dot, var(--bk-accent-solid)) calc(var(--_bk-slider-dot) - 4%), transparent var(--_bk-slider-dot)),
      var(--bk-input-slider-thumb-bg, var(--bk-thumb));
    border: var(--bk-input-slider-thumb-border-width, var(--bk-border-width)) solid var(--bk-input-slider-thumb-border, var(--bk-line));
    box-shadow: 0 0 0 var(--bk-input-slider-halo, var(--bk-space-1-5)) var(--_bk-slider-ring, transparent), var(--bk-input-slider-thumb-shadow, var(--bk-shadow-control));
    transition: box-shadow var(--bk-duration-fast), scale var(--bk-duration-fast) var(--bk-ease);
  }
  .thumb.dragging .knob, :host(:not([disabled])) .thumb:active .knob {
    --_bk-slider-ring: var(--bk-input-slider-thumb-pressed, color-mix(in oklch, var(--bk-accent-soft), var(--bk-accent-solid) 25%));
    scale: var(--bk-input-slider-thumb-grab-scale, 1.15);
  }
  /*
   * The bubble shows the value above the knob while the user drags it or moves it with the keyboard, when
   * the value does not stand beside the track. It is a popover, so no edge of a container cuts it and nothing covers it.
   * The thumb names the value for screen readers, so the bubble is hidden from them.
   */
  .bubble {
    padding: var(--bk-space-0) var(--bk-space-1-5); border: 0; border-radius: var(--bk-radius-sm); white-space: nowrap; pointer-events: none; overflow: visible;
    background: var(--bk-input-slider-bubble-bg, var(--bk-accent-solid)); color: var(--bk-input-slider-bubble-fg, var(--bk-on-accent)); box-shadow: var(--bk-shadow-control);
    font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight); font-weight: var(--bk-weight-medium); font-variant-numeric: tabular-nums;
  }
  .bubble:popover-open { animation: bk-slider-bubble var(--bk-duration-fast) var(--bk-ease); }
  @keyframes bk-slider-bubble { from { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .bubble:popover-open { animation: none; } }
  .thumb:focus-visible .knob { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  /*
   * The printed value keeps the width of the widest value it can show: an invisible copy of that value lies
   * in the same grid cell. So the track does not jump when the value gets longer ("20–90", "20–100").
   */
  .value {
    flex: none; display: inline-grid; justify-items: end; min-width: var(--bk-input-slider-value-min-width, 4ch); text-align: end; font-variant-numeric: tabular-nums;
    font-size: var(--bk-input-slider-value-size, var(--bk-type-small)); color: var(--bk-input-slider-value-color, var(--bk-text));
  }
  .value > span { grid-area: 1 / 1; }
  .value-size { visibility: hidden; }
  :host([size="lg"]) .value { font-size: var(--bk-input-slider-value-size, var(--bk-type-body)); }
  /* Marks: a tick on the rail for each mark, its label under the track. The row makes room for the labels. */
  :host { --_bk-slider-mark-fs: var(--bk-input-slider-mark-font-size, var(--bk-text-xs)); --_bk-slider-mark-gap: var(--bk-input-slider-mark-gap, var(--bk-space-1)); }
  .row.marked { margin-block-end: max(0px, calc(var(--_bk-slider-thumb) / 2 + var(--_bk-slider-mark-gap) + 1.4 * var(--_bk-slider-mark-fs) - var(--_bk-slider-h) / 2)); }
  /* A mark is a dot on the rail: accent on the soft part, a darker accent on the fill. */
  .tick {
    position: absolute; top: 50%; inset-inline-start: calc(var(--_bk-slider-thumb) / 2 + var(--_bk-slider-at) * var(--_bk-slider-run)); translate: -50% -50%;
    inline-size: var(--bk-input-slider-mark-size, calc(var(--_bk-slider-track-h) / 2)); block-size: var(--bk-input-slider-mark-size, calc(var(--_bk-slider-track-h) / 2));
    border-radius: var(--bk-radius-full); background: var(--bk-input-slider-mark, color-mix(in oklch, var(--bk-accent-solid), var(--bk-text) 25%));
  }
  :host(:dir(rtl)) .tick { translate: 50% -50%; }
  .marks { position: absolute; inset-inline: calc(var(--_bk-slider-thumb) / 2); inset-block-start: calc(50% + var(--_bk-slider-thumb) / 2 + var(--_bk-slider-mark-gap)); pointer-events: none; }
  .mark-label {
    position: absolute; inset-inline-start: calc(var(--_bk-slider-at) * 100%); translate: -50% 0; white-space: nowrap; line-height: 1.4;
    font-size: var(--_bk-slider-mark-fs); font-variant-numeric: tabular-nums; color: var(--bk-input-slider-mark-color, var(--bk-text-muted));
  }
  /* The labels of the marks in the chosen part take the accent. */
  .mark-label.in { color: var(--bk-input-slider-mark-active-color, var(--bk-accent-text)); }
  :host(:dir(rtl)) .mark-label { translate: 50% 0; }
  :host([disabled]) .marks { opacity: var(--bk-disabled-opacity); }
  /*
   * orientation="vertical": the row is a column, the track runs from the bottom (low) to the top (high).
   * The writing direction does not change it. The track is as wide as a control row is high.
   */
  :host([orientation="vertical"]) { display: inline-block; vertical-align: top; }
  :host([orientation="vertical"]) .row {
    flex-direction: column-reverse; min-height: 0; block-size: var(--bk-input-slider-length, calc(4 * var(--_bk-slider-h)));
  }
  :host([orientation="vertical"]) .track { touch-action: pan-x; flex: 1; min-height: 0; align-self: center; inline-size: var(--_bk-slider-h); }
  :host([orientation="vertical"]) .rail {
    inset-inline: auto; inset-block: 0; left: 50%; translate: -50% 0;
    width: var(--_bk-slider-track-h); height: auto;
  }
  :host([orientation="vertical"]) .fill {
    inset-inline: 0;
    inset-block-end: var(--_bk-slider-from-at, calc(var(--_bk-slider-thumb) / 2 + var(--_bk-slider-from) * var(--_bk-slider-run)));
    inset-block-start: calc(100% - var(--_bk-slider-thumb) / 2 - var(--_bk-slider-to) * var(--_bk-slider-run));
  }
  :host([orientation="vertical"]) .thumb {
    top: auto; inset-inline-start: auto; left: 50%; bottom: calc(var(--_bk-slider-pos) * (100% - var(--_bk-slider-thumb)) + var(--_bk-slider-thumb) / 2); translate: -50% 50%;
  }
  :host([orientation="vertical"]) .tick {
    top: auto; inset-inline-start: auto; left: 50%; bottom: calc(var(--_bk-slider-thumb) / 2 + var(--_bk-slider-at) * var(--_bk-slider-run)); translate: -50% 50%;
  }
  :host([orientation="vertical"]) .row.marked { margin-block-end: 0; }
  :host([orientation="vertical"]) .marks {
    inset-inline: auto; inset-block: calc(var(--_bk-slider-thumb) / 2); left: calc(50% + var(--_bk-slider-thumb) / 2 + var(--_bk-slider-mark-gap));
  }
  :host([orientation="vertical"]) .mark-label { inset-inline-start: 0; bottom: calc(var(--_bk-slider-at) * 100%); translate: 0 50%; }
  :host([orientation="vertical"]) .value { min-width: 0; text-align: center; }
  /* The number fields of editable: narrow, the track takes the rest of the row. */
  .input { flex: none; inline-size: var(--bk-input-slider-input-width, calc(2 * var(--_bk-slider-h) + 5ch)); }
  /* The number fields dim themselves when disabled. */
  :host([disabled]) slot, :host([disabled]) .track, :host([disabled]) .value { opacity: var(--bk-disabled-opacity); }
  :host([disabled]) .track { cursor: not-allowed; }
  @media (forced-colors: active) {
    .rail { background: GrayText; }
    .fill { background: Highlight; }
    .knob { background: ButtonFace; border-color: ButtonText; }
    .bubble { background: Canvas; color: CanvasText; outline: 1px solid CanvasText; }
    :host([disabled]) .fill, :host([disabled]) .knob { background: GrayText; border-color: GrayText; }
  }
`;

/** Bounds for the keyboard of one thumb: its own `min`/`max`, the full range `lo`/`hi` (size of a page). */
export interface ThumbRange { min: number; max: number; lo: number; hi: number; step: number; rtl: boolean }

/**
 * The value a key moves a thumb to (APG slider): arrows by `step` (Left/Right follow the writing
 * direction), PageUp/PageDown by 10% of the full range, Home/End to the thumb's own bounds.
 * Undefined for other keys.
 */
export function keyValue(key: string, value: number, r: ThumbRange): number | undefined {
  const step = r.step > 0 ? r.step : (r.hi - r.lo) / 100;
  const page = Math.max(step, Math.round((r.hi - r.lo) / 10 / step) * step);
  switch (key) {
    case "ArrowUp": return value + step;
    case "ArrowDown": return value - step;
    case "ArrowRight": return value + (r.rtl ? -step : step);
    case "ArrowLeft": return value + (r.rtl ? step : -step);
    case "PageUp": return value + page;
    case "PageDown": return value - page;
    case "Home": return r.min;
    case "End": return r.max;
    default: return undefined;
  }
}

/**
 * Maps a pointer's clientX (clientY on a vertical track) to a value of the track. Reads the layout once: call it at pointerdown,
 * every pointermove after that is arithmetic.
 */
export function trackScale(track: HTMLElement, lo: number, hi: number, rtl: boolean, vertical = false) {
  const box = track.getBoundingClientRect();
  const knob = track.querySelector<HTMLElement>(".knob")?.offsetWidth ?? 0;
  const room = Math.max(1, (vertical ? box.height : box.width) - knob);
  return (x: number, y = 0) => {
    const offset = (vertical ? box.bottom - y : rtl ? box.right - x : x - box.left) - knob / 2;
    return lo + Math.min(1, Math.max(0, offset / room)) * (hi - lo);
  };
}

/**
 * Follows a pointer pressed on `track` until the user releases it: `move` gets each clientX (and clientY,
 * for 2D areas), `end` runs once. `cancelled` is true when Escape stopped the drag, or when the browser took the pointer
 * (`pointercancel`: a finger scrolls the page).
 */
export function followPointer(e: PointerEvent, track: HTMLElement, move: (x: number, y: number) => void, end: (cancelled: boolean) => void) {
  let captured = true;
  try {
    track.setPointerCapture(e.pointerId);
  } catch {
    captured = false; // synthetic pointer (tests): follow it on the window instead
  }
  const target: EventTarget = captured ? track : window;
  let done = false;
  const onMove = (ev: Event) => {
    const pe = ev as PointerEvent;
    if (pe.pointerId === e.pointerId) move(pe.clientX, pe.clientY);
  };
  const finish = (cancelled: boolean) => {
    if (done) return;
    done = true;
    target.removeEventListener("pointermove", onMove);
    target.removeEventListener("pointerup", up);
    target.removeEventListener("pointercancel", cancel);
    track.removeEventListener("lostpointercapture", up);
    window.removeEventListener("keydown", key, true);
    end(cancelled);
  };
  const up = () => finish(false);
  const cancel = () => finish(true);
  const key = (ev: KeyboardEvent) => {
    if (ev.key !== "Escape") return;
    ev.preventDefault();
    ev.stopPropagation();
    finish(true);
    if (captured && track.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId);
  };
  target.addEventListener("pointermove", onMove, { passive: true });
  target.addEventListener("pointerup", up, { passive: true });
  target.addEventListener("pointercancel", cancel, { passive: true });
  if (captured) track.addEventListener("lostpointercapture", up, { once: true });
  window.addEventListener("keydown", key, true);
}

/** How far a finger moves along the track before it drags, and how far it can move and still tap, in px. */
const TOUCH = { drag: 4, tap: 10 };
/** The tracks that a pointer holds now. */
const held = new WeakSet<HTMLElement>();

/**
 * Follows a pointer on the track of a slider. A mouse or a pen starts at once. A finger can also start to scroll the page:
 * it starts when it moves along the track, or when it taps. `start` gets the place of the press, `move` each later place.
 * `end` runs only after `start`.
 */
export function pressTrack(e: PointerEvent, track: HTMLElement, vertical: boolean, on: {
  start: (x: number, y: number) => void; move: (x: number, y: number) => void; end: (cancelled: boolean) => void;
}) {
  if (held.has(track)) return;
  held.add(track);
  const { clientX, clientY } = e;
  let started = false;
  let tap = true;
  const start = () => {
    started = true;
    on.start(clientX, clientY);
  };
  if (e.pointerType !== "touch") start();
  followPointer(e, track, (x, y) => {
    if (!started) {
      const dx = Math.abs(x - clientX);
      const dy = Math.abs(y - clientY);
      const [along, across] = vertical ? [dy, dx] : [dx, dy];
      if (Math.max(along, across) > TOUCH.tap) tap = false;
      if (along < TOUCH.drag || along <= across) return;
      start();
    }
    on.move(x, y);
  }, (cancelled) => {
    held.delete(track);
    if (!started) {
      if (cancelled || !tap) return;
      start();
    }
    on.end(cancelled);
  });
}

/** Shows the bubble of the thumb that the user moves: while a pointer drags it, and while it has the focus of the keyboard. */
export class SliderBubbles implements ReactiveController {
  private stops = new Map<Element, () => void>();

  constructor(private host: ReactiveControllerHost & HTMLElement) {
    host.addController(this);
  }

  hostConnected() {
    this.host.addEventListener("focusin", this.sync);
    this.host.addEventListener("focusout", this.leave);
  }

  hostDisconnected() {
    this.host.removeEventListener("focusin", this.sync);
    this.host.removeEventListener("focusout", this.leave);
    for (const stop of this.stops.values()) stop();
    this.stops.clear();
  }

  hostUpdated() { this.sync(); }

  /** `:focus-visible` still matches during the event. */
  private leave = () => queueMicrotask(this.sync);

  private sync = () => {
    for (const bubble of this.host.shadowRoot?.querySelectorAll<HTMLElement>(".bubble") ?? []) {
      const thumb = bubble.parentElement!, show = this.host.isConnected && thumb.matches(".dragging, :focus-visible");
      if (show === this.stops.has(bubble)) continue;
      if (show) {
        const placement = thumb.getAttribute("aria-orientation") === "vertical" ? "right" : "top";
        this.stops.set(bubble, showAnchored(bubble, thumb.querySelector(".knob")!, { placement, offset: "var(--bk-input-slider-bubble-gap, var(--bk-space-2))" }));
      } else {
        this.stops.get(bubble)!();
        this.stops.delete(bubble);
        if (bubble.matches(":popover-open")) bubble.hidePopover();
      }
    }
  };
}

/** One thumb: `role="slider"` with value, bounds, text and name; the knob sits inside. */
export function thumbTemplate(o: {
  id: string; part: string; pos: number; value: number; min: number; max: number; text: string;
  disabled: boolean; dragging: boolean; labelledby?: string; label?: string; describedby?: string; vertical?: boolean;
  /** Shows the value in a bubble at the knob while the user moves it (when the value does not stand beside the track). */
  bubble?: boolean;
  onKeydown: (e: KeyboardEvent) => void;
}) {
  return html`<div class="thumb ${o.dragging ? "dragging" : ""}" part=${o.part} id=${o.id} role="slider" tabindex=${o.disabled ? "-1" : "0"}
    style=${styleMap({ "--_bk-slider-pos": String(o.pos) })}
    aria-valuemin=${o.min} aria-valuemax=${o.max} aria-valuenow=${o.value} aria-valuetext=${o.text}
    aria-orientation=${o.vertical ? "vertical" : "horizontal"} aria-disabled=${o.disabled ? "true" : "false"}
    aria-labelledby=${ifDefined(o.labelledby)} aria-label=${ifDefined(o.labelledby ? undefined : o.label || undefined)}
    aria-describedby=${ifDefined(o.describedby)}
    @keydown=${o.onKeydown}><span class="knob"></span>${o.bubble ? html`<span class="bubble" part="bubble" popover="manual" aria-hidden="true">${o.text}</span>` : nothing}</div>`;
}

/**
 * The number field of `editable`, for one value. Its own `input` and `change` stay inside: the
 * slider reports `onInput` (a valid number while typing or stepping) and `onChange` (a commit) and
 * fires its own events. Enter submits the slider's form, as in a native field.
 */
export function inputTemplate(o: {
  part: string; value: number; min: number; max: number; step: number; size: string; disabled: boolean;
  label?: string; formatOptions?: Intl.NumberFormatOptions; form: HTMLFormElement | null;
  /** Text that describes the field (the slider's hint and error): `aria-describedby` cannot reach into the field's shadow root. */
  description?: string;
  onInput: (n: number) => void; onChange: () => void;
}) {
  const onInput = (e: Event) => {
    e.stopPropagation();
    const value = (e.currentTarget as HTMLElement & { value: string }).value;
    if (value !== "") o.onInput(Number(value));
  };
  const onChange = (e: Event) => {
    e.stopPropagation();
    o.onChange();
  };
  const onKeydown = (e: KeyboardEvent) => {
    if (e.key === "Enter" && !e.isComposing) submitOnEnter(e, o.form);
  };
  return html`<bk-input-number class="input" part=${o.part} size=${o.size} .value=${live(String(o.value))}
    .min=${o.min} .max=${o.max} step=${o.step > 0 ? String(o.step) : "any"} .formatOptions=${o.formatOptions}
    aria-label=${ifDefined(o.label || undefined)} aria-description=${ifDefined(o.description || undefined)} ?disabled=${o.disabled}
    @input=${onInput} @change=${onChange} @keydown=${onKeydown}></bk-input-number>`;
}

/**
 * The values whose text is the widest of a range: the ends, and one step inside each end (a step can add
 * decimals, "0.75" next to "1"). The printed value reserves the width of the longest one.
 */
export function widestValues(lo: number, hi: number, step: number, format: (v: number) => string): number[] {
  const all = [lo, hi, ...(step > 0 && hi - lo > step ? [lo + step, hi - step] : [])];
  return all.sort((a, b) => format(b).length - format(a).length);
}

/** The printed value of `show-value`, with an invisible copy of the widest text that keeps its width. */
export function valueTemplate(text: string, widest: string, disabled: boolean) {
  return html`<span class="value" part="value" aria-hidden="true" aria-disabled=${disabled ? "true" : nothing}><span>${text}</span><span class="value-size">${widest}</span></span>`;
}

/** A mark of a slider: a tick on the rail and, with a `label`, text under the track. */
export interface SliderMark { value: number; label?: string }

/**
 * The marks as a list. `true` gives a mark on every `step` (a label for most of them, no more than
 * about ten, formatted with `format`); the function uses an array as it is, restricted to the range.
 */
export function resolveMarks(marks: boolean | SliderMark[] | undefined, lo: number, hi: number, step: number, format: (v: number) => string): SliderMark[] {
  if (!marks) return [];
  if (Array.isArray(marks)) return marks.filter((m) => Number.isFinite(m.value) && m.value >= lo && m.value <= hi);
  if (!(step > 0) || !(hi > lo)) return [];
  const n = Math.min(500, Math.floor((hi - lo) / step + 1e-9));
  const stride = Math.max(1, Math.ceil((n + 1) / 10));
  return Array.from({ length: n + 1 }, (_, k) => ({ value: lo + k * step, label: k % stride === 0 ? format(lo + k * step) : undefined }));
}

/** The ticks of the marks, for the inside of the `.rail`. */
export function ticksTemplate(marks: SliderMark[], lo: number, hi: number) {
  const span = hi - lo;
  return marks.map((m) => html`<span class="tick" part="tick" style=${styleMap({ "--_bk-slider-at": String(span > 0 ? (m.value - lo) / span : 0) })}></span>`);
}

/** The labels of the marks, for the `.track`. Decorative: the thumb announces the value. */
export function marksTemplate(marks: SliderMark[], lo: number, hi: number, chosen?: [number, number]) {
  const span = hi - lo;
  const labelled = marks.filter((m) => m.label);
  // A label in the chosen part (`chosen`: from, to) takes the accent.
  const inside = (v: number) => !!chosen && v >= chosen[0] && v <= chosen[1];
  return labelled.length
    ? html`<div class="marks" part="marks" aria-hidden="true">${labelled.map((m) => html`<span class="mark-label ${inside(m.value) ? "in" : ""}" part="mark"
        style=${styleMap({ "--_bk-slider-at": String(span > 0 ? (m.value - lo) / span : 0) })}>${m.label}</span>`)}</div>`
    : nothing;
}

/** Attribute converter of `marks`: an empty or `true` attribute is `true`, else JSON of `[{ "value": 50, "label": "Half" }]`. */
export const marksConverter = {
  fromAttribute(v: string | null): boolean | SliderMark[] | undefined {
    if (v === null) return undefined;
    if (v === "" || v === "true") return true;
    try {
      const parsed = JSON.parse(v);
      return Array.isArray(parsed) ? parsed : undefined;
    } catch {
      return undefined;
    }
  },
};
