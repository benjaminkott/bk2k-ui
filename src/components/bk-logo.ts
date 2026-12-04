import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { hue, hueColors } from "../internal/hue.js";

/** What each image turned out to be, so a list asks once and does not flicker when it renders again. */
const known = new Map<string, "ok" | "none">();

/**
 * Up to two initials of a name: the first letters of its words. A name of one word counts its
 * camel-case parts: "example-hosting" → "EH", "HTML5Kit-Reference-Docs" → "HR", "myApp" → "MA",
 * "backoffice" → "B".
 */
export function logoInitials(name: string) {
  const split = (text: string) => text.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  let words = split(name);
  if (words.length === 1) words = split(name.replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2"));
  return words.slice(0, 2).map((w) => [...w][0]).join("").toUpperCase();
}

/**
 * The mark of a project, an organisation or a service: its logo, or else up to two initials on a
 * colour from `name`. The image always shows whole (`object-fit: contain`). The logo never crops it.
 *
 * Use `bk-avatar` for people and `bk-brand` for the name of the app itself.
 *
 * ```html
 * <bk-logo name="backoffice" src="/api/project-icon?path=…"></bk-logo>
 * ```
 *
 * The tile stays empty while the image loads. If the image fails, has no size (a 204 answer) or
 * `src` is empty, the initials show. The logo keeps the result per `src`, so a list that renders again
 * does not flicker. `name` gives the name for assistive tech; set `decorative` when the page writes the name
 * next to it. Fires no events.
 *
 * @tag bk-logo
 * @csspart image - The `<img>`.
 * @csspart initials - The initials tile.
 * @cssprop --bk-logo-size - Width and height (default from `size`: --bk-icon-sm|md|lg).
 * @cssprop --bk-logo-radius - Corner radius of the image and the tile (default --bk-radius-xs).
 * @cssprop --bk-logo-bg - Background of the initials tile (default derived from the name's hue).
 * @cssprop --bk-logo-fg - Colour of the initials (default derived from the name's hue).
 * @cssprop --bk-logo-font-weight - Weight of the initials (default --bk-weight-semibold).
 */
export class BkLogo extends LitElement {
  static properties = {
    name: {},
    src: {},
    size: { reflect: true, useDefault: true },
    decorative: { type: Boolean },
    state: { state: true },
  };

  /** The name of the thing; gives the initials, the colour and the accessible name. */
  declare name: string;
  /** The image URL; the initials show if it is empty or fails to load. */
  declare src: string;
  /** `sm`, `md` (default) or `lg`. */
  declare size: "sm" | "md" | "lg";
  /** Hide from assistive tech (the name is shown next to it anyway). */
  declare decorative: boolean;
  private declare state: "loading" | "ok" | "none";

  /** The role and the name: the host keeps only the attributes of the app. */
  private internals = this.attachInternals();

  constructor() {
    super();
    this.name = "";
    this.src = "";
    this.size = "md";
    this.decorative = false;
    this.state = "loading";
  }

  static styles = [base, hueColors, css`
    :host {
      --_bk-logo-size: var(--bk-logo-size, var(--bk-icon-md));
      display: inline-grid; flex: none; vertical-align: middle;
      width: var(--_bk-logo-size); height: var(--_bk-logo-size);
    }
    :host([size="sm"]) { --_bk-logo-size: var(--bk-logo-size, var(--bk-icon-sm)); }
    :host([size="lg"]) { --_bk-logo-size: var(--bk-logo-size, var(--bk-icon-lg)); }
    img, .initials { grid-area: 1 / 1; width: 100%; height: 100%; border-radius: var(--bk-logo-radius, var(--bk-radius-xs)); }
    img { object-fit: contain; }
    img.loading { visibility: hidden; }
    .initials {
      display: grid; place-items: center;
      background: var(--bk-logo-bg, var(--_bk-hue-bg)); color: var(--bk-logo-fg, var(--_bk-hue-fg));
      font-size: calc(var(--_bk-logo-size) * 0.5); font-weight: var(--bk-logo-font-weight, var(--bk-weight-semibold));
      line-height: 1; letter-spacing: -0.02em; user-select: none;
    }
    .initials.two { font-size: calc(var(--_bk-logo-size) * 0.4); }
    @media (forced-colors: active) { .initials { border: var(--bk-border-width) solid CanvasText; } }
  `];

  private i18n = new LocalizeController(this);

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("src")) this.state = this.src ? known.get(this.src) ?? "loading" : "none";
    if (changed.has("name")) setHostVars(this, { "--_bk-hue-h": String(hue(this.name)) });
    // Every update: a locale change re-renders without changed properties.
    const i = this.internals;
    i.ariaHidden = this.decorative ? "true" : null;
    i.role = this.decorative ? null : "img";
    i.ariaLabel = this.decorative ? null : this.name || this.i18n.t("logo");
  }

  private settle(src: string, state: "ok" | "none") {
    known.set(src, state);
    if (src === this.src) this.state = state;
  }

  render() {
    if (this.state === "none") {
      const text = logoInitials(this.name) || "?";
      return html`<span part="initials" class="initials ${text.length > 1 ? "two" : ""}">${text}</span>`;
    }
    const src = this.src;
    return html`<img part="image" class=${this.state === "loading" ? "loading" : nothing} src=${src} alt="" decoding="async"
      @load=${(e: Event) => this.settle(src, (e.target as HTMLImageElement).naturalWidth ? "ok" : "none")}
      @error=${() => this.settle(src, "none")} />`;
  }
}

define("bk-logo", BkLogo);

declare global {
  interface HTMLElementTagNameMap { "bk-logo": BkLogo; }
}
