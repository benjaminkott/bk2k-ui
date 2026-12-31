import { LitElement, css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";

/**
 * One event of a `<bk-calendar-week>` or a `<bk-calendar-month>`: a block in the time grid or a bar in the month, from
 * `start` to `end`. The text is the title.
 *
 * ```html
 * <bk-calendar-event start="2026-11-24T09:00" end="2026-11-24T09:30" tone="accent">Standup</bk-calendar-event>
 * ```
 *
 * The element is data: it shows nothing itself. The calendar reads `start`, `end`, `tone` and the text, and draws the event.
 * `start` and `end` are local times, `yyyy-mm-ddThh:mm`. An event that runs past midnight shows in each day that it covers.
 * The month view also takes whole days: `start="2026-11-25" end="2026-11-27"` (`end` is the last day). The week view
 * shows only events with a time.
 *
 * Move: in a calendar with `movable` the user drags the event to another day or time. `fixed` keeps the event at its
 * time. A `disabled` event does not move either. The calendar draws again when the app sets `start` or `end`.
 *
 * @slot - The title (text).
 * @tag bk-calendar-event
 */
export class BkCalendarEvent extends BkElement {
  static properties = {
    start: {},
    end: {},
    tone: { reflect: true, useDefault: true },
    disabled: { type: Boolean, reflect: true },
    fixed: { type: Boolean, reflect: true },
  };

  /** Start, `yyyy-mm-ddThh:mm` (local time), or a day `yyyy-mm-dd` for a whole-day event in the month view. */
  declare start: string;
  /** End, `yyyy-mm-ddThh:mm` (local time), or the last day `yyyy-mm-dd` of a whole-day event in the month view. */
  declare end: string;
  /** Meaning of the block: `neutral`, `accent` (default), `info`, `success`, `warning`, `danger` or `attention`. */
  declare tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
  /** The block shows, but a click or Enter on it does nothing. */
  declare disabled: boolean;
  /** In a `movable` calendar, the user cannot move this event. */
  declare fixed: boolean;

  constructor() {
    super();
    this.start = "";
    this.end = "";
    this.tone = "accent";
    this.disabled = false;
    this.fixed = false;
  }

  static styles = css`:host { display: none; }`;

  render() {
    return html``;
  }

  private drawn = false;

  /** A changed property (`start`, `end`, `tone`, `disabled`, `fixed`): the calendar draws the event again. */
  protected updated() {
    // The calendar read this event already: it renders before its children, and it watches for new ones.
    if (!this.drawn) { this.drawn = true; return; }
    const calendar = this.parentElement;
    if (calendar?.localName === "bk-calendar-week" || calendar?.localName === "bk-calendar-month") (calendar as LitElement).requestUpdate();
  }
}


define("bk-calendar-event", BkCalendarEvent);

declare global {
  interface HTMLElementTagNameMap { "bk-calendar-event": BkCalendarEvent; }
}
