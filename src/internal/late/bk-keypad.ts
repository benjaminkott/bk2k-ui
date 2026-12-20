import type { LateParts } from "../late.js";

/** The elements that only an `editable` keypad uses. */
export const lateParts: LateParts = {
  "bk-button": () => import("../../components/bk-button.js"),
  "bk-sortable": () => import("../../components/bk-sortable.js"),
};
