import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-stack.js";
import "./bk-grid.js";
import "./bk-nav-toc.js";
import "./bk-prose.js";

type Args = { selector: string; label?: string; for?: string; history?: string; orientation?: string };

const sections = ["Introduction", "Installation", "Usage", "Theming", "Accessibility", "Upgrading"];

const meta = {
  title: "Navigation/Table Of Contents",
  component: "bk-nav-toc",
  args: { selector: "h2, h3" },
  argTypes: { selector: { control: "inline-radio", options: ["h2, h3", "h2"] }, label: { control: false }, for: { control: false },
    orientation: { control: false },
    // history acts on a click (the URL), not on the screen: a row of the docs.
    history: { control: false } },
  parameters: { width: "2xl" },
  render: (a) => html`<bk-grid min="md">
    <bk-prose id="toc-article">
      ${sections.map((name, i) => html`<h2 id=${`s-${i}`}>${name}</h2>
        <p>Text of the section ${name}. The entry of the section in view is marked in the list.</p>
        <h3 id=${`s-${i}-a`}>${name}: details</h3>
        <p>Details of the section ${name}.</p>`)}
    </bk-prose>
    <bk-nav-toc for="toc-article" selector=${a.selector}></bk-nav-toc>
  </bk-grid>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Links to the headings with an `id`; the entry of the section in view is `aria-current="location"`. A click scrolls and moves focus to the heading. */
export const Playground: Story = {};

/** `orientation="horizontal"`: a row below the title of a page without a sidebar. The links wrap; on a narrow page the name is above them. */
export const Horizontal: Story = {
  render: () => html`<bk-stack>
    <bk-nav-toc orientation="horizontal" for="toc-row" selector="h2"></bk-nav-toc>
    <bk-prose id="toc-row">
      ${sections.map((name, i) => html`<h2 id=${`r-${i}`}>${name}</h2><p>Text of the section ${name}.</p>`)}
    </bk-prose>
  </bk-stack>`,
};

/** An entry at rest, under the pointer, pressed and with keyboard focus. */
export const States: Story = {
  render: () => html`<bk-grid min="md">
    <bk-prose id="toc-states">
      <h2 id="st-1">At rest</h2><p>Text.</p><h2 id="st-2">Hover</h2><p>Text.</p><h2 id="st-3">Pressed</h2><p>Text.</p><h2 id="st-4">Focus</h2><p>Text.</p>
    </bk-prose>
    <bk-stack>
      <bk-nav-toc for="toc-states" label="At rest"></bk-nav-toc>
      <bk-nav-toc for="toc-states" label="Hover" data-state="hover" data-state-part="a[href='#st-2']"></bk-nav-toc>
      <bk-nav-toc for="toc-states" label="Pressed" data-state="active" data-state-part="a[href='#st-3']"></bk-nav-toc>
      <bk-nav-toc for="toc-states" label="Focus" data-state="focus" data-state-part="a[href='#st-4']"></bk-nav-toc>
      <bk-nav-toc orientation="horizontal" for="toc-states" label="Row, hover on the current link" data-state="hover" data-state-part="a[href='#st-1']"></bk-nav-toc>
    </bk-stack>
  </bk-grid>`,
};

/** The list has its own name instead of "On this page". */
export const Localized: Story = {
  render: () => html`<bk-grid min="md">
    <bk-prose id="toc-de">
      <h2 id="de-1">Einleitung</h2><p>Text.</p><h2 id="de-2">Verwendung</h2><p>Text.</p>
    </bk-prose>
    <bk-nav-toc for="toc-de" label="Auf dieser Seite"></bk-nav-toc>
  </bk-grid>`,
};
