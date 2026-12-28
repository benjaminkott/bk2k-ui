import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
class BkCalendarEvent extends LitElement {
  static properties = {
    start: {},
    end: {},
    tone: { reflect: true, useDefault: true },
    disabled: { type: Boolean, reflect: true },
    fixed: { type: Boolean, reflect: true }
  };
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
  /** A changed property (`start`, `end`, `tone`, `disabled`, `fixed`): the calendar draws the event again. */
  updated() {
    const calendar = this.parentElement;
    if (calendar?.localName === "bk-calendar-week" || calendar?.localName === "bk-calendar-month")
      calendar.requestUpdate();
  }
}
define("bk-calendar-event", BkCalendarEvent);
export {
  BkCalendarEvent
};
//# sourceMappingURL=bk-calendar-event.js.map
