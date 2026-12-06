import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { setHostVars } from "../internal/host-vars.js";
import type { BkAvatar } from "./bk-avatar.js";
import "./bk-avatar.js";
import "./bk-item.js";
import "./bk-item-group.js";
import "./bk-popover.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-avatar-group.js";
import "#bk/i18n/parts/de/components/bk-avatar-group.js";
import "#bk/i18n/parts/load/components/bk-avatar-group.js";
// end of texts

/**
 * A row of avatars: the people of a team, the people in a document, the people on a call.
 *
 * ```html
 * <bk-avatar-group label="Team" max="3">
 *   <bk-avatar name="Alex Rivera" status="online"></bk-avatar>
 *   <bk-avatar name="Mina Okafor"></bk-avatar>
 *   …
 * </bk-avatar-group>
 * ```
 *
 * - The avatars overlap. Earlier avatars are on top. `variant="spread"` puts them side by side with a gap.
 * - `max` shows that many avatars and a "+N" button for the rest. The button opens a list of the hidden
 *   people (avatar, name and status), so the user can see who they are.
 * - `label` names the group ("Team"). The element is then a `group` for assistive technology.
 *
 * i18n keys: `moreCount` (the name of the "+N" button), `morePeople` (the name of the list).
 *
 * @slot - `<bk-avatar>` elements.
 * @csspart more - The "+N" button.
 * @csspart list - The list of the hidden people in the popover.
 * @cssprop --bk-avatar-group-overlap - Negative start margin that makes the avatars overlap (default 15% of the size of the avatars).
 * @cssprop --bk-avatar-group-gap - Space between the avatars of `variant="spread"` (default --bk-space-1).
 * @cssprop --bk-avatar-group-more-bg - Background of the "+N" button (default --bk-surface-3).
 * @cssprop --bk-avatar-group-more-fg - Text colour of the "+N" button (default --bk-text-muted).
 *
 * @a11y With `label` the row is a `group` with that name. Each avatar is an image named with its person and status. The "+N" button names the number ("Show 3 more people") and opens a non-modal dialog with a list of the hidden people.
 * @tag bk-avatar-group
 */
export class BkAvatarGroup extends LitElement {
  static properties = {
    max: { type: Number },
    label: {},
    variant: { reflect: true, useDefault: true },
    hiddenCount: { state: true },
  };

  /** Shows at most this many avatars, then "+N". */
  declare max: number | undefined;
  /** Name of the group ("Team"). With a name the row is a `group`. */
  declare label: string | undefined;
  /** `stack` (default): the avatars overlap. `spread`: side by side with a gap. */
  declare variant: "stack" | "spread";
  private declare hiddenCount: number;

  private internals = this.attachInternals();

  constructor() {
    super();
    this.variant = "stack";
    this.hiddenCount = 0;
  }

  static styles = [base, css`
    /* Earlier avatars sit on top (z-index from layout()), so their initials stay readable. */
    :host { display: inline-flex; align-items: center; isolation: isolate; --_bk-avatar-group-overlap: var(--bk-avatar-group-overlap, calc(-0.15 * var(--_bk-avatar-group-size, var(--bk-avatar-size-md)))); }
    :host([variant="spread"]) { --_bk-avatar-group-overlap: 0px; gap: var(--bk-avatar-group-gap, var(--bk-space-1)); }
    ::slotted(bk-avatar) { box-shadow: var(--_bk-avatar-active-shadow, 0 0 0 var(--bk-space-0) var(--bk-avatar-ring, transparent)), var(--bk-ring-separator); }
    /* An active avatar lies on top, so its ring shows in full. */
    ::slotted(bk-avatar[active]) { z-index: 100 !important; }
    :host(:not([variant="spread"])) ::slotted(bk-avatar:not(:first-child)) { margin-inline-start: var(--_bk-avatar-group-overlap); }
    bk-popover { display: contents; }
    .more {
      all: unset; box-sizing: border-box; cursor: pointer;
      display: inline-grid; place-items: center; min-width: var(--_bk-avatar-group-size, var(--bk-avatar-size-md)); height: var(--_bk-avatar-group-size, var(--bk-avatar-size-md)); padding: 0 var(--bk-space-1-5); margin-inline-start: var(--_bk-avatar-group-overlap);
      border-radius: var(--bk-radius-full); background: var(--bk-avatar-group-more-bg, var(--bk-surface-3)); color: var(--bk-avatar-group-more-fg, var(--bk-text-muted));
      font-size: var(--bk-text-xs); font-weight: var(--bk-weight-semibold); box-shadow: 0 0 0 var(--bk-space-0) var(--bk-avatar-ring, transparent), var(--bk-ring-separator);
      position: relative;
    }
    /* The hit area reaches --bk-target-min, also for a small "+N". */
    .more::before { content: ""; position: absolute; inset: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    /* Hover and press lie over the surface of the button, as an overlay. */
    @media (hover: hover) { .more:hover { color: var(--bk-text); background-image: linear-gradient(var(--bk-hover), var(--bk-hover)); } }
    .more:active { background-image: linear-gradient(var(--bk-pressed), var(--bk-pressed)); }
    .more:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .list { display: block; min-inline-size: var(--bk-popup-min-width, 12rem); }
    @media (forced-colors: active) { .more { border: var(--bk-border-width) solid ButtonText; } }
  `];

  private i18n = new LocalizeController(this);
  private avatars: BkAvatar[] = [];

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("max")) this.layout();
    if (changed.has("label")) {
      this.internals.role = this.label ? "group" : null;
      this.internals.ariaLabel = this.label || null;
    }
  }

  private onSlot(e: Event) {
    this.avatars = (e.target as HTMLSlotElement).assignedElements().filter((el): el is BkAvatar => el.localName === "bk-avatar");
    this.layout();
  }

  /** Hides the avatars beyond `max` and puts earlier avatars on top. */
  private layout() {
    const { avatars } = this;
    const max = this.max ?? Infinity;
    avatars.forEach((a, i) => a.setGroupPlace?.({ hidden: i >= max, layer: avatars.length - i }));
    this.hiddenCount = Math.max(0, avatars.length - max);
    // The "+N" takes the size of the avatars.
    setHostVars(this, { "--_bk-avatar-group-size": `var(--bk-avatar-size-${avatars[0]?.getAttribute("size") || "md"})` });
    this.requestUpdate();
  }

  render() {
    const hidden = this.avatars.filter((a) => a.groupHidden);
    return html`<slot @slotchange=${this.onSlot}></slot>${this.hiddenCount
      ? html`<bk-popover label=${this.i18n.t("morePeople")}>
          <button slot="trigger" class="more" part="more" type="button"
            aria-label=${this.i18n.t("moreCount", { count: this.hiddenCount })}>+${this.hiddenCount}</button>
          <bk-item-group class="list" part="list" label=${this.i18n.t("morePeople")}>
            ${hidden.map((a) => html`<bk-item description=${ifDefined(a.status ? this.i18n.t(`presence_${a.status}`) : undefined)}>
              <bk-avatar slot="start" size="sm" decorative name=${a.name} src=${ifDefined(a.src)} hue=${ifDefined(a.hue)} shape=${a.shape}
                status=${ifDefined(a.status)}></bk-avatar>${a.name}</bk-item>`)}
          </bk-item-group>
        </bk-popover>`
      : nothing}`;
  }
}

define("bk-avatar-group", BkAvatarGroup);

declare global {
  interface HTMLElementTagNameMap { "bk-avatar-group": BkAvatarGroup; }
}
