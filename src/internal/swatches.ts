import { css, html, unsafeCSS, type LitElement, type TemplateResult } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "../components/bk-swatch.js";

/*
 * A row of colours to choose one from: a radio group of swatch buttons (arrow keys move and pick).
 * Shared by <bk-swatch-group> (the control) and <bk-color-panel> (its row of swatches).
 */

/** A swatch: a CSS colour, or a colour with a name (the accessible name of its button). */
export type ColorSwatch = string | { color: string; label?: string };

/** One button of the row. An empty `color` stands for no colour and shows an empty swatch. */
export interface SwatchItem {
  color: string;
  label: string;
}

export interface SwatchRow {
  /** The element that renders the row: the focus follows the choice after its update. */
  host: LitElement;
  items: SwatchItem[];
  /** Index of the chosen item, or -1. */
  checked: number;
  disabled: boolean;
  /** Name of the group, or the id of the element that names it (`labelledby`). */
  label?: string;
  labelledby?: string;
  describedby?: string;
  required?: boolean;
  invalid?: boolean;
  shape?: "square" | "circle";
  pick: (index: number) => void;
}

/**
 * Styles of the row. `prefix` is the start of the component's tokens: `<prefix>-gap` is the space between the
 * swatches, `<prefix>-radius` the corner radius of a button. `--_bk-swatch-row-size` is the size of a button
 * (default --bk-space-6).
 */
export const swatchRowStyles = (prefix: string) => css`
  /* The swatch sits one step inside its button (room for the ring): the row comes out by that step, so the colours line up with the label. */
  .swatches { display: flex; flex-wrap: wrap; gap: var(${unsafeCSS(prefix)}-gap, var(--bk-space-1)); margin: calc(-1 * var(--bk-space-0)); }
  .swatch {
    display: grid; place-items: center; padding: 0; margin: 0; border: 0; background: none; font: inherit;
    inline-size: var(--_bk-swatch-row-size, var(--bk-space-6)); block-size: var(--_bk-swatch-row-size, var(--bk-space-6));
    border-radius: var(${unsafeCSS(prefix)}-radius, var(--bk-radius-sm));
    --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
  }
  .swatch.round { border-radius: var(--bk-radius-full); }
  .swatch bk-swatch { --bk-swatch-size-sm: calc(var(--_bk-swatch-row-size, var(--bk-space-6)) - 2 * var(--bk-space-0)); pointer-events: none; }
  .swatch[aria-checked="true"] bk-swatch { --bk-swatch-ring: var(--bk-text); --bk-swatch-ring-width: calc(2 * var(--bk-border-width)); }
  .swatch:disabled { cursor: not-allowed; }
  @media (forced-colors: active) {
    .swatch[aria-checked="true"] { outline: calc(2 * var(--bk-border-width)) solid Highlight; }
  }
`;

/** The radio group. One button is in the tab order: the chosen one, else the first. */
export function swatchRow(o: SwatchRow): TemplateResult {
  const n = o.items.length;
  const onKeydown = (e: KeyboardEvent, i: number) => {
    const rtl = o.host.matches(":dir(rtl)");
    const to = ({
      ArrowRight: i + (rtl ? -1 : 1), ArrowDown: i + 1, ArrowLeft: i + (rtl ? 1 : -1), ArrowUp: i - 1, Home: 0, End: n - 1,
    } as Record<string, number>)[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = (to + n) % n;
    o.pick(next);
    void o.host.updateComplete.then(() => o.host.renderRoot.querySelectorAll<HTMLElement>(".swatch")[next]?.focus());
  };
  return html`<div class="swatches" part="swatches" role="radiogroup" aria-label=${ifDefined(o.labelledby ? undefined : o.label)}
      aria-labelledby=${ifDefined(o.labelledby)} aria-describedby=${ifDefined(o.describedby)}
      aria-required=${ifDefined(o.required ? "true" : undefined)} aria-invalid=${ifDefined(o.invalid ? "true" : undefined)}>
    ${o.items.map((item, i) => {
      const focusable = o.checked >= 0 ? i === o.checked : i === 0;
      return html`<button type="button" class="swatch interactive ${o.shape === "circle" ? "round" : ""}" part="swatch" role="radio"
        aria-checked=${i === o.checked ? "true" : "false"} aria-label=${item.label} title=${item.label}
        tabindex=${focusable && !o.disabled ? "0" : "-1"} ?disabled=${o.disabled}
        @click=${() => o.pick(i)} @keydown=${(e: KeyboardEvent) => onKeydown(e, i)}>
        <bk-swatch size="sm" shape=${o.shape ?? "square"} color=${item.color} variant=${item.color ? "solid" : "dashed"}></bk-swatch></button>`;
    })}
  </div>`;
}
