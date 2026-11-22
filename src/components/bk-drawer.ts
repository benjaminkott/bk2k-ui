import { css } from "lit";
import { define } from "../internal/define.js";
import { BkDialog } from "./bk-dialog.js";

export type DrawerPlacement = "start" | "end" | "top" | "bottom";

/**
 * A modal panel that slides in from an edge of the viewport: filters, details of a selected row,
 * settings, a navigation sheet on a phone. It is a `<bk-dialog>` with another placement, so
 * everything works the same: `open`/`show()`/`close(value)`, `data-close` children, Esc, backdrop,
 * focus trap, `heading`/`description`, `footer` actions, `bare`.
 *
 * ```html
 * <bk-drawer heading="Filters" placement="end">
 *   <bk-stack>…fields…</bk-stack>
 *   <bk-button slot="footer" data-close value="cancel">Cancel</bk-button>
 *   <bk-button slot="footer" data-close value="apply" variant="solid" tone="accent">Apply</bk-button>
 * </bk-drawer>
 * ```
 *
 * `placement` follows the writing direction: `end` is the right edge in left-to-right pages.
 * The drawer fills the edge it sits on; `size` sets its width (start/end) or height (top/bottom);
 * `full` covers the viewport (a full-screen sheet on a phone).
 * The body scrolls between the header and the footer.
 *
 * Like the dialog it is behaviour around content: anything shown in a drawer should also work inline.
 *
 * @slot - Body content.
 * @slot header - Custom header content instead of `heading`/`description`.
 * @slot footer - Actions, at the end; block content (`div`, `p`, `bk-stack`, `bk-bar`) fills the row.
 * @csspart dialog - The native `<dialog>`.
 * @csspart header - Header row.
 * @csspart heading - The heading.
 * @csspart description - The description under the heading.
 * @csspart close - The close button.
 * @csspart body - The body wrapper (scrolls).
 * @csspart footer - The footer row.
 * @cssprop --bk-drawer-size - Width (start/end) or height (top/bottom) (default from `size`: --bk-drawer-size-sm|md|lg; `full`: the viewport).
 * @cssprop --bk-drawer-radius - Radius of the two inner corners (default --bk-radius-xl).
 * @cssprop --bk-dialog-bg - Background (default --bk-layer-modal-bg); the other --bk-dialog-* tokens apply too.
 * @fires close - After the drawer closed; `event.detail.returnValue` says how. Does not bubble.
 * @fires cancel - Before closing by Esc, backdrop or close button; cancelable to keep it open. Does not bubble.
 * @fires open - After the drawer opened. Does not bubble.
 *
 * @tag bk-drawer
 */
export class BkDrawer extends BkDialog {
  static properties = {
    ...BkDialog.properties,
    placement: { reflect: true },
  };

  /** Edge it slides in from: `start`, `end` (default), `top`, `bottom`. */
  declare placement: DrawerPlacement;
  /** Width (start/end) or height (top/bottom): `sm` (320px), `md` (400px, default), `lg` (560px), `full` (the whole viewport). */
  declare size: "sm" | "md" | "lg" | "full";

  constructor() {
    super();
    this.placement = "end";
  }

  static styles = [...BkDialog.styles, css`
    :host { --_size: var(--bk-drawer-size, var(--bk-drawer-size-md)); --_r: var(--bk-drawer-radius, var(--bk-radius-xl)); }
    :host([size="sm"]) { --_size: var(--bk-drawer-size, var(--bk-drawer-size-sm)); }
    :host([size="lg"]) { --_size: var(--bk-drawer-size, var(--bk-drawer-size-lg)); }
    :host([size="full"]) { --_size: 100vmax; } /* capped to the viewport below */

    dialog {
      --_from: 100% 0;
      margin: 0; max-width: none; max-height: none; border-radius: 0;
      opacity: 1; scale: 1; translate: var(--_from);
      transition: translate var(--bk-duration) var(--bk-ease),
        overlay var(--bk-duration) allow-discrete, display var(--bk-duration) allow-discrete;
    }
    dialog[open] { opacity: 1; scale: 1; translate: 0 0; }
    @starting-style { dialog[open] { opacity: 1; scale: 1; translate: var(--_from); } }

    :host([placement="start"]) dialog, :host([placement="end"]) dialog {
      width: min(var(--_size), 100vw); height: 100dvh; inset-block: 0;
    }
    :host([placement="end"]) dialog {
      inset-inline: auto 0; border-start-start-radius: var(--_r); border-end-start-radius: var(--_r);
    }
    :host([placement="start"]) dialog {
      --_from: -100% 0;
      inset-inline: 0 auto; border-start-end-radius: var(--_r); border-end-end-radius: var(--_r);
    }
    :host([placement="end"]:dir(rtl)) dialog { --_from: -100% 0; }
    :host([placement="start"]:dir(rtl)) dialog { --_from: 100% 0; }

    :host([placement="top"]) dialog, :host([placement="bottom"]) dialog {
      width: 100vw; height: min(var(--_size), 100dvh); inset-inline: 0;
    }
    :host([placement="bottom"]) dialog {
      --_from: 0 100%;
      inset-block: auto 0; border-start-start-radius: var(--_r); border-start-end-radius: var(--_r);
    }
    :host([placement="top"]) dialog {
      --_from: 0 -100%;
      inset-block: 0 auto; border-end-start-radius: var(--_r); border-end-end-radius: var(--_r);
    }
  `];
}

define("bk-drawer", BkDrawer);

declare global {
  interface HTMLElementTagNameMap { "bk-drawer": BkDrawer; }
}
