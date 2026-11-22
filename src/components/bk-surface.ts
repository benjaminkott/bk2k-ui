import { LitElement, css, html, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import { space } from "../internal/space.js";

/**
 * The container primitive: a surface on one elevation layer. Everything that needs a background,
 * border, shadow and padding gets it from a container like this; content components draw none.
 *
 * ```html
 * <bk-surface layer="raised" padding="4"><bk-nav>…</bk-nav></bk-surface>
 * <bk-surface layer="sunken" padding="3" radius="md">…</bk-surface>
 * ```
 *
 * Layers follow the elevation model (--bk-layer-*-bg/-border/-shadow), so presets such as
 * applyElevation("flat") restyle every surface at once.
 *
 * `layered` makes the surface the base layer of its content, for a closed area such as a document
 * pane or a tool window: surfaces, fields and cards in it step up from its own colour, as they do
 * from the page (it sets --bk-level to 1 and becomes a scope root).
 *
 * `tone` tints the surface (soft background and tone border) for status blocks and notes. There
 * is no coloured bar on one edge: a surface shows its meaning with its whole border.
 *
 * `selected` marks the chosen one of several surfaces of the same rank (the active pane among
 * tiles): a firmer border and a soft ring. It is visual only: give the state to assistive
 * technology too (`aria-current`, or the name).
 *
 * @tag bk-surface
 * @slot - Content.
 * @cssprop --bk-surface-bg - Background (default from `layer`).
 * @cssprop --bk-surface-border - Border colour (default from `layer`; none for base/sunken).
 * @cssprop --bk-surface-shadow - Shadow (default from `layer`).
 * @cssprop --bk-surface-radius - Corner radius (default from `radius`: --bk-radius-lg).
 * @cssprop --bk-surface-padding - Inner padding (default from `padding`: --bk-space-4).
 * @cssprop --bk-surface-tone-bg - Tint over the background with `tone` (default --bk-{tone}-soft).
 * @cssprop --bk-surface-tone-border - Border colour with `tone` (default 22 % of --bk-{tone}-solid mixed into --bk-line).
 * @cssprop --bk-surface-selected-border - Border colour of a `selected` surface (default --bk-line-hover).
 * @cssprop --bk-surface-selected-ring - Ring around a `selected` surface, a box-shadow (default --bk-ring-focus).
 */
export class BkSurface extends LitElement {
  static properties = {
    layer: { reflect: true },
    padding: { reflect: true },
    radius: { reflect: true },
    bordered: { type: Boolean, reflect: true },
    tone: { reflect: true },
    layered: { type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true },
  };

  /** `raised` (default: cards, panels), `sunken` (wells), `base` (page), `sticky` (bars), `overlay`, `modal`. */
  declare layer: "base" | "sunken" | "sticky" | "raised" | "overlay" | "modal";
  /** Space step (`1`–`16`), `0` for none, or any CSS length. Default `4`. */
  declare padding: string;
  /** `none`, `sm`, `md`, `lg` (default), `xl`, `full`. */
  declare radius: "none" | "sm" | "md" | "lg" | "xl" | "full";
  /** Forces the layer border also on base/sunken surfaces. */
  declare bordered: boolean;
  /** The surface is the base layer of its content: what lies in it steps up from its colour. */
  declare layered: boolean;
  /** Marks the chosen surface among several of the same rank. */
  declare selected: boolean;
  /** Tints the surface: soft background and tone border. Unset (default): no tint. */
  declare tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention" | undefined;

  constructor() {
    super();
    this.layer = "raised";
    this.padding = "4";
    this.radius = "lg";
    this.bordered = false;
    this.layered = false;
    this.selected = false;
  }

  static styles = [base, css`
    :host {
      display: block; min-width: 0;
      --_bg: var(--bk-layer-raised-bg); --_bd: var(--bk-layer-raised-border); --_sh: var(--bk-layer-raised-shadow);
      background: var(--bk-surface-bg, var(--_bg)); color: var(--bk-text);
      border: var(--bk-border-width) solid var(--bk-surface-border, var(--_bd));
      box-shadow: var(--bk-surface-shadow, var(--_sh));
      border-radius: var(--bk-surface-radius, var(--_radius, var(--bk-radius-container, var(--bk-radius-lg))));
      padding: var(--bk-surface-padding, var(--_pad, var(--bk-space-4)));
    }
    :host([layer="base"]) { --_bg: var(--bk-layer-base-bg); --_bd: transparent; --_sh: none; }
    :host([layer="sunken"]) { --_bg: var(--bk-layer-sunken-bg); --_bd: transparent; --_sh: none; }
    :host([layer="sticky"]) { --_bg: var(--bk-layer-sticky-bg); --_bd: var(--bk-layer-sticky-border); --_sh: none; }
    :host([layer="overlay"]) { --_bg: var(--bk-layer-overlay-bg); --_bd: var(--bk-layer-overlay-border); --_sh: var(--bk-layer-overlay-shadow); }
    :host([layer="modal"]) { --_bg: var(--bk-layer-modal-bg); --_bd: var(--bk-layer-modal-border); --_sh: var(--bk-layer-modal-shadow); }
    :host([bordered]) { --_bd: var(--bk-layer-border); }
    /* One level up: the tokens re-derive on the host (scope root), so its own background is the new base. */
    :host([layered]) { --bk-level: 1; --_bg: var(--bk-layer-base-bg); }
    :host([tone="neutral"]) { --_soft: var(--bk-neutral-soft); --_solid: var(--bk-neutral-solid); }
    :host([tone="accent"]) { --_soft: var(--bk-accent-soft); --_solid: var(--bk-accent-solid); }
    :host([tone="info"]) { --_soft: var(--bk-info-soft); --_solid: var(--bk-info-solid); }
    :host([tone="success"]) { --_soft: var(--bk-success-soft); --_solid: var(--bk-success-solid); }
    :host([tone="warning"]) { --_soft: var(--bk-warning-soft); --_solid: var(--bk-warning-solid); }
    :host([tone="danger"]) { --_soft: var(--bk-danger-soft); --_solid: var(--bk-danger-solid); }
    :host([tone="attention"]) { --_soft: var(--bk-attention-soft); --_solid: var(--bk-attention-solid); }
    /* Tone: the tint lies over the layer background, so --bk-surface-bg stays the base. */
    :host([tone]) {
      background: linear-gradient(var(--bk-surface-tone-bg, var(--_soft)), var(--bk-surface-tone-bg, var(--_soft))), var(--bk-surface-bg, var(--_bg));
      border-color: var(--bk-surface-tone-border, color-mix(in oklab, var(--_solid) 22%, var(--bk-line)));
    }
    :host([selected]) {
      border-color: var(--bk-surface-selected-border, var(--bk-line-hover));
      box-shadow: var(--bk-surface-selected-ring, var(--bk-ring-focus)), var(--bk-surface-shadow, var(--_sh));
      transition: border-color var(--bk-duration-fast) var(--bk-ease), box-shadow var(--bk-duration-fast) var(--bk-ease);
    }
    :host([radius="none"]) { --_radius: 0; }
    :host([radius="sm"]) { --_radius: var(--bk-radius-sm); }
    :host([radius="md"]) { --_radius: var(--bk-radius-md); }
    :host([radius="xl"]) { --_radius: var(--bk-radius-xl); }
    :host([radius="full"]) { --_radius: var(--bk-radius-full); }
    @media (forced-colors: active) { :host { border-color: CanvasText; } :host([selected]) { border-color: Highlight; outline: var(--bk-border-width) solid Highlight; } }
    @media (prefers-reduced-motion: reduce) { :host { transition: none; } }
  `];

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("padding")) this.style.setProperty("--_pad", space(this.padding, "var(--bk-space-4)"));
    if (changed.has("layered") && (this.layered || changed.get("layered"))) this.toggleAttribute("data-bk-scope", this.layered);
  }

  render() {
    return html`<slot></slot>`;
  }
}

define("bk-surface", BkSurface);

declare global {
  interface HTMLElementTagNameMap { "bk-surface": BkSurface; }
}
