import { BkElement } from "../internal/element.js";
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
export declare class BkShellCentered extends BkElement {
    private slots;
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-shell-centered": BkShellCentered;
    }
}
//# sourceMappingURL=bk-shell-centered.d.ts.map