import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { styleMap } from "../internal/style-map.js";
import type * as Three from "three";
import type { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { emitDetail } from "../internal/events.js";
import { limitLightness } from "../internal/lightness.js";
import { LoadingController } from "../internal/loading.js";
import { resizeObserver } from "../internal/server.js";
import { SlotController } from "../internal/slots.js";
import { base, srOnly, containScroll } from "../internal/styles.js";
import { loadThree, type ThreeKit } from "../internal/three.js";
import "./bk-button.js";
import "./bk-icon.js";
import "./bk-spinner.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/arrow-down.js";
import "../icons/set/arrow-up.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/error.js";
import "../icons/set/fit-screen.js";
import "../icons/set/refresh.js";
import "../icons/set/rotate-left.js";
import "../icons/set/rotate-right.js";
import "../icons/set/zoom-in.js";
import "../icons/set/zoom-out.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-model-viewer.js";
import "#bk/i18n/parts/de/components/bk-model-viewer.js";
// end of texts

/** The file formats of a model. */
export type ModelType = "stl" | "3mf" | "obj";

/** One model of the viewer. */
export interface ModelViewerItem {
  /** Address of the file: STL (binary or ASCII), 3MF or OBJ. */
  src: string;
  /** Name of the model: the status line and the accessible name of the view show it. */
  label?: string;
  /** File format, when the address does not end in `.stl`, `.3mf` or `.obj` (a blob or an API address). Default `stl`. */
  type?: ModelType;
  /** Colour of the part, any CSS colour (default the `color` of the viewer, else `--bk-model-viewer-part-color`). */
  color?: string;
}

export interface ModelViewerChangeDetail {
  /** Index of the model now shown. */
  index: number;
}

/** What the viewer gives to an overlay. Z points up, and one unit is one unit of the file (a millimetre). */
export interface ModelViewerScene {
  /** The three.js module of the viewer. An overlay uses this one, so the page loads three only once. */
  THREE: typeof Three;
  camera: Three.PerspectiveCamera;
  /** The canvas that receives the pointer. The viewer makes a new canvas when it returns to the screen. */
  canvas: HTMLCanvasElement;
  /** The model on the bed. An overlay reads it and does not change it. */
  model: Three.Object3D;
  /** The group for the objects of overlays. An overlay removes and frees its own objects. */
  layer: Three.Group;
  /** Draws a new frame. The viewer draws only when something changes. */
  requestRender(): void;
}

/** A drawing or a tool of the app in the view (`addOverlay()`). */
export interface ModelViewerOverlay {
  /** The viewer shows another model or has a new canvas. `null`: it shows no model, or the app removed the overlay. */
  update(scene: ModelViewerScene | null): void;
  /** Runs before each frame. */
  draw?(): void;
}

type ViewState = "empty" | "loading" | "ready" | "error" | "unavailable";

/** The angle of one key press or one turn button (15°). */
const TURN = Math.PI / 12;
/** The distance factor of one zoom step. */
const ZOOM = 0.8;
/** The position of the camera at the start, as a share of the size of the model. */
const VIEW = { x: 1.5, y: -2.1, z: 1.4 };
/**
 * The light. A face has the part colour times (ambient + sun × the cosine of its angle to the sun) / π. So a face
 * on top has about its own colour, a face to the front about half and a face to the right about a third of the
 * linear light. The sun turns with the camera around the vertical axis: this relation stays from each side.
 */
const LIGHT = { ambient: 0.7, sun: 2.7, from: [0.43, -1.03, 2.44] as const };

/** The file format of a model: its `type`, else the extension of its address, else STL. */
function typeOf(item: ModelViewerItem): ModelType {
  if (item.type) return item.type;
  const path = item.src.split(/[?#]/)[0].toLowerCase();
  return path.endsWith(".3mf") ? "3mf" : path.endsWith(".obj") ? "obj" : "stl";
}

let paint: CanvasRenderingContext2D | null | undefined;

/**
 * A computed colour as bytes. A computed colour can stay `oklch(…)` or `color(…)`. three does
 * not read these. One painted pixel converts the colour to sRGB.
 */
function bytes(colour: string): [number, number, number, number] {
  paint ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!paint) return [128, 128, 128, 255];
  paint.clearRect(0, 0, 1, 1);
  paint.fillStyle = "#000";
  paint.fillStyle = colour;
  paint.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = paint.getImageData(0, 0, 1, 1).data;
  return [r, g, b, a];
}

const hex = ([r, g, b]: number[]) => (r << 16) | (g << 8) | b;

/** The key in `userData` of a mesh that has the materials of the file: its own colours. */
const OWN = "bkOwnMaterial";

/** Frees the geometries and materials of an object of the scene, also the kept materials of the file. */
function dispose(object: Three.Object3D | Three.BufferGeometry | undefined) {
  if (!object) return;
  if ("isBufferGeometry" in object) { object.dispose(); return; }
  object.traverse((child) => {
    const mesh = child as Three.Mesh;
    mesh.geometry?.dispose();
    for (const m of [mesh.material ?? [], mesh.userData?.[OWN] ?? []].flat()) (m as Three.Material).dispose();
  });
}

/**
 * True when a material of a parsed file has colours of its own: vertex colours, a texture, or a
 * material of a 3MF file (its `displaycolor`). OBJ without its MTL file has only vertex colours.
 */
function ownColour(material: Three.Material, type: ModelType, fallback: string): boolean {
  const m = material as Three.MeshPhongMaterial;
  return !!m.vertexColors || !!m.map || (type === "3mf" && m.name !== fallback);
}

/**
 * Limits the lightness of the colours of a file: the colour of a material, its vertex colours or its texture. With
 * vertex colours or a texture the colour of the material is a factor (white), so it stays.
 */
function limitColours(THREE: typeof Three, material: Three.Material, geometry: Three.BufferGeometry, done: Set<object>) {
  const m = material as Three.MeshPhongMaterial;
  // A highlight makes a dark part grey and hides the difference between its faces.
  m.specular?.setScalar(0);
  const colours = m.vertexColors ? geometry.getAttribute("color") : undefined;
  if (colours) {
    if (done.has(colours)) return;
    done.add(colours);
    // Neighbouring vertices mostly have one colour: compute it once.
    let from: number[] = [], to: number[] = [];
    for (let i = 0; i < colours.count; i++) {
      const r = colours.getX(i), g = colours.getY(i), b = colours.getZ(i);
      if (r !== from[0] || g !== from[1] || b !== from[2]) to = limitLightness(...(from = [r, g, b]) as [number, number, number]);
      colours.setXYZ(i, to[0], to[1], to[2]);
    }
    return;
  }
  if (done.has(m)) return;
  done.add(m);
  if (m.map) limitTexture(THREE, m.map);
  else m.color?.setRGB(...limitLightness(m.color.r, m.color.g, m.color.b));
}

/** Limits the lightness of the pixels of a texture: a canvas with the new pixels replaces the picture. */
function limitTexture(THREE: typeof Three, texture: Three.Texture) {
  const image = texture.image as HTMLImageElement | undefined;
  if (!image?.width || !image.height) return;
  const canvas = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height });
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return;
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = pixels;
  const colour = new THREE.Color();
  const known = new Map<number, number>();
  for (let i = 0; i < data.length; i += 4) {
    const key = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
    let out = known.get(key);
    if (out === undefined) {
      colour.setHex(key);
      out = colour.setRGB(...limitLightness(colour.r, colour.g, colour.b)).getHex();
      known.set(key, out);
    }
    data[i] = out >> 16;
    data[i + 1] = (out >> 8) & 255;
    data[i + 2] = out & 255;
  }
  context.putImageData(pixels, 0, 0);
  texture.image = canvas;
  texture.needsUpdate = true;
}

/**
 * A 3D model on a print bed: an STL, 3MF or OBJ file, lit, on a grid, and the user turns and zooms
 * it. One model or several, with an area for details beside it.
 *
 * ```html
 * <bk-model-viewer src="/models/bracket.stl" label="Wall bracket"></bk-model-viewer>
 * ```
 *
 * - three.js draws the model. It is an optional peer dependency: install `three` in the app. An app
 *   with a bundler imports `@bk2k/ui/model-viewer-three.js` once. A page without a bundler maps
 *   `three` and `three/addons/` in its import map. The viewer loads three only when it shows a model.
 * - `src` is the address of a binary or ASCII STL file, a 3MF file or an OBJ file. The extension of
 *   the address selects the format. `type` sets it for an address without one (a blob, an API).
 * - The library reads 3MF files itself, without the 3MF loader of three. It works in short slices, so a
 *   large file of a slicer does not block the page. A new `src` stops the reading of the old file.
 * - The viewer places the part on the bed, centred on the grid, with its lowest point at z = 0. Z points
 *   up. The camera looks at the part from the front right, from above.
 * - A drag turns and tilts the part. The wheel or a pinch zooms. A drag with the right button moves the part.
 *   The keys and the buttons under the view do the same: each move has a button, so no move needs a drag.
 *   The left and right arrow keys follow the writing direction. The view continues to move with a small inertia. With
 *   reduced motion it has no inertia.
 * - The colours come from the tokens: the background, the grid and the part. They follow the theme
 *   at once. `color` (or `color` of an item) sets the colour of the part: the colour of a filament.
 * - A 3MF file can have its own colours (materials, colour groups, textures), and an OBJ file can have
 *   vertex colours. The viewer uses them. The part colour fills the meshes without colours. An
 *   explicit `color` replaces all colours of the file.
 * - The viewer limits the lightness of each colour that it draws, so a black or a white part shows its faces and
 *   edges. It lifts very dark colours and lowers very light colours, and keeps their hue. Other colours stay as they
 *   are. The limits change the drawing only, not `color`.
 * - `items` sets several models. The previous and next buttons, and Page Up and Page Down, step
 *   through them. The viewer fires `change` with the new `index`, so the app can keep its address in sync.
 *   The status line shows the position and the name: "2 of 9 · Wall bracket".
 * - The `details` slot is beside the view: the parameters or the description of the model.
 *   Below `--bk-model-viewer-stack-below` (the width of the viewer) it is under the view.
 * - The view has the ratio `--bk-model-viewer-ratio`, or the height `--bk-model-viewer-height`. With `fill`, the viewer
 *   takes the height of its container instead, for example the body of a `<bk-dialog size="full">`. The view takes the height
 *   that the row under it leaves, and the details scroll when they are taller. The container needs a definite height.
 * - While a model loads, a quiet spinner shows after `--bk-loading-delay`. A model that cannot load
 *   shows a message and a button that loads it again.
 * - The viewer draws only when something changes. It frees the renderer, the geometries and the
 *   materials when it leaves the page, and the old model when `src` changes.
 * - `addOverlay()` lets an app draw in the view, for example a tool that measures the model. The viewer gives the overlay its
 *   camera, its canvas and the model, and tells it when they change.
 * - A viewer outside the screen for a second (scrolled away, in a closed tab or dialog) frees its WebGL context. It keeps the
 *   model and the view, and makes a new context when it comes back. So a page can have many viewers: a browser
 *   gives a page only about 16 contexts.
 *
 * It is content, not a container: the view has the sunken background and round corners, and no border or shadow.
 *
 * @slot details - Content beside the view (under it in a narrow viewer): the parameters, a description, a download.
 * @csspart base - The layout of the view and the details.
 * @csspart stage - The box of the view: the background, the corners and the ratio.
 * @csspart view - The focusable area that contains the canvas and receives the gestures and keys.
 * @csspart bar - The row under the view: the status line and the buttons.
 * @csspart status - The status line: the position and the name of the model.
 * @csspart tools - The buttons that turn, tilt, zoom and reset the view.
 * @csspart nav - The previous and next buttons (with more than one item).
 * @csspart message - The message of a model that cannot load, with its retry button.
 * @csspart details - The area of the `details` slot.
 * @cssprop --bk-model-viewer-bg - Background of the view, also the clear colour of the canvas (default --bk-layer-sunken-bg).
 * @cssprop --bk-model-viewer-grid - Colour of the grid of the bed (default --bk-line).
 * @cssprop --bk-model-viewer-part-color - Colour of the part when it has no `color` (default --bk-model-part).
 * @cssprop --bk-model-viewer-radius - Corner radius of the view (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-model-viewer-ratio - Aspect ratio of the view (default 4/3).
 * @cssprop --bk-model-viewer-height - Height of the view instead of the ratio (default auto). With `fill`, the view takes the height that the bar leaves.
 * @cssprop --bk-model-viewer-min-height - With `fill`: the minimum height of the view (default 10rem). A lower container scrolls.
 * @cssprop --bk-model-viewer-details-height - With `fill`, when the details are under the view: their maximum height, a length or a percentage of the viewer (default 40%). Taller details scroll.
 * @cssprop --bk-model-viewer-gap - Space between the view and the details (default --bk-space-components).
 * @cssprop --bk-model-viewer-bar-gap - Space between the view and the row under it (default --bk-space-2).
 * @cssprop --bk-model-viewer-tools-gap - Space between the buttons under the view (default --bk-space-1).
 * @cssprop --bk-model-viewer-details-width - Width of the details beside the view (default 20rem).
 * @cssprop --bk-model-viewer-stack-below - Below this width of the viewer, the details are under the view (default 56rem).
 * @cssprop --bk-model-viewer-status-fg - Colour of the status line (default --bk-text-muted).
 * @cssprop --bk-model-viewer-message-fg - Colour of the message of a model that cannot load (default --bk-text-muted).
 * @fires {CustomEvent<ModelViewerChangeDetail>} change - The user moves to another model. `event.detail.index` is the new index. Bubbles.
 * @tag bk-model-viewer
 * @keyboard ←, → - Turn the part around the vertical axis. In right-to-left text the keys swap: → turns as ← does in left-to-right text.
 * @keyboard ↑, ↓ - Tilt the view up or down.
 * @keyboard Plus, Minus - Zoom in or out.
 * @keyboard Home - Reset the view.
 * @keyboard PageUp, PageDown - The previous or next model (with more than one item).
 * @a11y The view is a focusable `application` with the name of the model and the role description "3D view". A hidden text lists its keys. The status line is a polite live region. Every gesture has a button and a key. The spinner is a status with a name; the message of a model that cannot load is an alert.
 */
export class BkModelViewer extends BkElement {
  static properties = {
    src: {},
    type: {},
    label: {},
    color: {},
    fill: { type: Boolean, reflect: true },
    items: { attribute: false },
    index: { type: Number },
    prevLabel: { attribute: "prev-label" },
    nextLabel: { attribute: "next-label" },
    errorLabel: { attribute: "error-label" },
    retryLabel: { attribute: "retry-label" },
    state: { state: true },
    stacked: { state: true },
    attempt: { state: true },
  };

  /** Address of the model (STL, 3MF or OBJ). `items` replaces it. */
  declare src: string;
  /** File format, when the address has no extension: `stl` (default), `3mf` or `obj`. */
  declare type: ModelType | undefined;
  /** Name of the model: the status line and the accessible name of the view. */
  declare label: string;
  /** Colour of the part, any CSS colour (default `--bk-model-viewer-part-color`). It replaces the colours of a 3MF or OBJ file. */
  declare color: string | undefined;
  /** The viewer fills the height of its container: the view takes the height that the row under it leaves. The container needs a definite height. */
  declare fill: boolean;
  /** Several models; the viewer shows the one at `index`. */
  declare items: ModelViewerItem[];
  /** Index of the shown item. */
  declare index: number;
  /** Accessible name of the previous button (default from i18n). */
  declare prevLabel: string;
  /** Accessible name of the next button (default from i18n). */
  declare nextLabel: string;
  /** The message of a model that cannot load (default: i18n `modelError`). */
  declare errorLabel: string;
  /** The text of the retry button (default: i18n `pictureRetry`). */
  declare retryLabel: string;
  declare private state: ViewState;
  /** The viewer is narrower than `--bk-model-viewer-stack-below`: the details are under the view. */
  declare private stacked: boolean;
  /** Counts the retries: a new count loads the model again. */
  declare private attempt: number;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  private loader = new LoadingController(this);
  private resizer = resizeObserver(() => this.measure());

  private kit?: ThreeKit;
  private renderer?: Three.WebGLRenderer;
  private scene?: Three.Scene;
  private camera?: Three.PerspectiveCamera;
  private controls?: OrbitControls;
  private model?: Three.Object3D;
  private grid?: Three.GridHelper;
  /** The material in the colour of the part: the meshes without colours of their own, or all with an explicit colour. */
  private partMaterial?: Three.MeshLambertMaterial;
  /** The sun, in a group that turns with the camera. */
  private lights?: Three.Group;
  /** The objects of the overlays. */
  private layer?: Three.Group;
  private overlays = new Set<ModelViewerOverlay>();
  private frame = 0;
  /** Counts the loads: only the last one shows its model. */
  private ticket = 0;
  private abort?: AbortController;
  /** The source of the model in the scene (or loading). */
  private shown = "";
  private motion?: MediaQueryList;
  /** The viewer is on the screen or near it: only then does it have a renderer and a WebGL context. */
  private visible = false;
  /** Resolves when the observer has reported the visibility once: until then the viewer does not know it. */
  private sighted = Promise.resolve();
  private seen?: IntersectionObserver;
  /** The timer that frees the context of a viewer that stays outside the screen. */
  private away = 0;

  constructor() {
    super();
    this.src = "";
    this.label = "";
    this.fill = false;
    this.items = [];
    this.index = 0;
    this.prevLabel = "";
    this.nextLabel = "";
    this.errorLabel = "";
    this.retryLabel = "";
    this.state = "empty";
    this.stacked = false;
    this.attempt = 0;
  }

  static styles = [base, srOnly, containScroll(':host([fill]) .details'), css`
    :host { display: block; min-inline-size: 0; }
    .layout { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-model-viewer-gap, var(--bk-space-components)); align-items: start; }
    .layout.side { grid-template-columns: minmax(0, 1fr) var(--bk-model-viewer-details-width, 20rem); }
    .main { display: grid; gap: var(--bk-model-viewer-bar-gap, var(--bk-space-2)); min-inline-size: 0; }
    .stage {
      /* The stage fills its column. With a height, the ratio does not apply: a grid item with a ratio and a height
         takes its width from the height, not from the column. */
      position: relative; overflow: hidden; inline-size: 100%;
      aspect-ratio: var(--bk-model-viewer-ratio, 4/3); block-size: var(--bk-model-viewer-height, auto);
      border-radius: var(--bk-model-viewer-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      background: var(--bk-model-viewer-bg, var(--bk-layer-sunken-bg));
    }
    .view { position: absolute; inset: 0; border-radius: inherit; touch-action: none; }
    .view.ready { cursor: grab; }
    .view.ready:active { cursor: grabbing; }
    .view:focus { outline: none; }
    .view:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .view canvas { display: block; inline-size: 100%; block-size: 100%; }
    .loading { position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none; color: var(--bk-text-faint); }
    .message {
      position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: var(--bk-space-2);
      padding: var(--bk-space-4); text-align: center;
      color: var(--bk-model-viewer-message-fg, var(--bk-text-muted)); font-size: var(--bk-text-sm); line-height: var(--bk-line-height-body);
    }
    .message bk-icon { --bk-icon-size: var(--bk-icon-lg); }
    /* Reads the colours of the scene. A change of a colour (the theme, a scope, the colour of the part)
       runs a short transition, and its end tells the viewer to read them again. */
    .probe {
      position: absolute; inline-size: 0; block-size: 0; visibility: hidden; pointer-events: none;
      color: var(--_bk-model-viewer-own-color, var(--bk-model-viewer-part-color, var(--bk-model-part)));
      background-color: var(--bk-model-viewer-bg, var(--bk-layer-sunken-bg));
      border-block-start: var(--bk-border-width) solid var(--bk-model-viewer-grid, var(--bk-line));
      transition: color 1ms, background-color 1ms, border-block-start-color 1ms;
    }
    .stack-probe { position: absolute; inline-size: var(--bk-model-viewer-stack-below, 56rem); block-size: 0; visibility: hidden; pointer-events: none; }
    .bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-2); }
    .status {
      flex: 1 1 8rem; min-inline-size: 0; overflow-wrap: anywhere; font-size: var(--bk-text-sm); line-height: var(--bk-line-height-body);
      font-variant-numeric: tabular-nums; color: var(--bk-model-viewer-status-fg, var(--bk-text-muted));
    }
    .tools, .nav { display: flex; align-items: center; gap: var(--bk-model-viewer-tools-gap, var(--bk-space-1)); }
    .end { display: flex; align-items: center; gap: var(--bk-space-2); }
    :host(:dir(rtl)) .nav bk-button { scale: -1 1; }
    .details { min-inline-size: 0; }
    .details[hidden] { display: none; }
    /* fill: the viewer takes the height of its container. The view stretches over the row that the bar leaves, and
       the details scroll on their own. A minimum height keeps the view usable in a low container: then the container scrolls. */
    :host([fill]) { block-size: 100%; }
    :host([fill]) .layout { block-size: 100%; grid-template-rows: 1fr; align-items: stretch; }
    :host([fill]) .layout.below { grid-template-rows: 1fr fit-content(var(--bk-model-viewer-details-height, 40%)); }
    :host([fill]) .main { grid-template-rows: 1fr auto; }
    :host([fill]) .stage { aspect-ratio: auto; min-block-size: var(--bk-model-viewer-min-height, 10rem); }
    :host([fill]) .details { overflow: auto; }
    @media (forced-colors: active) { .stage { border: var(--bk-border-width) solid CanvasText; } }
  `];

  /** The model to show: the item at `index`, else the attributes of the element. */
  private get current(): ModelViewerItem {
    return this.items[this.index] ?? { src: this.src, label: this.label, type: this.type, color: this.color };
  }

  /** The explicit colour of the part: `color` of the item, else `color` of the viewer. */
  private get partColour(): string {
    return this.current.color || this.color || "";
  }

  private get many() {
    return this.items.length > 1;
  }

  connectedCallback() {
    super.connectedCallback();
    this.motion = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
    this.motion?.addEventListener("change", this.onMotion);
    // Half a screen of margin: a short scroll back finds the context still there.
    let sight!: () => void;
    this.sighted = new Promise((resolve) => (sight = resolve));
    this.seen = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      sight();
      clearTimeout(this.away);
      // A viewer that leaves the screen for a moment (a fast scroll, a screenshot) keeps its context.
      if (this.visible) this.attach();
      else this.away = window.setTimeout(() => this.release(), 1000);
    }, { rootMargin: "50%" });
    this.seen.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.motion?.removeEventListener("change", this.onMotion);
    this.resizer.disconnect();
    this.seen?.disconnect();
    this.seen = undefined;
    clearTimeout(this.away);
    this.visible = false;
    this.teardown();
  }

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("items") || changed.has("index")) {
      const n = this.items.length;
      if (n && (this.index < 0 || this.index >= n)) this.index = Math.min(Math.max(0, this.index), n - 1);
    }
    this.loader.set(this.state === "loading");
  }

  protected firstUpdated() {
    const root = this.renderRoot;
    for (const sel of [".layout", ".stage", ".stack-probe"]) {
      const el = root.querySelector(sel);
      if (el) this.resizer.observe(el);
    }
  }

  protected updated(changed: PropertyValues<this>) {
    const item = this.current;
    const key = item.src ? `${item.src}|${typeOf(item)}|${this.attempt}` : "";
    if (key !== this.shown) void this.load(key); // structure-ok: a new model gets its canvas
    else if (changed.has("color") || changed.has("items") || changed.has("index")) this.applyColours(); // structure-ok: another colour or model
  }

  /** Reads the width of the viewer against the token of the breakpoint, and the size of the view. */
  private measure(): () => void {
    const layout = this.renderRoot.querySelector(".layout"), probe = this.renderRoot.querySelector(".stack-probe");
    if (layout && probe) {
      const stacked = layout.getBoundingClientRect().width < probe.getBoundingClientRect().width;
      if (stacked !== this.stacked) this.stacked = stacked;
    }
    return this.readView();
  }

  private resize() { this.readView()(); }

  private readView(): () => void {
    const stage = this.renderRoot.querySelector<HTMLElement>(".stage");
    if (!stage) return () => {};
    const w = stage.clientWidth, h = stage.clientHeight;
    return () => {
      if (!w || !h || !this.renderer || !this.camera) return;
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.requestRender();
    };
  }

  // ---- the scene ----

  /** Builds the scene, the camera, the lights and the controls once. False when the viewer left the page. */
  private async ensureScene(): Promise<boolean> {
    if (this.scene) return true;
    this.kit ??= await loadThree();
    if (!this.isConnected) return false;
    if (this.scene) return true;
    const { THREE, OrbitControls } = this.kit;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 5000);
    camera.up.set(0, 0, 1);
    // White light only: the colours of the scene come from the tokens.
    scene.add(new THREE.AmbientLight(0xffffff, LIGHT.ambient));
    const sun = new THREE.DirectionalLight(0xffffff, LIGHT.sun);
    sun.position.set(...LIGHT.from);
    const lights = new THREE.Group().add(sun);
    scene.add(lights);
    this.lights = lights;
    this.layer = new THREE.Group();
    scene.add(this.layer);
    // The controls connect to the canvas of each new renderer (attach).
    const controls = new OrbitControls(camera);
    controls.enableDamping = !this.motion?.matches;
    // The view follows the pointer in about four frames and comes to rest soon after the release. With the default
    // of three (0.05), the view moves on for more than a hundred frames, and each frame draws the whole model.
    controls.dampingFactor = 0.25;
    controls.addEventListener("change", this.requestRender);
    Object.assign(this, { scene, camera, controls });
    // A viewer on the screen has its renderer before it shows the model; one outside it makes no context.
    await this.sighted;
    if (!this.isConnected) return false;
    this.attach();
    return true;
  }

  /** Makes the renderer and its WebGL context when the viewer is on the screen. False without WebGL. */
  private attach(): boolean {
    if (this.renderer || !this.visible || !this.scene || !this.kit) return true;
    const view = this.renderRoot.querySelector<HTMLElement>(".view");
    if (!view) return true;
    let renderer: Three.WebGLRenderer;
    try {
      renderer = new this.kit.THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      // Without WebGL the constructor throws: the viewer says that it cannot show the model.
      this.ticket++;
      this.abort?.abort();
      this.clearModel();
      this.state = "unavailable";
      return false;
    }
    // At most two device pixels per CSS pixel: a screen with a ratio of 3 draws 2.25 times fewer pixels, and the
    // model stays sharp.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.setAttribute("aria-hidden", "true");
    view.append(renderer.domElement);
    this.renderer = renderer;
    this.controls!.connect(renderer.domElement);
    this.resize();
    this.applyColours();
    if (this.model) this.updateOverlays();
    return true;
  }

  /** Frees the renderer and its WebGL context. The scene, the model and the view stay for the next attach. */
  private release() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    if (!this.renderer) return;
    // The controls of three have no element without a renderer: dispose() of three only disconnects them.
    if (this.controls) {
      this.controls.disconnect();
      this.controls.domElement = null;
    }
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
    this.renderer = undefined;
  }

  /** Loads the model of `key`. A later load replaces one that still runs. */
  private async load(key: string) {
    this.shown = key;
    const ticket = ++this.ticket;
    this.abort?.abort();
    this.abort = undefined;
    if (!key) {
      this.clearModel();
      this.state = "empty";
      return;
    }
    if (!this.isConnected) return;
    const item = this.current;
    this.state = "loading";
    try {
      if (!(await this.ensureScene()) || ticket !== this.ticket) return;
    } catch {
      if (ticket === this.ticket) this.state = "unavailable";
      return;
    }
    const abort = (this.abort = new AbortController());
    try {
      const response = await fetch(item.src, { signal: abort.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const object = await this.kit!.parse(typeOf(item), await response.arrayBuffer(), abort.signal);
      if (ticket !== this.ticket || !this.scene) { dispose(object); return; }
      this.show(object, typeOf(item));
      this.state = "ready";
    } catch {
      if (ticket === this.ticket && !abort.signal.aborted) {
        this.clearModel();
        this.state = "error";
      }
    }
  }

  /** Puts a parsed model on the bed, frames it and draws it. */
  private show(object: Three.Object3D | Three.BufferGeometry, type: ModelType) {
    const { THREE } = this.kit!;
    this.clearModel();
    // Matt, so a face has the colour that the light gives it. A 3MF file has indexed meshes without normals: flat
    // shading keeps their edges.
    const material = new THREE.MeshLambertMaterial({ flatShading: type === "3mf" });
    this.partMaterial = material;
    let root: Three.Object3D;
    if ("isBufferGeometry" in object) {
      object.computeVertexNormals();
      root = new THREE.Mesh(object, material);
    } else {
      root = object;
      // A mesh with colours of its own keeps its materials for later (applyColours selects them).
      // The other meshes take the material in the colour of the part.
      const fallback = THREE.Loader.DEFAULT_MATERIAL_NAME;
      const done = new Set<object>();
      root.traverse((child) => {
        const mesh = child as Three.Mesh;
        if (!mesh.isMesh) return;
        const own = [mesh.material].flat();
        if (own.some((m) => ownColour(m, type, fallback))) {
          mesh.userData[OWN] = mesh.material;
          for (const m of own) limitColours(THREE, m, mesh.geometry, done);
        } else for (const m of own) m.dispose();
        if (!mesh.geometry.getAttribute("normal")) mesh.geometry.computeVertexNormals();
        mesh.material = material;
      });
    }
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3()), centre = box.getCenter(new THREE.Vector3());
    // On the bed: centred on the grid, the lowest point at z = 0.
    root.position.x -= centre.x;
    root.position.y -= centre.y;
    root.position.z -= box.min.z;
    const span = Math.max(size.x, size.y, size.z) || 1;
    // The bed: lines every 10 units (a millimetre grid of a printer), a little larger than the part.
    const cells = Math.max(1, Math.ceil((span * 1.6) / 10));
    const grid = new THREE.GridHelper(cells * 10, cells);
    grid.rotation.x = Math.PI / 2;
    Object.assign(grid.material, { vertexColors: false, transparent: true, depthWrite: false });
    this.model = root;
    this.grid = grid;
    this.scene!.add(root, grid);
    const camera = this.camera!, controls = this.controls!;
    camera.near = span / 100;
    camera.far = span * 100;
    camera.updateProjectionMatrix();
    controls.target.set(0, 0, size.z / 2);
    camera.position.set(span * VIEW.x, span * VIEW.y, size.z / 2 + span * VIEW.z);
    controls.minDistance = span * 0.2;
    controls.maxDistance = span * 20;
    controls.update();
    controls.saveState();
    this.applyColours();
    this.resize();
    this.updateOverlays();
  }

  // ---- the overlays ----

  /**
   * Adds a drawing or a tool of the app to the view. The overlay gets the scene at once when the viewer shows a model, and again with each new
   * model or canvas. Returns a function that removes the overlay.
   */
  addOverlay(overlay: ModelViewerOverlay): () => void {
    this.overlays.add(overlay);
    const lent = this.lent();
    if (lent) overlay.update(lent);
    this.requestRender();
    return () => {
      if (!this.overlays.delete(overlay)) return;
      overlay.update(null);
      this.requestRender();
    };
  }

  /** What an overlay gets: nothing without a model or a canvas. */
  private lent(): ModelViewerScene | null {
    const { kit, camera, renderer, model, layer, requestRender } = this;
    return kit && camera && renderer && model && layer ? { THREE: kit.THREE, camera, canvas: renderer.domElement, model, layer, requestRender } : null;
  }

  private updateOverlays() {
    const lent = this.lent();
    // Without a canvas an overlay keeps what it has: the next canvas comes with attach().
    if (lent || !this.model) for (const overlay of [...this.overlays]) overlay.update(lent);
  }

  /** Reads the colours of the tokens through the probe and sets them on the scene. */
  private applyColours = () => {
    const probe = this.renderRoot.querySelector<HTMLElement>(".probe");
    if (!probe || !this.scene) return;
    const cs = getComputedStyle(probe);
    const bg = bytes(cs.backgroundColor), line = bytes(cs.borderBlockStartColor), part = bytes(cs.color);
    this.renderer?.setClearColor(hex(bg), bg[3] / 255);
    if (this.grid) {
      this.grid.material.color.setHex(hex(line));
      this.grid.material.opacity = line[3] / 255;
      this.grid.material.needsUpdate = true;
    }
    const material = this.partMaterial;
    if (material) {
      material.color.setHex(hex(part));
      material.color.setRGB(...limitLightness(material.color.r, material.color.g, material.color.b));
      // The colours of the file stay, unless the viewer has an explicit colour.
      const keep = !this.partColour;
      this.model?.traverse((child) => {
        const mesh = child as Three.Mesh;
        if (mesh.isMesh) mesh.material = (keep && mesh.userData[OWN]) || material;
      });
    }
    this.requestRender();
  };

  /** A colour of the probe has changed: the theme, a scope or the colour of the part. */
  private onProbe = () => this.applyColours();

  private requestRender = () => {
    if (!this.frame && this.renderer) this.frame = requestAnimationFrame(this.draw);
  };

  /** Draws one frame. The controls ask for the next one while the view still moves (damping). */
  private draw = () => {
    this.frame = 0;
    if (!this.renderer || !this.scene || !this.camera) return;
    this.controls?.update();
    const { x, y } = this.camera.position, target = this.controls?.target;
    if (this.lights && target) this.lights.rotation.z = Math.atan2(y - target.y, x - target.x) - Math.atan2(VIEW.y, VIEW.x);
    for (const overlay of this.overlays) overlay.draw?.();
    this.renderer.render(this.scene, this.camera);
  };

  private onMotion = () => {
    if (this.controls) this.controls.enableDamping = !this.motion?.matches;
  };

  private clearModel() {
    const had = !!this.model;
    if (this.model) { this.scene?.remove(this.model); dispose(this.model); }
    if (this.grid) { this.scene?.remove(this.grid); dispose(this.grid); }
    this.model = undefined;
    this.grid = undefined;
    this.partMaterial = undefined;
    if (had) this.updateOverlays();
    this.requestRender();
  }

  /** Frees everything that the viewer made: the model, the controls and the renderer with its context. */
  private teardown() {
    this.ticket++;
    this.abort?.abort();
    this.abort = undefined;
    this.clearModel();
    this.release();
    this.controls?.removeEventListener("change", this.requestRender);
    this.scene = this.camera = this.controls = this.lights = this.layer = undefined;
    this.shown = "";
    if (this.state === "loading") this.state = "empty";
  }

  // ---- the user ----

  private turn(left: number, up: number) {
    if (!this.controls || this.state !== "ready") return;
    if (left) this.controls.rotateLeft(left);
    if (up) this.controls.rotateUp(up);
    this.requestRender();
  }

  private zoom(zoomIn: boolean) {
    if (!this.controls || this.state !== "ready") return;
    if (zoomIn) this.controls.dollyIn(ZOOM);
    else this.controls.dollyOut(ZOOM);
    this.requestRender();
  }

  /** The view of the start: the camera from the front right, from above. */
  private resetView() {
    if (!this.controls || this.state !== "ready") return;
    this.controls.reset();
    this.requestRender();
  }

  private go(i: number) {
    const n = this.items.length;
    if (n < 2) return;
    const next = ((i % n) + n) % n;
    if (next === this.index) return;
    this.index = next;
    emitDetail<ModelViewerChangeDetail>(this, "change", { index: next });
  }

  private retry() {
    this.attempt++;
  }

  private onKey(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    // The left and right keys follow the writing direction: in right-to-left text they swap.
    const turn = this.matches(":dir(rtl)") ? -TURN : TURN;
    const keys: Record<string, () => void> = {
      ArrowLeft: () => this.turn(turn, 0), ArrowRight: () => this.turn(-turn, 0),
      ArrowUp: () => this.turn(0, TURN), ArrowDown: () => this.turn(0, -TURN),
      "+": () => this.zoom(true), "=": () => this.zoom(true), "-": () => this.zoom(false), _: () => this.zoom(false),
      Home: () => this.resetView(),
      ...(this.many ? { PageUp: () => this.go(this.index - 1), PageDown: () => this.go(this.index + 1) } : {}),
    };
    const run = keys[e.key];
    if (!run) return;
    e.preventDefault();
    run();
  }

  private status() {
    const name = this.current.label || "";
    if (!this.many) return name;
    const position = { index: this.index + 1, total: this.items.length };
    return name ? this.i18n.t("modelStatus", { ...position, name }) : this.i18n.t("modelCounter", position);
  }

  render() {
    const item = this.current;
    const ready = this.state === "ready";
    const shows = this.state === "loading" || ready;
    const details = this.slots.has("details");
    const help = this.many ? `${this.i18n.t("modelViewerHelp")} ${this.i18n.t("modelViewerStepHelp")}` : this.i18n.t("modelViewerHelp");
    const tool = (icon: string, label: string, run: () => void) =>
      html`<bk-button variant="ghost" size="sm" icon=${icon} label=${label} ?disabled=${!ready} @click=${run}></bk-button>`;
    const layout = details ? (this.stacked ? "below" : "side") : "";
    return html`<div class="layout ${layout}" part="base">
      <div class="main">
        <div class="stage" part="stage">
          <div class="view ${ready ? "ready" : ""}" part="view" role="application" tabindex=${shows ? "0" : "-1"} ?hidden=${!shows}
            aria-roledescription=${this.i18n.t("modelViewer")} aria-label=${item.label || this.i18n.t("modelViewer")}
            aria-describedby="view-keys" aria-busy=${this.state === "loading" ? "true" : "false"} @keydown=${this.onKey}></div>
          ${this.loader.visible ? html`<div class="loading"><bk-spinner size="lg" label=${this.i18n.t("modelLoading")}></bk-spinner></div>` : nothing}
          ${this.state === "error" ? html`<div class="message" part="message" role="alert">
            <bk-icon name="error"></bk-icon>
            <span>${this.errorLabel || this.i18n.t("modelError")}</span>
            <bk-button size="sm" variant="outline" icon="refresh" @click=${this.retry}>${this.retryLabel || this.i18n.t("pictureRetry")}</bk-button>
          </div>` : nothing}
          ${this.state === "unavailable" ? html`<div class="message" part="message" role="alert">
            <bk-icon name="error"></bk-icon><span>${this.i18n.t("modelUnavailable")}</span>
          </div>` : nothing}
          <span class="probe" aria-hidden="true" style=${styleMap({ "--_bk-model-viewer-own-color": this.partColour || undefined })} @transitionend=${this.onProbe}></span>
          <span class="sr-only" id="view-keys">${help}</span>
        </div>
        <div class="bar" part="bar">
          <span class="status" part="status" aria-live="polite" aria-atomic="true">${this.status()}</span>
          <div class="end">
            <div class="tools" part="tools">
              ${tool("rotate-left", this.i18n.t("turnLeft"), () => this.turn(TURN, 0))}
              ${tool("rotate-right", this.i18n.t("turnRight"), () => this.turn(-TURN, 0))}
              ${tool("arrow-up", this.i18n.t("tiltUp"), () => this.turn(0, TURN))}
              ${tool("arrow-down", this.i18n.t("tiltDown"), () => this.turn(0, -TURN))}
              ${tool("zoom-out", this.i18n.t("zoomOut"), () => this.zoom(false))}
              ${tool("zoom-in", this.i18n.t("zoomIn"), () => this.zoom(true))}
              ${tool("fit-screen", this.i18n.t("resetView"), () => this.resetView())}
            </div>
            ${this.many ? html`<div class="nav" part="nav">
              <bk-button variant="ghost" size="sm" icon="chevron-left" label=${this.prevLabel || this.i18n.t("previousModel")} @click=${() => this.go(this.index - 1)}></bk-button>
              <bk-button variant="ghost" size="sm" icon="chevron-right" label=${this.nextLabel || this.i18n.t("nextModel")} @click=${() => this.go(this.index + 1)}></bk-button>
            </div>` : nothing}
          </div>
        </div>
      </div>
      <div class="details" part="details" ?hidden=${!details}><slot name="details"></slot></div>
      <span class="stack-probe" aria-hidden="true"></span>
    </div>`;
  }
}

define("bk-model-viewer", BkModelViewer);

declare global {
  interface HTMLElementTagNameMap { "bk-model-viewer": BkModelViewer; }
}
