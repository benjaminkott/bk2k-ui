import { css, html, nothing, type LitElement } from "lit";
import { LateLoad } from "./late.js";
import { lateParts } from "#bk/internal/late/handle-menu.js";
import type { BkMenuContext } from "../components/bk-menu-context.js";

/** The elements of the menu: a host loads them when it renders the menu, not with its own code. */
const menuParts = new LateLoad(lateParts, "bk-menu-context", "bk-menu-item", "bk-menu-divider");

/** One entry of a handle menu: a move or a size step that also exists for the keyboard. */
export interface HandleAction {
  key: string;
  label: string;
  /** The name of a core icon. The host imports it (`make icons`). In right-to-left text the host gives the mirrored arrow. */
  icon: string;
  /** The step does not apply (the item is first, the pane is at its limit). */
  disabled?: boolean;
  /** A divider stands before the entry. */
  divider?: boolean;
  run: () => void;
}

/** Loads the elements of the menu. Returns the promise while the load runs, undefined after it. */
export function loadHandleMenu() {
  return menuParts.start();
}

/**
 * The menu behind a handle or a divider: the single-pointer way to do what a drag does (WCAG 2.2
 * SC 2.5.7). The host renders it in its own shadow root and opens it with `openHandleMenu()`.
 */
export function handleMenu(name: string, actions: HandleAction[]) {
  const choose = (e: CustomEvent<{ value: string }>) => {
    e.stopPropagation(); // the choice is the host's business, not the page's
    actions.find((a) => a.key === e.detail.value)?.run();
  };
  void loadHandleMenu();
  return html`<bk-menu-context class="handle-menu" label=${name} @select=${choose}>${actions.map((a) =>
    html`${a.divider ? html`<bk-menu-divider></bk-menu-divider>` : nothing}<bk-menu-item value=${a.key} icon=${a.icon} ?disabled=${a.disabled}>${a.label}</bk-menu-item>`)}</bk-menu-context>`;
}

/** Styles of the menu element: it takes no room; its panel opens in the top layer. */
export const handleMenuStyles = css`
  .handle-menu { position: absolute; inset: 0 auto auto 0; inline-size: 0; block-size: 0; overflow: visible; }
  /* The menu loads late: until then its items stay out of view. */
  .handle-menu:not(:defined) { display: none; }
`;

/** Opens the menu of `host` below `anchor` (a handle, a divider) or at a point. Focus returns to the element that had it. */
export async function openHandleMenu(host: LitElement, anchor: Element, point?: { x: number; y: number }) {
  await loadHandleMenu();
  // A tap opens it during `pointerup`. After that event, the browser closes each popover that the finger did not press.
  await new Promise((done) => setTimeout(done));
  await host.updateComplete;
  const menu = host.renderRoot.querySelector<BkMenuContext>(".handle-menu");
  if (!menu) return;
  await menu.updateComplete;
  const r = anchor.getBoundingClientRect();
  await menu.showAt(point?.x ?? r.left, point?.y ?? r.bottom, anchor);
}
