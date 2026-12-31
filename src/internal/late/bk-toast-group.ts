import type { LateParts } from "../late.js";

/** The bar of a toast with `progress`. The condition `bk-static` replaces this module with static.ts. */
export const lateParts: LateParts = {
  "bk-progress": () => import("../../components/bk-progress.js"),
};
