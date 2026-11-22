import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-avatar-group.js";

type Args = { max?: number };

const people = ["Ada Lindholm", "Grace Holt", "Alan Tran", "Margaret Hale", "Linus Thorn", "Barbara Lang", "Ken Takeda"];

const meta = {
  title: "Display/Avatar Group",
  component: "bk-avatar-group",
  args: { max: 4 },
  argTypes: { max: { control: { type: "number", min: 1, max: people.length } } },
  render: (a) => html`<bk-avatar-group max=${ifDefined(a.max)}>${people.map((p) => html`<bk-avatar name=${p}></bk-avatar>`)}</bk-avatar-group>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** Without `max` every avatar shows. */
export const All: Story = { args: { max: undefined } };
