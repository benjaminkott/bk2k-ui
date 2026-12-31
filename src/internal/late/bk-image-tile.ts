import type { LateParts } from "../late.js";

/** The checkbox of a tile with `selectable`. The condition `bk-static` replaces this module with static.ts. */
export const lateParts: LateParts = {
  "bk-checkbox": () => import("../../components/bk-checkbox.js"),
};
