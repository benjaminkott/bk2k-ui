import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";

/**
 * One event of a `<bk-calendar-week>`: a block in the time grid from `start` to `end`. The text is the title.
 *
 * ```html
 * <bk-calendar-event start="2026-11-24T09:00" end="2026-11-24T09:30" tone="accent">Standup</bk-calendar-event>
 * ```
 *
 * The element is data: it shows nothing itself. The week reads `start`, `end`, `tone` and the text, and draws the block.
 * `start` and `end` are local times, `yyyy-mm-ddThh:mm`. An event that runs past midnight shows in each day that it covers.
 *
 * @slot - The title (text).
 * @tag bk-calendar-event
 */
export class BkCalendarEvent extends LitElement {
  static properties = {
    start: {},
    end: {},
    tone: { reflect: true, useDefault: true },
    disabled: { type: Boolean, reflect: true },
  };

  /** Start, `yyyy-mm-ddThh:mm` (local time). */
  declare start: string;
  /** End, `yyyy-mm-ddThh:mm` (local time). */
  declare end: string;
  /** Meaning of the block: `neutral`, `accent` (default), `info`, `success`, `warning`, `danger` or `attention`. */
  declare tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
  /** The block shows, but a click or Enter on it does nothing. */
  declare disabled: boolean;

  constructor() {
    super();
    this.start = "";
    this.end = "";
    this.tone = "accent";
    this.disabled = false;
  }

  static styles = css`:host { display: none; }`;

  render() {
    return html``;
  }
}


define("bk-calendar-event", BkCalendarEvent);

declare global {
  interface HTMLElementTagNameMap { "bk-calendar-event": BkCalendarEvent; }
}
