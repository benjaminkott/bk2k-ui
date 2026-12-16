import type { LateParts } from "../late.js";

/** The detail of bk-json-browser: the table of an array of objects, and the formatted Markdown of a string. */
export const lateParts: LateParts = {
  "bk-table": () => import("../../components/bk-table.js"),
  "bk-prose": () => import("../../components/bk-prose.js"),
};
