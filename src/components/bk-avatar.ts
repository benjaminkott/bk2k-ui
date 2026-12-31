import { ifDefined } from "lit/directives/if-defined.js";
import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { SlotController, defaultSlot } from "../internal/slots.js";
import { LocalizeController } from "../i18n.js";
import { base, hueStyles, hueSelector } from "../internal/styles.js";
import { hue as nameHue, hueColors } from "../internal/hue.js";
import "./bk-icon.js";
import "./bk-status-dot.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/check.js";
import "../icons/set/image.js";
import "../icons/set/person.js";
import "../icons/set/remove.js";
import "../icons/set/schedule.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-avatar.js";
import "#bk/i18n/parts/de/components/bk-avatar.js";
import "#bk/i18n/parts/load/components/bk-avatar.js";
// end of texts

/** Presence → tone of the status dot. */
const STATUS_TONE = { online: "success", away: "warning", busy: "danger", offline: "neutral" } as const;
/** Presence → symbol in the dot, so the states differ by shape and not only by colour. Offline is a hollow ring. */
const STATUS_ICON = { online: "check", away: "schedule", busy: "remove", offline: undefined } as const;

/** Up to two initials: "Ada Lindholm" → "AL", "ada@example.com" → "A". */
function initials(name: string) {
  const clean = name.replace(/@.*/, "").trim();
  const parts = clean.split(/[\s._-]+/).filter(Boolean);
  if (!parts.length) return "";
  return (parts.length === 1 ? parts[0].slice(0, 1) : parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * A person or entity. It shows the picture if `src` loads, otherwise initials on a colour derived from `name`,
 * otherwise a generic icon. Group several avatars in `<bk-avatar-group>`.
 *
 * `name` gives the accessible name. Set `decorative` when the name is already written next to the avatar.
 *
 * `status` shows the presence in a dot at the edge: `online`, `away`, `busy` or `offline`. The states differ by
 * shape and by colour: from size `md` the dot contains a check, a clock or a minus, and offline is a hollow
 * ring at every size. The name of the avatar includes the status ("Alex Rivera, away").
 *
 * `active` draws a ring in the accent colour, with a gap, around the avatar. Use it for the person who speaks now in a call,
 * or the current person in a list. The name includes it too ("Alex Rivera, active"). In a group an active avatar is on top.
 *
 * @tag bk-avatar
 * @slot - Custom content instead of initials (for example a `<bk-icon>`).
 * @csspart image - The `<img>`.
 * @csspart initials - The initials. They are generated content (`::before`), not text.
 * @csspart status - The status dot (a `<bk-status-dot>`: its tokens `--bk-status-dot-{tone}` set the colours).
 * @cssprop --bk-avatar-size - Diameter (default from `size`: --bk-avatar-size-xs|sm|md|lg|xl, 20 / 24 / 32 / 40 / 56px).
 * @cssprop --bk-avatar-radius - Corner radius (default 50%; shape="square": --bk-radius-md).
 * @cssprop --bk-avatar-bg - Background behind initials (default derived from the name's hue).
 * @cssprop --bk-avatar-fg - Initials colour (default derived from the name's hue).
 * @cssprop --bk-avatar-ring - Colour of the ring that separates avatars in a group and surrounds the status dot (default: the --bk-ring-separator ring, --bk-layer-raised-bg).
 * @cssprop --bk-avatar-active-color - Colour of the active ring (default --bk-accent-solid).
 * @cssprop --bk-avatar-active-width - Width of the active ring (default --bk-space-0).
 * @cssprop --bk-avatar-active-gap - Gap between the avatar and the active ring (default --bk-space-0).
 * @cssprop --bk-avatar-status-offline - Colour of the offline ring (default --bk-text-muted).
 * @cssprop --bk-avatar-status-size - Minimum diameter of the status dot (default --bk-space-2, from size md --bk-space-3 for the symbol; grows to 35% of the size of larger avatars).
 * @a11y An image with the name from `name`. Set `decorative` where the name is written next to it.
 */
export class BkAvatar extends BkElement {
  static properties = {
    name: {},
    src: {},
    size: { reflect: true, useDefault: true },
    hue: { reflect: true },
    shape: { reflect: true, useDefault: true },
    status: { reflect: true },
    active: { type: Boolean, reflect: true },
    decorative: { type: Boolean },
    failed: { state: true },
  };

  /** Name or e-mail of the person. It sets the initials, the colour and the accessible name. */
  declare name: string;
  /** Picture URL. The avatar shows initials if the picture fails to load. */
  declare src: string | undefined;
  /** `xs`, `sm`, `md` (default), `lg`, `xl`. */
  declare size: "xs" | "sm" | "md" | "lg" | "xl";
  /** Category colour `1` to `8`, from `--bk-hue-N-*`. It replaces the colour that `name` sets. */
  declare hue: "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | undefined;
  /** `circle` (default) or `square` (for organisations, projects). */
  declare shape: "circle" | "square";
  /** Presence dot: `online`, `away`, `busy`, `offline`. */
  declare status: "online" | "away" | "busy" | "offline" | undefined;
  /** A ring in the accent colour around the avatar: the person who speaks now, the current person. */
  declare active: boolean;
  /** Hides the avatar from assistive technology (the name is written next to it). */
  declare decorative: boolean;
  private declare failed: boolean;

  /** The role and the name. The host has only the attributes that the app sets. */
  private internals = this.attachInternals();
  private readonly slots = new SlotController(this);

  constructor() {
    super();
    this.name = "";
    this.size = "md";
    this.shape = "circle";
    this.active = false;
    this.decorative = false;
    this.failed = false;
  }

  static styles = [base, hueColors, hueStyles, css`
    :host {
      --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-md));
      position: relative; display: inline-grid; place-items: center; flex: none; vertical-align: middle;
      width: var(--_bk-avatar-size); height: var(--_bk-avatar-size); border-radius: var(--bk-avatar-radius, 50%);
      background: var(--bk-avatar-bg, var(--_bk-hue-bg));
      color: var(--bk-avatar-fg, var(--_bk-hue-fg));
      font-size: calc(var(--_bk-avatar-size) * 0.38); font-weight: var(--bk-weight-semibold); letter-spacing: 0.02em; line-height: 1;
      user-select: none;
    }
    .initials::before { content: attr(data-initials); }
    ${hueSelector} { --_bk-hue-bg: var(--_bk-hue-soft); --_bk-hue-fg: var(--_bk-hue-text); }
    :host([size="xs"]) { --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-xs)); --_bk-avatar-status-min: var(--bk-space-2); }
    :host([size="sm"]) { --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-sm)); --_bk-avatar-status-min: var(--bk-space-2); }
    :host([size="lg"]) { --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-lg)); }
    :host([size="xl"]) { --_bk-avatar-size: var(--bk-avatar-size, var(--bk-avatar-size-xl)); }
    :host([shape="square"]) { border-radius: var(--bk-avatar-radius, var(--bk-radius-md)); }
    img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; border-radius: inherit; }
    bk-icon { --bk-icon-size: 60%; }
    .status {
      --bk-status-dot-size: max(var(--bk-avatar-status-size, var(--_bk-avatar-status-min, var(--bk-space-3))), 35%);
      --bk-status-dot-fill: var(--bk-avatar-ring, var(--bk-layer-raised-bg));
      /* Offline is a ring: it needs the contrast of muted text to show (the faint neutral of a dot is too weak for a line). */
      --bk-status-dot-neutral: var(--bk-avatar-status-offline, var(--bk-text-muted));
      position: absolute; right: -1px; bottom: -1px; box-sizing: border-box;
      border-radius: var(--bk-radius-full); border: var(--bk-space-0) solid var(--bk-avatar-ring, var(--bk-layer-raised-bg));
    }
    /* The active ring: a gap in the colour of the surface, then a line in the accent colour. A shadow of the avatar
       itself draws it, so it keeps the shape and the pixel grid of the avatar and lies under the status dot.
       A group reads --_bk-avatar-active-shadow for its own rings. */
    :host([active]) {
      --_bk-avatar-active-shadow: 0 0 0 var(--bk-avatar-active-gap, var(--bk-space-0)) var(--bk-avatar-ring, var(--bk-layer-raised-bg)),
        0 0 0 calc(var(--bk-avatar-active-gap, var(--bk-space-0)) + var(--bk-avatar-active-width, var(--bk-space-0))) var(--bk-avatar-active-color, var(--bk-accent-solid));
      box-shadow: var(--_bk-avatar-active-shadow);
    }
    :host { transition: box-shadow var(--bk-duration-fast); }
    /* The place in a <bk-avatar-group> (setGroupPlace): above the next avatar, or hidden beyond max. */
    :host(:state(group-layer)) { z-index: var(--_bk-avatar-layer); }
    :host(:state(group-hidden)) { display: none; }
    @media (prefers-reduced-motion: reduce) { :host { transition: none; } }
    @media (forced-colors: active) { :host { border: var(--bk-border-width) solid CanvasText; } :host([active]) { outline: var(--bk-space-0) solid Highlight; outline-offset: var(--bk-space-0); } }
  `];

  private i18n = new LocalizeController(this);

  /**
   * `<bk-avatar-group>` calls this method: `hidden` hides an avatar beyond `max`, `layer` puts earlier avatars on top.
   * `inAction`: the group is the content of a button or a link, whose label names it. The avatar is then decorative.
   * The avatar shows its place through its own states: the group writes no attributes on the avatars of the app.
   */
  setGroupPlace(o: { hidden: boolean; layer: number; inAction?: boolean }) {
    const s = this.internals.states;
    o.hidden ? s.add("group-hidden") : s.delete("group-hidden");
    s.add("group-layer");
    setHostVars(this, { "--_bk-avatar-layer": String(o.layer) });
    if (!!o.inAction !== this.inAction) { this.inAction = !!o.inAction; this.requestUpdate(); }
  }

  /** The avatar is in a group that is the content of a button or a link: it is decorative. */
  private inAction = false;

  /** True while a `<bk-avatar-group>` hides the avatar beyond its `max`. */
  get groupHidden() {
    return this.internals.states.has("group-hidden");
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("src")) this.failed = false;
    if (changed.has("name")) setHostVars(this, { "--_bk-hue-h": String(nameHue(this.name)) });
    // Every update, not only on name/status changes: a locale change re-renders without changed properties.
    const i = this.internals;
    const decorative = this.decorative || this.inAction;
    i.ariaHidden = decorative ? "true" : null;
    i.role = decorative ? null : "img";
    const status = this.status ? this.i18n.t(`presence_${this.status}`) : "";
    const active = this.active ? this.i18n.t("avatarActive") : "";
    i.ariaLabel = decorative ? null : [this.name || this.i18n.t("avatar"), status, active].filter(Boolean).join(", ");
  }

  /** At xs and sm the dot is too small for a symbol. */
  private get small() {
    return this.size === "xs" || this.size === "sm";
  }

  render() {
    const text = initials(this.name);
    // The initials are a picture of the name, and the name of the avatar says it. So they are generated content, not text:
    // assistive technology does not read them, and a button with a label around avatars has no other visible text.
    return html`${defaultSlot(this.slots, text ? html`<span class="initials" part="initials" aria-hidden="true" data-initials=${text}></span>` : html`<bk-icon name="person"></bk-icon>`)}
      ${this.src && !this.failed
        ? html`<img part="image" src=${this.src} alt="" loading="lazy" decoding="async" @error=${() => (this.failed = true)} />`
        : nothing}
      ${this.status ? html`<bk-status-dot class="status" part="status" tone=${STATUS_TONE[this.status]}
        variant=${this.status === "offline" ? "ring" : "solid"} icon=${ifDefined(this.small ? undefined : STATUS_ICON[this.status])}></bk-status-dot>` : nothing}`;
  }
}

define("bk-avatar", BkAvatar);

declare global {
  interface HTMLElementTagNameMap { "bk-avatar": BkAvatar; }
}
