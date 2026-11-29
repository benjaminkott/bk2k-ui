import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button.js";
import "./bk-menu.js";
import "./bk-menu-bar.js";
import "./bk-menu-divider.js";
import "./bk-menu-item.js";
import "./bk-menu-list.js";

type Args = { label?: string };

const title = (text: string) => html`<bk-button slot="trigger" variant="ghost">${text}</bk-button>`;

const meta = {
  title: "Actions/Menu Bar",
  component: "bk-menu-bar",
  args: {},
  argTypes: { label: { control: false } },
  parameters: { width: "lg" },
  render: () => html`<bk-menu-bar label="Application">
    <bk-menu>${title("File")}
      <bk-menu-item value="new" icon="add">New</bk-menu-item>
      <bk-menu-item value="open" icon="folder">Open</bk-menu-item>
      <bk-menu-divider></bk-menu-divider>
      <bk-menu-item value="save" icon="download" shortcut="Ctrl+S">Save</bk-menu-item>
    </bk-menu>
    <bk-menu>${title("Edit")}
      <bk-menu-item value="undo" icon="history" shortcut="Ctrl+Z">Undo</bk-menu-item>
      <bk-menu-item value="redo" icon="refresh" shortcut="Ctrl+Y">Redo</bk-menu-item>
      <bk-menu-divider></bk-menu-divider>
      <bk-menu-item value="find" icon="search" shortcut="Ctrl+F">Find</bk-menu-item>
    </bk-menu>
    <bk-menu>${title("View")}
      <bk-menu-item value="zoom-in" icon="zoom-in">Zoom in</bk-menu-item>
      <bk-menu-item value="zoom-out" icon="zoom-out">Zoom out</bk-menu-item>
    </bk-menu>
    <bk-menu>${title("Help")}
      <bk-menu-item value="docs" icon="help">Documentation</bk-menu-item>
    </bk-menu>
  </bk-menu-bar>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** One Tab stop. Left and Right move between the titles; Down opens a menu; once one is open, Left, Right and hover switch to the next menu. */
export const Playground: Story = {};

/** A title that is off is skipped by the arrow keys. */
export const Disabled: Story = {
  render: () => html`<bk-menu-bar label="Application">
    <bk-menu>${title("File")}<bk-menu-item value="new">New</bk-menu-item></bk-menu>
    <bk-menu><bk-button slot="trigger" variant="ghost" disabled>Edit</bk-button><bk-menu-item value="undo">Undo</bk-menu-item></bk-menu>
    <bk-menu>${title("View")}<bk-menu-item value="zoom-in">Zoom in</bk-menu-item></bk-menu>
  </bk-menu-bar>`,
};

/** Keyboard focus on the Tab stop of the bar, hover on a title and a disabled title. The open title keeps the hover background. */
export const States: Story = {
  render: () => html`<bk-menu-bar label="Application states">
    <bk-menu><bk-button slot="trigger" variant="ghost" data-state="focus">Focus</bk-button><bk-menu-item value="a">Item</bk-menu-item></bk-menu>
    <bk-menu><bk-button slot="trigger" variant="ghost" data-state="hover">Hover</bk-button><bk-menu-item value="b">Item</bk-menu-item></bk-menu>
    <bk-menu><bk-button slot="trigger" variant="ghost" disabled>Disabled</bk-button><bk-menu-item value="c">Item</bk-menu-item></bk-menu>
  </bk-menu-bar>`,
};
