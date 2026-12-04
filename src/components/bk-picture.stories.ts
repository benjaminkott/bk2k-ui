import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-picture.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-grid.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { src: string; alt: string; ratio?: string; fit: string; loading: string };

/** A calm landscape in two tones: a sky, a hill and a sun. */
const scene = (w: number, h: number, sky = "#c9d8e4", hill = "#5f7a52") => "data:image/svg+xml," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${sky}"/>` +
  `<circle cx="${w * 0.72}" cy="${h * 0.32}" r="${Math.min(w, h) * 0.1}" fill="#f4e2b8"/>` +
  `<path d="M0 ${h * 0.7} Q ${w * 0.3} ${h * 0.45} ${w * 0.6} ${h * 0.68} T ${w} ${h * 0.62} V ${h} H 0 Z" fill="${hill}"/></svg>`);

const meta = {
  title: "Display/Picture",
  component: "bk-picture",
  parameters: { width: "lg" },
  args: { src: scene(1200, 800), alt: "Hills under a pale sky", ratio: "16/9", fit: "cover", loading: "lazy" },
  argTypes: {
    ratio: { control: "inline-radio", options: [undefined, "16/9", "3/2", "4/3", "1", "3/4"] },
    fit: { control: "inline-radio", options: ["cover", "contain"] },
    loading: { control: "inline-radio", options: ["lazy", "eager"] },
    src: { control: "text" },
  },
  render: (a) => html`<bk-picture src=${a.src} alt=${a.alt} ratio=${ifDefined(a.ratio)} fit=${a.fit} loading=${a.loading}></bk-picture>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** One picture: it fills its column, keeps the ratio and takes the corners of the containers. */
export const Playground: Story = {};

/** `ratio` fixes the box; the image covers it. Pictures of one row line up. */
export const Ratios: Story = {
  render: () => html`<bk-grid min="160px">${["16/9", "3/2", "1", "3/4"].map((r) => html`<bk-stack>
    <bk-picture src=${scene(900, 600)} alt="" ratio=${r}></bk-picture><bk-text variant="small" muted>${r}</bk-text></bk-stack>`)}</bk-grid>`,
};

/** `fit="contain"` shows all of the image; the placeholder colour fills the rest of the box. */
export const Fit: Story = {
  render: () => html`<bk-grid min="200px">
    <bk-picture src=${scene(600, 900)} alt="" ratio="16/9"></bk-picture>
    <bk-picture src=${scene(600, 900)} alt="" ratio="16/9" fit="contain"></bk-picture>
  </bk-grid>`,
};

/**
 * `--bk-picture-width` gives a fixed width: thumbnails in a row, a picture in a table row. With `ratio` the image covers
 * the small box and the browser crops the rest. An app sets the token in a class of its stylesheet.
 */
export const Thumbnails: Story = {
  render: () => html`<bk-cluster>
    ${[scene(1200, 800), scene(600, 900, "#e4d6c9", "#7a5f52"), scene(900, 900, "#d6e4c9", "#52627a"), scene(1600, 600)].map((src) =>
      html`<bk-picture style="--bk-picture-width: 4rem; --bk-picture-radius: var(--bk-radius-md)" src=${src} alt="" ratio="4/3"></bk-picture>`)}
  </bk-cluster>`,
};

/** A new `src` keeps the last image in view until the next one has loaded, and the next one fades in. Choose a picture with the buttons. */
export const ChangeImage: Story = {
  name: "Change image",
  parameters: { width: "md" },
  render: () => {
    const pictures = [scene(1200, 800), scene(1200, 800, "#e8d9c4", "#8a6a4a"), scene(1200, 800, "#d4cfe8", "#5b4f8a")];
    const show = (e: Event, i: number) => { (e.currentTarget as HTMLElement).closest("bk-stack")!.querySelector("bk-picture")!.src = pictures[i]; };
    return html`<bk-stack>
      <bk-picture src=${pictures[0]} alt="Low hills" ratio="3/2"></bk-picture>
      <bk-cluster>${pictures.map((_, i) => html`<bk-button size="sm" @click=${(e: Event) => show(e, i)}>Picture ${i + 1}</bk-button>`)}</bk-cluster>
    </bk-stack>`;
  },
};

/** An image that cannot load shows a message and a button that loads it again. */
export const LoadError: Story = {
  name: "Load error",
  parameters: { width: "md" },
  render: () => html`<bk-picture src="/missing-picture.jpg" alt="Low hills" ratio="3/2"></bk-picture>`,
};

/** A caption makes the picture a figure. */
export const Caption: Story = {
  parameters: { width: "md" },
  render: () => html`<bk-picture src=${scene(1200, 800, "#e8d9c4", "#8a6a4a")} alt="Low hills in the evening" ratio="3/2">
    <span slot="caption">The hills behind the workshop, an hour before sunset.</span>
  </bk-picture>`,
};
