import type { LateParts } from "../late.js";

/** The comparison and the histogram of the image editor. The condition `bk-static` replaces this module with static.ts. */
export const lateParts: LateParts = {
  "bk-image-compare": () => import("../../components/bk-image-compare.js"),
  "bk-chart-levels": () => import("../../components/bk-chart-levels.js"),
};
