import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-card.js";
import "./bk-carousel.js";
import "./bk-carousel-item.js";
import "./bk-stack.js";

type Args = { label: string; autoplay: boolean; loop: boolean; interval: number };

const slides = [
  ["Plan", "Collect the goals and the people who work on them."],
  ["Build", "Compose the page from small parts that you can reuse."],
  ["Review", "Ask for feedback before the release, not after."],
  ["Ship", "Publish a tag and update the apps that use it."],
];
const items = () => slides.map(([h, t]) => html`<bk-carousel-item>
  <bk-card><strong slot="header">${h}</strong>${t}</bk-card>
</bk-carousel-item>`);

const meta = {
  title: "Display/Carousel",
  component: "bk-carousel",
  subcomponents: { BkCarouselItem: "bk-carousel-item" },
  parameters: { width: "md" },
  args: { label: "Steps", autoplay: false, loop: false, interval: 5000 },
  argTypes: { interval: { control: { type: "number", min: 1000, step: 500 } } },
  render: (a) => html`<bk-carousel label=${a.label} ?autoplay=${a.autoplay} ?loop=${a.loop} interval=${a.interval}>${items()}</bk-carousel>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Slides in a scroll-snap track, with previous and next buttons and dots. */
export const Playground: Story = {};

/** `autoplay` steps through the slides; the pause button is always there. It stops on hover and focus. */
export const Autoplay: Story = {
  args: { autoplay: true, interval: 4000 },
};

/** With `loop`, previous on the first slide goes to the last one. */
export const Loop: Story = {
  args: { loop: true },
};

const more = [
  ...slides,
  ["Measure", "Check that the change did what it should."],
  ["Learn", "Write down what you would do the same, and what not."],
  ["Share", "Tell the other teams what changed and why."],
  ["Repeat", "Start the next round with a smaller goal."],
];

/**
 * `--bk-carousel-item-size` makes the slides narrower than the carousel: several stand side by side.
 * The carousel steps slide by slide and stops when the last slide is in view. The dots count these stops.
 */
export const SeveralSlides: Story = {
  name: "Several slides",
  parameters: { width: "xl" },
  render: () => html`<bk-carousel label="Steps" style="--bk-carousel-item-size: 240px">
    ${more.map(([h, t]) => html`<bk-carousel-item><bk-card><strong slot="header">${h}</strong>${t}</bk-card></bk-carousel-item>`)}
  </bk-carousel>`,
};

/** A slide a little narrower than the carousel lets the next slide peek in at the edge: there is more. */
export const Peek: Story = {
  render: () => html`<bk-carousel label="Steps" style="--bk-carousel-item-size: calc(100% - var(--bk-space-12))">${items()}</bk-carousel>`,
};

const plain = () => slides.map(([h]) => html`<bk-carousel-item>${h}</bk-carousel-item>`);

/** The buttons and the track in their interaction states, and a carousel with the pause button. */
export const States: Story = {
  parameters: { width: "xs" },
  render: () => html`<bk-stack>
    <bk-carousel label="Hover" index="1" data-state="hover" data-state-part="button[part='control']">${plain()}</bk-carousel>
    <bk-carousel label="Pressed" index="1" data-state="active" data-state-part="button[part='control']">${plain()}</bk-carousel>
    <bk-carousel label="Focus" data-state="focus">${plain()}</bk-carousel>
    <bk-carousel label="Autoplay" autoplay interval="60000">${plain()}</bk-carousel>
  </bk-stack>`,
};

/** The names of the controls and of the slides follow the page language. */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-carousel autoplay interval="60000">${items()}</bk-carousel></div>`,
};
