import { css, isServer, nothing, type PropertyValues, type TemplateResult } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import { getIcon, onIconsChanged } from "../icons/registry.js";
import { lateParts } from "#bk/internal/late/bk-icon.js";
// icon-imports: none (the element draws the icons that others name; its tones are no icons)

export type IconTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";

/**
 * An SVG icon from the icon registry. It is 1em by default, so it follows the surrounding font
 * size, and it draws in `currentColor`.
 *
 * `tone` sets the text colour of a meaning (a check in `success`, an error in `danger`).
 * `muted` makes the icon quiet like secondary text. Without them the icon uses the colour of the text around it.
 *
 * An icon of the core set loads when a page first names it, so the app needs no import for it. A bundler puts each
 * icon in its own chunk, so a page loads only the icons that it shows. To draw an icon in the first paint (and
 * on the server), import it (`import "@bk2k/ui/icons/home.js"`) or the whole set (`@bk2k/ui/icons/core.js`).
 *
 * The icon is decorative by default (hidden from assistive technology). Set a `label` when the icon has meaning on
 * its own.
 *
 * @cssprop --bk-icon-size - Width and height (default 1em).
 * @cssprop --bk-icon-spin-duration - One revolution of `spin` (default three times `--bk-duration-slow`).
 * @cssprop --bk-icon-color - Colour (default from `tone` and `muted`, else the colour of the text around it).
 * @csspart svg - The rendered svg element.
 *
 * @tag bk-icon
 * @a11y Decoration by default: hidden from assistive technology. With `label` the icon is an image with that name.
 */
export class BkIcon extends BkElement {
  static properties = {
    name: { reflect: true, useDefault: true },
    label: {},
    size: { reflect: true },
    spin: { type: Boolean, reflect: true, useDefault: true },
    tone: { reflect: true },
    muted: { type: Boolean, reflect: true },
  };

  /** Registered icon name, for example `close`, `search`, `chevron-down`. */
  declare name: string;
  /** Accessible name. Without it the icon is decorative. */
  declare label: string;
  /** Preset size: `xs` (12px), `sm` (16px), `md` (20px), `lg` (24px) or `xl` (32px). Omit it to follow the font size. */
  declare size: "xs" | "sm" | "md" | "lg" | "xl" | undefined;
  /** Rotates the icon, for a busy state (`progress-activity`, `sync`). With reduced motion the icon does not move. */
  declare spin: boolean;
  /** Meaning: the icon uses the text colour of the tone. Omit it to keep the colour of the text around it. */
  declare tone: IconTone | undefined;
  /** Quiet like secondary text (`--bk-text-muted`). `tone` has priority over it. */
  declare muted: boolean;

  private off?: () => void;

  /** The role and the name. The host has only the attributes that the app sets. */
  private internals = this.attachInternals();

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

  protected willUpdate(changed: PropertyValues) {
    // An icon of the core set that nobody imported loads now; the registry draws it again when it is there.
    if (changed.has("name") && this.name && !isServer && !getIcon(this.name)) void loadIcon(this.name, this);
    // This code sets the host ARIA (once per change), never during render.
    if (!changed.has("label")) return;
    const i = this.internals;
    i.role = this.label ? "img" : null;
    i.ariaLabel = this.label || null;
    i.ariaHidden = this.label ? null : "true";
  }

  connectedCallback() {
    super.connectedCallback();
    // A new icon changes only the elements that show it.
    this.off = onIconsChanged(() => { if (getIcon(this.name) !== this.shown) this.requestUpdate(); });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.off?.();
  }

  /** The drawing that shows. */
  private shown: string | undefined;
  render() {
    this.shown = getIcon(this.name);
    return template(this.name) ?? nothing;
  }
}

/** The names that a `<bk-icon>` requested and did not find: loading, loaded or unknown. */
const asked = new Set<string>();
/** The icons of the core set that a page loaded late, when an element named them (the tests read this list). */
export const lateIcons = new Set<string>();

/**
 * Loads an icon of the core set that no code imported, once. A name without a loader shows a warning with the element, once: a name
 * outside the set, or any name in a bundle with the condition `bk-static` (it has no loaders).
 * The list of the loaders is large, so it loads late too: an app that imports its icons never loads it.
 */
async function loadIcon(name: string, el: BkIcon): Promise<void> {
  if (asked.has(name)) return;
  asked.add(name);
  const loaders = await (lateParts["icons"]?.() as Promise<typeof import("../icons/load.js")> | undefined)?.catch(() => undefined);
  // Another module can register the icon while the list loads.
  if (getIcon(name)) return;
  const load = loaders?.iconLoaders[name];
  if (load) {
    lateIcons.add(name);
    load().catch(() => console.warn(`<bk-icon>: cannot load the icon "${name}".`, el));
    return;
  }
  console.warn(`<bk-icon>: no code loaded the icon "${name}". For an icon of the core set, add: import "@bk2k/ui/icons/${name}.js"; for another icon, register it with registerIcons().`, el);
}

/**
 * One Lit template per icon SVG string, shared by every `<bk-icon>` showing it. Lit caches parsed
 * templates by their strings array, so Lit parses the SVG once per page instead of once per icon
 * (unsafeSVG would build a fresh template for each instance).
 */
const templates = new Map<string, TemplateResult>();
function template(name: string): TemplateResult | undefined {
  const svg = getIcon(name);
  if (!svg) return undefined;
  let tpl = templates.get(svg);
  if (!tpl) {
    const markup = svg.replace("<svg", '<svg part="svg" aria-hidden="true" focusable="false"');
    const strings = Object.assign([markup], { raw: [markup] }) as unknown as TemplateStringsArray;
    tpl = { ["_$litType$"]: 1, strings, values: [] } as unknown as TemplateResult;
    templates.set(svg, tpl);
  }
  return tpl;
}

define("bk-icon", BkIcon);

declare global {
  interface HTMLElementTagNameMap { "bk-icon": BkIcon; }
}
