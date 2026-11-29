import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-cluster.js";
import "./bk-qr-code.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { value: string; errorCorrection: string; size: string; label: string };

const meta = {
  title: "Display/QR Code",
  component: "bk-qr-code",
  args: { value: "https://example.com/pair/8f3k", errorCorrection: "M", size: "md", label: "Pairing code" },
  argTypes: { errorCorrection: { control: "inline-radio", options: ["L", "M", "Q", "H"] }, size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  render: (a) => html`<bk-qr-code value=${a.value} error-correction=${a.errorCorrection} size=${a.size} label=${a.label}></bk-qr-code>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `size` sets the side of the code. */
export const Sizes: Story = {
  argTypes: { size: { control: false } },
  render: (a) => html`<bk-cluster align="end">${["sm", "md", "lg"].map((s) => html`<bk-qr-code value=${a.value} size=${s} label=${a.label}></bk-qr-code>`)}</bk-cluster>`,
};

/** More error correction lets the code take more damage and makes it denser. */
export const ErrorCorrection: Story = {
  argTypes: { errorCorrection: { control: false } },
  render: (a) => html`<bk-cluster align="end">${["L", "M", "Q", "H"].map((e) => html`<bk-stack><bk-qr-code value=${a.value} error-correction=${e} size="sm" label="${a.label} ${e}"></bk-qr-code><bk-text variant="caption" muted>${e}</bk-text></bk-stack>`)}</bk-cluster>`,
};

/** The code is dark on light in both themes: a scanner needs that contrast. */
export const InTheDarkTheme: Story = {
  name: "In the dark theme",
  render: (a) => html`<div data-theme="dark"><bk-qr-code value=${a.value} label=${a.label}></bk-qr-code></div>`,
};
