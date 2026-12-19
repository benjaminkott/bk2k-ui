import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import "./bk-logo.js";
import "./bk-cluster.js";
import "./bk-icon-tile.js";
import "./bk-item.js";
import "./bk-item-group.js";

type Args = { name: string; src: string; size: string; variant?: string; decorative: boolean };

const svg = (body: string, w = 64, h = 64) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`);
/** A square mark. */
const square = svg(`<rect width="64" height="64" rx="14" fill="#f49700"/><path d="M18 46V18h10l8 16 8-16h2v28h-8V32l-6 12h-4l-6-12v14z" fill="#fff"/>`);
/** A wide mark: it shows whole, with room above and below. */
const wide = svg(`<rect width="120" height="40" rx="8" fill="#2f6fde"/><circle cx="20" cy="20" r="10" fill="#fff"/><rect x="38" y="14" width="64" height="12" rx="6" fill="#fff"/>`, 120, 40);
const names = ["backoffice", "example-hosting", "HTML5Kit-Reference-Docs", "bk2k-ui", "gallery", "workshop", "studio"];

const meta = {
  title: "Display/Logo",
  component: "bk-logo",
  args: { name: "backoffice", src: square, size: "lg", decorative: false },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    variant: { control: "inline-radio", options: [undefined, "tile"] },
    src: { control: "text" },
    decorative: { control: false },
  },
  render: (a) => html`<bk-logo name=${a.name} src=${a.src} size=${a.size} variant=${a.variant ?? nothing}></bk-logo>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `variant="tile"` gives the logo the sizes and the corners of an icon tile. The two can stand in one list. */
export const Variants: Story = {
  render: () => html`<bk-cluster align="end">${["sm", "md", "lg"].map((s) => html`<bk-logo name="bk2k-ui" src=${square} size=${s}></bk-logo>`)}</bk-cluster>
    <bk-cluster align="end">${["sm", "md", "lg"].map((s) => html`<bk-logo name="bk2k-ui" src=${square} variant="tile" size=${s}></bk-logo>
      <bk-logo name="bk2k-ui" variant="tile" size=${s}></bk-logo><bk-icon-tile icon="settings" size=${s}></bk-icon-tile>`)}</bk-cluster>`,
};

/** Without an image the logo shows initials on a colour that comes from the name: the same name always gets the same colour. */
export const Colours: Story = {
  render: () => html`<bk-cluster>${names.map((n) => html`<bk-logo name=${n} size="lg"></bk-logo>`)}</bk-cluster>`,
};

/** The three sizes, with initials and with an image. */
export const Sizes: Story = {
  render: () => html`<bk-cluster align="end">${["sm", "md", "lg"].map((s) => html`<bk-logo name="bk2k-ui" size=${s}></bk-logo>`)}
    ${["sm", "md", "lg"].map((s) => html`<bk-logo name="bk2k-ui" src=${square} size=${s}></bk-logo>`)}</bk-cluster>`,
};

/** A wide image shows whole in the square of the logo: the logo does not crop it. */
export const WideImage: Story = { name: "Wide image (never cropped)", args: { name: "Acme", src: wide } };

/** Without `src` the logo shows the initials of the name. */
export const Initials: Story = { name: "No image → initials", args: { src: "" } };

/** An image that fails to load gives way to the initials. */
export const BrokenImage: Story = { name: "Image fails → initials", args: { name: "example-hosting", src: "/does-not-exist.png" } };

/** In a list of projects: the logo is the start visual of each row, the name stands next to it. */
export const InAList: Story = {
  name: "In a list",
  parameters: { width: "sm" },
  render: () => html`<bk-item-group>
    <bk-item description="/home/me/projects/backoffice"><bk-logo slot="start" decorative name="backoffice" src=${square} size="lg"></bk-logo>backoffice</bk-item>
    <bk-item description="/home/me/projects/acme"><bk-logo slot="start" decorative name="Acme" src=${wide} size="lg"></bk-logo>Acme</bk-item>
    <bk-item description="/home/me/projects/HTML5Kit-Reference-Docs"><bk-logo slot="start" decorative name="HTML5Kit-Reference-Docs" size="lg"></bk-logo>HTML5Kit-Reference-Docs</bk-item>
  </bk-item-group>`,
};
