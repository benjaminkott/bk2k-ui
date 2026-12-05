import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
class BkCalendarEvent extends LitElement {
  static properties = {
    start: {},
    end: {},
    tone: { reflect: true, useDefault: true },
    disabled: { type: Boolean, reflect: true }
  };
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
export {
  BkCalendarEvent
};
//# sourceMappingURL=bk-calendar-event.js.map
