import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button-share.js";
import "./bk-cluster.js";
import "./bk-stack.js";

type Args = { variant: string; size: string; disabled: boolean; url: string; heading: string; text: string; label?: string; copyLabel?: string; copiedLabel?: string };

const meta = {
  title: "Actions/Button Share",
  component: "bk-button-share",
  args: { variant: "ghost", size: "md", disabled: false, url: "https://example.com/reports/42", heading: "Quarterly report", text: "" },
  argTypes: {
    variant: { control: "inline-radio", options: ["ghost", "outline", "soft", "solid", "quiet"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    // The names do not show on screen.
    label: { control: false },
    copyLabel: { control: false },
    copiedLabel: { control: false },
  },
  render: (a) => html`<bk-button-share url=${a.url} heading=${a.heading} text=${a.text} variant=${a.variant} size=${a.size} ?disabled=${a.disabled}></bk-button-share>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Shares the link with the system share sheet, or copies it where the browser has none. */
export const Playground: Story = {};

/** All sizes, icon only and labelled. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    <bk-cluster>${["sm", "md", "lg"].map((s) => html`<bk-button-share size=${s} variant="outline" url="https://example.com/r/1"></bk-button-share>`)}</bk-cluster>
    <bk-cluster>${["sm", "md", "lg"].map((s) => html`<bk-button-share size=${s} url="https://example.com/r/1">Share</bk-button-share>`)}</bk-cluster>
  </bk-stack>`,
};

/** With text in the default slot it is a labelled button; where it copies, the text reads "Copy link". */
export const Labelled: Story = {
  render: () => html`<bk-button-share url="https://example.com/reports/42" heading="Quarterly report">Share report</bk-button-share>`,
};

/** The interaction states of the button. */
export const States: Story = {
  render: () => html`<bk-cluster>
    <bk-button-share data-state="hover" variant="outline" url="https://example.com/r/1"></bk-button-share>
    <bk-button-share data-state="focus" variant="outline" url="https://example.com/r/1"></bk-button-share>
    <bk-button-share data-state="active" variant="outline" url="https://example.com/r/1"></bk-button-share>
    <bk-button-share disabled variant="outline" url="https://example.com/r/1"></bk-button-share>
  </bk-cluster>`,
};

/** The names follow the language of the page. */
export const Localized: Story = {
  render: () => html`<bk-button-share lang="de" url="https://example.com/r/1">Teilen</bk-button-share>`,
};
