import { css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";

/**
 * Shared parts of bk-input-slider and bk-input-slider-range: the styles of row, track, rail, fill, thumb and
 * the number fields of `editable`, the keyboard model of a thumb, the pointer drag and the
 * templates of a thumb and of a number field.
 *
 * Positions are custom properties: the row sets `--_bk-slider-from`/`--_bk-slider-to` (the filled part, 0–1), each
 * thumb `--_bk-slider-pos` (0–1). The rail and the thumb positions run between the thumb centres at both
 * ends, so a thumb never leaves the track.
 */
export const sliderStyles = css`
  :host { display: block; --_bk-slider-thumb: var(--bk-input-slider-thumb-size, var(--bk-icon-md)); --_bk-slider-h: var(--bk-input-slider-height, var(--bk-control-md)); }
  :host([size="sm"]) { --_bk-slider-thumb: var(--bk-input-slider-thumb-size, var(--bk-icon-sm)); --_bk-slider-h: var(--bk-input-slider-height, var(--bk-control-sm)); }
  :host([size="lg"]) { --_bk-slider-thumb: var(--bk-input-slider-thumb-size, var(--bk-icon-lg)); --_bk-slider-h: var(--bk-input-slider-height, var(--bk-control-lg)); }
  .row {
    display: flex; align-items: center; gap: var(--bk-input-slider-gap, var(--bk-space-inline)); min-height: var(--_bk-slider-h);
  }
  ::slotted([slot="start"]), ::slotted([slot="end"]) { flex: none; color: var(--bk-text-muted); --bk-icon-size: var(--_bk-control-icon); }
  slot[hidden] { display: none; }
  /* The track area is as high as the row, so the whole row takes the pointer. Its inline padding keeps the thumb inside. */
  .track {
    position: relative; flex: 1; min-width: 0; align-self: stretch; cursor: pointer; touch-action: none;
    -webkit-tap-highlight-color: transparent; user-select: none;
  }
  /* The rail runs between the thumb centres at both ends. */
  .rail {
    position: absolute; inset-inline: calc(var(--_bk-slider-thumb) / 2); top: 50%; translate: 0 -50%;
    height: var(--bk-input-slider-track-height, var(--bk-space-1)); border-radius: var(--bk-input-slider-track-radius, var(--bk-radius-full));
    background: var(--bk-input-slider-track, var(--bk-track)); overflow: hidden;
  }
  .fill {
    position: absolute; inset-block: 0; inset-inline-start: calc(var(--_bk-slider-from) * 100%); width: calc((var(--_bk-slider-to) - var(--_bk-slider-from)) * 100%);
    background: var(--bk-input-slider-fill, var(--bk-accent-fill));
  }
  /* The thumb element is at least the minimum target; the visible knob sits inside it. */
  .thumb {
    --_bk-slider-hit: max(var(--_bk-slider-thumb), var(--bk-target-min));
    position: absolute; top: 50%; inset-inline-start: calc(var(--_bk-slider-pos) * (100% - var(--_bk-slider-thumb)) + var(--_bk-slider-thumb) / 2);
    width: var(--_bk-slider-hit); height: var(--_bk-slider-hit); translate: -50% -50%;
    display: grid; place-items: center; border-radius: var(--bk-input-slider-thumb-radius, var(--bk-radius-full)); outline: none;
  }
  :host(:dir(rtl)) .thumb { translate: 50% -50%; }
  /* The thumb in use lies on top of the other one. */
  .thumb.dragging, .thumb:focus-visible { z-index: 1; }
  /* The halo (--_bk-slider-ring) shows hover and press; it is transparent at rest. */
  .knob {
    width: var(--_bk-slider-thumb); height: var(--_bk-slider-thumb); border-radius: var(--bk-input-slider-thumb-radius, var(--bk-radius-full));
    background: var(--bk-input-slider-thumb-bg, var(--bk-thumb));
    border: var(--bk-input-slider-thumb-border-width, calc(2 * var(--bk-border-width))) solid var(--bk-input-slider-thumb-border, var(--bk-input-slider-fill, var(--bk-accent-solid)));
    box-shadow: 0 0 0 var(--bk-input-slider-halo, var(--bk-space-1)) var(--_bk-slider-ring, transparent), var(--bk-input-slider-thumb-shadow, var(--bk-shadow-control));
    transition: box-shadow var(--bk-duration-fast);
  }
  @media (hover: hover) {
    :host(:not([disabled])) .thumb:hover .knob { --_bk-slider-ring: var(--bk-input-slider-thumb-hover, var(--bk-hover)); }
  }
  .thumb.dragging .knob, :host(:not([disabled])) .thumb:active .knob { --_bk-slider-ring: var(--bk-input-slider-thumb-pressed, var(--bk-pressed)); }
  .thumb:focus-visible .knob { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  .value {
    flex: none; min-width: var(--bk-input-slider-value-min-width, 4ch); text-align: end; font-variant-numeric: tabular-nums;
    font-size: var(--bk-input-slider-value-size, var(--bk-type-small)); color: var(--bk-input-slider-value-color, var(--bk-text));
  }
  :host([size="lg"]) .value { font-size: var(--bk-input-slider-value-size, var(--bk-type-body)); }
  /* Marks: a tick on the rail for each mark, its label under the track. The row makes room for the labels. */
  :host { --_bk-slider-mark-fs: var(--bk-input-slider-mark-font-size, var(--bk-text-xs)); --_bk-slider-mark-gap: var(--bk-input-slider-mark-gap, var(--bk-space-1)); }
  .row.marked { margin-block-end: max(0px, calc(var(--_bk-slider-thumb) / 2 + var(--_bk-slider-mark-gap) + 1.4 * var(--_bk-slider-mark-fs) - var(--_bk-slider-h) / 2)); }
  .tick {
    position: absolute; inset-block: 0; inset-inline-start: calc(var(--_bk-slider-at) * 100%); translate: -50% 0; inline-size: var(--bk-input-slider-mark-size, var(--bk-border-width));
    background: var(--bk-input-slider-mark, var(--bk-line-strong));
  }
  :host(:dir(rtl)) .tick { translate: 50% 0; }
  .marks { position: absolute; inset-inline: calc(var(--_bk-slider-thumb) / 2); inset-block-start: calc(50% + var(--_bk-slider-thumb) / 2 + var(--_bk-slider-mark-gap)); pointer-events: none; }
  .mark-label {
    position: absolute; inset-inline-start: calc(var(--_bk-slider-at) * 100%); translate: -50% 0; white-space: nowrap; line-height: 1.4;
    font-size: var(--_bk-slider-mark-fs); font-variant-numeric: tabular-nums; color: var(--bk-input-slider-mark-color, var(--bk-text-muted));
  }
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
  :host([orientation="vertical"]) .track { flex: 1; min-height: 0; align-self: center; inline-size: var(--_bk-slider-h); }
  :host([orientation="vertical"]) .rail {
    inset-inline: auto; inset-block: calc(var(--_bk-slider-thumb) / 2); left: 50%; translate: -50% 0;
    width: var(--bk-input-slider-track-height, var(--bk-space-1)); height: auto;
  }
  :host([orientation="vertical"]) .fill {
    inset-inline: 0; inset-block-start: auto; inset-block-end: calc(var(--_bk-slider-from) * 100%); width: auto; height: calc((var(--_bk-slider-to) - var(--_bk-slider-from)) * 100%);
  }
  :host([orientation="vertical"]) .thumb {
    top: auto; inset-inline-start: auto; left: 50%; bottom: calc(var(--_bk-slider-pos) * (100% - var(--_bk-slider-thumb)) + var(--_bk-slider-thumb) / 2); translate: -50% 50%;
  }
  :host([orientation="vertical"]) .tick {
    inset-inline: 0; inset-block: auto; bottom: calc(var(--_bk-slider-at) * 100%); translate: 0 50%; inline-size: auto; block-size: var(--bk-input-slider-mark-size, var(--bk-border-width));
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
 * for 2D areas), `end` runs once, with `cancelled` true when Escape stopped the drag.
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
    target.removeEventListener("pointercancel", up);
    track.removeEventListener("lostpointercapture", up);
    window.removeEventListener("keydown", key, true);
    end(cancelled);
  };
  const up = () => finish(false);
  const key = (ev: KeyboardEvent) => {
    if (ev.key !== "Escape") return;
    ev.preventDefault();
    ev.stopPropagation();
    finish(true);
    if (captured && track.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId);
  };
  target.addEventListener("pointermove", onMove, { passive: true });
  target.addEventListener("pointerup", up, { passive: true });
  target.addEventListener("pointercancel", up, { passive: true });
  if (captured) track.addEventListener("lostpointercapture", up, { once: true });
  window.addEventListener("keydown", key, true);
}

/** One thumb: `role="slider"` with value, bounds, text and name; the knob sits inside. */
export function thumbTemplate(o: {
  id: string; part: string; pos: number; value: number; min: number; max: number; text: string;
  disabled: boolean; dragging: boolean; labelledby?: string; label?: string; describedby?: string; vertical?: boolean;
  onKeydown: (e: KeyboardEvent) => void;
}) {
  return html`<div class="thumb ${o.dragging ? "dragging" : ""}" part=${o.part} id=${o.id} role="slider" tabindex=${o.disabled ? "-1" : "0"}
    style="--_bk-slider-pos: ${o.pos}"
    aria-valuemin=${o.min} aria-valuemax=${o.max} aria-valuenow=${o.value} aria-valuetext=${o.text}
    aria-orientation=${o.vertical ? "vertical" : "horizontal"} aria-disabled=${o.disabled ? "true" : "false"}
    aria-labelledby=${ifDefined(o.labelledby)} aria-label=${ifDefined(o.labelledby ? undefined : o.label || undefined)}
    aria-describedby=${ifDefined(o.describedby)}
    @keydown=${o.onKeydown}><span class="knob"></span></div>`;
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
    if (e.key === "Enter" && !e.isComposing && o.form) setTimeout(() => o.form?.requestSubmit());
  };
  return html`<bk-input-number class="input" part=${o.part} size=${o.size} .value=${live(String(o.value))}
    .min=${o.min} .max=${o.max} step=${o.step > 0 ? String(o.step) : "any"} .formatOptions=${o.formatOptions}
    aria-label=${ifDefined(o.label || undefined)} aria-description=${ifDefined(o.description || undefined)} ?disabled=${o.disabled}
    @input=${onInput} @change=${onChange} @keydown=${onKeydown}></bk-input-number>`;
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
  return marks.map((m) => html`<span class="tick" part="tick" style="--_bk-slider-at: ${span > 0 ? (m.value - lo) / span : 0}"></span>`);
}

/** The labels of the marks, for the `.track`. Decorative: the thumb announces the value. */
export function marksTemplate(marks: SliderMark[], lo: number, hi: number) {
  const span = hi - lo;
  const labelled = marks.filter((m) => m.label);
  return labelled.length
    ? html`<div class="marks" part="marks" aria-hidden="true">${labelled.map((m) => html`<span class="mark-label" part="mark" style="--_bk-slider-at: ${span > 0 ? (m.value - lo) / span : 0}">${m.label}</span>`)}</div>`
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
