import { headingText } from "../internal/heading-text.js";
import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { base, headingType } from "../internal/styles.js";
import "./bk-icon-tile.js";
class BkFeature extends BkElement {
  static properties = {
    heading: {},
    level: { type: Number },
    icon: {}
  };
  slots = new SlotController(this);
  /** The plain text of the heading: the text of the `heading` slot (also with markup), else the `heading` attribute. Read-only. */
  get headingText() {
    return headingText(this);
  }
  constructor() {
    super();
    this.heading = "";
    this.level = 3;
  }
  static styles = [base, css`
    :host { display: block; min-width: 0; color: var(--bk-feature-fg, var(--bk-text)); }
    /* A list of features: the next feature stands off from the one before it. bk-grid sets the margin of its items to 0. */
    :host(:not(:first-child)) { margin-block-start: var(--bk-feature-spacing, var(--bk-space-4)); }
    .feature { display: flex; flex-direction: column; align-items: flex-start; gap: var(--bk-feature-gap, var(--bk-space-3)); min-width: 0; }
    .media { display: flex; max-inline-size: 100%; }
    .media ::slotted(img) { display: block; max-inline-size: 100%; block-size: auto; }
    .icon { --bk-icon-tile-size: var(--bk-feature-icon-size, var(--bk-control-lg)); }
    .heading {
      margin: 0; max-inline-size: 100%; overflow-wrap: break-word; ${headingType}
      font-size: var(--bk-feature-heading-font-size, var(--bk-type-lead));
      font-weight: var(--bk-feature-heading-font-weight, var(--bk-weight-heading, var(--bk-weight-semibold)));
      line-height: var(--bk-line-height-heading); text-wrap: balance;
    }
    .body {
      max-inline-size: var(--bk-feature-measure, var(--bk-measure-prose)); text-wrap: pretty;
      color: var(--bk-feature-body-fg, var(--bk-text-muted));
      font-size: var(--bk-feature-body-font-size, var(--bk-type-body)); line-height: var(--bk-line-height-body);
    }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-feature-actions-gap, var(--bk-space-cluster)); }
  `];
  render() {
    const s = this.slots;
    const media = !!this.icon || s.has("media");
    const heading = !!this.heading || s.has("heading");
    return html`<div class="feature">
      <div class="media" part="media" ?hidden=${!media}><slot name="media">${this.icon ? html`<bk-icon-tile class="icon" part="icon" icon=${this.icon} size="lg"></bk-icon-tile>` : nothing}</slot></div>
      <div class="heading" part="heading" role="heading" aria-level=${this.level} ?hidden=${!heading}><slot name="heading">${this.heading}</slot></div>
      <div class="body" part="body" ?hidden=${!s.has("")}><slot></slot></div>
      <div class="actions" part="actions" ?hidden=${!s.has("actions")}><slot name="actions"></slot></div>
    </div>`;
  }
}
define("bk-feature", BkFeature);
export {
  BkFeature
};
//# sourceMappingURL=bk-feature.js.map
