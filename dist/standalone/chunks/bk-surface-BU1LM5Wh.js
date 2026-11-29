import { o as e, p as t, t as n, u as r } from "./define-DLAUWXzs.js";
import { t as i } from "./styles-cWiQpthe.js";
// dist/internal/space.js
function a(e, t) {
	return e ? e === "0" ? "0" : /^\d+$/.test(e) ? `var(--bk-space-${e})` : e : t;
}
// dist/components/bk-surface.js
var o = class extends e {
	static properties = {
		layer: { reflect: !0 },
		padding: { reflect: !0 },
		radius: { reflect: !0 },
		bordered: {
			type: Boolean,
			reflect: !0
		},
		tone: { reflect: !0 },
		layered: {
			type: Boolean,
			reflect: !0
		},
		selected: {
			type: Boolean,
			reflect: !0
		}
	};
	constructor() {
		super(), this.layer = "raised", this.padding = "4", this.radius = "lg", this.bordered = !1, this.layered = !1, this.selected = !1;
	}
	static styles = [i, t`
    :host {
      display: block; min-width: 0;
      --_bg: var(--bk-layer-raised-bg); --_bd: var(--bk-layer-raised-border); --_sh: var(--bk-layer-raised-shadow);
      background: var(--bk-surface-bg, var(--_bg)); color: var(--bk-text);
      border: var(--bk-border-width) solid var(--bk-surface-border, var(--_bd));
      box-shadow: var(--bk-surface-shadow, var(--_sh));
      border-radius: var(--bk-surface-radius, var(--_radius, var(--bk-radius-container, var(--bk-radius-lg))));
      padding: var(--bk-surface-padding, var(--_pad, var(--bk-space-4)));
    }
    :host([layer="base"]) { --_bg: var(--bk-layer-base-bg); --_bd: transparent; --_sh: none; }
    :host([layer="sunken"]) { --_bg: var(--bk-layer-sunken-bg); --_bd: transparent; --_sh: none; }
    :host([layer="sticky"]) { --_bg: var(--bk-layer-sticky-bg); --_bd: var(--bk-layer-sticky-border); --_sh: none; }
    :host([layer="overlay"]) { --_bg: var(--bk-layer-overlay-bg); --_bd: var(--bk-layer-overlay-border); --_sh: var(--bk-layer-overlay-shadow); }
    :host([layer="modal"]) { --_bg: var(--bk-layer-modal-bg); --_bd: var(--bk-layer-modal-border); --_sh: var(--bk-layer-modal-shadow); }
    :host([bordered]) { --_bd: var(--bk-layer-border); }
    /* One level up: the tokens re-derive on the host (scope root), so its own background is the new base. */
    :host([layered]) { --bk-level: 1; --_bg: var(--bk-layer-base-bg); }
    :host([tone="neutral"]) { --_soft: var(--bk-neutral-soft); --_solid: var(--bk-neutral-solid); }
    :host([tone="accent"]) { --_soft: var(--bk-accent-soft); --_solid: var(--bk-accent-solid); }
    :host([tone="info"]) { --_soft: var(--bk-info-soft); --_solid: var(--bk-info-solid); }
    :host([tone="success"]) { --_soft: var(--bk-success-soft); --_solid: var(--bk-success-solid); }
    :host([tone="warning"]) { --_soft: var(--bk-warning-soft); --_solid: var(--bk-warning-solid); }
    :host([tone="danger"]) { --_soft: var(--bk-danger-soft); --_solid: var(--bk-danger-solid); }
    :host([tone="attention"]) { --_soft: var(--bk-attention-soft); --_solid: var(--bk-attention-solid); }
    /* Tone: the tint lies over the layer background, so --bk-surface-bg stays the base. */
    :host([tone]) {
      background: linear-gradient(var(--bk-surface-tone-bg, var(--_soft)), var(--bk-surface-tone-bg, var(--_soft))), var(--bk-surface-bg, var(--_bg));
      border-color: var(--bk-surface-tone-border, color-mix(in oklab, var(--_solid) 22%, var(--bk-line)));
    }
    :host([selected]) {
      border-color: var(--bk-surface-selected-border, var(--bk-line-hover));
      box-shadow: var(--bk-surface-selected-ring, var(--bk-ring-focus)), var(--bk-surface-shadow, var(--_sh));
      transition: border-color var(--bk-duration-fast) var(--bk-ease), box-shadow var(--bk-duration-fast) var(--bk-ease);
    }
    :host([radius="none"]) { --_radius: 0; }
    :host([radius="sm"]) { --_radius: var(--bk-radius-sm); }
    :host([radius="md"]) { --_radius: var(--bk-radius-md); }
    :host([radius="xl"]) { --_radius: var(--bk-radius-xl); }
    :host([radius="full"]) { --_radius: var(--bk-radius-full); }
    @media (forced-colors: active) { :host { border-color: CanvasText; } :host([selected]) { border-color: Highlight; outline: var(--bk-border-width) solid Highlight; } }
    @media (prefers-reduced-motion: reduce) { :host { transition: none; } }
  `];
	willUpdate(e) {
		e.has("padding") && this.style.setProperty("--_pad", a(this.padding, "var(--bk-space-4)")), e.has("layered") && (this.layered || e.get("layered")) && this.toggleAttribute("data-bk-scope", this.layered);
	}
	render() {
		return r`<slot></slot>`;
	}
};
n("bk-surface", o);
export { o as t };
