import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { openLightbox, type LightboxItem, type LightboxPageDetail } from "./bk-lightbox.js";
import { toast } from "./bk-toast-group.js";
import "./bk-button.js";
import "./bk-chip.js";
import "./bk-lightbox.js";
import "./bk-image-viewer.js";
import "./bk-input-text.js";
import "./bk-stack.js";

type Args = { filmstrip: boolean; thumbSize: number; aspect: string; variant?: string };

/** A generated landscape "photo" as an SVG data URI: no network, any size. */
function photo(hue: number, w: number, h: number, seed: number) {
  const ridge = (y: number, amp: number, phase: number) => {
    const pts = Array.from({ length: 9 }, (_, i) => `${(i / 8) * w},${y - Math.abs(Math.sin(i * 1.7 + phase + seed)) * amp}`);
    return `0,${h} ${pts.join(" ")} ${w},${h}`;
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
    <defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="hsl(${hue} 70% 72%)"/><stop offset="1" stop-color="hsl(${(hue + 40) % 360} 80% 88%)"/>
    </linearGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#s)"/>
    <circle cx="${w * (0.25 + (seed % 5) * 0.12)}" cy="${h * 0.32}" r="${h * 0.09}" fill="hsl(${(hue + 60) % 360} 95% 92%)"/>
    <polygon points="${ridge(h * 0.62, h * 0.22, 0)}" fill="hsl(${(hue + 200) % 360} 30% 52%)"/>
    <polygon points="${ridge(h * 0.78, h * 0.16, 2)}" fill="hsl(${(hue + 190) % 360} 35% 36%)"/>
    <polygon points="${ridge(h * 0.94, h * 0.1, 4)}" fill="hsl(${(hue + 180) % 360} 40% 22%)"/>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const places = ["Harbour at dawn", "Alpine lake", "Desert dunes", "Fjord", "Autumn forest", "Coastline", "Highland valley", "Volcano ridge", "Glacier", "Lavender fields"];
const items: LightboxItem[] = places.map((alt, i) => {
  const hue = (i * 37 + 190) % 360;
  const portrait = i % 4 === 3;
  return {
    alt,
    src: photo(hue, portrait ? 240 : 320, portrait ? 320 : 240, i),
    full: photo(hue, portrait ? 1200 : 1600, portrait ? 1600 : 1200, i),
    caption: i % 3 === 2 ? "" : `${alt}, photographed on day ${i + 1} of the trip.`,
  };
});

const gallery = (list: LightboxItem[]) => list.map((it) =>
  html`<img src=${it.src} alt=${it.alt} data-full=${it.full!} data-caption=${it.caption ?? ""} decoding="async">`);

const meta = {
  title: "Overlays/Lightbox",
  component: "bk-lightbox",
  args: { filmstrip: true, thumbSize: 160, aspect: "1" },
  argTypes: {
    variant: { control: false },
    thumbSize: { control: { type: "range", min: 80, max: 320, step: 10 }, description: "--bk-lightbox-thumb-size in px" },
    aspect: { control: "inline-radio", options: ["1", "4 / 3", "3 / 2", "16 / 9"], description: "--bk-lightbox-thumb-aspect" },
  },
  render: (a) => html`<bk-lightbox ?filmstrip=${a.filmstrip}
      style="--bk-lightbox-thumb-size:${a.thumbSize}px; --bk-lightbox-thumb-aspect:${a.aspect}"
      @change=${(e: CustomEvent) => toast(`Image ${e.detail.index + 1}`)}>
    ${gallery(items.slice(0, 8))}
  </bk-lightbox>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Click a thumbnail (or focus it and press Enter) to open the viewer. */
export const Playground: Story = {};

/**
 * Children can be links (they still work without JavaScript; the `href` is the full image) or
 * figures (the `<figcaption>` becomes the caption).
 */
export const LinksAndFigures: Story = {
  name: "Links and figures",
  render: () => html`<bk-lightbox style="--bk-lightbox-thumb-size: 200px; --bk-lightbox-thumb-aspect: 4 / 3">
    ${items.slice(0, 3).map((it) => html`<a href=${it.full!}><img src=${it.src} alt=${it.alt}></a>`)}
    ${items.slice(3, 6).map((it) => html`<figure>
      <img src=${it.src} alt=${it.alt} data-full=${it.full!}>
      <figcaption class="demo-note">${it.alt}</figcaption>
    </figure>`)}
  </bk-lightbox>`,
};

/** No markup: `openLightbox(items, startIndex)` creates a viewer and removes it after closing. */
export const Programmatic: Story = {
  name: "openLightbox()",
  render: () => html`<bk-button variant="solid" tone="accent" icon="image" @click=${() => openLightbox(items, 2, { filmstrip: true })}>
    Show all ${items.length} photos
  </bk-button>`,
};

/**
 * Extra buttons in the toolbar: here one that opens the shown image in a new tab. `current` is the
 * image shown; `change` says when it changes. A chip shows the size of the image: the lightbox fires `load` when the image
 * has loaded, and `naturalWidth` and `naturalHeight` give its size.
 */
export const Actions: Story = {
  render: () => {
    const show = () => {
      const open = Object.assign(document.createElement("bk-button"), { variant: "ghost", icon: "external", label: "Open in a new tab", target: "_blank" });
      const size = Object.assign(document.createElement("bk-chip"), { variant: "media" });
      const box = openLightbox(items, 0, { actions: [size, open] });
      const number = new Intl.NumberFormat();
      box.addEventListener("load", (e) => e.target === box && (size.textContent = `${number.format(box.naturalWidth)} × ${number.format(box.naturalHeight)}`));
      const sync = () => (open.href = box.current?.full ?? box.current?.src);
      box.addEventListener("change", sync);
      sync();
    };
    return html`<bk-button icon="image" @click=${show}>Show photos with an action</bk-button>`;
  },
};

/** The details of the shown picture. A field in them fires its own `change`, so the handler compares the target. */
function detailsOfPictures() {
  const box = document.createElement("bk-stack");
  box.innerHTML = `<h2></h2><p></p><bk-input-text label="Title"></bk-input-text><bk-button icon="download">Download</bk-button>`;
  const show = (item: LightboxItem) => {
    box.querySelector("h2")!.textContent = item.alt;
    box.querySelector("p")!.textContent = item.caption || "This picture has no description.";
    box.querySelector("bk-input-text")!.value = item.alt;
  };
  return { box, show };
}

/**
 * The `details` slot: the lightbox shows the description, the data and the actions of the app beside the picture, or
 * under it on a phone. The viewer shows the same content inline; see "Image Viewer". The button opens the lightbox.
 */
export const Details: Story = {
  parameters: { width: "2xl" },
  render: () => {
    const open = () => {
      const { box, show } = detailsOfPictures();
      const viewer = openLightbox(items, 0, { details: box });
      show(items[0]);
      viewer.addEventListener("change", (e) => e.target === viewer && show(viewer.current!));
    };
    const inline = detailsOfPictures();
    inline.box.slot = "details";
    inline.show(items[0]);
    return html`<bk-stack>
      <bk-image-viewer class="demo-rounded" .items=${items.slice(0, 5)}
        @change=${(e: Event) => e.target === e.currentTarget && inline.show((e.currentTarget as HTMLElementTagNameMap["bk-image-viewer"]).current!)}>${inline.box}</bk-image-viewer>
      <bk-button icon="image" @click=${open}>Show photos with details</bk-button>
    </bk-stack>`;
  },
};

/**
 * `pageable`: the app has the list and shows one picture at a time. The handler of `page` sets the other picture.
 * `first` and `last` turn off a button at the ends of the list. `position` and `total` fill the counter.
 */
export const Pageable: Story = {
  render: () => {
    const show = () => {
      const box = openLightbox([items[0]]);
      Object.assign(box, { pageable: true, first: true, position: 1, total: items.length });
      box.addEventListener("page", (e) => {
        const at = items.indexOf(box.items[0]) + ((e as CustomEvent<LightboxPageDetail>).detail.direction === "next" ? 1 : -1);
        Object.assign(box, { items: [items[at]], first: at === 0, last: at === items.length - 1, position: at + 1 });
      });
    };
    return html`<bk-button icon="image" @click=${show}>Show photos one at a time</bk-button>`;
  },
};

/** Wide 16:9 tiles and a larger grid via tokens. */
export const Themed: Story = {
  render: () => html`<bk-lightbox style="--bk-lightbox-thumb-size: 240px; --bk-lightbox-thumb-aspect: 16 / 9; --bk-lightbox-thumb-radius: var(--bk-radius-xl); --bk-lightbox-gap: var(--bk-space-4)">
    ${gallery(items.slice(4, 10))}
  </bk-lightbox>`,
};

/** A full image that fails to load shows a message instead. */
export const BrokenImage: Story = {
  name: "Broken image",
  render: () => html`<bk-lightbox>
    <img src=${items[0].src} alt="Missing photo" data-full="data:image/png;base64,AAAA">
    ${gallery(items.slice(1, 3))}
  </bk-lightbox>`,
};

/**
 * `variant="strip"`: the images of a chat message in a row at one height. With `items`, the first
 * three are thumbnails and a `data-index` button opens the viewer at the fourth.
 */
export const Strip: Story = {
  argTypes: { thumbSize: { control: false }, aspect: { control: false } },
  render: (a) => html`<bk-lightbox variant="strip" ?filmstrip=${a.filmstrip} .items=${items}>
    ${gallery(items.slice(0, 3))}
    <button data-index="3" aria-label="+${items.length - 3}: view all ${items.length} images">+${items.length - 3}</button>
  </bk-lightbox>`,
};

/** Thumbnail states: hover, keyboard focus, pressed. The story "Image Viewer" shows the viewer itself inline. */
export const States: Story = {
  render: () => html`<bk-lightbox style="--bk-lightbox-thumb-size: 140px">
    <img src=${items[0].src} alt="Rest">
    <img data-state="hover" src=${items[1].src} alt="Hover">
    <img data-state="focus" src=${items[2].src} alt="Focus visible">
    <img data-state="active" src=${items[3].src} alt="Pressed">
  </bk-lightbox>`,
};
