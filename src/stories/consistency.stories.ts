import type { StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "../components/bk-stack.js";
import { SIZES, controlRow } from "./consistency.js";

/**
 * Components side by side, as they are composed in an app. Every control of one size has the same
 * height (`--bk-control-sm|md|lg`) and sits on one line. Every control with a frame has the border
 * of a field (`--bk-line-strong`). An icon button among labelled buttons takes their variant.
 * Light and dark stand next to each other, because differences show most in dark.
 * consistency.test.ts checks the heights, the text line, the icon sizes and the borders.
 */
export default { title: "Foundations/Consistency" };

const themed = (theme: "light" | "dark") => html`<div data-theme=${theme} class="demo-theme-stage">
  <bk-stack>${SIZES.map(controlRow)}</bk-stack>
</div>`;

/** Fields, segmented control, buttons and icon buttons at sm, md and lg. */
export const ControlRows: StoryObj = {
  name: "Control rows",
  render: () => html`<bk-stack>${themed("light")}${themed("dark")}</bk-stack>`,
};
