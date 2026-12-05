import type { LateParts } from "../late.js";

/** The elements of the handle menu (internal/handle-menu.ts). The condition `bk-static` replaces this module with static.ts. */
export const lateParts: LateParts = {
  "bk-menu-context": () => import("../../components/bk-menu-context.js"),
  "bk-menu-item": () => import("../../components/bk-menu-item.js"),
  "bk-menu-divider": () => import("../../components/bk-menu-divider.js"),
};
