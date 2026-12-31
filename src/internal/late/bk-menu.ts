import type { LateParts } from "../late.js";

/** The search field of bk-menu (`filter`). The condition `bk-static` replaces this module with static.ts. */
export const lateParts: LateParts = {
  "bk-input-text": () => import("../../components/bk-input-text.js"),
};
