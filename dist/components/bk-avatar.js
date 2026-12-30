import { ifDefined } from "lit/directives/if-defined.js";
import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { SlotController, defaultSlot } from "../internal/slots.js";
import { LocalizeController } from "../i18n.js";
import { base, hueStyles, hueSelector } from "../internal/styles.js";
import { hue as nameHue, hueColors } from "../internal/hue.js";
import "./bk-icon.js";
import "./bk-status-dot.js";
import "../icons/set/check.js";
import "../icons/set/image.js";
import "../icons/set/person.js";
import "../icons/set/remove.js";
import "../icons/set/schedule.js";
import "#bk/i18n/parts/en/components/bk-avatar.js";
import "#bk/i18n/parts/de/components/bk-avatar.js";
import "#bk/i18n/parts/load/components/bk-avatar.js";
const STATUS_TONE = { online: "success", away: "warning", busy: "danger", offline: "neutral" };
const STATUS_ICON = { online: "check", away: "schedule", busy: "remove", offline: void 0 };
function initials(name) {
  const clean = name.replace(/@.*/, "").trim();
  const parts = clean.split(/[\s._-]+/).filter(Boolean);
  if (!parts.length)
    return "";
  return (parts.length === 1 ? parts[0].slice(0, 1) : parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
class BkAvatar extends LitElement {
  static properties = {
    name: {},
    src: {},
    size: { reflect: true, useDefault: true },
    hue: { reflect: true },
    shape: { reflect: true, useDefault: true },
    status: { reflect: true },
    active: { type: Boolean, reflect: true },
    decorative: { type: Boolean },
    failed: { state: true }
  };
  /** The role and the name. The host has only the attributes that the app sets. */
  internals = this.attachInternals();
  slots = new SlotController(this);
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
  i18n = new LocalizeController(this);
  /**
   * `<bk-avatar-group>` calls this method: `hidden` hides an avatar beyond `max`, `layer` puts earlier avatars on top.
   * `inAction`: the group is the content of a button or a link, whose label names it. The avatar is then decorative.
   * The avatar shows its place through its own states: the group writes no attributes on the avatars of the app.
   */
  setGroupPlace(o) {
    const s = this.internals.states;
    o.hidden ? s.add("group-hidden") : s.delete("group-hidden");
    s.add("group-layer");
    setHostVars(this, { "--_bk-avatar-layer": String(o.layer) });
    if (!!o.inAction !== this.inAction) {
      this.inAction = !!o.inAction;
      this.requestUpdate();
    }
  }
  /** The avatar is in a group that is the content of a button or a link: it is decorative. */
  inAction = false;
  /** True while a `<bk-avatar-group>` hides the avatar beyond its `max`. */
  get groupHidden() {
    return this.internals.states.has("group-hidden");
  }
  willUpdate(changed) {
    if (changed.has("src"))
      this.failed = false;
    if (changed.has("name"))
      setHostVars(this, { "--_bk-hue-h": String(nameHue(this.name)) });
    const i = this.internals;
    const decorative = this.decorative || this.inAction;
    i.ariaHidden = decorative ? "true" : null;
    i.role = decorative ? null : "img";
    const status = this.status ? this.i18n.t(`presence_${this.status}`) : "";
    const active = this.active ? this.i18n.t("avatarActive") : "";
    i.ariaLabel = decorative ? null : [this.name || this.i18n.t("avatar"), status, active].filter(Boolean).join(", ");
  }
  /** At xs and sm the dot is too small for a symbol. */
  get small() {
    return this.size === "xs" || this.size === "sm";
  }
  render() {
    const text = initials(this.name);
    return html`${defaultSlot(this.slots, text ? html`<span class="initials" part="initials" aria-hidden="true" data-initials=${text}></span>` : html`<bk-icon name="person"></bk-icon>`)}
      ${this.src && !this.failed ? html`<img part="image" src=${this.src} alt="" loading="lazy" decoding="async" @error=${() => this.failed = true} />` : nothing}
      ${this.status ? html`<bk-status-dot class="status" part="status" tone=${STATUS_TONE[this.status]}
        variant=${this.status === "offline" ? "ring" : "solid"} icon=${ifDefined(this.small ? void 0 : STATUS_ICON[this.status])}></bk-status-dot>` : nothing}`;
  }
}
define("bk-avatar", BkAvatar);
export {
  BkAvatar
};
//# sourceMappingURL=bk-avatar.js.map
