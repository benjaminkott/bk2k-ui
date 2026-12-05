import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-period-nav.js";
import "./bk-stack.js";

type Args = { previousHref: string; nextHref: string; currentHref: string; size: "sm" | "md" | "lg"; range: string };

const meta = {
  title: "Navigation/Period Nav",
  component: "bk-period-nav",
  parameters: { width: "lg" },
  args: { previousHref: "#2026-w23", nextHref: "#2026-w25", currentHref: "#2026-w26", size: "md", range: "Mon, Jun 8 – Sun, Jun 14" },
  argTypes: { range: { control: "text", description: "The default slot: the range as text." } },
  render: (a) => html`<bk-period-nav previous-href=${ifDefined(a.previousHref || undefined)} next-href=${ifDefined(a.nextHref || undefined)}
    current-href=${ifDefined(a.currentHref || undefined)} size=${a.size}>${a.range}</bk-period-nav>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A week in the past: all buttons show. Change the links and the size with the controls. */
export const Playground: Story = {};

/** The buttons follow `size`, like other controls. */
export const Sizes: Story = {
  argTypes: { size: { control: false } },
  render: (a) => html`<bk-stack>
    ${(["sm", "md", "lg"] as const).map((size) => html`<bk-period-nav size=${size} label=${`Period navigation, size ${size}`} previous-href="#a" next-href="#b" current-href="#c">${a.range}</bk-period-nav>`)}
  </bk-stack>`,
};

/** At the newest period there is no `next-href` and no `current-href`: the next button stays in its place and is disabled. */
export const NewestPeriod: Story = {
  name: "Newest period",
  args: { nextHref: "", currentHref: "", range: "Mon, Jun 15 – Sun, Jun 21" },
};

/** In the past all buttons show. The current button needs `current-href`. */
export const PastPeriod: Story = {
  name: "Past period",
  args: { range: "Mon, Jun 1 – Sun, Jun 7" },
};

/** The `note` slot holds a state of the period. The app writes the text. It wraps under the row in a narrow place. */
export const WithANote: Story = {
  name: "With a note",
  args: { nextHref: "", currentHref: "", range: "Mon, Jun 15 – Sun, Jun 21" },
  render: (a) => html`<bk-period-nav previous-href=${a.previousHref} size=${a.size}>${a.range}
    <span slot="note">Week still running, 3 of 7 days.</span></bk-period-nav>`,
};

/** A narrow place: the note moves under the row. */
export const Narrow: Story = {
  parameters: { width: "xs" },
  args: { range: "Mon, Jun 8 – Sun, Jun 14" },
  render: (a) => html`<bk-period-nav previous-href=${a.previousHref} next-href=${a.nextHref} current-href=${a.currentHref} size=${a.size}>${a.range}
    <span slot="note">Week still running, 3 of 7 days.</span></bk-period-nav>`,
};

/** Interaction states: hover and keyboard focus on the buttons, and the disabled next button. */
export const States: Story = {
  argTypes: { previousHref: { control: false }, nextHref: { control: false }, currentHref: { control: false }, size: { control: false }, range: { control: false } },
  render: () => html`<bk-stack>
    <bk-period-nav previous-href="#a" next-href="#b" current-href="#c" label="Period navigation, hover" data-state="hover">Hover on previous</bk-period-nav>
    <bk-period-nav previous-href="#a" next-href="#b" current-href="#c" label="Period navigation, focus" data-state="focus" data-state-part="a[part='control'][href='#c']">Focus on current</bk-period-nav>
    <bk-period-nav previous-href="#a" label="Period navigation, disabled next">Disabled next</bk-period-nav>
  </bk-stack>`,
};

/** The names come from the language of the page. `label`, `previous-label`, `next-label` and `current-label` change them for one navigation. */
export const Localized: Story = {
  argTypes: { previousHref: { control: false }, nextHref: { control: false }, currentHref: { control: false }, size: { control: false }, range: { control: false } },
  render: () => html`<bk-stack>
    <bk-period-nav lang="de" previous-href="#a" next-href="#b" current-href="#c">Mo., 8. Juni – So., 14. Juni</bk-period-nav>
    <bk-period-nav previous-href="#a" next-href="#b" current-href="#c" label="Weeks" previous-label="Earlier week" next-label="Later week" current-label="This week">Mon, Jun 8 – Sun, Jun 14</bk-period-nav>
  </bk-stack>`,
};
