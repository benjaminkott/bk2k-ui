import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a, t, u } from "./chunks/lit-CE6ENMV5.js";
import { c, l, t as e } from "./chunks/i18n-PfFKELlG.js";
import { t as o } from "./chunks/define-WfZfIn-y.js";
import { t as s } from "./chunks/events-CslF_ewR.js";
import { n, t as i } from "./chunks/slots-BVo3O-Mr.js";
import { t as r } from "./chunks/style-map-BYZZXTL2.js";
import { t as d } from "./chunks/styles-BFPFCrrC.js";
import "./chunks/bk-icon-CV9Kr1gS.js";
import "./chunks/add-Bki_Hz9C.js";
import "./chunks/label-DmUQDmlB.js";
// dist/i18n/parts/load/components/bk-image-tile-add.js
l("en", "components/bk-image-tile-add", { addPicture: "Add picture" }), c("components/bk-image-tile-add", { de: () => import("./chunks/bk-image-tile-add-C0uUoxRt.js") });
// dist/components/bk-image-tile-add.js
var f = class extends t {
	static shadowRootOptions = {
		...t.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		label: {},
		icon: {},
		ratio: { reflect: !0 },
		disabled: {
			type: Boolean,
			reflect: !0
		}
	};
	slots = new i(this);
	i18n = new e(this);
	constructor() {
		super(), this.label = "", this.icon = "add", this.disabled = !1;
	}
	static styles = [d, u`
    :host { display: block; min-inline-size: 0; }
    button {
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--bk-space-1-5);
      box-sizing: border-box; inline-size: 100%; aspect-ratio: var(--_bk-image-tile-add-ratio, var(--bk-image-tile-ratio, 1)); margin: 0; padding: var(--bk-image-tile-add-padding, var(--bk-space-3));
      border: var(--bk-border-width) dashed var(--bk-image-tile-add-border, var(--bk-line-strong));
      border-radius: var(--bk-image-tile-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      background: var(--bk-image-tile-add-bg, transparent); color: var(--bk-image-tile-add-fg, var(--bk-text-muted));
      font: inherit; font-size: var(--bk-image-tile-add-font-size, var(--bk-type-small)); line-height: var(--bk-line-height-body); text-align: center; cursor: pointer;
      transition: background-color var(--bk-duration-fast), border-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    .icon { flex: none; --bk-icon-size: var(--bk-image-tile-add-icon-size, var(--bk-icon-lg)); }
    .label { max-inline-size: 100%; overflow-wrap: anywhere; }
    @media (hover: hover) {
      button:hover:enabled {
        background: var(--bk-image-tile-add-hover-bg, var(--bk-hover)); border-color: var(--bk-image-tile-add-hover-border, var(--bk-line-hover)); color: var(--bk-image-tile-add-hover-fg, var(--bk-text));
      }
    }
    button:active:enabled { background: var(--bk-image-tile-add-pressed-bg, var(--bk-pressed)); }
    button:focus { outline: none; }
    button:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    button:disabled { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    @media (prefers-reduced-motion: reduce) { button { transition: none; } }
  `];
	render() {
		return a`<button type="button" part="base" ?disabled=${this.disabled} style=${r({ "--_bk-image-tile-add-ratio": this.ratio?.replace(":", "/") || void 0 })}
      @click=${() => s(this, "add")}>
      <bk-icon class="icon" part="icon" name=${this.icon}></bk-icon>
      <span class="label" part="label">${n(this.slots, this.label || this.i18n.t("addPicture"))}</span>
    </button>`;
	}
};
o("bk-image-tile-add", f);
export { f as BkImageTileAdd };
