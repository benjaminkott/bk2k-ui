import type { LateParts } from "../late.js";

/** The copy button of bk-code-display, in use with `copyable`. The condition `bk-static` replaces this module with static.ts. */
export const lateParts: LateParts = {
  "bk-button-copy": () => import("../../components/bk-button-copy.js"),
};
