import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-page-pager.js";
import "./bk-prose.js";
import "./bk-stack.js";

type Args = { previousHref: string; previousLabel: string; nextHref: string; nextLabel: string };

const meta = {
  title: "Navigation/Page Pager",
  component: "bk-page-pager",
  parameters: { width: "lg" },
  args: { previousHref: "#install", previousLabel: "Install the library", nextHref: "#tokens", nextLabel: "Set the tokens" },
  render: (a) => html`<bk-page-pager previous-href=${ifDefined(a.previousHref || undefined)} previous-label=${ifDefined(a.previousLabel || undefined)}
    next-href=${ifDefined(a.nextHref || undefined)} next-label=${ifDefined(a.nextLabel || undefined)}></bk-page-pager>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The page before and the page after, with their titles; change them with the controls. */
export const Playground: Story = {};

/** Without `previous-label` and `next-label` the direction word is the link: chapters that are read in order. */
export const WithoutTitles: Story = {
  name: "Without titles",
  args: { previousLabel: "", nextLabel: "" },
};

/** Interaction states: hover underlines the title (or the direction word without one), keyboard focus shows the ring. */
export const States: Story = {
  argTypes: { previousHref: { control: false }, previousLabel: { control: false }, nextHref: { control: false }, nextLabel: { control: false } },
  render: () => html`<bk-stack>
    <bk-page-pager label="Hover" previous-href="#a" previous-label="Rest" next-href="#b" next-label="Hover" data-state="hover" data-state-part="a.next"></bk-page-pager>
    <bk-page-pager label="Focus" previous-href="#a" previous-label="Keyboard focus" next-href="#b" next-label="Rest" data-state="focus" data-state-part="a.previous"></bk-page-pager>
    <bk-page-pager label="Hover without title" previous-href="#a" next-href="#b" data-state="hover" data-state-part="a.next"></bk-page-pager>
  </bk-stack>`,
};

/** At the foot of a documentation page, under the text. */
export const InAPage: Story = {
  name: "In a page",
  argTypes: { previousHref: { control: false }, previousLabel: { control: false }, nextHref: { control: false }, nextLabel: { control: false } },
  render: () => html`<bk-stack>
    <bk-prose .html=${`<h2>Set the tokens</h2><p>Every component reads public tokens that fall back to the global ones. Set the base colours and the knobs in one bridge file of the app.</p>`}></bk-prose>
    <bk-page-pager previous-href="#install" previous-label="Install the library" next-href="#compose" next-label="Compose a page"></bk-page-pager>
  </bk-stack>`,
};

/** The words come from the language of the page; `previous-text`, `next-text` and `label` change them for one pager. */
export const Localized: Story = {
  argTypes: { previousHref: { control: false }, previousLabel: { control: false }, nextHref: { control: false }, nextLabel: { control: false } },
  render: () => html`<bk-stack>
    <bk-page-pager lang="de" label="Kapitel" previous-href="#a" previous-label="Bibliothek installieren" next-href="#b" next-label="Tokens setzen"></bk-page-pager>
    <bk-page-pager previous-href="#a" previous-text="Back" next-href="#b" next-text="Continue" label="Chapters"></bk-page-pager>
  </bk-stack>`,
};
