import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-time-countdown.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { seconds: number; format: string; silent: boolean };

/** A fixed moment, so every story runs down from its start when it is shown. */
const in_ = (seconds: number) => new Date(Date.now() + seconds * 1000).toISOString();

const meta = {
  title: "Display/Time Countdown",
  component: "bk-time-countdown",
  args: { seconds: 275, format: "clock", silent: false },
  argTypes: {
    seconds: { control: { type: "number", min: 5, step: 5 }, description: "Story only: seconds from now" },
    format: { control: "inline-radio", options: ["clock", "text"] },
  },
  render: (a) => html`<bk-text>The code expires in <bk-time-countdown to=${in_(a.seconds)} format=${a.format} ?silent=${a.silent}></bk-time-countdown>.</bk-text>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** The two formats. The clock hides its digits from screen readers and carries the time as text instead. */
export const Formats: Story = {
  argTypes: { seconds: { control: false }, format: { control: false }, silent: { control: false } },
  render: () => html`<bk-stack>
    <bk-text>Clock: <bk-time-countdown to=${in_(3725)}></bk-time-countdown></bk-text>
    <bk-text>Text: <bk-time-countdown to=${in_(3725)} format="text"></bk-time-countdown></bk-text>
  </bk-stack>`,
};

/** `urgent` marks the last minute in the warning colour. */
export const LastMinute: Story = {
  name: "Last minute",
  argTypes: { seconds: { control: false }, format: { control: false }, silent: { control: false } },
  render: () => html`<bk-text>Session ends in <bk-time-countdown to=${in_(45)}></bk-time-countdown></bk-text>`,
};

/** `from` counts up: a job that runs. */
export const CountUp: Story = {
  name: "Count up",
  argTypes: { seconds: { control: false }, format: { control: false }, silent: { control: false } },
  render: () => html`<bk-text>Running for <bk-time-countdown from=${in_(-72)} format="text"></bk-time-countdown></bk-text>`,
};
