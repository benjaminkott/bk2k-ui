import type { LateParts } from "../late.js";

/** The drawer of bk-shell-app on a narrow screen. The condition `bk-static` replaces this module with static.ts. */
export const lateParts: LateParts = {
  "bk-drawer": () => import("../../components/bk-drawer.js"),
};
