import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { photos } from "../stories/photos.js";
import type { BkActionBar } from "./bk-action-bar.js";
import type { BkImageTile } from "./bk-image-tile.js";
import { openLightbox } from "./bk-lightbox.js";
import "./bk-action-bar.js";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-chip.js";
import "./bk-drop-target.js";
import "./bk-grid.js";
import "./bk-icon.js";
import "./bk-image-tile.js";
import "./bk-image-tile-add.js";
import "./bk-progress.js";
import "./bk-spinner.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { alt: string; ratio?: string; fit: string; caption: string; clickable: boolean; selectable: boolean; selecting: boolean; selected: boolean; current: boolean; disabled: boolean; tone?: string;
  src?: string; loading?: string; href?: string; target?: string; rel?: string; download?: string; label?: string };

const more = html`<bk-button slot="actions" size="sm" variant="ghost" icon="more-vert" label="More"></bk-button>`;
const wide = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 200"><rect width="640" height="200" fill="#6d9bd1"/><circle cx="320" cy="100" r="70" fill="#f6d365"/></svg>`);
const white = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#fff"/><path d="M0 0h400v400z" fill="#f1f1f1"/></svg>`);
const black = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#000"/><path d="M0 0h400v400z" fill="#141414"/></svg>`);

const meta = {
  title: "Display/Image Tile",
  component: "bk-image-tile",
  subcomponents: { BkImageTileAdd: "bk-image-tile-add" },
  parameters: { width: "2xl" },
  args: { alt: photos.boats.alt, ratio: "", fit: "cover", caption: "Harbour", clickable: true, selectable: true, selecting: false, selected: false, current: false, disabled: false, tone: "" },
  argTypes: {
    src: { control: false }, alt: { control: false }, loading: { control: false }, href: { control: false }, target: { control: false }, rel: { control: false },
    download: { control: false }, label: { control: false },
    ratio: { control: "select", options: ["", "1", "4/3", "3/4", "16/9"] },
    fit: { control: "inline-radio", options: ["cover", "contain"] },
    caption: { control: "text" },
    tone: { control: "select", options: ["", "neutral", "accent", "info", "success", "warning", "danger", "attention"] },
  },
  render: (a) => html`<bk-image-tile class="demo-w-xs" src=${photos.boats.src} alt=${a.alt} ratio=${ifDefined(a.ratio || undefined)} fit=${a.fit} tone=${ifDefined(a.tone || undefined)}
    ?clickable=${a.clickable} ?selectable=${a.selectable} ?selecting=${a.selecting} ?selected=${a.selected} ?current=${a.current} ?disabled=${a.disabled}>
    ${more}${a.caption ? html`<span slot="caption">${a.caption}</span>` : nothing}
  </bk-image-tile>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `tone` adds a ring in the colour of a state. A selected tile shows the ring of the selection. */
export const Tones: Story = {
  render: () => html`<bk-grid min="2xs">
    ${["neutral", "accent", "info", "success", "warning", "danger", "attention"].map((t) => html`<bk-image-tile tone=${t} src=${photos.texture.src} alt=""><span slot="caption">${t[0].toUpperCase() + t.slice(1)}</span></bk-image-tile>`)}
  </bk-grid>`,
};

const library = [
  { name: "Coast", ...photos.coast }, { name: "Harbour", ...photos.boats }, { name: "Breakfast", ...photos.breakfast }, { name: "Garden room", ...photos.roomGarden },
  { name: "Pool", ...photos.pool }, { name: "Sauna", ...photos.sauna }, { name: "Ceramics", ...photos.ceramics },
];

/** Starts the selection with the first selected tile and ends it with the last one. */
function syncSelection(e: Event) {
  const root = (e.currentTarget as HTMLElement).closest<HTMLElement>(".demo-gallery")!;
  const tiles = [...root.querySelectorAll<BkImageTile>("bk-image-tile")];
  const count = tiles.filter((t) => t.selected).length;
  for (const t of tiles) t.selecting = count > 0;
  root.querySelector("bk-image-tile-add")!.disabled = count > 0;
  root.querySelector<BkActionBar>("bk-action-bar")!.count = count;
}
function clearSelection(e: Event) {
  const root = (e.currentTarget as HTMLElement).closest<HTMLElement>(".demo-gallery")!;
  for (const t of root.querySelectorAll<BkImageTile>("bk-image-tile")) t.selected = false;
  syncSelection(e);
}

/** A gallery that is longer than the screen. */
const album = [
  ...library, { name: "Bedroom", ...photos.roomSea }, { name: "Loft", ...photos.roomLoft }, { name: "Terrace", ...photos.dining }, { name: "Dunes", ...photos.walk }, { name: "Sand", ...photos.texture },
];
const gallery = [...album, ...album, ...album].map((p, i) => ({ ...p, name: i < album.length ? p.name : `${p.name} ${Math.floor(i / album.length) + 1}` }));

/**
 * A gallery. A click opens the picture in a `bk-lightbox`. The checkbox of the first tile starts the selection: from then on, a click anywhere on
 * a tile selects it. On a touch screen no checkbox shows: a long press starts the selection. The app sets `selecting` on all tiles in `change` and shows the number in a `bk-action-bar`. The selection ends with the last tile.
 * The bar is `sticky` and stands after the grid: it floats at the bottom of the visible area, in each scroll position, and moves nothing. Select a
 * tile and scroll.
 */
export const SelectionInAGrid: Story = {
  name: "Selection in a grid",
  render: () => html`<bk-stack class="demo-gallery">
    <bk-bar><h2>Pictures</h2><bk-button slot="end" size="sm" icon="upload">Upload</bk-button></bk-bar>
    <bk-grid min="2xs" role="list" aria-label="Pictures">
      ${gallery.map((p, i) => html`<bk-image-tile role="listitem" clickable selectable src=${p.src} alt=${p.alt} @open=${() => openLightbox(gallery.map((x) => ({ src: x.src, alt: x.alt })), i)} @change=${syncSelection}>
        ${more}<span slot="caption">${p.name}</span></bk-image-tile>`)}
      <bk-image-tile-add role="listitem"></bk-image-tile-add>
    </bk-grid>
    <bk-action-bar sticky @close=${clearSelection}>
      <bk-button size="sm" variant="ghost" icon="download">Download</bk-button>
      <bk-button size="sm" variant="ghost" icon="folder">Move</bk-button>
    </bk-action-bar>
  </bk-stack>`,
};

/** Selects the tile that the user opened, and no other one. */
function choose(e: Event) {
  const chosen = e.currentTarget as BkImageTile;
  for (const t of chosen.parentElement!.querySelectorAll("bk-image-tile")) t.selected = t === chosen;
}

/**
 * One choice of several pictures without a form, for example a background. The tiles are `clickable`, and the app moves `selected` in `open`.
 * The button of the selected tile has `aria-current`. In a form, use `bk-radio-group variant="card"`.
 */
export const SingleChoice: Story = {
  name: "Single choice",
  render: () => html`<bk-grid min="2xs" role="list" aria-label="Backgrounds">
    ${library.slice(0, 4).map((p, i) => html`<bk-image-tile role="listitem" clickable ?selected=${i === 1} src=${p.src} alt=${p.alt} @open=${choose}><span slot="caption">${p.name}</span></bk-image-tile>`)}
  </bk-grid>`,
};

/** `current` marks the picture that the user opened last. Its ring is on the picture, and the ring of the selection is around it. A tile can have both. */
export const Current: Story = {
  render: () => html`<bk-grid min="2xs">
    ${["Current", "Selected", "Current and selected", "Neither"].map((name, i) => html`<bk-image-tile clickable selectable ?current=${i === 0 || i === 2} ?selected=${i === 1 || i === 2} src=${i % 2 ? photos.boats.src : photos.ceramics.src} alt=""><span slot="caption">${name}</span></bk-image-tile>`)}
  </bk-grid>`,
};

/** While the user selects: each tile has one control, the checkbox. The marks stay, the actions are hidden. */
export const Selecting: Story = {
  render: () => html`<bk-grid min="2xs">
    ${library.slice(0, 4).map((p, i) => html`<bk-image-tile clickable selecting ?selected=${i % 3 === 0} ?disabled=${i === 2} src=${p.src} alt=${p.alt}>
      <bk-icon slot="end" name="star" label="Favourite"></bk-icon><span slot="bottom-start">1600 × 1200</span>${more}<span slot="caption">${p.name}</span></bk-image-tile>`)}
  </bk-grid>`,
};

/**
 * The `state` slot blurs the picture behind a veil and centres its content. `running` lets a slow light run over it. `tone` adds the ring. A picture that does not exist yet has no `src`. A thin bar
 * in the `bottom` slot leaves the picture visible.
 */
export const StateOverThePicture: Story = {
  name: "State over the picture",
  render: () => html`<bk-grid min="2xs">
    <bk-image-tile alt="Picture 1"><bk-icon slot="state" name="schedule"></bk-icon><span slot="state">Queued</span></bk-image-tile>
    <bk-image-tile src=${photos.pool.src} alt="Picture 2"><bk-spinner slot="state" size="lg" label="Picture 2"></bk-spinner><span slot="state">Starting…</span></bk-image-tile>
    <bk-image-tile src=${photos.coast.src} alt="Picture 3" running><bk-progress slot="state" variant="ring" running label="Picture 3" hide-label show-value value="64"></bk-progress><span slot="state">Rendering</span></bk-image-tile>
    <bk-image-tile src=${photos.dining.src} alt="Picture 4" tone="danger"><bk-icon slot="state" name="error"></bk-icon><span slot="state">Cannot finish the picture.</span>
      <bk-button slot="state" size="sm" variant="outline" icon="refresh">Try again</bk-button></bk-image-tile>
    <bk-image-tile src=${photos.walk.src} alt="Picture 5"><bk-progress slot="bottom" size="sm" hide-label label="Upload" value="40"></bk-progress></bk-image-tile>
  </bk-grid>`,
};

/**
 * Marks and actions read on a light and on a dark picture. A text, an icon and a `ghost` button get a dark plate. A `bk-chip` is `variant="media"`. An action with
 * `data-reveal` shows on hover or focus, and always on a touch screen. Marks in `end` stand in the top end corner, before the buttons. If all buttons
 * show on hover only, the marks are at the edge. A click on a mark opens the tile.
 */
export const MarksAndActions: Story = {
  name: "Marks and actions",
  render: () => html`<bk-grid min="xs">
    ${[{ src: white, name: "On white" }, { src: black, name: "On black" }, { src: photos.coast.src, name: "On a photo" }].map((p) => html`<bk-image-tile clickable src=${p.src} alt="">
      <bk-chip slot="start" size="sm" variant="media" tone="success" dot>New</bk-chip>
      <bk-icon slot="end" name="star" label="Favourite"></bk-icon>
      <bk-button slot="actions" size="sm" variant="ghost" icon="delete" label="Delete" data-reveal></bk-button>
      <bk-button slot="actions" size="sm" variant="ghost" icon="download" label="Download"></bk-button>
      <span slot="bottom-start">1600 × 1200</span><span slot="bottom-end">0:42</span>
      <span slot="caption">${p.name}</span></bk-image-tile>`)}
    <bk-image-tile clickable src=${photos.ceramics.src} alt="">
      <bk-icon slot="end" name="star" label="Favourite"></bk-icon>
      <bk-button slot="actions" size="sm" variant="ghost" icon="delete" label="Delete" data-reveal></bk-button>
      <span slot="caption">All actions on hover</span></bk-image-tile>
  </bk-grid>`,
};

/** All tiles of a grid have one ratio. `fit="contain"` shows the whole picture. Set `--bk-image-tile-ratio` on the grid, or `ratio` on each tile. */
export const Ratio: Story = {
  render: () => html`<bk-stack>
    ${["3/4", "16/9"].map((r) => html`<bk-grid min="2xs">
      <bk-image-tile ratio=${r} src=${wide} alt=""><span slot="caption">${r}, cover</span></bk-image-tile>
      <bk-image-tile ratio=${r} fit="contain" src=${wide} alt=""><span slot="caption">${r}, contain</span></bk-image-tile>
      <bk-image-tile-add ratio=${r}></bk-image-tile-add>
    </bk-grid>`)}
  </bk-stack>`,
};

/** A long caption wraps. `<bk-text overflow="ellipsis">` in the slot keeps it on one line. */
export const Caption: Story = {
  render: () => html`<bk-grid min="2xs">
    <bk-image-tile href="#a" src=${photos.coast.src} alt=""><span slot="caption">The low stone house on the cliff above the sea, on the first evening of the year</span></bk-image-tile>
    <bk-image-tile href="#b" src=${photos.pool.src} alt=""><bk-text slot="caption" variant="small" overflow="ellipsis">The low stone house on the cliff above the sea, on the first evening of the year</bk-text></bk-image-tile>
    <bk-image-tile href="#c" src=${photos.sauna.src} alt=""><span slot="caption">IMG_20260412_183000_edited_final_version.jpeg</span></bk-image-tile>
    <bk-image-tile href="#d" src=${photos.walk.src} alt=""><span slot="caption">Path<br /><bk-text variant="small" muted>12 April</bk-text></span></bk-image-tile>
  </bk-grid>`,
};

/** A tile without a picture, with its own `empty` content, and with a picture that cannot load. */
export const EmptyAndBroken: Story = {
  name: "Empty and broken",
  render: () => html`<bk-grid min="2xs">
    <bk-image-tile clickable><span slot="caption">No picture</span></bk-image-tile>
    <bk-image-tile clickable><bk-text slot="empty" variant="small" muted>No preview</bk-text><span slot="caption">Archive</span></bk-image-tile>
    <bk-image-tile clickable selectable src="data:image/png;base64,AAAA" alt="Boats"><span slot="caption">Broken</span></bk-image-tile>
  </bk-grid>`,
};

/** `bk-image-tile-add` has the size of the picture of a tile. In a `bk-drop-target` it also accepts files that the user drops. */
export const AddTile: Story = {
  name: "Add tile",
  render: () => html`<bk-grid min="2xs">
    <bk-image-tile clickable src=${photos.boats.src} alt=${photos.boats.alt}><span slot="caption">Harbour</span></bk-image-tile>
    <bk-image-tile-add></bk-image-tile-add>
    <bk-drop-target accept="Files" effect="copy"><bk-image-tile-add icon="upload">Upload or drop files<br />PNG or JPEG</bk-image-tile-add></bk-drop-target>
    <bk-image-tile-add disabled label="The album is full"></bk-image-tile-add>
  </bk-grid>`,
};

/** The tile at rest, under the pointer, pressed and with keyboard focus. The checkbox and the hidden action show on hover and focus. */
export const States: Story = {
  render: () => {
    const reveal = html`<bk-button slot="actions" size="sm" variant="ghost" icon="delete" label="Delete" data-reveal></bk-button>`;
    const tile = (name: string, state?: string) => html`<bk-image-tile clickable selectable src=${photos.ceramics.src} alt="" data-state=${ifDefined(state)}>${reveal}<span slot="caption">${name}</span></bk-image-tile>`;
    return html`<bk-grid min="2xs">
      ${tile("Default")}${tile("Hover", "hover")}${tile("Pressed", "active")}${tile("Focus", "focus")}
      <bk-image-tile clickable selectable selected src=${photos.ceramics.src} alt=""><span slot="caption">Selected</span></bk-image-tile>
      <bk-image-tile clickable selectable selected src=${photos.ceramics.src} alt="" data-state="focus"><span slot="caption">Selected, focus</span></bk-image-tile>
      <bk-image-tile clickable disabled src=${photos.ceramics.src} alt=""><span slot="caption">Disabled</span></bk-image-tile>
      <bk-image-tile clickable disabled src=${photos.ceramics.src} alt="" data-state="hover" data-state-still><span slot="caption">Disabled, hover</span></bk-image-tile>
      <bk-image-tile selecting src=${photos.ceramics.src} alt=""><span slot="caption">Selecting</span></bk-image-tile>
      <bk-image-tile selecting src=${photos.ceramics.src} alt="" data-state="hover"><span slot="caption">Selecting, hover</span></bk-image-tile>
      <bk-image-tile selecting src=${photos.ceramics.src} alt="" data-state="focus"><span slot="caption">Selecting, focus</span></bk-image-tile>
      <bk-image-tile selecting selected src=${photos.ceramics.src} alt=""><span slot="caption">Selecting, selected</span></bk-image-tile>
      <bk-image-tile-add label="Default"></bk-image-tile-add>
      <bk-image-tile-add label="Hover" data-state="hover"></bk-image-tile-add>
      <bk-image-tile-add label="Pressed" data-state="active"></bk-image-tile-add>
      <bk-image-tile-add label="Focus" data-state="focus"></bk-image-tile-add>
    </bk-grid>`;
  },
};

/** The built-in texts in German. */
export const Localized: Story = {
  render: () => html`<bk-grid min="2xs" lang="de">
    <bk-image-tile clickable selectable selected src=${photos.boats.src} alt="Boote im Hafen"></bk-image-tile>
    <bk-image-tile-add></bk-image-tile-add>
  </bk-grid>`,
};
