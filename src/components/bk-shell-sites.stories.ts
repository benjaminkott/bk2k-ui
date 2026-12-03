import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import "./bk-brand.js";
import "./bk-nav.js";
import "./bk-nav-item.js";
import "./bk-page-section.js";
import "./bk-shell-app.js";
import "./bk-shell-sites.js";

type Args = { label: string };

const sites = ["Commons", "Community", "Project", "News and events"];
const tools = ["Extensions", "Documentation", "Services", "My account"];

const meta = {
  title: "Page/Shell Sites",
  component: "bk-shell-sites",
  args: { label: "" },
  argTypes: { label: { control: false } },
  render: () => html`<bk-shell-sites>
    ${sites.map((name, i) => html`<a href="#" aria-current=${i === 0 ? "page" : nothing}>${name}</a>`)}
    ${tools.map((name) => html`<a slot="end" href="#">${name}</a>`)}
  </bk-shell-sites>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** The links to the sites at the start, the tools at the end. The first site is the current one. */
export const Playground: Story = {};

/** Without links in `end`: only the sites. */
export const SitesOnly: Story = {
  name: "Sites only",
  render: () => html`<bk-shell-sites>
    ${sites.map((name, i) => html`<a href="#" aria-current=${i === 1 ? "page" : nothing}>${name}</a>`)}
  </bk-shell-sites>`,
};

/** On a phone the row stays one line and scrolls sideways. */
export const Narrow: Story = {
  parameters: { width: "xs" },
};

/** Hover, pressed and keyboard focus of the links, and the current site. */
export const States: Story = {
  render: () => html`<bk-shell-sites>
    <a href="#rest">Default</a><a href="#hover" data-state="hover">Hover</a><a href="#pressed" data-state="active">Pressed</a>
    <a href="#focus" data-state="focus">Focus</a><a href="#current" aria-current="page">Current</a>
  </bk-shell-sites>`,
};

/** In the `banner` slot of the app shell, above the header. */
export const InAShell: Story = {
  name: "In a shell",
  parameters: { layout: "fullscreen", stage: "full" },
  render: () => html`<bk-shell-app>
    <bk-shell-sites slot="banner">
      ${sites.map((name, i) => html`<a href="#" aria-current=${i === 0 ? "page" : nothing}>${name}</a>`)}
      ${tools.map((name) => html`<a slot="end" href="#">${name}</a>`)}
    </bk-shell-sites>
    <bk-brand slot="header" href="#">Commons</bk-brand>
    <bk-nav slot="nav" orientation="horizontal" label="Main">
      <bk-nav-item href="#" current>Platform</bk-nav-item><bk-nav-item href="#">Services</bk-nav-item><bk-nav-item href="#">Partners</bk-nav-item>
    </bk-nav>
    <bk-page-section heading="The page">The text of the page.</bk-page-section>
  </bk-shell-app>`,
};

/** `label` names the landmark. Without it, the name comes from the catalog (i18n `sites`). */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-shell-sites>
    <a href="#" aria-current="page">Stiftung</a><a href="#">Gemeinschaft</a><a slot="end" href="#">Mein Konto</a>
  </bk-shell-sites></div>`,
};

/** The tokens: a taller row with more space between the links. */
export const Tokens: Story = {
  render: () => html`<bk-shell-sites style="--bk-shell-sites-height: var(--bk-control-md); --bk-shell-sites-gap: var(--bk-space-3)">
    ${sites.map((name, i) => html`<a href="#" aria-current=${i === 0 ? "page" : nothing}>${name}</a>`)}
  </bk-shell-sites>`,
};
