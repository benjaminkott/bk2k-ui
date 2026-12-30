import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import { transition } from "../../transition.js";
import type { BkCard } from "../../components/bk-card.js";
import "../../components/bk-brand.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-grid.js";
import "../../components/bk-icon.js";
import "../../components/bk-page-header.js";
import "../../components/bk-page-section.js";
import "../../components/bk-picture.js";
import "../../components/bk-shell-app.js";
import "../../components/bk-stack.js";
import "../demo-logos/marblefinch.js";
import { photos } from "../photos.js";

const meta = {
  title: "Patterns/Page Transitions",
  parameters: {
    stage: "full",
    docs: {
      description: {
        component: `A change of page that the eye can follow. \`transition(update, { from, to })\` changes the page:

- **The picture moves.** \`from\` is the picture that the user pressed, \`to\` returns the large one on the new page. The way back is the same call with the large picture as \`from\`.
- **The shell stands still.** \`bk-shell-app transitions\` keeps its header and its navigation above the moving picture. The rest of the content cross-fades.
- **The focus follows.** The page moves the focus after the change: to the way back on the page of the picture, and to the card that opened it on the way back.
- **Quick users.** A press during the animation ends it and starts the next one. With reduced motion the change is immediate.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const ROOMS = [
  { id: "sea", photo: photos.roomSea, name: "Sea view", text: "Large window, 28 m²" },
  { id: "garden", photo: photos.roomGarden, name: "Garden", text: "Own terrace, 24 m²" },
  { id: "loft", photo: photos.roomLoft, name: "Loft", text: "Freestanding bath, 36 m²" },
  { id: "coast", photo: photos.coast, name: "Cliff house", text: "For six people, 90 m²" },
];

/** Press a card: its picture grows into the large one. "All rooms" takes it back to its place. */
export const PictureThatGrows: StoryObj = {
  name: "Picture that grows",
  render: () => {
    const root = document.createElement("div");
    const small = (id: string) => root.querySelector<HTMLElement>(`[data-room="${id}"] img`);
    const large = () => root.querySelector<HTMLElement>("bk-picture");

    const open = async (id: string) => {
      await transition(() => draw(id), { from: small(id), to: large });
      root.querySelector<HTMLElement>("bk-button")?.focus();
    };
    const back = async (id: string) => {
      await transition(() => draw(), { from: large(), to: () => small(id) });
      root.querySelector<BkCard>(`[data-room="${id}"]`)?.focus();
    };

    const list = () => html`<bk-page-header heading="Rooms" description="Four rooms on the coast"></bk-page-header>
      <bk-grid min="sm">${ROOMS.map((r) => html`<bk-card data-room=${r.id} href="#${r.id}" heading=${r.name} level="2" description=${r.text} media-ratio="4/3"
        @navigate=${(e: Event) => { e.preventDefault(); void open(r.id); }}><img slot="media" src=${r.photo.src} alt=""></bk-card>`)}</bk-grid>`;
    const detail = (r: (typeof ROOMS)[number]) => html`<bk-page-header heading=${r.name} description=${r.text}>
        <bk-button slot="actions" icon="arrow-back" @click=${() => back(r.id)}>All rooms</bk-button>
      </bk-page-header>
      <bk-picture ratio="16/9"><img src=${r.photo.src} alt=${r.photo.alt}></bk-picture>`;

    const draw = async (id?: string) => {
      const room = ROOMS.find((r) => r.id === id);
      render(html`<bk-shell-app transitions>
        <bk-brand slot="header" href="#"><bk-icon slot="start" name="demo-marblefinch-accent"></bk-icon>Marblefinch</bk-brand>
        <bk-page-section><bk-stack>${room ? detail(room) : list()}</bk-stack></bk-page-section>
      </bk-shell-app>`, root);
      // The new page is ready when its elements have rendered.
      await Promise.all([...root.querySelectorAll("*")].map((el) => (el as Partial<BkCard>).updateComplete));
    };
    void draw();
    return root;
  },
};
