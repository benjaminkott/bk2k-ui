import { dataChanged } from "../internal/same-data.js";
import { headingText } from "../internal/heading-text.js";
import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { formatDateTime, toDate } from "../format.js";
import { DATE_ONLY } from "../internal/intl.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/info.js";
// end of icons

export type TimelineTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";

/**
 * One event of a `<bk-timeline>`: a marker on the line, a title with the time at its end, a
 * description and any content below (a card, a quote, buttons).
 *
 * ```html
 * <bk-timeline-item tone="success" current heading="Revision 3 published" time="2026-11-14T09:30">
 *   <bk-avatar slot="marker" name="Ada Lindholm" size="xs" decorative></bk-avatar>
 *   Three files changed.
 * </bk-timeline-item>
 * ```
 *
 * The time stays at the end of the line of the title, and a long title wraps. When the item has no room for
 * --bk-timeline-title-min beside the time, the time goes under the title. All items of a timeline have the same
 * width, so they all keep the time in the same place.
 *
 * `time` is an ISO date or date-time. The element shows it in the page locale (`Intl`) in a `<time>`
 * element. The `end` slot replaces it, for example with a `<bk-time-relative>`. The marker is a dot in
 * the colour of `tone`. The `marker` slot replaces it with an avatar, an icon or an icon tile
 * (make them the size of --bk-timeline-marker-size so the line stays straight). `current` marks
 * the item that is live now: the dot has a halo and the item has `aria-current`.
 *
 * `time-zone` (an IANA zone such as `Europe/Berlin`) shows a date-time in that zone, with its name
 * ("CET"). A date without a time stays a calendar day.
 *
 * For a card per event, leave out `heading`, `description` and `time`, and put a `<bk-card>` in the
 * default slot. The card then starts at the top of the marker. The card of the `current`
 * item uses the colour of the tone as its border (--bk-timeline-card-border).
 *
 * ```html
 * <bk-timeline-item tone="success" current>
 *   <bk-card heading="Revision 3">Sharpen the headline</bk-card>
 * </bk-timeline-item>
 * ```
 *
 * @slot - Content below the title and description.
 * @slot heading - Rich title instead of `heading`.
 * @slot description - Rich secondary line instead of `description`.
 * @slot end - Trailing meta instead of the formatted `time`.
 * @slot marker - Marker instead of the dot.
 * @csspart base - The item.
 * @csspart marker - The marker wrapper.
 * @csspart line - The line to the next item.
 * @csspart title - The title.
 * @csspart description - The secondary line.
 * @csspart end - The trailing wrapper (time or `end` slot).
 * @csspart body - The wrapper of the default slot.
 * @cssprop --bk-timeline-marker-size - Width of the marker column and height of the title row (default --bk-icon-lg; compact: --bk-icon-md).
 * @cssprop --bk-timeline-dot-size - Diameter of the dot (default --bk-space-2-5; compact: --bk-space-2).
 * @cssprop --bk-timeline-dot-color - Dot colour, overriding `tone`.
 * @cssprop --bk-timeline-{tone} - Dot colour per tone (neutral: --bk-line-strong, others: --bk-X-solid).
 * @cssprop --bk-timeline-halo - Halo around the dot of the `current` item (default --bk-space-1 wide, the soft tint of the tone).
 * @cssprop --bk-timeline-gap - Space between the marker and the text (default --bk-space-3).
 * @cssprop --bk-timeline-spacing - Space to the next item (default --bk-space-flow).
 * @cssprop --bk-timeline-body-gap - Space above the content of the default slot, below a title (default --bk-space-2).
 * @cssprop --bk-timeline-card-border - Border colour of a `<bk-card>` in the `current` item (default the dot colour).
 * @cssprop --bk-timeline-line-color - Colour of the connecting line (default --bk-line).
 * @cssprop --bk-timeline-line-width - Thickness of the connecting line (default --bk-indicator-width).
 * @cssprop --bk-timeline-line-gap - Space between the line and the markers (default --bk-space-1).
 * @cssprop --bk-timeline-title-min - Minimum width of the title beside the time. A narrower item puts the time under the title (default --bk-width-xs).
 * @cssprop --bk-timeline-title-fg - Title colour (default --bk-text).
 * @cssprop --bk-timeline-title-size - Title size (default --bk-type-body; compact: --bk-type-small).
 * @cssprop --bk-timeline-title-weight - Title weight (default --bk-weight-medium).
 * @cssprop --bk-timeline-description-fg - Description colour (default --bk-text-muted).
 * @cssprop --bk-timeline-description-size - Description and time size (default --bk-type-small).
 *
 * @tag bk-timeline-item
 */
export class BkTimelineItem extends BkElement {
  static properties = {
    heading: {},
    description: {},
    time: { hasChanged: dataChanged },
    timeZone: { attribute: "time-zone" },
    tone: { reflect: true, useDefault: true },
    current: { type: Boolean, reflect: true },
    level: { type: Number },
  };

  /** The title (for rich markup, use the `heading` slot). */
  declare heading: string;
  /** Secondary line under the title. */
  declare description: string;
  /** ISO date or date-time of the event, shown in the page locale. */
  declare time: string;
  /** IANA time zone for the date-time (`Europe/Berlin`, `UTC`). Default: the zone of the browser. */
  declare timeZone: string | undefined;
  /** Colour of the dot: `neutral` (default), `accent`, `info`, `success`, `warning`, `danger`, `attention`. */
  declare tone: TimelineTone;
  /** Marks the item that is live or current now. */
  declare current: boolean;
  /** Makes the title a heading of this level. Unset: plain text. */
  declare level: 1 | 2 | 3 | 4 | 5 | 6 | undefined;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  private internals = this.attachInternals();

  /** The plain text of the heading: the text of the `heading` slot (also with markup), else the `heading` attribute. Read-only. */
  get headingText(): string {
    return headingText(this);
  }

  constructor() {
    super();
    this.heading = "";
    this.description = "";
    this.time = "";
    this.tone = "neutral";
    this.current = false;
  }

  static styles = [base, css`
    :host {
      display: block;
      --_bk-timeline-item-m: var(--bk-timeline-marker-size, var(--_bk-tl-m, var(--bk-icon-lg)));
      --_bk-timeline-item-dot: var(--bk-timeline-dot-size, var(--_bk-tl-dot, var(--bk-space-2-5)));
      --_bk-timeline-item-c: var(--bk-timeline-dot-color, var(--bk-timeline-neutral, var(--bk-line-strong)));
      --_bk-timeline-item-soft: var(--bk-neutral-soft);
    }
    :host([tone="accent"]), :host([current]:is([tone="neutral"], :not([tone]))) { --_bk-timeline-item-c: var(--bk-timeline-dot-color, var(--bk-timeline-accent, var(--bk-accent-solid))); --_bk-timeline-item-soft: var(--bk-accent-soft); }
    :host([tone="info"]) { --_bk-timeline-item-c: var(--bk-timeline-dot-color, var(--bk-timeline-info, var(--bk-info-solid))); --_bk-timeline-item-soft: var(--bk-info-soft); }
    :host([tone="success"]) { --_bk-timeline-item-c: var(--bk-timeline-dot-color, var(--bk-timeline-success, var(--bk-success-solid))); --_bk-timeline-item-soft: var(--bk-success-soft); }
    :host([tone="warning"]) { --_bk-timeline-item-c: var(--bk-timeline-dot-color, var(--bk-timeline-warning, var(--bk-warning-solid))); --_bk-timeline-item-soft: var(--bk-warning-soft); }
    :host([tone="danger"]) { --_bk-timeline-item-c: var(--bk-timeline-dot-color, var(--bk-timeline-danger, var(--bk-danger-solid))); --_bk-timeline-item-soft: var(--bk-danger-soft); }
    :host([tone="attention"]) { --_bk-timeline-item-c: var(--bk-timeline-dot-color, var(--bk-timeline-attention, var(--bk-attention-solid))); --_bk-timeline-item-soft: var(--bk-attention-soft); }

    .item { display: flex; gap: var(--bk-timeline-gap, var(--bk-space-3)); }
    .rail { flex: none; display: flex; flex-direction: column; align-items: center; min-inline-size: var(--_bk-timeline-item-m); }
    .marker { flex: none; display: grid; place-items: center; min-block-size: var(--_bk-timeline-item-m); min-inline-size: var(--_bk-timeline-item-m); }
    .dot {
      inline-size: var(--_bk-timeline-item-dot); block-size: var(--_bk-timeline-item-dot);
      border-radius: var(--bk-radius-full); background: var(--_bk-timeline-item-c);
    }
    :host([current]) .dot { box-shadow: var(--bk-timeline-halo, 0 0 0 var(--bk-space-1) var(--_bk-timeline-item-soft)); }
    .line {
      flex: 1 1 auto; inline-size: var(--bk-timeline-line-width, var(--bk-indicator-width)); min-block-size: var(--_bk-tl-line-min, var(--bk-space-2));
      margin-block: var(--bk-timeline-line-gap, var(--bk-space-1)); border-radius: var(--bk-radius-full);
      background: var(--bk-timeline-line-color, var(--bk-line));
    }
    :host(:last-child) .line { display: none; }

    .main { display: block; flex: 1 1 auto; min-inline-size: 0; padding-block-end: var(--bk-timeline-spacing, var(--_bk-tl-sp, var(--bk-space-flow))); }
    :host(:last-child) .main { padding-block-end: 0; }
    .head { display: flex; flex-wrap: var(--_bk-tl-wrap, wrap); align-items: center; column-gap: var(--bk-space-inline); min-block-size: var(--_bk-timeline-item-m); }
    /*
     * The title has a basis of 0 and a minimum width. So the line of the title breaks only when the item is narrower than
     * the minimum width plus the time, and then it breaks for each item of the timeline, not only for a long title.
     */
    .title {
      flex: 1 1 0; min-inline-size: min(100%, var(--bk-timeline-title-min, var(--bk-width-xs))); overflow-wrap: anywhere;
      color: var(--bk-timeline-title-fg, var(--bk-text)); font-size: var(--bk-timeline-title-size, var(--_bk-tl-title, var(--bk-type-body)));
      font-weight: var(--bk-timeline-title-weight, var(--bk-weight-medium)); line-height: var(--bk-line-height-heading);
    }
    .end {
      flex: none; display: inline-flex; align-items: center; gap: var(--bk-space-cluster);
      color: var(--bk-timeline-description-fg, var(--bk-text-muted)); font-size: var(--bk-timeline-description-size, var(--bk-type-small));
      font-variant-numeric: tabular-nums;
    }
    .desc {
      display: block; color: var(--bk-timeline-description-fg, var(--bk-text-muted));
      font-size: var(--bk-timeline-description-size, var(--bk-type-small)); line-height: var(--bk-line-height-body);
    }
    .body { display: block; margin-block-start: var(--bk-timeline-body-gap, var(--bk-space-2)); }
    /* Without a title the content (a card) starts at the top of the marker. */
    .body.alone { margin-block-start: 0; }
    :host([current]) ::slotted(bk-card) { --bk-card-border: var(--bk-timeline-card-border, var(--_bk-timeline-item-c)); }

    @media (forced-colors: active) {
      .dot { background: CanvasText; }
      :host([current]) .dot { background: Highlight; }
      .line { background: CanvasText; }
    }
  `];

  connectedCallback() {
    super.connectedCallback();
    this.internals.role = this.parentElement?.localName === "bk-timeline" ? "listitem" : null;
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    this.internals.ariaCurrent = this.current ? "true" : null;
  }

  /** `time` in the page locale: a day for a date, a day and a time for a date-time. */
  private formattedTime() {
    if (!toDate(this.time)) return "";
    const locale = this.i18n.locale;
    return DATE_ONLY.test(this.time)
      ? formatDateTime(this.time, { locale, dateStyle: "medium", timeZone: "UTC" })
      : formatDateTime(this.time, this.timeZone
        ? { locale, year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short", timeZone: this.timeZone }
        : { locale, dateStyle: "medium", timeStyle: "short" });
  }

  render() {
    const time = this.formattedTime();
    const hasEnd = !!time || this.slots.has("end");
    const hasDesc = !!this.description || this.slots.has("description");
    const hasHead = !!this.heading || this.slots.has("heading") || hasEnd;
    return html`<div class="item" part="base">
      <span class="rail"><span class="marker" part="marker"><slot name="marker"><span class="dot"></span></slot></span><span class="line" part="line"></span></span>
      <span class="main">
        <span class="head" ?hidden=${!hasHead}>
          <span class="title" part="title" role=${this.level ? "heading" : nothing} aria-level=${this.level || nothing}><slot name="heading">${this.heading}</slot></span>
          <span class="end" part="end" ?hidden=${!hasEnd}><slot name="end">${time ? html`<time datetime=${this.time}>${time}</time>` : nothing}</slot></span>
        </span>
        <span class="desc" part="description" ?hidden=${!hasDesc}><slot name="description">${this.description}</slot></span>
        <span class="body ${hasHead || hasDesc ? "" : "alone"}" part="body" ?hidden=${!this.slots.has()}><slot></slot></span>
      </span>
    </div>`;
  }
}

define("bk-timeline-item", BkTimelineItem);

declare global {
  interface HTMLElementTagNameMap { "bk-timeline-item": BkTimelineItem; }
}
