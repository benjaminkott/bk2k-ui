import type { LateParts } from "../late.js";

/** The element that only a field with `dictation` uses: the pulse line of its button while it waits. */
export const lateParts: LateParts = {
  "bk-spinner": () => import("../../components/bk-spinner.js"),
};
