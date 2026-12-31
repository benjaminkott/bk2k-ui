import type { LateParts } from "../late.js";

/** The list behind the "+N" of bk-avatar-group. The condition `bk-static` replaces this module with static.ts. */
export const lateParts: LateParts = {
  "bk-popover": () => import("../../components/bk-popover.js"),
  "bk-item-group": () => import("../../components/bk-item-group.js"),
  "bk-item": () => import("../../components/bk-item.js"),
};
