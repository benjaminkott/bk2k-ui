import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-card.js";
import "./bk-carousel.js";
import "./bk-carousel-controls.js";
import "./bk-carousel-item.js";
import "./bk-link.js";
import "./bk-page-section.js";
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
  subcomponents: { BkCarouselItem: "bk-carousel-item", BkCarouselControls: "bk-carousel-controls" },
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

const picture = (hue: number) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="hsl(${hue} 60% 62%)"/><circle cx="470" cy="120" r="70" fill="hsl(${hue} 70% 80%)"/></svg>`);
const resources = [
  ["Getting started", "Set up a project and invite the team in ten minutes.", 220],
  ["Build a form", "Compose fields, checks and messages from the form controls.", 260],
  ["Theme an app", "Set the base colours and the knobs in one bridge file.", 300],
  ["Ship a release", "Tag a version and move the apps to it.", 340],
  ["Write good labels", "Short labels that start with a verb and say what happens.", 20],
  ["Measure a change", "Check that the change did what it should.", 160],
] as const;

/**
 * `<bk-carousel-controls for="<id>">` puts the previous and next buttons in the `actions` of a section, at the end of
 * the heading row. While the controls point to the carousel, the carousel hides its own buttons and dots.
 */
export const InASection: Story = {
  name: "In a section",
  parameters: { stage: "full" },
  render: () => html`<bk-page-section heading="Resources" description="Guides for the first weeks with the library.">
    <bk-carousel-controls slot="actions" for="resources"></bk-carousel-controls>
    <bk-carousel id="resources" label="Resources" style="--bk-carousel-item-size: 280px">
      ${resources.map(([h, t, hue]) => html`<bk-carousel-item>
        <bk-card heading=${h}>
          <img slot="media" src=${picture(hue)} alt="" />
          ${t}
          <bk-link slot="footer" href="#">Read the guide</bk-link>
        </bk-card>
      </bk-carousel-item>`)}
    </bk-carousel>
  </bk-page-section>`,
};

/** The names of the controls and of the slides follow the page language. */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-carousel autoplay interval="60000">${items()}</bk-carousel></div>`,
};
