import type { LateParts } from "../late.js";

/** The elements of the optional features of bk-table. The condition `bk-static` replaces this module with static.ts. */
export const lateParts: LateParts = {
  "bk-checkbox": () => import("../../components/bk-checkbox.js"),
  "bk-filter-bar": () => import("../../components/bk-filter-bar.js"),
  "bk-popover": () => import("../../components/bk-popover.js"),
  "bk-menu-context": () => import("../../components/bk-menu-context.js"),
  "bk-menu-item": () => import("../../components/bk-menu-item.js"),
  "bk-menu-divider": () => import("../../components/bk-menu-divider.js"),
  "bk-menu-label": () => import("../../components/bk-menu-label.js"),
  "bk-input-number": () => import("../../components/bk-input-number.js"),
  "bk-input-text": () => import("../../components/bk-input-text.js"),
  "bk-skeleton": () => import("../../components/bk-skeleton.js"),
  "bk-select": () => import("../../components/bk-select.js"),
};
