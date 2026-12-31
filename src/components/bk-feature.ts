import { headingText } from "../internal/heading-text.js";
import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { base, headingType } from "../internal/styles.js";
import "./bk-icon-tile.js";

/**
 * One feature of a product: an icon, a heading, a short text and an optional link. Put a row of
 * three or four in a `<bk-grid>`, or stack them in a column.
 *
 * ```html
 * <bk-grid min="sm">
 *   <bk-feature icon="bolt" heading="Fast by default">
 *     Pages load in under a second, also on a slow network.
 *     <bk-link slot="actions" href="/performance">Learn more</bk-link>
 *   </bk-feature>
 * </bk-grid>
 * ```
 *
 * `icon` draws a neutral `<bk-icon-tile>`. The `media` slot contains a visual of your own instead (a
 * picture, an illustration). All features of a row use the same tile: a tone has a meaning,
 * and is not for variety (see "Look of an app" in BUILDING.md).
 *
 * The feature renders a real heading (`heading`, level from `level`, default 3), so the outline of
 * the page includes it. For rich markup, put inline content in the `heading` slot. The feature keeps
 * the heading role.
 *
 * It is content and has no surface. Put it in a `<bk-card>` when it needs a frame.
 *
 * Points in an order (the steps of a process, the numbered points of a problem) are a list. Set `role="list"` on the layout around
 * the features and `role="listitem"` on each feature (or on the `<bk-card>` around it). Assistive technology
 * then announces the number of the points and the position of each point ("2 of 3"). Draw the visible number in the
 * `media` slot and hide it from assistive technology (`aria-hidden="true"`), because the list gives the position.
 *
 * ```html
 * <bk-grid role="list" min="md">
 *   <bk-feature role="listitem" heading="Three documents">
 *     <bk-text slot="media" variant="h2" muted aria-hidden="true">01</bk-text>
 *     Finance needs the shipment, the invoice and the proof of delivery.
 *   </bk-feature>
 * </bk-grid>
 * ```
 *
 * In a column (a `<bk-stack>`), each feature after the first one adds `--bk-feature-spacing` above it. The space
 * between two features is then clearly larger than the space in one feature, so each feature is one visible item. A
 * `<bk-grid>` uses only its gap, and the features of a row stay on one line.
 *
 * @slot media - A visual of your own, instead of the icon tile.
 * @slot heading - Inline content of the heading, instead of the `heading` attribute.
 * @slot - The text.
 * @slot actions - A link or a button under the text (a `<bk-link>` "Learn more").
 * @csspart media - Wrapper of the icon tile or of the `media` slot.
 * @csspart icon - The icon tile.
 * @csspart heading - The heading.
 * @csspart body - Wrapper of the text.
 * @csspart actions - Wrapper of the actions.
 * @cssprop --bk-feature-gap - Space between the media, the heading, the text and the actions (default --bk-space-3).
 * @cssprop --bk-feature-spacing - Space above a feature after another item in a column, on top of the gap of the column (default --bk-space-4). A `<bk-grid>` ignores it.
 * @cssprop --bk-feature-actions-gap - Space between two actions (default --bk-space-cluster).
 * @cssprop --bk-feature-icon-size - Size of the icon tile (default --bk-control-lg).
 * @cssprop --bk-feature-fg - Text colour (default --bk-text). The heading uses --bk-text-heading where the app sets it.
 * @cssprop --bk-feature-heading-font-size - Size of the heading (default --bk-type-lead).
 * @cssprop --bk-feature-heading-font-weight - Weight of the heading (default --bk-weight-heading, else --bk-weight-semibold).
 * @cssprop --bk-feature-body-fg - Colour of the text (default --bk-text-muted).
 * @cssprop --bk-feature-body-font-size - Size of the text (default --bk-type-body).
 * @cssprop --bk-feature-measure - Maximum width of the text (default --bk-measure-prose: a feature in a wide column has a line length that is comfortable to read).
 *
 * @tag bk-feature
 * @a11y The heading is a `heading` of `level` (default 3), also with rich markup in the `heading` slot. The icon tile is decorative. Numbered points are a list: `role="list"` on the layout, `role="listitem"` on each feature.
 */
export class BkFeature extends BkElement {
  static properties = {
    heading: {},
    level: { type: Number },
    icon: {},
  };

  /** Plain-text heading (the `heading` slot takes rich inline content instead). */
  declare heading: string;
  /** Heading level for the outline of the page (default 3: a feature is under the heading of a section). */
  declare level: 1 | 2 | 3 | 4 | 5 | 6;
  /** Icon name: a neutral icon tile above the heading. The `media` slot replaces it. */
  declare icon: string | undefined;

  private slots = new SlotController(this);

  /** The plain text of the heading: the text of the `heading` slot (also with markup), else the `heading` attribute. Read-only. */
  get headingText(): string {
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

declare global {
  interface HTMLElementTagNameMap { "bk-feature": BkFeature; }
}
