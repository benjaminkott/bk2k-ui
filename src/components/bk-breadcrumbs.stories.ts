import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-breadcrumbs.js";

type Args = { separator: string };

const meta = {
  title: "Navigation/Breadcrumbs",
  component: "bk-breadcrumbs",
  args: { separator: "chevron-right" },
  argTypes: { separator: { control: "inline-radio", options: ["chevron-right", "arrow-forward", "remove"] } },
  render: (a) => html`<bk-breadcrumbs separator=${a.separator}>
    <a href="#">Home</a><a href="#">Projects</a><a href="#">Finance</a><span>Q3 report</span>
  </bk-breadcrumbs>`,
} satisfies Meta<Args>;
export default meta;

/** A breadcrumb trail; the last item is the current page. */
export const Playground: StoryObj<Args> = {};

/** A long trail wraps to a new row. */
export const LongTrail: StoryObj<Args> = {
  name: "Long trail wraps",
  render: () => html`<bk-breadcrumbs>
  <a href="#">Workspace</a><a href="#">Marketing department</a><a href="#">Campaigns 2026</a><a href="#">Spring launch</a><span>Landing page copy, final version</span>
  </bk-breadcrumbs>`,
  parameters: { width: "sm" },
};

/** With `nowrap`, a long trail stays on one row: the crumbs before the current one end with an ellipsis. */
export const NoWrap: StoryObj<Args> = {
  name: "Long trail on one row",
  render: () => html`<bk-breadcrumbs nowrap>
  <a href="#">Workspace</a><a href="#">Marketing department</a><a href="#">Campaigns 2026</a><a href="#">Spring launch</a><span>Landing copy</span>
  </bk-breadcrumbs>`,
  parameters: { width: "sm" },
};

/** A trail that moves inside the page, such as a folder browser: the crumbs are buttons. */
export const Buttons: StoryObj<Args> = {
  render: () => html`<bk-breadcrumbs label="Current folder">
    <button type="button">/</button><button type="button">home</button><button type="button">me</button><span>projects</span>
  </bk-breadcrumbs>`,
};

/** Hover and keyboard focus of the links. */
export const States: StoryObj<Args> = {
  render: () => html`<bk-breadcrumbs>
    <a href="#home">Default</a><a href="#hover" data-state="hover">Hover</a><a href="#pressed" data-state="active">Pressed</a>
    <a href="#focus" data-state="focus">Focus</a><span aria-current="page">Current</span>
  </bk-breadcrumbs>`,
};
