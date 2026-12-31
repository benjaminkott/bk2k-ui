import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { lightDom } from "../internal/server.js";
import { ChildrenController } from "../internal/slots.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { setHostVars } from "../internal/host-vars.js";
import "./bk-avatar.js";
import { LateLoad } from "../internal/late.js";
import { lateParts } from "#bk/internal/late/bk-avatar-group.js";
import "#bk/i18n/parts/en/components/bk-avatar-group.js";
import "#bk/i18n/parts/de/components/bk-avatar-group.js";
const ACTIONS = "a[href], button, bk-button, [role=button], [role=link]";
const listParts = new LateLoad(lateParts, "bk-popover", "bk-item-group", "bk-item");
class BkAvatarGroup extends BkElement {
  static properties = {
    max: { type: Number },
    label: {},
    variant: { reflect: true, useDefault: true },
    hiddenCount: { state: true }
  };
  internals = this.attachInternals();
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
    /* In a button or a link: the count only, the control around it shows hover, press and focus. */
    .count { cursor: inherit; }
    /* The number is generated content, in the flow of the circle (not the hit area of the "+N" button). */
    .count::before { content: attr(data-count); position: static; inset: auto; }
    @media (hover: hover) { .count:hover { color: var(--bk-avatar-group-more-fg, var(--bk-text-muted)); background-image: none; } }
    .count:active { background-image: none; }
    .more:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* The list loads late: until then only the "+N" shows. */
    bk-popover:not(:defined) > .list { display: none; }
    .list { display: block; min-inline-size: var(--bk-popup-min-width, 12rem); }
    @media (forced-colors: active) { .more { border: var(--bk-border-width) solid ButtonText; } }
  `];
  i18n = new LocalizeController(this);
  children$ = new ChildrenController(this);
  avatars = [];
  /** The group is the content of a button or a link: the "+N" is a count, not a control. Read on connect. */
  inAction = false;
  connectedCallback() {
    super.connectedCallback();
    const inAction = !!this.parentElement?.closest(ACTIONS);
    if (inAction !== this.inAction) {
      this.inAction = inAction;
      this.requestUpdate();
    }
  }
  willUpdate(changed) {
    this.layout();
    if (changed.has("label")) {
      this.internals.role = this.label ? "group" : null;
      this.internals.ariaLabel = this.label || null;
    }
  }
  onSlot() {
    if (this.children$.changed)
      this.requestUpdate();
  }
  /** Hides the avatars beyond `max` and puts earlier avatars on top. */
  layout() {
    const avatars = [...lightDom(this)?.children ?? []].filter((el) => el.localName === "bk-avatar" && !el.slot);
    this.avatars = avatars;
    const max = this.max ?? Infinity;
    avatars.forEach((a, i) => a.setGroupPlace?.({ hidden: i >= max, layer: avatars.length - i, inAction: this.inAction }));
    this.hiddenCount = Math.max(0, avatars.length - max);
    setHostVars(this, { "--_bk-avatar-group-size": `var(--bk-avatar-size, var(--bk-avatar-size-${avatars[0]?.getAttribute("size") || "md"}))` });
  }
  /** `updateComplete` includes the load of the list. */
  async settling() {
    if (this.hiddenCount && !this.inAction)
      await listParts.start();
  }
  render() {
    const hidden = this.avatars.filter((a) => a.groupHidden);
    const count = this.hiddenCount;
    if (count && this.inAction)
      return html`<slot @slotchange=${this.onSlot}></slot><span class="more count" part="more" aria-hidden="true" data-count=${`+${count}`}></span>`;
    if (count)
      void listParts.start();
    return html`<slot @slotchange=${this.onSlot}></slot>${count ? html`<bk-popover label=${this.i18n.t("morePeople")}>
          <button slot="trigger" class="more" part="more" type="button"
            aria-label=${this.i18n.t("moreCount", { count: this.hiddenCount })}>+${this.hiddenCount}</button>
          <bk-item-group class="list" part="list" label=${this.i18n.t("morePeople")}>
            ${hidden.map((a) => html`<bk-item description=${ifDefined(a.status ? this.i18n.t(`presence_${a.status}`) : void 0)}>
              <bk-avatar slot="start" size="sm" decorative name=${a.name} src=${ifDefined(a.src)} hue=${ifDefined(a.hue)} shape=${a.shape}
                status=${ifDefined(a.status)}></bk-avatar>${a.name}</bk-item>`)}
          </bk-item-group>
        </bk-popover>` : nothing}`;
  }
}
define("bk-avatar-group", BkAvatarGroup);
export {
  BkAvatarGroup
};
//# sourceMappingURL=bk-avatar-group.js.map
