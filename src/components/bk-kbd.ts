import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base, srOnly } from "../internal/styles.js";
import { describeKeys, formatKeys, getShortcut, subscribeShortcuts } from "../shortcuts.js";

/**
 * Keycaps for a keyboard shortcut, The names of the keys follow the platform of the user:
 *
 * ```html
 * <bk-kbd keys="Mod+Shift+P"></bk-kbd>   ⌘ ⇧ P on a Mac, Ctrl Shift P elsewhere (Strg Umschalt P in German)
 * <bk-kbd shortcut="search"></bk-kbd>    the keys of a shortcut registered with registerShortcuts()
 * <bk-kbd>Esc</bk-kbd>                   one keycap with literal text
 * ```
 *
 * A `shortcut` that is not registered (or not registered any more) shows nothing, and the element uses no space.
 * So a hint disappears when the app or an element turns its shortcut off.
 *
 * See `src/shortcuts.ts` for the key syntax. The component hides the symbols from screen readers. The screen
 * readers read the keys as words instead ("Command Shift P").
 *
 * @slot - Literal key text, used when neither `keys` nor `shortcut` is set.
 * @csspart key - Each keycap (`<kbd>`).
 * @cssprop --bk-kbd-bg - Keycap background (default --bk-surface-2).
 * @cssprop --bk-kbd-fg - Keycap text colour (default --bk-text-muted).
 * @cssprop --bk-kbd-border - Keycap border colour (default --bk-line-mid).
 * @cssprop --bk-kbd-radius - Keycap corner radius (default --bk-radius-xs).
 * @cssprop --bk-kbd-font - Keycap font (default --bk-font).
 * @cssprop --bk-kbd-font-size - Text size (default --bk-text-xs; --bk-text-2xs at size sm, --bk-text-sm at size lg).
 * @cssprop --bk-kbd-font-weight - Text weight (default --bk-weight-medium).
 * @cssprop --bk-kbd-height - Keycap height (default 1.75em: it follows the text size of the `size` and fits inside a control of the same size).
 * @cssprop --bk-kbd-padding - Inline padding (default --bk-space-1).
 * @cssprop --bk-kbd-gap - Space between keycaps (default --bk-space-0).
 *
 * @tag bk-kbd
 */
export class BkKbd extends BkElement {
  static properties = {
    keys: {},
    shortcut: {},
    size: { reflect: true, useDefault: true },
  };

  /** Key combination, for example `Mod+K`, `Shift+Enter`. */
  declare keys: string | undefined;
  /** Id of a registered shortcut. The element shows its keys. It has priority over `keys`. An id that is not registered shows nothing. */
  declare shortcut: string | undefined;
  /** `sm` for menus and tight rows, `md` (default), `lg` next to large controls. */
  declare size: "sm" | "md" | "lg";

  private i18n = new LocalizeController(this);
  /** The state `empty`: a shortcut that is not registered. */
  private internals = this.attachInternals();
  private unsubscribe?: () => void;

  constructor() {
    super();
    this.size = "md";
  }

  connectedCallback() {
    super.connectedCallback();
    this.unsubscribe = subscribeShortcuts(() => this.requestUpdate());
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.unsubscribe?.();
  }

  static styles = [base, srOnly, css`
    :host {
      display: inline-flex; align-items: center; vertical-align: middle; gap: var(--bk-kbd-gap, var(--bk-space-0));
      font-size: var(--bk-kbd-font-size, var(--bk-text-xs)); white-space: nowrap;
    }
    :host(:state(empty)) { display: none; }
    :host([size="sm"]) { font-size: var(--bk-kbd-font-size, var(--bk-text-2xs)); }
    :host([size="lg"]) { font-size: var(--bk-kbd-font-size, var(--bk-text-sm)); }
    kbd {
      display: inline-grid; place-items: center; box-sizing: border-box;
      min-width: var(--bk-kbd-height, 1.75em); height: var(--bk-kbd-height, 1.75em); padding: 0 var(--bk-kbd-padding, var(--bk-space-1));
      font-family: var(--bk-kbd-font, var(--bk-font)); font-size: inherit; font-weight: var(--bk-kbd-font-weight, var(--bk-weight-medium));
      line-height: 1; color: var(--bk-kbd-fg, var(--bk-text-muted)); background: var(--bk-kbd-bg, var(--bk-surface-2));
      border: var(--bk-border-width) solid var(--bk-kbd-border, var(--bk-line-mid)); border-bottom-width: 2px;
      border-radius: var(--bk-kbd-radius, var(--bk-radius-xs));
    }
    .caps { display: contents; }
    @media (forced-colors: active) { kbd { border-color: CanvasText; } }
  `];

  /** The keys to show: those of the registered shortcut, else `keys`. */
  private get source() {
    const id = this.shortcut?.trim();
    return id ? (getShortcut(id)?.keys ?? "") : (this.keys ?? "").trim();
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (this.shortcut?.trim() && !this.source) this.internals.states.add("empty");
    else this.internals.states.delete("empty");
  }

  render() {
    const source = this.source;
    if (!source && this.shortcut?.trim()) return nothing;
    if (!source) return html`<kbd part="key" translate="no"><slot></slot></kbd>`;
    const locale = this.i18n.locale;
    const parts = formatKeys(source, { locale });
    if (!parts.length) return nothing;
    return html`<span class="caps" aria-hidden="true" translate="no">${parts.map((k) => html`<kbd part="key">${k}</kbd>`)}</span><span
      class="sr-only">${describeKeys(source, { locale })}</span>`;
  }
}

define("bk-kbd", BkKbd);

declare global {
  interface HTMLElementTagNameMap { "bk-kbd": BkKbd; }
}
