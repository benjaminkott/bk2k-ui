import type { LateParts } from "../late.js";

/** The loaders of the core set (icons/load.ts), in use when a name has no import. The condition `bk-static` replaces this module with static.ts. */
export const lateParts: LateParts = {
  "icons": () => import("../../icons/load.js"),
};
