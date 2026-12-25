import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { toast } from "./bk-toast-group.js";
import "./bk-image-viewer.js";
import "./bk-input-text.js";
import "./bk-button.js";
import "./bk-chip.js";
import "./bk-dialog.js";
import "./bk-grid.js";
import "./bk-stack.js";
import type { BkImageViewer, ImageViewerItem, ImageViewerPageDetail } from "./bk-image-viewer.js";
import type { BkDialog } from "./bk-dialog.js";

type Args = { filmstrip: boolean; loop: boolean; immersive: boolean; index: number; height: number };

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
const items: ImageViewerItem[] = places.map((alt, i) => {
  const hue = (i * 37 + 190) % 360;
  const portrait = i % 4 === 3;
  return {
    alt,
    src: photo(hue, portrait ? 240 : 320, portrait ? 320 : 240, i),
    full: photo(hue, portrait ? 1200 : 1600, portrait ? 1600 : 1200, i),
    caption: i % 3 === 2 ? "" : `${alt}, photographed on day ${i + 1} of the trip.`,
  };
});

const meta = {
  title: "Display/Image Viewer",
  component: "bk-image-viewer",
  args: { filmstrip: true, loop: false, immersive: false, index: 0, height: 480 },
  argTypes: { index: { control: { type: "number", min: 0, max: 9 } }, height: { control: { type: "range", min: 240, max: 720, step: 20 } } },
  render: (a) => html`<div class="demo-frame demo-rounded" style="--demo-frame-height: ${a.height}px">
    <bk-image-viewer .items=${items} index=${a.index} ?filmstrip=${a.filmstrip} ?loop=${a.loop} ?immersive=${a.immersive}
      @change=${(e: CustomEvent) => toast(`Image ${e.detail.index + 1}`)}></bk-image-viewer>
  </div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Inline in a fixed-height frame: the viewer fills its container. Click it, then use ← →, + − 0. */
export const Playground: Story = {};

/** One image: no counter, arrows or filmstrip. */
export const Single: Story = {
  render: () => html`<div class="demo-frame demo-rounded" style="--demo-frame-height: 22.5rem"><bk-image-viewer .items=${items.slice(1, 2)}></bk-image-viewer></div>`,
};

/** A small screenshot as PNG, drawn on a canvas (no network). */
function screenshot() {
  const c = document.createElement("canvas");
  c.width = 160;
  c.height = 90;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f4f4f5";
  g.fillRect(0, 0, 160, 90);
  g.fillStyle = "#18181b";
  g.font = "9px monospace";
  ["$ npm test", "  1677 passed", "  0 failed", "Done in 41s"].forEach((line, i) => g.fillText(line, 8, 16 + i * 14));
  return c.toDataURL("image/png");
}

/**
 * A small screenshot: the toolbar shows the zoom in real pixels. 1 (or the actual-size button)
 * shows it at 100 %; from 300 % on, the viewer draws pixels sharp, so the text stays readable.
 */
export const Screenshot: Story = {
  render: () => html`<div class="demo-frame demo-rounded" style="--demo-frame-height: 22.5rem">
    <bk-image-viewer .items=${[{ src: screenshot(), alt: "Terminal after the tests ran", caption: "test-run.png" }]}></bk-image-viewer>
  </div>`,
};

/** Zoomed in, four pan buttons appear at the bottom: they move the image in steps, so no drag is needed. The arrow keys pan too. */
export const Zoomed: Story = {
  render: () => html`<div class="demo-frame demo-rounded" style="--demo-frame-height: 22.5rem">
    <bk-image-viewer .items=${items.slice(0, 1)}></bk-image-viewer>
  </div>`,
  play: async ({ canvasElement }) => {
    const viewer = canvasElement.querySelector("bk-image-viewer")!;
    await viewer.updateComplete;
    const region = viewer.shadowRoot!.querySelector(".viewer")!;
    for (let i = 0; i < 3; i++) region.dispatchEvent(new KeyboardEvent("keydown", { key: "+", bubbles: true }));
  },
};

/** A broken image shows the error message. */
export const BrokenImage: Story = {
  render: () => html`<div class="demo-frame demo-rounded" style="--demo-frame-height: 20rem"><bk-image-viewer .items=${[{ src: "data:image/png;base64,broken", alt: "Missing photo", caption: "Harbour at dusk, photographed on day 3 of the trip." }]}></bk-image-viewer></div>`,
};

/**
 * Without a height the viewer is as high as the image at its width. The shape comes from `width` and `height` of
 * the item, else from the full image, else from the thumbnail. `--bk-image-viewer-max-height` (or `max-height`)
 * caps the height: the portrait image then has space on both sides.
 */
export const ImageHeight: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-stack>
    <bk-image-viewer label="Height of the image" .items=${items.slice(0, 1)}></bk-image-viewer>
    <bk-image-viewer label="Height with a cap" style="--bk-image-viewer-max-height: 22.5rem" .items=${items.slice(3, 4)}></bk-image-viewer>
  </bk-stack>`,
};

/**
 * `shaped`: the box takes the shape of the image. Under `--bk-image-viewer-max-height` the width follows the ratio, and
 * the toolbar lies over the image. The box is never wider than its container and never larger than the natural image.
 */
export const Shaped: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-stack>
    <bk-image-viewer label="Portrait" shaped style="--bk-image-viewer-max-height: 22.5rem" .items=${items.slice(3, 4)}></bk-image-viewer>
    <bk-image-viewer label="Landscape" shaped style="--bk-image-viewer-max-height: 22.5rem" .items=${items.slice(0, 1)}></bk-image-viewer>
  </bk-stack>`,
};

/** The app has the list: the viewer shows one picture, and the handler of `page` sets the next one. */
function pageApp(e: CustomEvent<ImageViewerPageDetail>) {
  const viewer = e.currentTarget as BkImageViewer;
  const at = items.indexOf(viewer.items[0]) + (e.detail.direction === "next" ? 1 : -1);
  Object.assign(viewer, { items: [items[at]], first: at === 0, last: at === items.length - 1, position: at + 1 });
}

/**
 * `pageable`: the app shows one picture at a time and has the list itself. The previous and next buttons, the arrow
 * keys and a swipe fire `page`. `first` and `last` turn off a button at the ends of the list. `position` and `total`
 * show the place in the list of the app in the counter. While the next picture loads, the last one stays in view.
 */
export const Pageable: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-image-viewer label="Trip photos" shaped pageable first position="1" total=${items.length} style="--bk-image-viewer-max-height: 22.5rem"
    .items=${items.slice(0, 1)} @page=${pageApp}></bk-image-viewer>`,
};

/**
 * `immersive`: the viewer is the main content of the screen or of a dialog. The plain wheel zooms, and a click
 * steps the zoom: 2×, 4×, then back to the fitted size. The lightbox sets it.
 */
export const Immersive: Story = {
  render: () => html`<div class="demo-frame demo-rounded" style="--demo-frame-height: 26.25rem">
    <bk-image-viewer immersive .items=${items.slice(0, 5)}></bk-image-viewer>
  </div>`,
};

/** Previous and next stop at the first and the last image: the button at the end is off. `loop` lets them wrap around. */
export const Loop: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-stack>
    <bk-image-viewer label="Stops at the ends" .items=${items.slice(0, 3)}></bk-image-viewer>
    <bk-image-viewer label="Loops" loop .items=${items.slice(0, 3)}></bk-image-viewer>
  </bk-stack>`,
};

/** The data of the shown picture, as an app renders it. */
function showDetails(e: Event) {
  const viewer = e.currentTarget as BkImageViewer;
  // A field in the details fires its own `change`.
  if (e.target !== viewer) return;
  const item = viewer.current!;
  viewer.querySelector("h2")!.textContent = item.alt;
  viewer.querySelector("p")!.textContent = item.caption || "This picture has no description.";
  viewer.querySelector("bk-input-text")!.value = item.alt;
}

/**
 * The `details` slot: the description, the data and the actions of the app for the shown picture. In a wide viewer they
 * stand beside the picture, in a narrow one under it. The app sets the content in `change`.
 */
export const Details: Story = {
  render: () => html`<div class="demo-frame demo-rounded" style="--demo-frame-height: 32rem">
    <bk-image-viewer .items=${items.slice(0, 5)} @change=${showDetails}>
      <bk-stack slot="details">
        <h2>${items[0].alt}</h2>
        <p>${items[0].caption}</p>
        <bk-input-text label="Title" .value=${items[0].alt}></bk-input-text>
        <bk-button icon="download">Download</bk-button>
      </bk-stack>
    </bk-image-viewer>
  </div>`,
};

/** The size of the image in a chip of the toolbar: the app reads `naturalWidth` and `naturalHeight` on `load`. */
function showSize(e: Event) {
  const viewer = e.currentTarget as BkImageViewer;
  const chip = viewer.querySelector("bk-chip");
  const n = new Intl.NumberFormat(document.documentElement.lang || "en");
  if (chip) chip.textContent = `${n.format(viewer.naturalWidth)} × ${n.format(viewer.naturalHeight)}`;
}

/** The app composes a chip with the size of the shown image into the `actions` slot. */
export const NaturalSize: Story = {
  render: () => html`<div class="demo-frame demo-rounded" style="--demo-frame-height: 26.25rem">
    <bk-image-viewer .items=${items.slice(0, 5)} @load=${showSize}><bk-chip slot="actions" size="sm"></bk-chip></bk-image-viewer>
  </div>`,
};

const low = items.slice(0, 4).map((it, i) => ({ ...it, src: photo((i * 37 + 190) % 360, 400, 300, i), full: undefined, caption: undefined }));
const high = items.slice(0, 4).map((it) => ({ ...it, src: it.full!, full: undefined, caption: undefined }));

/** Shows the view of one viewer in the other viewer. */
function mirror(e: Event) {
  const source = e.currentTarget as BkImageViewer;
  for (const other of source.parentElement!.querySelectorAll("bk-image-viewer")) if (other !== source) other.view = source.view;
}

/**
 * Two viewers mirror each other: the same picture at 400 × 300 and at 1600 × 1200. `view` is in fractions of the
 * image, so a zoom or a pan in one viewer shows the same part in the other. `viewchange` fires only for the user.
 */
export const Mirrored: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid cols="2" min="md">
    <bk-image-viewer label="Small version" .items=${low} @viewchange=${mirror} @load=${showSize} @change=${(e: CustomEvent) => (((e.currentTarget as HTMLElement).nextElementSibling as BkImageViewer).index = e.detail.index)}>
      <bk-chip slot="actions" size="sm"></bk-chip>
    </bk-image-viewer>
    <bk-image-viewer label="Large version" .items=${high} @viewchange=${mirror} @load=${showSize} @change=${(e: CustomEvent) => (((e.currentTarget as HTMLElement).previousElementSibling as BkImageViewer).index = e.detail.index)}>
      <bk-chip slot="actions" size="sm"></bk-chip>
    </bk-image-viewer>
  </bk-grid>`,
};

/** Control and filmstrip states: hover, keyboard focus, pressed. */
export const States: Story = {
  render: () => html`<div class="demo-frame demo-rounded" style="--demo-frame-height: 26.25rem"><bk-image-viewer data-state="focus" .items=${items.slice(0, 5)} filmstrip index="1"></bk-image-viewer></div>`,
};

/**
 * An `immersive` viewer in a dialog with other controls. The keys of the viewer (← → + − 0) also work while a
 * button of the dialog has the focus.
 */
export const InADialog: Story = {
  name: "In a dialog",
  render: () => html`<bk-button @click=${(e: Event) => ((e.target as HTMLElement).nextElementSibling as BkDialog).show()}>Open dialog</bk-button>
    <bk-dialog heading="Trip photos" size="lg">
      <bk-image-viewer immersive style="--bk-image-viewer-max-height: 26.25rem" .items=${items.slice(0, 5)}></bk-image-viewer>
      <bk-button slot="footer" data-close>Close</bk-button>
      <bk-button slot="footer" variant="solid" tone="accent" data-close>Use photo</bk-button>
    </bk-dialog>`,
};
