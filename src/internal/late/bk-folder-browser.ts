import type { LateParts } from "../late.js";

/**
 * The optional parts of bk-folder-browser: the menu of the places, and the name field of `creatable` with its busy mark.
 * The condition `bk-static` replaces this module with static.ts.
 */
export const lateParts: LateParts = {
  "bk-menu": () => import("../../components/bk-menu.js"),
  "bk-input-text": () => import("../../components/bk-input-text.js"),
  "bk-spinner": () => import("../../components/bk-spinner.js"),
};
