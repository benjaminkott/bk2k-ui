import type { LateParts } from "../late.js";

/** The dialog of a copy by hand (`copyByHand()` in clipboard.ts). The condition `bk-static` replaces this module with static.ts. */
export const lateParts: LateParts = {
  "bk-dialog": () => import("../../components/bk-dialog.js"),
  "bk-input-text": () => import("../../components/bk-input-text.js"),
  "bk-button": () => import("../../components/bk-button.js"),
};
