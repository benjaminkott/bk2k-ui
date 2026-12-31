import type { LateParts } from "../late.js";

/** The large view of bk-diagram. The condition `bk-static` replaces this module with static.ts. */
export const lateParts: LateParts = {
  "bk-dialog": () => import("../../components/bk-dialog.js"),
};
