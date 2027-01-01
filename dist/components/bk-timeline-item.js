import { dataChanged } from "../internal/same-data.js";
import { headingText } from "../internal/heading-text.js";
import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { formatDateTime, toDate } from "../format.js";
import { DATE_ONLY } from "../internal/intl.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "../icons/set/info.js";
class BkTimelineItem extends BkElement {
  static properties = {
    heading: {},
    description: {},
    time: { hasChanged: dataChanged },
    timeZone: { attribute: "time-zone" },
    tone: { reflect: true, useDefault: true },
    current: { type: Boolean, reflect: true },
    level: { type: Number }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  internals = this.attachInternals();
  /** The plain text of the heading: the text of the `heading` slot (also with markup), else the `heading` attribute. Read-only. */
  get headingText() {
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
  willUpdate(changed) {
    super.willUpdate(changed);
    this.internals.ariaCurrent = this.current ? "true" : null;
  }
  /** `time` in the page locale: a day for a date, a day and a time for a date-time. */
  formattedTime() {
    if (!toDate(this.time))
      return "";
    const locale = this.i18n.locale;
    return DATE_ONLY.test(this.time) ? formatDateTime(this.time, { locale, dateStyle: "medium", timeZone: "UTC" }) : formatDateTime(this.time, this.timeZone ? { locale, year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short", timeZone: this.timeZone } : { locale, dateStyle: "medium", timeStyle: "short" });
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
export {
  BkTimelineItem
};
//# sourceMappingURL=bk-timeline-item.js.map
