import type { LateParts } from "../late.js";

/** The chips of bk-combobox with `multiple`. The condition `bk-static` replaces this module with static.ts. */
export const lateParts: LateParts = {
  "bk-chip": () => import("../../components/bk-chip.js"),
};
