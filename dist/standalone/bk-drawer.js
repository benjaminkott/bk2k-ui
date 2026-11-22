import { f as e, t } from "./chunks/define-DuHOzgPA.js";
import { BkDialog as n } from "./bk-dialog.js";
// dist/components/bk-drawer.js
var r = class extends n {
	static properties = {
		...n.properties,
		placement: { reflect: !0 }
	};
	constructor() {
		super(), this.placement = "end";
	}
	static styles = [...n.styles, e`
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
};
t("bk-drawer", r);
export { r as BkDrawer };
