import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base, containerContent } from "../internal/styles.js";
class BkSurface extends BkElement {
  static properties = {
    layer: { reflect: true, useDefault: true },
    padding: { reflect: true, useDefault: true },
    radius: { reflect: true, useDefault: true },
    bordered: { type: Boolean, reflect: true },
    tone: { reflect: true },
    layered: { type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true }
  };
  /** The state `bk-scope` of a layered surface. */
  internals = this.attachInternals();
  constructor() {
    super();
    this.layer = "raised";
    this.padding = "md";
    this.radius = "lg";
    this.bordered = false;
    this.layered = false;
    this.selected = false;
  }
  static styles = [base, containerContent, css`
    :host {
      display: block; min-width: 0; --_bk-table-container-edge: 0px;
      --_bk-surface-bg: var(--bk-layer-raised-bg); --_bk-surface-bd: var(--bk-layer-raised-border); --_bk-surface-sh: var(--bk-layer-raised-shadow);
      background: var(--bk-surface-bg, var(--_bk-surface-bg)); color: var(--bk-text);
      --bk-ground: var(--bk-surface-bg, var(--_bk-surface-bg)); --bk-ground-tint: transparent;
      border: var(--bk-border-width) solid var(--bk-surface-border, var(--_bk-surface-bd));
      box-shadow: var(--bk-surface-shadow, var(--_bk-surface-sh));
      /* The default radius and padding come from here, not from the parent: a private variable inherits into a nested surface. */
      --_bk-surface-radius: var(--bk-radius-container, var(--bk-radius-lg));
      border-radius: var(--bk-surface-radius, var(--_bk-surface-radius));
      --_bk-surface-pad: var(--bk-padding-container, var(--bk-space-4));
      padding: var(--bk-surface-padding, var(--_bk-surface-pad));
    }
    :host([padding="none"]) { --_bk-surface-pad: 0px; }
    /* An accordion at an edge: the border of the surface is its outer line. A second line beside it would cross the corners. */
    :host([padding="none"]) ::slotted(bk-accordion:not([variant="plain"])) { --_bk-accordion-inset-inline: var(--bk-accordion-inset, var(--bk-space-1)); }
    :host([padding="none"]) ::slotted(bk-accordion:first-child) { --_bk-accordion-edge-start: 0px; }
    :host([padding="none"]) ::slotted(bk-accordion:last-child) { --_bk-accordion-edge-end: 0px; }
    :host([padding="sm"]) { --_bk-surface-pad: var(--bk-surface-padding-sm, var(--bk-space-3)); }
    :host([padding="lg"]) { --_bk-surface-pad: var(--bk-surface-padding-lg, var(--bk-space-6)); }
    :host([layer="base"]) { --_bk-surface-bg: var(--bk-layer-base-bg); --_bk-surface-bd: transparent; --_bk-surface-sh: none; }
    :host([layer="sunken"]) { --_bk-surface-bg: var(--bk-layer-sunken-bg); --_bk-surface-bd: transparent; --_bk-surface-sh: none; }
    :host([layer="sticky"]) { --_bk-surface-bg: var(--bk-layer-sticky-bg); --_bk-surface-bd: var(--bk-layer-sticky-border); --_bk-surface-sh: none; }
    :host([layer="overlay"]) { --_bk-surface-bg: var(--bk-layer-overlay-bg); --_bk-surface-bd: var(--bk-layer-overlay-border); --_bk-surface-sh: var(--bk-layer-overlay-shadow); }
    :host([layer="modal"]) { --_bk-surface-bg: var(--bk-layer-modal-bg); --_bk-surface-bd: var(--bk-layer-modal-border); --_bk-surface-sh: var(--bk-layer-modal-shadow); }
    :host([bordered]) { --_bk-surface-bd: var(--bk-layer-border); }
    /* One level up: the tokens re-derive on the host (scope root), so its own background is the new base. */
    :host([layered]) { --bk-level: 1; --_bk-surface-bg: var(--bk-layer-base-bg); }
    :host([tone="neutral"]) { --_bk-surface-soft: var(--bk-neutral-soft); --_bk-surface-solid: var(--bk-neutral-solid); }
    :host([tone="accent"]) { --_bk-surface-soft: var(--bk-accent-soft); --_bk-surface-solid: var(--bk-accent-solid); }
    :host([tone="info"]) { --_bk-surface-soft: var(--bk-info-soft); --_bk-surface-solid: var(--bk-info-solid); }
    :host([tone="success"]) { --_bk-surface-soft: var(--bk-success-soft); --_bk-surface-solid: var(--bk-success-solid); }
    :host([tone="warning"]) { --_bk-surface-soft: var(--bk-warning-soft); --_bk-surface-solid: var(--bk-warning-solid); }
    :host([tone="danger"]) { --_bk-surface-soft: var(--bk-danger-soft); --_bk-surface-solid: var(--bk-danger-solid); }
    :host([tone="attention"]) { --_bk-surface-soft: var(--bk-attention-soft); --_bk-surface-solid: var(--bk-attention-solid); }
    /* Tone: the tint lies over the layer background, so --bk-surface-bg stays the base. */
    :host([tone]) {
      background: linear-gradient(var(--bk-surface-tone-bg, var(--_bk-surface-soft)), var(--bk-surface-tone-bg, var(--_bk-surface-soft))), var(--bk-surface-bg, var(--_bk-surface-bg));
      border-color: var(--bk-surface-tone-border, color-mix(in oklab, var(--_bk-surface-solid) 22%, var(--bk-line)));
    }
    :host([selected]) {
      border-color: var(--bk-surface-selected-border, var(--bk-line-hover));
      box-shadow: var(--bk-surface-selected-ring, var(--bk-ring-focus)), var(--bk-surface-shadow, var(--_bk-surface-sh));
      transition: border-color var(--bk-duration-fast) var(--bk-ease), box-shadow var(--bk-duration-fast) var(--bk-ease);
    }
    :host([radius="none"]) { --_bk-surface-radius: 0; }
    :host([radius="sm"]) { --_bk-surface-radius: var(--bk-radius-sm); }
    :host([radius="md"]) { --_bk-surface-radius: var(--bk-radius-md); }
    :host([radius="xl"]) { --_bk-surface-radius: var(--bk-radius-xl); }
    :host([radius="full"]) { --_bk-surface-radius: var(--bk-radius-full); }
    @media (forced-colors: active) { :host { border-color: CanvasText; } :host([selected]) { border-color: Highlight; outline: var(--bk-border-width) solid Highlight; } }
    @media (prefers-reduced-motion: reduce) { :host { transition: none; } }
  `];
  willUpdate(changed) {
    if (changed.has("layered"))
      this.layered ? this.internals.states.add("bk-scope") : this.internals.states.delete("bk-scope");
  }
  render() {
    return html`<slot></slot>`;
  }
}
define("bk-surface", BkSurface);
export {
  BkSurface
};
//# sourceMappingURL=bk-surface.js.map
