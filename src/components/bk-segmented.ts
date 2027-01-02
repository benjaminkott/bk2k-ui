import { css, html, type PropertyValues } from "lit";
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
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-segmented.js";
import "#bk/i18n/parts/de/components/bk-segmented.js";
// end of texts

/** Labels whose widths differ by at most this share of the height of a segment (numbers, icons) stay in the middle of a column. */
const EVEN = 0.5;

/**
 * A segmented control: a compact, always-visible choice of one option, for example a view switcher.
 *
 * ```html
 * <bk-segmented name="view" value="list" aria-label="View">
 *   <bk-segmented-item value="list" icon="menu">List</bk-segmented-item>
 *   <bk-segmented-item value="grid" icon="image">Grid</bk-segmented-item>
 * </bk-segmented>
 * ```
 *
 * The element behaves like a group of native radio buttons (the host is the role="radiogroup", each
 * segment a role="radio"). Tab moves the focus to the selected segment. The arrow keys move and
 * select (wrapping, skipping disabled segments). Space selects. The element is form-associated:
 * `name`, `value`, `required`, reset, disabled fieldsets and state restore work as on a native
 * control. It fires native-style `input` and `change`.
 *
 * Name it with `label` (visible), an outer `<label for>`, or `aria-label`.
 *
 * Link mode: when the segments have `href`, the group is a navigation of links instead (Tab moves
 * between them, the selected one has `aria-current="page"`). Set `value` from your route.
 *
 * **Rows.** With `block` or `wrap`, segments that do not fit in one row stand in several rows of equal columns, for
 * example in a narrow panel. The widest label gives the width of a column, so no label is cut off. Labels of
 * different lengths line up at the start of their column. Labels of about the same length (numbers, icons) are in the
 * middle of it. The rows have as
 * equal a number of segments as possible, and the last row starts at the start edge. Segments that fit in one row keep
 * the width of their labels and share the space that is left.
 *
 * **One row that scrolls.** `nowrap` keeps one row in every width: the row scrolls sideways, fades out at an edge that hides
 * segments, and brings the selected segment into view. Use it for a filter on a phone, where two rows take too much height. `nowrap` has
 * priority over `wrap`; with `block` the segments fill a wide row. For labels that an icon or a status dot can replace, `collapse` on
 * the segments shows all of them at once.
 *
 * @slot - `<bk-segmented-item>` elements.
 * @csspart field - Wrapper of label, group and hint.
 * @csspart label - The visible label.
 * @csspart group - The track that contains the segments.
 * @csspart thumb - The sliding highlight behind the selected segment.
 * @cssprop --bk-segmented-bg - Track background (default --bk-surface-3 in light and --bk-bg, the page colour, in dark: the track is below the thumb).
 * @cssprop --bk-segmented-border - Track border colour (default --bk-line-strong, the border of a field).
 * @cssprop --bk-segmented-radius - Track corner radius; segments follow it (default --bk-radius-md).
 * @cssprop --bk-segmented-padding - Space between track and segments, and between the segments, so a hovered segment does not touch the selected one (default --bk-field-button-inset, else --bk-space-0, --bk-space-1 or --bk-space-1-5 by size: the gap of a button inside a field).
 * @cssprop --bk-segmented-height-{sm|md|lg} - Total height per size (default --bk-control-sm / --bk-control-md / --bk-control-lg).
 * @cssprop --bk-segmented-segment-padding-{sm|md|lg} - Inline padding of a segment per size (default --bk-space-2 / --bk-space-3 / --bk-space-4).
 * @cssprop --bk-segmented-font-size-{sm|md|lg} - Text size per size (default --bk-type-small / --bk-type-body / --bk-type-lead).
 * @cssprop --bk-segmented-font-weight - Text weight (default --bk-control-weight, else --bk-weight-medium).
 * @cssprop --bk-segmented-gap - Space between icon and label (default --bk-space-2).
 * @cssprop --bk-segmented-fg - Segment text colour (default --bk-text-muted).
 * @cssprop --bk-segmented-icon-color - Segment icon colour (default: the text colour).
 * @cssprop --bk-segmented-hover-fg - Segment text colour on hover (default --bk-text).
 * @cssprop --bk-segmented-hover-bg - Segment hover background (default --bk-hover).
 * @cssprop --bk-segmented-pressed-bg - Segment background while pressed (default --bk-pressed).
 * @cssprop --bk-segmented-selected-fg - Selected segment text colour (default --bk-text).
 * @cssprop --bk-segmented-thumb-bg - Thumb background (default --bk-layer-raised-bg in light, --bk-surface-3 in dark so it is lighter than the track; --bk-accent-soft is over it by --bk-current-tint, so the thumb stays opaque).
 * @cssprop --bk-segmented-thumb-border - Thumb border colour (default --bk-layer-raised-border, accent with --bk-current-tint).
 * @cssprop --bk-segmented-thumb-shadow - Thumb shadow (default --bk-layer-raised-shadow).
 * @cssprop --bk-segmented-count-bg - Count badge background (default --bk-count-bg).
 * @cssprop --bk-segmented-count-fg - Count badge text colour (default --bk-count-fg).
 * @cssprop --bk-segmented-count-selected-bg - Count badge background on the selected segment (default --bk-count-selected-bg).
 * @cssprop --bk-segmented-count-selected-fg - Count badge text colour on the selected segment (default --bk-count-selected-fg).
 * @cssprop --bk-segmented-fade-size - Length of the fade at an edge that hides segments, with `nowrap` (default --bk-space-8).
 * @cssprop --bk-field-* - Shared label/hint tokens, see `<bk-input-text>`.
 * @fires {Event} input - When the user chooses another segment.
 * @fires {Event} change - When the user chooses another segment.
 *
 * @keyboard Tab - Move the focus into the group, to the selected segment, and out of it.
 * @keyboard ←, →, ↑, ↓ - Move to the previous or next segment and select it (wrapping, skipping disabled ones).
 * @keyboard Space - Select the focused segment.
 * @a11y Like native radio buttons: the host is a `radiogroup`, each segment a `radio`. Name it with `label`, an outer `<label for>` or `aria-label`. Link segments are links with `aria-current="page"`.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @tag bk-segmented
 */
export class BkSegmented extends FormControl {
  static properties = {
    ...FormControl.properties,
    optional: { type: Boolean, reflect: true },
    value: {},
    label: {},
    hint: {},
    size: { reflect: true, useDefault: true },
    block: { type: Boolean, reflect: true },
    wrap: { type: Boolean, reflect: true },
    nowrap: { type: Boolean, reflect: true },
  };

  /** Value of the selected segment; empty when none is selected. */
  declare value: string;
  /** Visible label above the control. */
  declare label: string;
  /** Help text below the control. */
  declare hint: string;
  /** Marks the field as one that may stay empty: "(optional)" after the label. A `required` field does not show it. */
  declare optional: boolean;
  /** `sm`, `md` (default) or `lg`. */
  declare size: "sm" | "md" | "lg";
  /** Stretches to the width of the container. The segments share the space. Segments that do not fit in one row stand in equal columns. */
  declare block: boolean;
  /** Lets segments that do not fit in one row stand in several rows of equal columns. */
  declare wrap: boolean;
  /** Keeps one row that scrolls sideways when the segments do not fit. The selected segment scrolls into view. */
  declare nowrap: boolean;

  /** Initial value, restored on form reset. Defaults to the `value` attribute. */
  defaultValue = "";

  private segments: BkSegmentedItem[] = [];
  private placed = false;
  private observer = childrenObserver(this, () => this.requestUpdate());
  /** Finds the number of columns again in the next frame, after a change of a size. */
  private rows = new LayoutController(this, () => this.readColumns());
  /** The host and the segments, watched for their size. */
  private watched = new Set<Element>();

  private watch(el: Element) {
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
    if (!this.defaultValue) this.defaultValue = this.getAttribute("value") ?? this.value;
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["value", "disabled", "href"] });
    this.watch(this);
    this.requestUpdate();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
    for (const el of this.watched) unwatchSize(el, this.readSize);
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

  protected get control() {
    return this.renderRoot?.querySelector<HTMLElement>(".group") ?? null;
  }

  protected formValue() {
    return this.value || null;
  }

  protected resetValue() {
    this.value = this.defaultValue;
  }

  protected restoreValue(state: string) {
    this.value = state;
  }

  protected computeValidity() {
    return this.required && !this.selected
      ? { flags: { valueMissing: true } as ValidityStateFlags, message: translate(localeOf(this), "selectOption") }
      : { flags: {}, message: "" };
  }

  /**
   * The selected segment, if any. A radio segment with `value=""` is the choice for the empty value
   * (a "Default" choice). Links need a value.
   */
  get selected(): BkSegmentedItem | undefined {
    const empty = !this.value && this.linkMode;
    return empty ? undefined : this.segments.find((s) => s.value === this.value);
  }

  /** True when the segments are links (router-driven) rather than radios. */
  private get linkMode() {
    return this.segments.some((s) => !!s.href);
  }

  /** Focuses the selected segment, or the first enabled one. */
  focus(options?: FocusOptions) {
    (this.selected ?? this.segments.find((s) => !s.disabled))?.focus(options);
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.segments = [...(lightDom(this)?.children ?? [])].filter((el): el is BkSegmentedItem => el instanceof BkSegmentedItem);
    // Segments change size without the host (labels load, the row wraps): the thumb follows them.
    if (this.isConnected) {
      for (const el of this.watched) {
        if (el === this || this.segments.includes(el as BkSegmentedItem)) continue;
        unwatchSize(el, this.readSize);
        this.watched.delete(el);
      }
      for (const seg of this.segments) if (!this.watched.has(seg)) this.watch(seg);
    }
    // The host is the radiogroup, so the <bk-segmented-item> children are its radios and an outer
    // <label for> or aria-label names it natively. The visible label and hint live in the shadow
    // root, out of reach of aria-labelledby: mirror their text instead.
    const i = this.internals;
    i.role = this.linkMode ? "navigation" : "radiogroup";
    i.ariaLabel = this.label || null;
    i.ariaDescription = this.validationText || this.fieldHintText(this.hint) || null;
    i.ariaRequired = this.required ? "true" : null;
    i.ariaInvalid = this.invalid ? "true" : null;
    i.ariaDisabled = this.isDisabled ? "true" : null;
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    // The component mirrors the visible label/hint/error into the group's name and description above;
    // hide the copies so screen readers don't read them twice.
    for (const el of this.renderRoot.querySelectorAll(".label, .hint, .error")) el.setAttribute("aria-hidden", "true");
    const disabled = this.isDisabled;
    const selected = this.selected;
    const entry = selected && !selected.disabled ? selected : this.segments.find((s) => !s.disabled);
    const link = this.linkMode;
    for (const seg of this.segments) {
      // The segment shows the state on its inner box: the group writes no attributes on the app's elements.
      seg.checked = seg === selected;
      seg.setGroupState({ radio: !link, tabStop: !disabled && seg === entry, disabled });
    }
    // Segments render in the same frame; measure once they have. The first place comes with their first size.
    Promise.all(this.segments.map((s) => s.updateComplete)).then(() => {
      if (!this.isConnected) return;
      // Before the first paint, so the rows do not change after it.
      this.readColumns()();
      if (this.placed) this.readThumb()();
      this.revealSelected();
    });
  }

  private readSize = () => {
    if (this.columns) this.rows.request();
    return this.readThumb();
  };

  /** The segments stand in several rows when they do not fit in one. */
  private get columns() {
    return (this.block || this.wrap) && !this.nowrap;
  }

  /** The value that `nowrap` showed last: a later update does not scroll back to it. */
  private revealed?: string;

  /** `nowrap`: a new choice scrolls into the view. */
  private revealSelected() {
    if (!this.nowrap) { this.revealed = undefined; return; }
    const selected = this.selected;
    if (!selected || this.revealed === selected.value) return;
    this.revealed = selected.value;
    revealSoon(this, () => this.selected);
  }

  /**
   * The columns of segments that do not fit in one row. The widest segment gives the width of a column. Then the number
   * of columns is the smallest one with the same number of rows: 4 and 3 segments, not 6 and 1.
   */
  private readColumns() {
    const states = this.internals.states;
    const group = this.control;
    const one = () => { states.delete("rows"); };
    if (!group || !this.columns || this.segments.length < 2) return one;
    // A hidden control has no size: it keeps its columns until it shows.
    if (!group.offsetWidth) return () => {};
    const style = getComputedStyle(group);
    const px = (v: string) => parseFloat(v) || 0;
    const gap = px(style.columnGap);
    const room = px(style.width) - px(style.paddingLeft) - px(style.paddingRight) - px(style.borderLeftWidth) - px(style.borderRightWidth);
    const widths = this.segments.map((s) => (s.offsetWidth ? s.naturalWidth() : 0)).filter((w) => w > 0);
    const n = widths.length;
    if (!n || widths.reduce((sum, w) => sum + w, gap * (n - 1)) <= room + 0.05) return one;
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
  private readThumb = () => {
    const thumb = this.renderRoot?.querySelector<HTMLElement>(".thumb");
    // The thumb stands in the track, or in the row that scrolls in it (`nowrap`).
    const group = thumb?.parentElement;
    const seg = this.selected;
    if (!thumb || !group) return () => {};
    if (!seg || !seg.isConnected) return () => thumb.classList.remove("on");
    const g = group.getBoundingClientRect();
    const r = seg.getBoundingClientRect();
    if (!r.width) return () => {};
    // Transforms around us (a scaling animation, a zoomed preview) scale client rects, and not always
    // evenly (a tile's FLIP move scales width and height apart). The component places the thumb in
    // the group's own pixels, each axis by its own factor.
    const sx = g.width / group.offsetWidth || 1;
    const sy = g.height / group.offsetHeight || 1;
    // The browser paints a segment on whole pixels, but a transform between them. Equal columns are often a fraction wide.
    const snap = this.internals.states.has("rows") ? Math.round : (v: number) => v;
    const left = snap((r.left - g.left) / sx), right = snap((r.right - g.left) / sx);
    const translate = `${left - group.clientLeft + group.scrollLeft}px ${(r.top - g.top) / sy - group.clientTop}px`;
    return () => {
      thumb.style.translate = translate;
      thumb.style.width = `${right - left}px`;
      thumb.style.height = `${r.height / sy}px`;
      thumb.classList.add("on");
      if (this.placed) return;
      this.placed = true;
      // Animate moves from now on, not the first placement.
      requestAnimationFrame(() => thumb.classList.add("animate"));
    };
  };

  private segmentFrom(e: Event) {
    const seg = (e.target as Element | null)?.closest?.("bk-segmented-item");
    return seg instanceof BkSegmentedItem && seg.parentElement === this ? seg : null;
  }

  private pick(seg: BkSegmentedItem) {
    if (this.isDisabled || seg.disabled || seg.value === this.value) return;
    this.value = seg.value;
    emit(this, "input");
    emit(this, "change");
  }

  private onClick = (e: MouseEvent) => {
    if ((e.target as Element).matches?.("label")) return;
    const seg = this.segmentFrom(e);
    if (!seg || seg.disabled || this.isDisabled) {
      if (seg?.href) e.preventDefault();
      return;
    }
    if (seg.href) {
      // Let the browser (or a router) follow the link; a modified click opens elsewhere.
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      this.pick(seg);
      navigateClick(seg, e);
      return;
    }
    seg.focus();
    this.pick(seg);
  };

  private onKeydown = (e: KeyboardEvent) => {
    const seg = this.segmentFrom(e);
    if (!seg || this.isDisabled || this.linkMode) return;
    if (e.key === " ") {
      e.preventDefault();
      this.pick(seg);
      return;
    }
    const rtl = this.matches(":dir(rtl)");
    const dir = e.key === "ArrowDown" || e.key === (rtl ? "ArrowLeft" : "ArrowRight") ? 1
      : e.key === "ArrowUp" || e.key === (rtl ? "ArrowRight" : "ArrowLeft") ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const enabled = this.segments.filter((s) => !s.disabled);
    if (!enabled.length) return;
    const at = enabled.indexOf(seg);
    const target = enabled[(at + dir + enabled.length) % enabled.length];
    for (const s of this.segments) s.setGroupState({ radio: true, tabStop: s === target, disabled: false });
    target.focus();
    this.pick(target);
  };

  render() {
    const error = this.validationText;
    const row = html`<span class="thumb" part="thumb"></span>
        <slot></slot>`;
    return html`<div @click=${(e: Event) => (e.target as Element).matches?.("label") && this.focus()}>${fieldTemplate({
      label: this.label, hint: this.fieldHint(this.hint), error, required: this.required, requiredText: this.requiredText, optional: this.optional, optionalText: this.optionalText, labelFor: "control",
      control: html`<div class="group ${this.nowrap ? "bk-edges" : ""} ${this.invalid ? "has-error" : ""}" part="group" id="control">
        ${this.nowrap ? html`<div class="row bk-edges-viewport">${row}</div>${scrollEdges("inline")}` : row}
      </div>`,
    })}</div>`;
  }
}

define("bk-segmented", BkSegmented);

declare global {
  interface HTMLElementTagNameMap { "bk-segmented": BkSegmented; }
}
