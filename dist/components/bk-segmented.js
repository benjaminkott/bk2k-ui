import { css, html } from "lit";
import { define } from "../internal/define.js";
import { localeOf, translate } from "../i18n.js";
import { emit } from "../internal/events.js";
import { navigateClick } from "../internal/link.js";
import { fieldTemplate } from "../internal/field.js";
import { FormControl } from "../internal/form-control.js";
import { base, fieldStyles } from "../internal/styles.js";
import { BkSegmentedItem } from "./bk-segmented-item.js";
import { lightDom, childrenObserver } from "../internal/server.js";
import { revealSoon } from "../internal/scroll.js";
import { scrollEdgeStyles, scrollEdges } from "../internal/scroll-edges.js";
import { LayoutController, unwatchSize, watchSize } from "../internal/layout.js";
import "#bk/i18n/parts/en/components/bk-segmented.js";
import "#bk/i18n/parts/de/components/bk-segmented.js";
const EVEN = 0.5;
class BkSegmented extends FormControl {
  static properties = {
    ...FormControl.properties,
    optional: { type: Boolean, reflect: true },
    value: {},
    label: {},
    hint: {},
    size: { reflect: true, useDefault: true },
    block: { type: Boolean, reflect: true },
    wrap: { type: Boolean, reflect: true },
    nowrap: { type: Boolean, reflect: true }
  };
  /** Initial value, restored on form reset. Defaults to the `value` attribute. */
  defaultValue = "";
  segments = [];
  placed = false;
  observer = childrenObserver(this, () => this.requestUpdate());
  /** Finds the number of columns again in the next frame, after a change of a size. */
  rows = new LayoutController(this, () => this.readColumns());
  /** The host and the segments, watched for their size. */
  watched = /* @__PURE__ */ new Set();
  watch(el) {
    this.watched.add(el);
    watchSize(el, this.readSize);
  }
  constructor() {
    super();
    this.optional = false;
    this.value = "";
    this.label = "";
    this.hint = "";
    this.size = "md";
    this.block = false;
    this.wrap = false;
    this.nowrap = false;
    this.addEventListener("click", this.onClick);
    this.addEventListener("keydown", this.onKeydown);
  }
  connectedCallback() {
    super.connectedCallback();
    if (!this.defaultValue)
      this.defaultValue = this.getAttribute("value") ?? this.value;
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["value", "disabled", "href"] });
    this.watch(this);
    this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
    for (const el of this.watched)
      unwatchSize(el, this.readSize);
    this.watched.clear();
  }
  static styles = [base, fieldStyles, scrollEdgeStyles, css`
    :host {
      display: inline-block; vertical-align: middle; max-width: 100%;
      --_bk-segmented-pad: var(--bk-segmented-padding, var(--bk-field-button-inset, var(--bk-space-1)));
      --_bk-segmented-h: var(--bk-segmented-height-md, var(--bk-control-md));
      --_bk-seg-px: var(--bk-segmented-segment-padding-md, var(--bk-space-3));
      --_bk-seg-fs: var(--bk-segmented-font-size-md, var(--bk-type-body));
      --_bk-seg-icon: var(--bk-control-icon-md);
      --_bk-seg-h: calc(var(--_bk-segmented-h) - 2 * var(--_bk-segmented-pad) - 2 * var(--bk-border-width));
      --_bk-seg-pad: var(--_bk-segmented-pad);
      --_bk-seg-radius: max(0px, calc(var(--bk-segmented-radius, var(--bk-radius-control, var(--bk-radius-md))) - var(--_bk-segmented-pad) - var(--bk-border-width)));
    }
    :host([size="sm"]) {
      --_bk-segmented-pad: var(--bk-segmented-padding, var(--bk-field-button-inset, var(--bk-space-0)));
      --_bk-segmented-h: var(--bk-segmented-height-sm, var(--bk-control-sm));
      --_bk-seg-px: var(--bk-segmented-segment-padding-sm, var(--bk-space-2));
      --_bk-seg-fs: var(--bk-segmented-font-size-sm, var(--bk-type-small));
      --_bk-seg-icon: var(--bk-control-icon-sm);
    }
    :host([size="lg"]) {
      --_bk-segmented-pad: var(--bk-segmented-padding, var(--bk-field-button-inset, var(--bk-space-1-5)));
      --_bk-segmented-h: var(--bk-segmented-height-lg, var(--bk-control-lg));
      --_bk-seg-px: var(--bk-segmented-segment-padding-lg, var(--bk-space-4));
      --_bk-seg-fs: var(--bk-segmented-font-size-lg, var(--bk-type-lead));
      --_bk-seg-icon: var(--bk-control-icon-lg);
    }
    :host([block]) { display: block; }
    .group {
      position: relative; display: flex; gap: var(--_bk-segmented-pad); width: fit-content; max-width: 100%; padding: var(--_bk-segmented-pad);
      /* Light: the track takes the third surface step, so the white thumb stands out from it.
         Dark: the track takes the page colour, so it lies below the thumb (the sunken layer is lighter than the page there). */
      background: var(--bk-segmented-bg, light-dark(var(--bk-surface-3), var(--bk-bg)));
      border: var(--bk-border-width) solid var(--bk-segmented-border, var(--bk-line-strong));
      border-radius: var(--bk-segmented-radius, var(--bk-radius-control, var(--bk-radius-md)));
      transition: border-color var(--bk-duration-fast);
    }
    :host([block]) .group { width: auto; flex-wrap: wrap; }
    :host([wrap]) { display: block; }
    :host([wrap]) .group { width: auto; flex-wrap: wrap; }
    /* One row that scrolls inside the track: the border and the background of the track stay. */
    :host([nowrap]) { min-inline-size: 0; }
    :host([nowrap]) .group { padding: 0; --_bk-scroll-edges-size: var(--bk-segmented-fade-size, var(--bk-space-8)); }
    .row {
      position: relative; display: flex; flex: 1 1 auto; min-inline-size: 0; gap: var(--_bk-segmented-pad); padding: var(--_bk-segmented-pad);
      overflow-x: auto; overflow-y: hidden; scrollbar-width: none; overscroll-behavior-inline: contain;
      border-radius: max(0px, calc(var(--bk-segmented-radius, var(--bk-radius-control, var(--bk-radius-md))) - var(--bk-border-width)));
    }
    .row ::slotted(bk-segmented-item) { flex: 1 0 auto; }
    /* More than one row: equal columns, so the segments of all rows line up (readColumns). */
    :host(:state(rows)) .group { display: grid; grid-template-columns: repeat(var(--_bk-segmented-columns), minmax(0, 1fr)); }
    /* Labels of different lengths in the middle of a column would not line up under each other. */
    :host(:state(rows):state(uneven)) .group { --_bk-ci-justify: start; }
    .thumb {
      position: absolute; top: 0; left: 0; width: 0; height: var(--_bk-seg-h); opacity: 0; pointer-events: none;
      /* The tint lies over the opaque surface: --bk-accent-soft can be translucent, and the track must not show through. */
      background: var(--bk-segmented-thumb-bg,
        linear-gradient(var(--_bk-segmented-tint), var(--_bk-segmented-tint)) light-dark(var(--bk-layer-raised-bg), var(--bk-surface-3)));
      --_bk-segmented-tint: color-mix(in oklch, transparent, var(--bk-accent-soft) calc(var(--bk-current-tint) * 100%));
      box-shadow: 0 0 0 var(--bk-border-width) var(--bk-segmented-thumb-border, color-mix(in oklch, var(--bk-layer-raised-border), var(--bk-accent-solid) calc(var(--bk-current-tint) * 100%))), var(--bk-segmented-thumb-shadow, var(--bk-layer-raised-shadow));
      border-radius: var(--_bk-seg-radius);
    }
    .thumb.on { opacity: 1; }
    .thumb.animate { transition: translate var(--bk-duration) var(--bk-ease), width var(--bk-duration) var(--bk-ease), height var(--bk-duration) var(--bk-ease), opacity var(--bk-duration-fast); }
    :host([disabled]) .group, .group[aria-disabled="true"] { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    .group.has-error { border-color: var(--bk-danger-solid); }
    @media (forced-colors: active) {
      .group { border-color: CanvasText; }
      .thumb { display: none; }
    }
  `];
  get control() {
    return this.renderRoot?.querySelector(".group") ?? null;
  }
  formValue() {
    return this.value || null;
  }
  resetValue() {
    this.value = this.defaultValue;
  }
  restoreValue(state) {
    this.value = state;
  }
  computeValidity() {
    return this.required && !this.selected ? { flags: { valueMissing: true }, message: translate(localeOf(this), "selectOption") } : { flags: {}, message: "" };
  }
  /**
   * The selected segment, if any. A radio segment with `value=""` is the choice for the empty value
   * (a "Default" choice). Links need a value.
   */
  get selected() {
    const empty = !this.value && this.linkMode;
    return empty ? void 0 : this.segments.find((s) => s.value === this.value);
  }
  /** True when the segments are links (router-driven) rather than radios. */
  get linkMode() {
    return this.segments.some((s) => !!s.href);
  }
  /** Focuses the selected segment, or the first enabled one. */
  focus(options) {
    (this.selected ?? this.segments.find((s) => !s.disabled))?.focus(options);
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    this.segments = [...lightDom(this)?.children ?? []].filter((el) => el instanceof BkSegmentedItem);
    if (this.isConnected) {
      for (const el of this.watched) {
        if (el === this || this.segments.includes(el))
          continue;
        unwatchSize(el, this.readSize);
        this.watched.delete(el);
      }
      for (const seg of this.segments)
        if (!this.watched.has(seg))
          this.watch(seg);
    }
    const i = this.internals;
    i.role = this.linkMode ? "navigation" : "radiogroup";
    i.ariaLabel = this.label || null;
    i.ariaDescription = this.validationText || this.fieldHintText(this.hint) || null;
    i.ariaRequired = this.required ? "true" : null;
    i.ariaInvalid = this.invalid ? "true" : null;
    i.ariaDisabled = this.isDisabled ? "true" : null;
  }
  updated(changed) {
    super.updated(changed);
    for (const el of this.renderRoot.querySelectorAll(".label, .hint, .error"))
      el.setAttribute("aria-hidden", "true");
    const disabled = this.isDisabled;
    const selected = this.selected;
    const entry = selected && !selected.disabled ? selected : this.segments.find((s) => !s.disabled);
    const link = this.linkMode;
    for (const seg of this.segments) {
      seg.checked = seg === selected;
      seg.setGroupState({ radio: !link, tabStop: !disabled && seg === entry, disabled });
    }
    Promise.all(this.segments.map((s) => s.updateComplete)).then(() => {
      if (!this.isConnected)
        return;
      this.readColumns()();
      if (this.placed)
        this.readThumb()();
      this.revealSelected();
    });
  }
  readSize = () => {
    if (this.columns)
      this.rows.request();
    return this.readThumb();
  };
  /** The segments stand in several rows when they do not fit in one. */
  get columns() {
    return (this.block || this.wrap) && !this.nowrap;
  }
  /** The value that `nowrap` showed last: a later update does not scroll back to it. */
  revealed;
  /** `nowrap`: a new choice scrolls into the view. */
  revealSelected() {
    if (!this.nowrap) {
      this.revealed = void 0;
      return;
    }
    const selected = this.selected;
    if (!selected || this.revealed === selected.value)
      return;
    this.revealed = selected.value;
    revealSoon(this, () => this.selected);
  }
  /**
   * The columns of segments that do not fit in one row. The widest segment gives the width of a column. Then the number
   * of columns is the smallest one with the same number of rows: 4 and 3 segments, not 6 and 1.
   */
  readColumns() {
    const states = this.internals.states;
    const group = this.control;
    const one = () => {
      states.delete("rows");
    };
    if (!group || !this.columns || this.segments.length < 2)
      return one;
    if (!group.offsetWidth)
      return () => {
      };
    const style = getComputedStyle(group);
    const px = (v) => parseFloat(v) || 0;
    const gap = px(style.columnGap);
    const room = px(style.width) - px(style.paddingLeft) - px(style.paddingRight) - px(style.borderLeftWidth) - px(style.borderRightWidth);
    const widths = this.segments.map((s) => s.offsetWidth ? s.naturalWidth() : 0).filter((w) => w > 0);
    const n = widths.length;
    if (!n || widths.reduce((sum, w) => sum + w, gap * (n - 1)) <= room + 0.05)
      return one;
    const most = Math.max(1, Math.min(n, Math.floor((room + gap + 0.05) / (Math.max(...widths) + gap))));
    const columns = Math.ceil(n / Math.ceil(n / most));
    const uneven = Math.max(...widths) - Math.min(...widths) > EVEN * this.segments[0].offsetHeight;
    return () => {
      group.style.setProperty("--_bk-segmented-columns", String(columns));
      states.add("rows");
      uneven ? states.add("uneven") : states.delete("uneven");
    };
  }
  /** Moves the thumb under the selected segment (layout read only on change or resize). */
  readThumb = () => {
    const thumb = this.renderRoot?.querySelector(".thumb");
    const group = thumb?.parentElement;
    const seg = this.selected;
    if (!thumb || !group)
      return () => {
      };
    if (!seg || !seg.isConnected)
      return () => thumb.classList.remove("on");
    const g = group.getBoundingClientRect();
    const r = seg.getBoundingClientRect();
    if (!r.width)
      return () => {
      };
    const sx = g.width / group.offsetWidth || 1;
    const sy = g.height / group.offsetHeight || 1;
    const snap = this.internals.states.has("rows") ? Math.round : (v) => v;
    const left = snap((r.left - g.left) / sx), right = snap((r.right - g.left) / sx);
    const translate2 = `${left - group.clientLeft + group.scrollLeft}px ${(r.top - g.top) / sy - group.clientTop}px`;
    return () => {
      thumb.style.translate = translate2;
      thumb.style.width = `${right - left}px`;
      thumb.style.height = `${r.height / sy}px`;
      thumb.classList.add("on");
      if (this.placed)
        return;
      this.placed = true;
      requestAnimationFrame(() => thumb.classList.add("animate"));
    };
  };
  segmentFrom(e) {
    const seg = e.target?.closest?.("bk-segmented-item");
    return seg instanceof BkSegmentedItem && seg.parentElement === this ? seg : null;
  }
  pick(seg) {
    if (this.isDisabled || seg.disabled || seg.value === this.value)
      return;
    this.value = seg.value;
    emit(this, "input");
    emit(this, "change");
  }
  onClick = (e) => {
    if (e.target.matches?.("label"))
      return;
    const seg = this.segmentFrom(e);
    if (!seg || seg.disabled || this.isDisabled) {
      if (seg?.href)
        e.preventDefault();
      return;
    }
    if (seg.href) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
        return;
      this.pick(seg);
      navigateClick(seg, e);
      return;
    }
    seg.focus();
    this.pick(seg);
  };
  onKeydown = (e) => {
    const seg = this.segmentFrom(e);
    if (!seg || this.isDisabled || this.linkMode)
      return;
    if (e.key === " ") {
      e.preventDefault();
      this.pick(seg);
      return;
    }
    const rtl = this.matches(":dir(rtl)");
    const dir = e.key === "ArrowDown" || e.key === (rtl ? "ArrowLeft" : "ArrowRight") ? 1 : e.key === "ArrowUp" || e.key === (rtl ? "ArrowRight" : "ArrowLeft") ? -1 : 0;
    if (!dir)
      return;
    e.preventDefault();
    const enabled = this.segments.filter((s) => !s.disabled);
    if (!enabled.length)
      return;
    const at = enabled.indexOf(seg);
    const target = enabled[(at + dir + enabled.length) % enabled.length];
    for (const s of this.segments)
      s.setGroupState({ radio: true, tabStop: s === target, disabled: false });
    target.focus();
    this.pick(target);
  };
  render() {
    const error = this.validationText;
    const row = html`<span class="thumb" part="thumb"></span>
        <slot></slot>`;
    return html`<div @click=${(e) => e.target.matches?.("label") && this.focus()}>${fieldTemplate({
      label: this.label,
      hint: this.fieldHint(this.hint),
      error,
      required: this.required,
      requiredText: this.requiredText,
      optional: this.optional,
      optionalText: this.optionalText,
      labelFor: "control",
      control: html`<div class="group ${this.nowrap ? "bk-edges" : ""} ${this.invalid ? "has-error" : ""}" part="group" id="control">
        ${this.nowrap ? html`<div class="row bk-edges-viewport">${row}</div>${scrollEdges("inline")}` : row}
      </div>`
    })}</div>`;
  }
}
define("bk-segmented", BkSegmented);
export {
  BkSegmented
};
//# sourceMappingURL=bk-segmented.js.map
