import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";

/**
 * The frame of a page that has one thing to do: sign in, onboarding, an error page. It has the brand on top,
 * the content centred in a narrow column and small print at the bottom. It can have a media area
 * beside the column (split-screen login), which is hidden on narrow screens.
 *
 * ```html
 * <bk-shell-centered>
 *   <a slot="header" href="/">Brand</a>
 *   <bk-card heading="Sign in">…form…</bk-card>
 *   <span slot="footer">Imprint · Privacy</span>
 * </bk-shell-centered>
 * ```
 *
 * For an app with navigation use `<bk-shell-app>`. The shell has no surface of its own for the
 * content: put a `<bk-card>` in it, or put the content on the app background (an error page).
 *
 * Landmarks: header = banner, `<main>`, footer = contentinfo.
 *
 * Styling: like `<bk-shell-app>` the frame exists once per app, so it reads global tokens from
 * tokens.ts: `--bk-app-bg`, `--bk-app-viewport-height`, `--bk-app-page-padding-*`,
 * `--bk-app-bar-font-size`, `--bk-app-bar-fg`, `--bk-app-centered-width`, `--bk-app-centered-gap`,
 * `--bk-app-centered-media-bg`. It has no tokens of its own.
 *
 * @slot - The content, centred in the column.
 * @slot header - Above the content: the brand.
 * @slot footer - Below the content: small print, links.
 * @slot media - Beside the column from 900px up, filling half of the shell: an image, a claim. An `img`, `picture`, `video` or
 *   `bk-picture` fills the area. Other content is in the middle, at most `--bk-measure-lead` wide, with `--bk-space-12` around it.
 *   The area is hidden on narrow screens: do not put anything there that the page needs.
 * @csspart column - The column with header, main and footer.
 * @csspart header - The header.
 * @csspart main - The `<main>` element.
 * @csspart footer - The footer.
 * @csspart media - The media area.
 *
 * @tag bk-shell-centered
 * @a11y Landmarks: the header is a `banner`, the content is `main`, the footer is `contentinfo`. An empty header or footer is hidden.
 */
export class BkShellCentered extends BkElement {
  private slots = new SlotController(this);

  static styles = [base, css`
    :host {
      display: block; container-type: inline-size; min-height: var(--bk-app-viewport-height);
      background: var(--bk-app-bg, var(--bk-layer-base-bg)); color: var(--bk-text);
      font-weight: var(--bk-weight-body, var(--bk-weight-regular)); font-feature-settings: var(--bk-features, normal);
    }
    .layout { display: grid; grid-template-columns: minmax(0, 1fr); min-height: var(--bk-app-viewport-height); }
    .column {
      display: grid; grid-template-rows: auto 1fr auto; justify-items: center; gap: var(--bk-app-centered-gap, var(--bk-space-components));
      min-width: 0; padding: var(--bk-app-page-padding-narrow, var(--bk-space-4));
    }
    main { align-self: center; width: min(100%, var(--bk-app-centered-width)); min-width: 0; }
    .footer { font-size: var(--bk-app-bar-font-size, var(--bk-type-small)); color: var(--bk-app-bar-fg, var(--bk-text-muted)); text-align: center; }
    .media { display: none; position: relative; overflow: hidden; background: var(--bk-app-centered-media-bg, var(--bk-layer-sunken-bg)); }
    /* Content that is not a picture (a claim, a quote) stands in the middle, in the measure of a lead text. A picture or a video fills the area. */
    .media { grid-template-columns: minmax(0, var(--bk-measure-lead)); place-content: center; padding: var(--bk-space-12); }
    .media ::slotted(:is(img, picture, video, bk-picture)) { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    @container (min-width: 900px) {
      .column { padding: var(--bk-app-page-padding-block-start, var(--bk-space-8)) var(--bk-app-page-padding-inline, var(--bk-space-8)) var(--bk-app-page-padding-block-end, var(--bk-space-8)); }
      .layout.has-media { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
      .layout.has-media .media { display: grid; }
    }
  `];

  render() {
    const s = this.slots;
    return html`<div class="layout ${s.has("media") ? "has-media" : ""}">
      <div class="column" part="column">
        <header part="header" role="banner" ?hidden=${!s.has("header")}><slot name="header"></slot></header>
        <main part="main"><slot></slot></main>
        <footer class="footer" part="footer" role="contentinfo" ?hidden=${!s.has("footer")}><slot name="footer"></slot></footer>
      </div>
      <div class="media" part="media"><slot name="media"></slot></div>
    </div>`;
  }
}

define("bk-shell-centered", BkShellCentered);

declare global {
  interface HTMLElementTagNameMap { "bk-shell-centered": BkShellCentered; }
}
