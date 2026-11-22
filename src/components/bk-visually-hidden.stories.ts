import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-visually-hidden.js";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-icon-button.js";
import "./bk-text.js";

type Args = { focusable: boolean };

const meta = {
  title: "Display/Visually Hidden",
  component: "bk-visually-hidden",
  args: { focusable: true },
  parameters: { width: "md" },
  render: (a) => html`<bk-bar>
    <bk-visually-hidden ?focusable=${a.focusable}><bk-button size="sm">Skip to the conversation</bk-button></bk-visually-hidden>
    <bk-text>Press Tab: the button shows while it has the focus.</bk-text>
  </bk-bar>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** Text for screen readers only: the icon says "new tab" to the eye, the hidden words say it to the ear. */
export const ScreenReaderText: Story = {
  name: "Screen reader text",
  argTypes: { focusable: { control: false } },
  render: () => html`<bk-text>Read the guide <bk-visually-hidden>(opens in a new tab)</bk-visually-hidden></bk-text>`,
};

/** A keyboard path the pointer does not need: the header of a pane drags it, its move button shows on focus. */
export const MoveHandle: Story = {
  name: "Move handle",
  argTypes: { focusable: { control: false } },
  render: () => html`<bk-bar>
    <bk-visually-hidden focusable><bk-icon-button variant="ghost" size="sm" icon="drag-indicator" label="Move this pane"></bk-icon-button></bk-visually-hidden>
    <bk-text strong>Build</bk-text>
  </bk-bar>`,
};

/** Focused, the content takes its place in the row. */
export const States: Story = {
  argTypes: { focusable: { control: false } },
  render: () => html`<bk-bar data-state="focus">
    <bk-visually-hidden focusable><bk-icon-button variant="ghost" size="sm" icon="drag-indicator" label="Move this pane"></bk-icon-button></bk-visually-hidden>
    <bk-text strong>Build</bk-text>
  </bk-bar>`,
};
