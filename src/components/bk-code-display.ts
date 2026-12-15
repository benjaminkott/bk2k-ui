import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { LateLoad } from "../internal/late.js";
import { base, srOnly } from "../internal/styles.js";
import { lateParts } from "#bk/internal/late/bk-code-display.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-code-display.js";
import "#bk/i18n/parts/de/components/bk-code-display.js";
import "#bk/i18n/parts/load/components/bk-code-display.js";
// end of texts

/** The copy button, in use with `copyable`. */
const copyParts = new LateLoad(lateParts, "bk-button-copy");

/**
 * A short code to read: a pairing code that the user compares with the code on the display of a device, a code
 * to type on another device, a support PIN. The characters are large, in a monospace font, and in groups.
 * For a code that the user types, use `<bk-input-code>`.
 *
 * ```html
 * <bk-code-display value="123456" label="Pairing code"></bk-code-display>
 * <bk-code-display value="WDJBMJHT" group="4" variant="boxes" size="lg" copyable></bk-code-display>
 * ```
 *
 * - `value` is the code without separators. The element removes white space from it.
 * - `group` is the number of characters in each group (default 3, `0` shows no groups). A gap separates the groups.
 *   The gap is not a character: a selection and a copy contain the code only.
 * - `variant="plain"` (default) shows the characters as text. `variant="boxes"` shows one box for each character,
 *   as `<bk-input-code>` does.
 * - `size="sm|md|lg"` sets the text size (default `md`). Use `lg` on a touch screen that the user reads from a distance.
 * - `copyable` adds a `<bk-button-copy>` that copies the code without the gaps.
 * - The code reads from left to right, also in a right to left page.
 *
 * i18n keys: `copyItem` (name of the copy button with a `label`: "Copy Pairing code").
 *
 * @csspart code - The characters, in their groups.
 * @csspart group - One group of characters.
 * @csspart char - One character (the box with `variant="boxes"`).
 * @csspart copy - The copy button.
 * @cssprop --bk-code-display-font-family - Font of the characters (default --bk-font-mono).
 * @cssprop --bk-code-display-font-size - Size of the characters (default from `size`: --bk-type-h3, --bk-type-h2, --bk-type-h1; `boxes`: --bk-type-lead, --bk-type-h3, --bk-type-h2).
 * @cssprop --bk-code-display-font-weight - Weight of the characters (default --bk-weight-semibold).
 * @cssprop --bk-code-display-fg - Colour of the characters (default --bk-text).
 * @cssprop --bk-code-display-char-gap - Space between two characters of a group (default --bk-space-0; `boxes`: --bk-space-1).
 * @cssprop --bk-code-display-group-gap - Space between two groups (default --bk-space-3).
 * @cssprop --bk-code-display-gap - Space between the code and the copy button (default --bk-space-2).
 * @cssprop --bk-code-display-box-size - Width and height of a box with `variant="boxes"` (default from `size`: --bk-control-sm|md|lg).
 * @cssprop --bk-code-display-box-bg - Background of a box (default --bk-layer-sunken-bg).
 * @cssprop --bk-code-display-box-border - Border colour of a box (default --bk-line).
 * @cssprop --bk-code-display-box-radius - Corners of a box (default --bk-radius-control, else --bk-radius-md).
 *
 * @tag bk-code-display
 * @a11y Screen readers read the code character by character ("1 2 3 4 5 6"), not as a number. With `label` the element is a `group` with that name. The copy button has a name and announces "Copied".
 */
export class BkCodeDisplay extends LitElement {
  static properties = {
    value: {},
    group: { type: Number },
    label: {},
    variant: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    copyable: { type: Boolean, reflect: true },
  };

  /** The code, without separators. */
  declare value: string;
  /** Number of characters in each group (default 3). `0` shows the code without groups. */
  declare group: number;
  /** Name of the code ("Pairing code"). The element is then a group with this name, and the copy button says what it copies. */
  declare label: string;
  /** `plain`: the characters as text (default). `boxes`: one box for each character. */
  declare variant: "plain" | "boxes";
  /** Text size: `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  /** Shows a button that copies the code without the gaps. */
  declare copyable: boolean;

  private i18n = new LocalizeController(this);
  private internals = this.attachInternals();

  constructor() {
    super();
    this.value = "";
    this.group = 3;
    this.label = "";
    this.variant = "plain";
    this.size = "md";
    this.copyable = false;
  }

  static styles = [base, srOnly, css`
    :host {
      display: inline-flex; align-items: center; flex-wrap: wrap; vertical-align: top; max-inline-size: 100%;
      gap: var(--bk-code-display-gap, var(--bk-space-2));
      --_bk-code-display-fs: var(--bk-type-h2); --_bk-code-display-box: var(--bk-control-md);
      --_bk-code-display-char-gap: var(--bk-space-0);
    }
    :host([size="sm"]) { --_bk-code-display-fs: var(--bk-type-h3); --_bk-code-display-box: var(--bk-control-sm); }
    :host([size="lg"]) { --_bk-code-display-fs: var(--bk-type-h1); --_bk-code-display-box: var(--bk-control-lg); }
    /* A box contains its character: the text is one step smaller than without boxes. */
    :host([variant="boxes"]) { --_bk-code-display-char-gap: var(--bk-space-1); --_bk-code-display-fs: var(--bk-type-h3); }
    :host([variant="boxes"][size="sm"]) { --_bk-code-display-fs: var(--bk-type-lead); }
    :host([variant="boxes"][size="lg"]) { --_bk-code-display-fs: var(--bk-type-h2); }
    /* A code reads from left to right, also in a right to left page. */
    .code {
      display: inline-flex; flex-wrap: wrap; gap: var(--bk-code-display-group-gap, var(--bk-space-3)); direction: ltr; unicode-bidi: isolate;
      font-family: var(--bk-code-display-font-family, var(--bk-font-mono)); font-size: var(--bk-code-display-font-size, var(--_bk-code-display-fs));
      font-weight: var(--bk-code-display-font-weight, var(--bk-weight-semibold)); line-height: var(--bk-line-height-heading);
      font-variant-numeric: tabular-nums slashed-zero; color: var(--bk-code-display-fg, var(--bk-text)); white-space: nowrap;
    }
    .group { display: inline-flex; gap: var(--bk-code-display-char-gap, var(--_bk-code-display-char-gap)); }
    :host([variant="boxes"]) .char {
      display: inline-grid; place-items: center; flex: none;
      inline-size: var(--bk-code-display-box-size, var(--_bk-code-display-box)); block-size: var(--bk-code-display-box-size, var(--_bk-code-display-box));
      background: var(--bk-code-display-box-bg, var(--bk-layer-sunken-bg));
      border: var(--bk-border-width) solid var(--bk-code-display-box-border, var(--bk-line));
      border-radius: var(--bk-code-display-box-radius, var(--bk-radius-control, var(--bk-radius-md)));
    }
    /* The text for screen readers is not part of a selection: a copy by hand contains the code once. */
    .sr-only { user-select: none; }
    bk-button-copy:not(:defined) { display: none; }
  `];

  /** The code without white space. */
  private get code(): string {
    return (this.value ?? "").replace(/\s+/gu, "");
  }

  private get groups(): string[][] {
    const chars = [...this.code];
    const size = Math.floor(this.group) > 0 ? Math.floor(this.group) : chars.length;
    const groups: string[][] = [];
    for (let i = 0; i < chars.length; i += size) groups.push(chars.slice(i, i + size));
    return groups;
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("label")) {
      this.internals.role = this.label ? "group" : null;
      this.internals.ariaLabel = this.label || null;
    }
    if (this.copyable) void copyParts.start();
  }

  /** `updateComplete` includes the load of the copy button while `copyable` is set. */
  protected async getUpdateComplete() {
    const result = await super.getUpdateComplete();
    if (this.copyable) await copyParts.start();
    return result;
  }

  render() {
    const code = this.code;
    return html`<span class="code" part="code" translate="no" aria-hidden="true">${this.groups.map((group) =>
        html`<span class="group" part="group">${group.map((char) => html`<span class="char" part="char">${char}</span>`)}</span>`)}</span>
      <span class="sr-only">${[...code].join(" ")}</span>
      ${this.copyable && code ? html`<bk-button-copy part="copy" value=${code} size=${this.size === "lg" ? "md" : "sm"}
        label=${this.label ? this.i18n.t("copyItem", { item: this.label }) : nothing}></bk-button-copy>` : nothing}`;
  }
}

define("bk-code-display", BkCodeDisplay);

declare global {
  interface HTMLElementTagNameMap { "bk-code-display": BkCodeDisplay; }
}
