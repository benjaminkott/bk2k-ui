import { css, html, nothing } from "lit";
import { LateLoad } from "./late.js";
const menuParts = new LateLoad(() => Promise.all([
  import("../components/bk-menu-context.js"),
  import("../components/bk-menu-item.js"),
  import("../components/bk-menu-divider.js")
]));
function loadHandleMenu() {
  return menuParts.start();
}
function handleMenu(name, actions) {
  const choose = (e) => {
    e.stopPropagation();
    actions.find((a) => a.key === e.detail.value)?.run();
  };
  void loadHandleMenu();
  return html`<bk-menu-context class="handle-menu" label=${name} @select=${choose}>${actions.map((a) => html`${a.divider ? html`<bk-menu-divider></bk-menu-divider>` : nothing}<bk-menu-item value=${a.key} ?disabled=${a.disabled}>${a.label}</bk-menu-item>`)}</bk-menu-context>`;
}
const handleMenuStyles = css`
  .handle-menu { position: absolute; inset: 0 auto auto 0; inline-size: 0; block-size: 0; overflow: visible; }
  /* The menu loads late: until then its items stay out of view. */
  .handle-menu:not(:defined) { display: none; }
`;
async function openHandleMenu(host, anchor, point) {
  await loadHandleMenu();
  await host.updateComplete;
  const menu = host.renderRoot.querySelector(".handle-menu");
  if (!menu)
    return;
  await menu.updateComplete;
  const r = anchor.getBoundingClientRect();
  await menu.showAt(point?.x ?? r.left, point?.y ?? r.bottom, anchor);
}
export {
  handleMenu,
  handleMenuStyles,
  loadHandleMenu,
  openHandleMenu
};
//# sourceMappingURL=handle-menu.js.map
