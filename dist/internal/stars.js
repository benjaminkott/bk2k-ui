import { css, html } from "lit";
import { getIcon, registerIcons } from "../icons/registry.js";
import { styleMap } from "./style-map.js";
import "../components/bk-icon.js";
const SOLID_STAR = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M12 3.4 14.75 9.32 21.2 10.1 16.43 14.53 17.69 20.9 12 17.73 6.31 20.9 7.57 14.53 2.8 10.1 9.25 9.32Z"/></svg>`;
function registerSolidStar() {
  if (!getIcon("star-filled"))
    registerIcons({ "star-filled": SOLID_STAR });
}
function starShape(icon) {
  return getIcon(`${icon}-filled`) ? `${icon}-filled` : icon;
}
function starLayers(shape, fill) {
  return html`<span class="layer empty"><bk-icon name=${shape}></bk-icon></span>
    <span class="layer filled" style=${styleMap({ "--_bk-stars-fill": String(fill) })}><bk-icon name=${shape}></bk-icon></span>`;
}
const starStyles = css`
  .layer { grid-area: 1 / 1; display: grid; }
  .empty { color: var(--_bk-stars-empty); }
  .filled { color: var(--_bk-stars-filled); clip-path: inset(0 calc((1 - var(--_bk-stars-fill)) * 100%) 0 0); }
  :host(:dir(rtl)) .filled { clip-path: inset(0 0 0 calc((1 - var(--_bk-stars-fill)) * 100%)); }
  @media (forced-colors: active) { .empty { color: GrayText; } .filled { color: Highlight; } }
`;
export {
  registerSolidStar,
  starLayers,
  starShape,
  starStyles
};
//# sourceMappingURL=stars.js.map
