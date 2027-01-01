import { css, html, nothing } from "lit";
import { LateLoad } from "./late.js";
import { lateParts } from "#bk/internal/late/handle-menu.js";
const menuParts = new LateLoad(lateParts, "bk-menu-context", "bk-menu-item", "bk-menu-divider");
function loadHandleMenu() {
  return menuParts.start();
}
function handleMenu(name, actions) {
  const choose = (e) => {
    e.stopPropagation();
    actions.find((a) => a.key === e.detail.value)?.run();
  };
  void loadHandleMenu();
  return html`<bk-menu-context class="handle-menu" label=${name} @select=${choose}>${actions.map((a) => html`${a.divider ? html`<bk-menu-divider></bk-menu-divider>` : nothing}<bk-menu-item value=${a.key} icon=${a.icon} ?disabled=${a.disabled}>${a.label}</bk-menu-item>`)}</bk-menu-context>`;
}
const handleMenuStyles = css`
  .handle-menu { position: absolute; inset: 0 auto auto 0; inline-size: 0; block-size: 0; overflow: visible; }
  /* The menu loads late: until then its items stay out of view. */
  .handle-menu:not(:defined) { display: none; }
`;
async function openHandleMenu(host, anchor, point) {
  await loadHandleMenu();
  await new Promise((done) => setTimeout(done));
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
