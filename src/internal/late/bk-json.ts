import type { LateParts } from "../late.js";

/** The formatted Markdown of an open text in bk-json. */
export const lateParts: LateParts = {
  "bk-prose": () => import("../../components/bk-prose.js"),
};
