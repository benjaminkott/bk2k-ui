import { css, html, nothing } from "lit";
import "../components/bk-menu-context.js";
import "../components/bk-menu-item.js";
import "../components/bk-menu-divider.js";
/**
 * The menu behind a handle or a divider: the single-pointer way to do what a drag does (WCAG 2.2
 * SC 2.5.7). The host renders it in its own shadow root and opens it with `openHandleMenu()`.
 */
export function handleMenu(name, actions) {
    const choose = (e) => {
        e.stopPropagation(); // the choice is the host's business, not the page's
        actions.find((a) => a.key === e.detail.value)?.run();
    };
    return html `<bk-menu-context class="handle-menu" label=${name} @select=${choose}>${actions.map((a) => html `${a.divider ? html `<bk-menu-divider></bk-menu-divider>` : nothing}<bk-menu-item value=${a.key} ?disabled=${a.disabled}>${a.label}</bk-menu-item>`)}</bk-menu-context>`;
}
/** Styles of the menu element: it takes no room; its panel opens in the top layer. */
export const handleMenuStyles = css `
  .handle-menu { position: absolute; inset: 0 auto auto 0; inline-size: 0; block-size: 0; overflow: visible; }
`;
/** Opens the menu of `host` below `anchor` (a handle, a divider) or at a point. Focus returns to the element that had it. */
export async function openHandleMenu(host, anchor, point) {
    await host.updateComplete;
    const menu = host.renderRoot.querySelector(".handle-menu");
    if (!menu)
        return;
    await menu.updateComplete;
    const r = anchor.getBoundingClientRect();
    await menu.showAt(point?.x ?? r.left, point?.y ?? r.bottom, anchor);
}
//# sourceMappingURL=handle-menu.js.map