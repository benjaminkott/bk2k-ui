import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import "#bk/i18n/parts/en/components/bk-shell-sites.js";
import "#bk/i18n/parts/de/components/bk-shell-sites.js";
import "#bk/i18n/parts/load/components/bk-shell-sites.js";
class BkShellSites extends LitElement {
  static properties = { label: {} };
  i18n = new LocalizeController(this);
  /** The state `bk-scope`: the scope block of the tokens derives the dark colours inside the row (see :host). */
  internals = this.attachInternals();
  constructor() {
    super();
    this.label = "";
    this.internals.states.add("bk-scope");
  }
  static styles = [base, css`
    /* The row is a dark scope: the scope block derives the colours of the dark ink page inside it. */
    :host {
      display: block; color-scheme: dark; --bk-bg-dark: var(--bk-ink-lightness, 0.22); --bk-dark-true: 1;
      background: var(--bk-shell-sites-bg, var(--bk-bg)); color: var(--bk-text);
      font-size: var(--bk-shell-sites-font-size, var(--bk-text-sm)); line-height: var(--bk-line-height-tight);
    }
    /* The padding of the app header (bk-shell-app): the text of the first link starts where the brand starts. */
    .row {
      --_bk-shell-sites-lp: var(--bk-shell-sites-link-padding, var(--bk-space-2));
      --_bk-shell-sites-pad: var(--bk-shell-sites-padding-inline, max(var(--bk-app-region-padding, var(--bk-space-4)), calc((100% - var(--_bk-shell-header-width, var(--bk-app-header-width, 100%))) / 2)));
      --_bk-shell-sites-edge: max(0px, calc(var(--_bk-shell-sites-pad) - var(--_bk-shell-sites-lp)));
      display: flex; justify-content: space-between; gap: var(--bk-space-components);
      padding-inline: var(--_bk-shell-sites-edge); padding-block: var(--bk-shell-sites-padding-block, var(--bk-space-1-5));
      overflow-x: auto; scrollbar-width: none; overscroll-behavior-x: contain;
      /* The links fade out where they scroll past the edge. At rest the fade lies on the padding only. */
      mask-image: linear-gradient(to right, transparent, currentColor var(--_bk-shell-sites-edge), currentColor calc(100% - var(--_bk-shell-sites-edge)), transparent);
    }
    .row::-webkit-scrollbar { display: none; }
    .group { display: flex; flex: none; gap: var(--bk-shell-sites-gap, var(--bk-space-1)); }
    ::slotted(a) {
      display: inline-flex; align-items: center; white-space: nowrap;
      min-block-size: max(var(--bk-shell-sites-height, var(--bk-control-sm)), var(--bk-target-min));
      padding-inline: var(--_bk-shell-sites-lp);
      color: var(--bk-shell-sites-fg, var(--bk-text-muted)); text-decoration: none;
      border-radius: var(--bk-radius-sm);
      transition: color var(--bk-duration-fast) var(--bk-ease), background-color var(--bk-duration-fast) var(--bk-ease);
    }
    @media (hover: hover) {
      ::slotted(a:hover) { color: var(--bk-shell-sites-fg-hover, var(--bk-text)); background: var(--bk-hover); }
    }
    ::slotted(a:active) { background: var(--bk-pressed); }
    /* Inside a scrolling row the ring stays inside the link: the row would clip an outer one. */
    ::slotted(a:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    ::slotted(a[aria-current]:not([aria-current="false"])) {
      color: var(--bk-shell-sites-current-fg, var(--bk-accent-text)); font-weight: var(--bk-weight-semibold);
    }
    @media (forced-colors: active) {
      :host { border-block-end: var(--bk-border-width) solid CanvasText; }
      ::slotted(a[aria-current]:not([aria-current="false"])) { text-decoration: underline; }
    }
  `];
  render() {
    return html`<nav part="base" aria-label=${this.label || this.i18n.t("sites")}>
      <div class="row" part="row">
        <div class="group"><slot></slot></div>
        <div class="group"><slot name="end"></slot></div>
      </div>
    </nav>`;
  }
}
define("bk-shell-sites", BkShellSites);
export {
  BkShellSites
};
//# sourceMappingURL=bk-shell-sites.js.map
