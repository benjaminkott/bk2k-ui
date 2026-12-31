import { css, isServer, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import { getIcon, onIconsChanged } from "../icons/registry.js";
import { lateParts } from "#bk/internal/late/bk-icon.js";
class BkIcon extends BkElement {
  static properties = {
    name: { reflect: true, useDefault: true },
    label: {},
    size: { reflect: true },
    spin: { type: Boolean, reflect: true, useDefault: true },
    tone: { reflect: true },
    muted: { type: Boolean, reflect: true }
  };
  off;
  /** The role and the name. The host has only the attributes that the app sets. */
  internals = this.attachInternals();
  constructor() {
    super();
    this.name = "";
    this.label = "";
    this.muted = false;
    this.spin = false;
  }
  static styles = [base, css`
    :host {
      display: inline-flex; flex: none; vertical-align: middle;
      width: var(--bk-icon-size, 1em); height: var(--bk-icon-size, 1em);
      /* currentColor on color is the colour of the text around it. */
      --_bk-icon-c: currentColor; color: var(--bk-icon-color, var(--_bk-icon-c));
    }
    :host([muted]) { --_bk-icon-c: var(--bk-text-muted); }
    :host([tone="neutral"]) { --_bk-icon-c: var(--bk-text); }
    :host([tone="accent"]) { --_bk-icon-c: var(--bk-accent-text); }
    :host([tone="info"]) { --_bk-icon-c: var(--bk-info-text); }
    :host([tone="success"]) { --_bk-icon-c: var(--bk-success-text); }
    :host([tone="warning"]) { --_bk-icon-c: var(--bk-warning-text); }
    :host([tone="danger"]) { --_bk-icon-c: var(--bk-danger-text); }
    :host([tone="attention"]) { --_bk-icon-c: var(--bk-attention-text); }
    :host([size="xs"]) { --bk-icon-size: var(--bk-icon-xs); }
    :host([size="sm"]) { --bk-icon-size: var(--bk-icon-sm); }
    :host([size="md"]) { --bk-icon-size: var(--bk-icon-md); }
    :host([size="lg"]) { --bk-icon-size: var(--bk-icon-lg); }
    :host([size="xl"]) { --bk-icon-size: var(--bk-icon-xl); }
    svg { width: 100%; height: 100%; display: block; }
    /* An SVG with its own fill (a stroke icon has fill="none") keeps it; its stroke stays as the SVG sets it. */
    svg:not([fill]) { fill: currentColor; }
    :host([spin]) svg { animation: bk-icon-spin var(--bk-icon-spin-duration, calc(3 * var(--bk-duration-slow))) linear infinite; }
    @keyframes bk-icon-spin { to { transform: rotate(1turn); } }
    @media (prefers-reduced-motion: reduce) { :host([spin]) svg { animation: none; } }
  `];
  willUpdate(changed) {
    if (changed.has("name") && this.name && !isServer && !getIcon(this.name))
      void loadIcon(this.name, this);
    if (!changed.has("label"))
      return;
    const i = this.internals;
    i.role = this.label ? "img" : null;
    i.ariaLabel = this.label || null;
    i.ariaHidden = this.label ? null : "true";
  }
  connectedCallback() {
    super.connectedCallback();
    this.off = onIconsChanged(() => {
      if (getIcon(this.name) !== this.shown)
        this.requestUpdate();
    });
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.off?.();
  }
  /** The drawing that shows. */
  shown;
  render() {
    this.shown = getIcon(this.name);
    return template(this.name) ?? nothing;
  }
}
const asked = /* @__PURE__ */ new Set();
const lateIcons = /* @__PURE__ */ new Set();
async function loadIcon(name, el) {
  if (asked.has(name))
    return;
  asked.add(name);
  const loaders = await lateParts["icons"]?.()?.catch(() => void 0);
  if (getIcon(name))
    return;
  const load = loaders?.iconLoaders[name];
  if (load) {
    lateIcons.add(name);
    load().catch(() => console.warn(`<bk-icon>: cannot load the icon "${name}".`, el));
    return;
  }
  console.warn(`<bk-icon>: no code loaded the icon "${name}". For an icon of the core set, add: import "@bk2k/ui/icons/${name}.js"; for another icon, register it with registerIcons().`, el);
}
const templates = /* @__PURE__ */ new Map();
function template(name) {
  const svg = getIcon(name);
  if (!svg)
    return void 0;
  let tpl = templates.get(svg);
  if (!tpl) {
    const markup = svg.replace("<svg", '<svg part="svg" aria-hidden="true" focusable="false"');
    const strings = Object.assign([markup], { raw: [markup] });
    tpl = { ["_$litType$"]: 1, strings, values: [] };
    templates.set(svg, tpl);
  }
  return tpl;
}
define("bk-icon", BkIcon);
export {
  BkIcon,
  lateIcons
};
//# sourceMappingURL=bk-icon.js.map
