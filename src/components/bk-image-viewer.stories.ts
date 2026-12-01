import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { toast } from "./bk-toast-group.js";
import "./bk-image-viewer.js";
import type { ImageViewerItem } from "./bk-image-viewer.js";

type Args = { filmstrip: boolean; index: number; height: number };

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
  args: { filmstrip: true, index: 0, height: 480 },
  argTypes: { index: { control: { type: "number", min: 0, max: 9 } }, height: { control: { type: "range", min: 240, max: 720, step: 20 } } },
  render: (a) => html`<div class="demo-frame demo-rounded" style="--demo-frame-height: ${a.height}px">
    <bk-image-viewer .items=${items} index=${a.index} ?filmstrip=${a.filmstrip}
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

/** Control and filmstrip states: hover, keyboard focus, pressed. */
export const States: Story = {
  render: () => html`<div class="demo-frame demo-rounded" style="--demo-frame-height: 26.25rem"><bk-image-viewer data-state="focus" .items=${items.slice(0, 5)} filmstrip index="1"></bk-image-viewer></div>`,
};
