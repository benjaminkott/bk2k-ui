import type { LateParts } from "../late.js";

/** The "More" menu of bk-overflow, in use when an item does not fit or the slot `menu` has entries. The condition `bk-static` replaces this module with static.ts. */
export const lateParts: LateParts = {
  "bk-menu": () => import("../../components/bk-menu.js"),
  "bk-menu-item": () => import("../../components/bk-menu-item.js"),
  "bk-menu-divider": () => import("../../components/bk-menu-divider.js"),
};
