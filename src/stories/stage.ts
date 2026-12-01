import { html } from "lit";

/** Where a demo that is about a screen size runs: the whole preview, or a tablet's or phone's size. */
export const SCREENS = ["full", "tablet", "phone"] as const;
export type Screen = (typeof SCREENS)[number];

/**
 * Story-only stage: a plain box that limits the space and is the container for container queries.
 * The stage scales nothing and draws nothing around it, so the demo behaves as it does in an app (sizes
 * in .storybook/preview.css). Stories use `parameters: { stage: "phone" }`, or this function where
 * the screen comes from an arg.
 */
export const stage = (content: unknown, screen: Screen = "full") => html`<div class="demo-screen demo-screen-${screen}">${content}</div>`;
