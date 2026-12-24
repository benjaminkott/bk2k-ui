/**
 * The theme choice of an example app. The library has no component for it: an app offers the
 * choice with a generic control (a `bk-segmented`, or a `bk-menu` of radio items) and applies it
 * with `setTheme()` or with its own setting.
 */
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { getTheme, resolvedTheme, setTheme, type Theme } from "../../theme.js";
import type { BkButton } from "../../components/bk-button.js";
import type { MenuSelectDetail } from "../../components/bk-menu.js";
import type { BkNavItem } from "../../components/bk-nav-item.js";
import "../../components/bk-button.js";
import "../../components/bk-menu.js";
import "../../components/bk-menu-item.js";
import "../../components/bk-nav.js";
import "../../components/bk-nav-item.js";
import "../../components/bk-segmented-item.js";
import "../../components/bk-segmented.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../icons/set/contrast.js";
import "../../icons/set/dark-mode.js";
import "../../icons/set/light-mode.js";
// end of icons

const THEMES: readonly (readonly [Theme, string, string])[] = [["system", "contrast", "System"], ["light", "light-mode", "Light"], ["dark", "dark-mode", "Dark"]];

interface Options {
  size?: "sm" | "md" | "lg";
  /** Segmented: show the names beside the icons. */
  labels?: boolean;
  slot?: string;
  class?: string;
}

/** Three options that are always in view (a settings row, a drawer). */
export const themeSegmented = (o: Options = {}) => html`<bk-segmented class=${ifDefined(o.class)} slot=${ifDefined(o.slot)} size=${o.size ?? "md"}
    value=${getTheme()} aria-label="Theme" @change=${(e: Event) => setTheme((e.target as HTMLElement & { value: Theme }).value)}>
  ${THEMES.map(([value, icon, label]) => html`<bk-segmented-item value=${value} icon=${icon} label=${label}>${o.labels ? label : ""}</bk-segmented-item>`)}
</bk-segmented>`;

// The button shows what is on screen now; the menu marks the choice.
const shown = () => (getTheme() === "system" ? "contrast" : resolvedTheme() === "dark" ? "dark-mode" : "light-mode");
const named = () => `Theme: ${THEMES.find(([value]) => value === getTheme())![2]}`;

const menuItems = () => THEMES.map(([value, icon, label]) => html`<bk-menu-item type="radio" name="theme" value=${value} icon=${icon} ?checked=${value === getTheme()}>${label}</bk-menu-item>`);

/** An icon button with a menu (a header). In a sidebar, each row has a label: use `themeNav` there. */
export const themeMenu = (o: Options = {}) => html`<bk-menu class=${ifDefined(o.class)} slot=${ifDefined(o.slot)}
    @select=${(e: CustomEvent<MenuSelectDetail>) => {
      setTheme(e.detail.value as Theme);
      const button = (e.currentTarget as HTMLElement).querySelector<BkButton>("bk-button")!;
      button.icon = shown();
      button.label = named();
    }}>
  <bk-button variant="ghost" slot="trigger" icon=${shown()} size=${o.size ?? "md"} label=${named()}></bk-button>
  ${menuItems()}
</bk-menu>`;

/** A row with an icon and a label that opens the menu (the footer row of a sidebar). */
export const themeNav = () => html`<bk-nav slot="sidebar-footer" label="Preferences">
  <bk-menu label="Appearance" @select=${(e: CustomEvent<MenuSelectDetail>) => {
    setTheme(e.detail.value as Theme);
    (e.currentTarget as HTMLElement).querySelector<BkNavItem>("bk-nav-item")!.icon = shown();
  }}>
    <bk-nav-item slot="trigger" icon=${shown()}>Appearance</bk-nav-item>
    ${menuItems()}
  </bk-menu>
</bk-nav>`;
