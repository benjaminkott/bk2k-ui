import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-chip.js";
import "./bk-cluster.js";
import "./bk-icon.js";
import "./bk-stack.js";
import "./bk-text.js";
import "./bk-button.js";

type Args = { align: string; nowrap: boolean };

const meta = {
  title: "Layout/Cluster",
  component: "bk-cluster",
  args: { align: "center", nowrap: false },
  argTypes: {
    align: { control: "inline-radio", options: ["center", "start", "end", "baseline", "stretch"] },
  },
  render: (a) => html`<bk-cluster align=${a.align} ?nowrap=${a.nowrap}>
    ${["design", "frontend", "lit", "web components", "tokens", "storybook", "a11y", "dark mode"].map((t) => html`<bk-chip>${t}</bk-chip>`)}
  </bk-cluster>`,
} satisfies Meta<Args>;
export default meta;

export const Playground: StoryObj<Args> = {};

/**
 * A line where one part gives way. In a `nowrap` cluster the text that can be cut (`overflow="ellipsis"`) takes
 * the whole loss; the name, the icon and the count keep their width. A cut text with
 * `data-bar-uncut` is cut last.
 */
export const OnePartGivesWay: StoryObj<Args> = {
  name: "One part gives way",
  parameters: { width: "xs" },
  argTypes: { align: { control: false }, nowrap: { control: false } },
  render: () => html`<bk-stack>
    <bk-cluster nowrap align="baseline">
      <bk-icon name="folder" size="sm"></bk-icon>
      <bk-text variant="inherit" mono strong>bk2k-ui</bk-text>
      <bk-text variant="caption" mono muted overflow="ellipsis" ellipsis="start">/home/me/projects/libraries/ui-kit</bk-text>
      <bk-text variant="small" muted>12 sessions</bk-text>
    </bk-cluster>
    <bk-cluster nowrap align="baseline">
      <bk-text variant="inherit" strong overflow="ellipsis" data-bar-uncut>Unify the session rows</bk-text>
      <bk-text variant="small" muted overflow="ellipsis">in /home/me/projects/backoffice on the branch main</bk-text>
    </bk-cluster>
  </bk-stack>`,
};

/** Changing overflow on the existing text redistributes the row without replacing its children. */
export const DynamicOverflow: StoryObj<Args> = {
  name: "Dynamic overflow",
  parameters: { width: "xs" },
  argTypes: { align: { control: false }, nowrap: { control: false } },
  render: () => html`<bk-stack>
    <bk-cluster nowrap align="baseline">
      <bk-text data-document-name overflow="ellipsis">Review the changes with the project team</bk-text>
      <bk-text variant="small" muted>12 sessions</bk-text>
    </bk-cluster>
    <bk-button @click=${(e: Event) => {
      const text = (e.currentTarget as HTMLElement).closest("bk-stack")!.querySelector("[data-document-name]")!;
      if (text.hasAttribute("overflow")) text.removeAttribute("overflow");
      else text.setAttribute("overflow", "ellipsis");
    }}>Change text overflow</bk-button>
  </bk-stack>`,
};
