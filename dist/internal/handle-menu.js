import { css, html, nothing } from "lit";
import "../components/bk-menu-context.js";
import "../components/bk-menu-item.js";
import "../components/bk-menu-divider.js";
function handleMenu(name, actions) {
  const choose = (e) => {
    e.stopPropagation();
    actions.find((a) => a.key === e.detail.value)?.run();
  };
  return html`<bk-menu-context class="handle-menu" label=${name} @select=${choose}>${actions.map((a) => html`${a.divider ? html`<bk-menu-divider></bk-menu-divider>` : nothing}<bk-menu-item value=${a.key} ?disabled=${a.disabled}>${a.label}</bk-menu-item>`)}</bk-menu-context>`;
}
const handleMenuStyles = css`
  .handle-menu { position: absolute; inset: 0 auto auto 0; inline-size: 0; block-size: 0; overflow: visible; }
`;
async function openHandleMenu(host, anchor, point) {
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
  openHandleMenu
};
//# sourceMappingURL=handle-menu.js.map
