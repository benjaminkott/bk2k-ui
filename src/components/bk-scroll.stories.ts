import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-text.js";
import "./bk-menu-list.js";
import "./bk-menu-item.js";
import "./bk-scroll.js";

type Args = { axis: string; label: string };

const files = ["index.ts", "tokens.ts", "theme.ts", "state.ts", "format.ts", "i18n.ts", "shortcuts.ts", "presets.ts", "palettes.ts", "elevation.ts", "appearance.ts", "auto.ts"];

const meta = {
  title: "Layout/Scroll",
  component: "bk-scroll",
  parameters: { width: "xs" },
  args: { axis: "block", label: "Files" },
  argTypes: { axis: { control: "inline-radio", options: ["block", "inline", "both"] } },
  render: (a) => html`<bk-scroll class="demo-max-h-xs" axis=${a.axis} label=${a.label}>
    <bk-menu-list>${files.map((f) => html`<bk-menu-item>${f}</bk-menu-item>`)}</bk-menu-list>
  </bk-scroll>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `axis="inline"` for content that runs sideways, such as a line of code. The shadows sit at the inline start and end. */
export const Inline: Story = {
  args: { axis: "inline", label: "Code" },
  argTypes: { axis: { control: false } },
  render: (a) => html`<bk-scroll axis=${a.axis} label=${a.label}>
    <bk-text overflow="nowrap" mono>${"const longLine = [tokens, theme, state, format, i18n, shortcuts, presets, palettes, elevation, appearance].join(', ');"}</bk-text>
  </bk-scroll>`,
};
