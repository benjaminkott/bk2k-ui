import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base, hueStyles, hueSelector } from "../internal/styles.js";
import { hue as nameHue, hueColors } from "../internal/hue.js";
import "./bk-icon.js";
import "./bk-status-dot.js";

/** Presence → tone of the status dot. */
const STATUS_TONE = { online: "success", away: "warning", busy: "danger", offline: "neutral" } as const;

/** Up to two initials: "Ada Lindholm" → "AL", "ada@example.com" → "A". */
function initials(name: string) {
  const clean = name.replace(/@.*/, "").trim();
  const parts = clean.split(/[\s._-]+/).filter(Boolean);
  if (!parts.length) return "";
  return (parts.length === 1 ? parts[0].slice(0, 1) : parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * A person or entity: picture if `src` loads, else initials on a colour derived from `name`,
 * else a generic icon. Group several in `<bk-avatar-group>`.
 *
 * Named by `name` for assistive tech; set `decorative` when the name is already written next to it.
 *
 * @tag bk-avatar
 * @slot - Custom content instead of initials (for example a `<bk-icon>`).
 * @csspart image - The `<img>`.
 * @csspart status - The status dot (a `<bk-status-dot>`: its tokens `--bk-status-dot-{tone}` set the colours).
 * @cssprop --bk-avatar-size - Diameter (default from `size`: --bk-avatar-size-xs|sm|md|lg|xl, 20 / 24 / 32 / 40 / 56px).
 * @cssprop --bk-avatar-radius - Corner radius (default 50%; shape="square": --bk-radius-md).
 * @cssprop --bk-avatar-bg - Background behind initials (default derived from the name's hue).
 * @cssprop --bk-avatar-fg - Initials colour (default derived from the name's hue).
 * @cssprop --bk-avatar-ring - Ring colour separating avatars in a group and around the status dot (default: the --bk-ring-separator ring, --bk-layer-raised-bg).
 * @cssprop --bk-avatar-status-size - Minimum diameter of the status dot (default --bk-space-2; grows to 28% of larger avatars).
 * @a11y An image with the name from `name`. Set `decorative` where the name stands next to it.
 */
export class BkAvatar extends LitElement {
  static properties = {
    name: {},
    src: {},
    size: { reflect: true },
    hue: { reflect: true },
    shape: { reflect: true },
    status: { reflect: true },
    decorative: { type: Boolean },
    failed: { state: true },
  };

  /** Person's name or e-mail; gives initials, colour and the accessible name. */
  declare name: string;
  /** Picture URL; falls back to initials if it fails to load. */
  declare src: string | undefined;
  /** `xs`, `sm`, `md` (default), `lg`, `xl`. */
  declare size: "xs" | "sm" | "md" | "lg" | "xl";
  /** Category colour `1` to `8`, from `--bk-hue-N-*`. It replaces the colour that `name` gives. */
  declare hue: "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | undefined;
  /** `circle` (default) or `square` (for organisations, projects). */
  declare shape: "circle" | "square";
  /** Presence dot: `online`, `away`, `busy`, `offline`. */
  declare status: "online" | "away" | "busy" | "offline" | undefined;
  /** Hide from assistive tech (the name is shown next to it anyway). */
  declare decorative: boolean;
  private declare failed: boolean;

  constructor() {
    super();
    this.name = "";
    this.size = "md";
    this.shape = "circle";
    this.decorative = false;
    this.failed = false;
  }

  static styles = [base, hueColors, hueStyles, css`
    :host {
      --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-md));
      position: relative; display: inline-grid; place-items: center; flex: none; vertical-align: middle;
      width: var(--_bk-avatar-size); height: var(--_bk-avatar-size); border-radius: var(--bk-avatar-radius, 50%);
      /* In a group the avatar before covers the start of this one: the initials stand in the middle of the rest. */
      padding-inline-start: var(--_bk-avatar-group-cover, 0px);
      background: var(--bk-avatar-bg, var(--_bk-hue-bg));
      color: var(--bk-avatar-fg, var(--_bk-hue-fg));
      font-size: calc(var(--_bk-avatar-size) * 0.38); font-weight: var(--bk-weight-semibold); letter-spacing: 0.02em; line-height: 1;
      user-select: none;
    }
    ${hueSelector} { --_bk-hue-bg: var(--_bk-hue-soft); --_bk-hue-fg: var(--_bk-hue-text); }
    :host([size="xs"]) { --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-xs)); }
    :host([size="sm"]) { --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-sm)); }
    :host([size="lg"]) { --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-lg)); }
    :host([size="xl"]) { --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-xl)); }
    :host([shape="square"]) { border-radius: var(--bk-avatar-radius, var(--bk-radius-md)); }
    img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; border-radius: inherit; }
    bk-icon { --bk-icon-size: 60%; }
    .status {
      --bk-status-dot-size: max(var(--bk-avatar-status-size, var(--bk-space-2)), 28%);
      position: absolute; right: -1px; bottom: -1px; box-sizing: border-box;
      border-radius: var(--bk-radius-full); border: var(--bk-space-0) solid var(--bk-avatar-ring, var(--bk-layer-raised-bg));
    }
    @media (forced-colors: active) { :host { border: var(--bk-border-width) solid CanvasText; } }
  `];

  private i18n = new LocalizeController(this);

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("src")) this.failed = false;
    if (changed.has("name")) this.style?.setProperty("--_bk-hue-h", String(nameHue(this.name)));
    // Every update, not only on name/status changes: a locale change re-renders without changed properties.
    if (this.decorative) {
      this.setAttribute("aria-hidden", "true");
      this.removeAttribute("role");
      this.removeAttribute("aria-label");
    } else {
      this.removeAttribute("aria-hidden");
      this.setAttribute("role", "img");
      const status = this.status ? this.i18n.t(`presence_${this.status}`) : "";
      this.setAttribute("aria-label", [this.name || this.i18n.t("avatar"), status].filter(Boolean).join(", "));
    }
  }

  render() {
    const text = initials(this.name);
    return html`<slot>${text || html`<bk-icon name="person"></bk-icon>`}</slot>
      ${this.src && !this.failed
        ? html`<img part="image" src=${this.src} alt="" loading="lazy" decoding="async" @error=${() => (this.failed = true)} />`
        : nothing}
      ${this.status ? html`<bk-status-dot class="status" part="status" tone=${STATUS_TONE[this.status]}></bk-status-dot>` : nothing}`;
  }
}

define("bk-avatar", BkAvatar);

declare global {
  interface HTMLElementTagNameMap { "bk-avatar": BkAvatar; }
}
