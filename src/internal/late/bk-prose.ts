import type { LateParts } from "../late.js";

/** The Source/Preview switch of a Markdown code block in bk-prose. The condition `bk-static` replaces this module with static.ts. */
export const lateParts: LateParts = {
  "bk-segmented": () => import("../../components/bk-segmented.js"),
  "bk-segmented-item": () => import("../../components/bk-segmented-item.js"),
};
