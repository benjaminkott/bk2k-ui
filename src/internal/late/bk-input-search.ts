import type { LateParts } from "../late.js";

/** The chips of the qualifiers of bk-input-search. The condition `bk-static` replaces this module with static.ts. */
export const lateParts: LateParts = {
  "bk-chip": () => import("../../components/bk-chip.js"),
};
