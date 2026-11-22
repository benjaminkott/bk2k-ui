import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import "./bk-avatar.js";

/**
 * Overlapping row of avatars with an optional "+N" overflow. Earlier avatars lie on top; the initials of
 * the others move into the part that stays in view.
 *
 * @tag bk-avatar-group
 * @slot - `<bk-avatar>` elements.
 * @cssprop --bk-avatar-group-overlap - Negative start margin that makes avatars overlap (default -1 × --bk-space-1).
 */
export class BkAvatarGroup extends LitElement {
  static properties = { max: { type: Number }, hiddenCount: { state: true } };

  /** Show at most this many avatars, then "+N". */
  declare max: number | undefined;
  private declare hiddenCount: number;

  constructor() {
    super();
    this.hiddenCount = 0;
  }

  static styles = [base, css`
    /* Earlier avatars sit on top (z-index from layout()), so their initials stay readable. */
    :host { display: inline-flex; align-items: center; isolation: isolate; --_bk-avatar-group-overlap: var(--bk-avatar-group-overlap, calc(-1 * var(--bk-space-1))); }
    ::slotted(bk-avatar) { box-shadow: 0 0 0 var(--bk-space-0) var(--bk-avatar-ring, transparent), var(--bk-ring-separator); }
    /* The avatar before covers the start of the next one, with its body and its ring: the next one reads the covered
       width and centres its initials in the rest. */
    ::slotted(bk-avatar:not(:first-child)) { margin-inline-start: var(--_bk-avatar-group-overlap); --_bk-avatar-group-cover: calc(var(--bk-space-0) - var(--_bk-avatar-group-overlap)); }
    .more {
      display: inline-grid; place-items: center; min-width: var(--_bk-avatar-group-size, var(--bk-avatar-size-md)); height: var(--_bk-avatar-group-size, var(--bk-avatar-size-md)); padding: 0 var(--bk-space-1-5); padding-inline-start: calc(var(--bk-space-1-5) + var(--bk-space-0) - var(--_bk-avatar-group-overlap)); margin-inline-start: var(--_bk-avatar-group-overlap);
      border-radius: var(--bk-radius-full); background: var(--bk-surface-3); color: var(--bk-text-muted);
      font-size: var(--bk-text-xs); font-weight: var(--bk-weight-semibold); box-shadow: 0 0 0 var(--bk-space-0) var(--bk-avatar-ring, transparent), var(--bk-ring-separator);
    }
  `];

  private i18n = new LocalizeController(this);
  private avatars: HTMLElement[] = [];

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("max")) this.layout();
  }

  private onSlot(e: Event) {
    this.avatars = (e.target as HTMLSlotElement).assignedElements() as HTMLElement[];
    this.layout();
  }

  /** Hides the avatars beyond `max` and stacks earlier ones on top. */
  private layout() {
    const { avatars } = this;
    const max = this.max ?? Infinity;
    avatars.forEach((a, i) => {
      a.hidden = i >= max;
      a.style.zIndex = String(avatars.length - i);
    });
    this.hiddenCount = Math.max(0, avatars.length - max);
    // The "+N" takes the size of the avatars.
    this.style.setProperty("--_bk-avatar-group-size", `var(--bk-avatar-size-${avatars[0]?.getAttribute("size") || "md"})`);
  }

  render() {
    return html`<slot @slotchange=${this.onSlot}></slot>${this.hiddenCount
      ? html`<span class="more" role="img" aria-label=${this.i18n.t("moreCount", { count: this.hiddenCount })}>+${this.hiddenCount}</span>`
      : nothing}`;
  }
}

define("bk-avatar-group", BkAvatarGroup);

declare global {
  interface HTMLElementTagNameMap { "bk-avatar-group": BkAvatarGroup; }
}
