import type { LateParts } from "../late.js";

/** The "More" menu of bk-tabs, in use when tabs do not fit. The condition `bk-static` replaces this module with static.ts. */
export const lateParts: LateParts = {
  "bk-menu": () => import("../../components/bk-menu.js"),
  "bk-menu-item": () => import("../../components/bk-menu-item.js"),
};
