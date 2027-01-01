import { html, nothing, render, svg, type TemplateResult } from "lit";
import type { ShutterTickDetail } from "../../../components/bk-button-shutter.js";
import { imageLevels, type ImageLevels } from "../../../components/bk-chart-levels.js";
import type { BkImageFocus, FocusField } from "../../../components/bk-image-focus.js";
import type { ValueStepDetail } from "../../../components/bk-button-value.js";
import type { BkInputDial } from "../../../components/bk-input-dial.js";
import type { BkSegmented } from "../../../components/bk-segmented.js";
import type { BkSwitch } from "../../../components/bk-switch.js";
import type { BkTabs } from "../../../components/bk-tabs.js";
import { Gallery, type Mode } from "./gallery.js";
import { onShortcut, registerShortcuts } from "../../../shortcuts.js";
import { automatic, cameras, lightOf, moves, refuses, settings, shots, signed, states, type CameraState, type Rig, type Setting } from "./data.js";
// The look: base colours and knobs in one stylesheet, as an app keeps them in its bridge file.
import "./bk.css";
import "../../../components/bk-badge.js";
import "../../../components/bk-bar.js";
import "../../../components/bk-brand.js";
import "../../../components/bk-button.js";
import "../../../components/bk-button-shutter.js";
import "../../../components/bk-button-value.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-empty-state.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-image-compare.js";
import "../../../components/bk-image-focus.js";
import "../../../components/bk-image-tile.js";
import "../../../components/bk-image-viewer.js";
import "../../../components/bk-input-dial.js";
import "../../../components/bk-instruction.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-kbd.js";
import "../../../components/bk-lines.js";
import "../../../components/bk-menu.js";
import "../../../components/bk-menu-divider.js";
import "../../../components/bk-menu-item.js";
import "../../../components/bk-menu-label.js";
import "../../../components/bk-nav.js";
import "../../../components/bk-nav-item.js";
import "../../../components/bk-pane.js";
import "../../../components/bk-scale.js";
import "../../../components/bk-segmented.js";
import "../../../components/bk-segmented-item.js";
import "../../../components/bk-shell-app.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-stage.js";
import "../../../components/bk-status-dot.js";
import "../../../components/bk-switch.js";
import "../../../components/bk-tabs.js";
import "../../../components/bk-tabs-item.js";
import "../../../components/bk-text.js";
import "../../../components/bk-toolbar.js";
import "../../demo-logos/driftdeck.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/aim.js";
import "../../../icons/set/battery-5-bar.js";
import "../../../icons/set/brightness-alert.js";
import "../../../icons/set/center-focus.js";
import "../../../icons/set/check.js";
import "../../../icons/set/compare.js";
import "../../../icons/set/frame-inspect.js";
import "../../../icons/set/fullscreen.js";
import "../../../icons/set/grid-lines.js";
import "../../../icons/set/link.js";
import "../../../icons/set/more-vert.js";
import "../../../icons/set/photo-camera.js";
import "../../../icons/set/photo-library.js";
import "../../../icons/set/power-settings-new.js";
import "../../../icons/set/save.js";
import "../../../icons/set/settings.js";
import "../../../icons/set/smartphone.js";
import "../../../icons/set/spirit-level.js";
import "../../../icons/set/timer.js";
import "../../../icons/set/videocam.js";
import "../../../icons/set/warning.js";
// end of icons

export type Step = "setup" | "shoot" | "check";
type Page = "camera" | "library";
type Tool = "grid" | "level" | "bright" | "target" | "split";
interface Shot { reference: string; light: number; white: number; src: string; text: string }

const TOOLS: Record<Step, [Tool, string, string][]> = {
  setup: [["grid", "grid-lines", "Grid"], ["target", "aim", "Target"]],
  shoot: [["grid", "grid-lines", "Grid"], ["level", "spirit-level", "Level"], ["bright", "brightness-alert", "Too bright"]],
  check: [["split", "compare", "Split"]],
};
const WIDTH = 480, HEIGHT = 320;
const time = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
registerShortcuts([
  { id: "driftdeck-shoot", keys: "Space", label: "Take a picture", group: "Camera" },
  { id: "driftdeck-magnify", keys: "Z", label: "Magnifier", group: "Camera" },
  { id: "driftdeck-live", keys: "Escape", label: "Live picture", group: "Camera" },
  { id: "driftdeck-next", keys: "ArrowRight", label: "Next picture", group: "Library" },
  { id: "driftdeck-previous", keys: "ArrowLeft", label: "Previous picture", group: "Library" },
  { id: "driftdeck-pick", keys: "P", label: "Pick", group: "Library" },
  { id: "driftdeck-reject", keys: "X", label: "Reject", group: "Library" },
  { id: "driftdeck-compare", keys: "C", label: "Compare", group: "Library" },
]);
const canvas = (width: number, height: number) => Object.assign(document.createElement("canvas"), { width, height });
/** The pictures of a session with a reference are a part of the photo, so the camera has room to move. */
const near = (shot: number) => (shots[shot].reference ? 1.3 : 1);

/**
 * The app. It controls a camera that exists only here: the settings change the brightness and the colour of a photo, and the
 * tripod moves by itself while the user sets it up. An app puts the live picture of its camera in the same place.
 */
export class Driftdeck {
  readonly root = document.createElement("div");
  private page: Page;
  private step: Step = "shoot";
  /** The cameras that the app knows, and the one that the panel belongs to. */
  private rigs = cameras();
  private active = this.rigs[0];
  /** What the view shows: all cameras beside each other, or the active one. */
  private look: "all" | "one" = "one";
  /** Aperture and ISO take the shutter speed along, so the picture keeps its brightness. */
  private keep = false;
  private focusFirst = true;
  private tools = new Set<Tool>(["level", "target", "split"]);
  private shot = 0;
  private move = 0;
  private offs = moves.map((m) => m.off);
  private taken: Shot | undefined;
  /** The picture in the viewer, in place of the live picture. */
  private large: { src: string; alt: string } | undefined;
  /** The seconds of the self-timer, and those that are left while it counts. */
  private delay = 0;
  private counts = 0;
  private video = false;
  /** When the recording began; 0 while the camera does not record. */
  private since = 0;
  private stacked = false;
  /** No room for two groups of tools in one row: the width where the editor puts its tools at the bottom. */
  private slim = false;
  /** A window without much height, for example a phone on its side. */
  private low = false;
  private clock: ReturnType<typeof setInterval> | undefined;
  private image: HTMLImageElement | undefined;
  private pixels: { key: string; data: ImageData } | undefined;
  private counted: { key: string; levels: ImageLevels; bright: number } | undefined;
  private bright = canvas(WIDTH, HEIGHT);

  constructor(options: { page?: Page | "develop"; step?: Step; light?: number; camera?: CameraState; cameras?: string[]; note?: "refused" | "focus" | "settings"; mode?: Mode } = {}) {
    this.page = options.page === "develop" ? "library" : options.page ?? "camera";
    for (const rig of this.rigs) if ((options.cameras ?? ["main"]).includes(rig.id)) rig.state = "ready";
    this.active = this.used[0] ?? this.active;
    if (this.used.length > 1) this.look = "all";
    if (options.camera) this.active.state = options.camera;
    this.place(0);
    this.root.className = "demo-contents";
    this.gallery = new Gallery({
      paint: () => this.paint(),
      tall: () => this.stacked,
      slim: () => this.slim,
      open: (page) => this.open(page),
      use: (picture) => {
        // The same place again: the demo has a live picture for some of them.
        const place = shots.findIndex((s) => s.name === picture.subject);
        if (place >= 0 && place !== this.shot) this.to(place);
        for (const [key, value] of Object.entries(picture.settings)) this.set(key as Setting, settings[key as Setting].options.findIndex((o) => o.value === value));
        this.active.real = { ...this.active.values };
        this.step = "shoot";
        this.open("camera");
      },
    }, options.page === "develop" ? "develop" : options.mode);
    for (const key of ["next", "previous", "pick", "reject", "compare"] as const) this.onKey(`driftdeck-${key}`, () => this.gallery.key(key), "library");
    this.onKey("driftdeck-shoot", () => this.root.querySelector<HTMLElement>(".shutter")?.click());
    this.onKey("driftdeck-magnify", () => (this.large ? this.small() : void this.magnify()));
    this.onKey("driftdeck-live", () => (this.large ? this.small() : false));
    this.built = true;
    this.paint();
    const rig = this.active;
    if (options.light) this.set("shutter", this.index("shutter") - options.light);
    if (options.note === "refused") Object.assign(rig, { chosen: "aperture", refused: { aperture: "f/2.8" }, values: { ...rig.values, aperture: "f/3.5", shutter: "1/640" }, last: { light: 0, of: "1/640 f/3.5 100" } });
    rig.real = { ...rig.values };
    if (options.note === "focus") Object.assign(rig, { at: { x: 48, y: 14, status: "failed" }, lost: "shot" });
    if (options.note === "settings") this.restart(rig);
    this.paint();
    if (options.step === "check") void this.expose().then((shot) => { this.keepShot(shot); rig.last = { light: shot.light, of: lightOf(rig.real) }; this.go("check"); });
    else if (options.step) this.go(options.step);
  }

  // The camera -------------------------------------------------------------------------------------------------------

  private get values() { return this.active.values; }
  private get used() { return this.rigs.filter((r) => r.state !== "released"); }
  private get multi() { return this.used.length > 1; }
  private get isAll() { return this.multi && this.look === "all"; }
  private get ready() { return this.active.state === "ready"; }

  private index(key: Setting, values = this.values) { return settings[key].options.findIndex((o) => o.value === values[key]); }

  /** How far the picture is from the right light, in thirds of a step: with the values that the user wants, or with those of the camera. */
  private thirds(values = this.active.real) { return 15 - this.index("shutter", values) + 9 - this.index("aperture", values) + this.index("iso", values); }
  private white(rig = this.active) { return this.index("white", rig.real) - 12; }
  private gain(thirds = this.thirds()) { return 2 ** (thirds / 4); }

  /** Sets a value. In the modes Av, Tv and P the camera then chooses its own values for the exposure that the user wants. */
  private set(key: Setting, index: number) {
    const at = (k: Setting, i: number) => { const { options } = settings[k]; this.values[k] = options[Math.min(options.length - 1, Math.max(0, i))].value; };
    const before = this.thirds(this.values), auto = automatic[this.values.mode];
    at(key, index);
    if (!auto.length) {
      if (this.keep && (key === "aperture" || key === "iso")) at("shutter", this.index("shutter") + this.thirds(this.values) - before);
      this.values.light = signed(this.thirds(this.values) / 3);
      return;
    }
    if (auto.length > 1) this.values.aperture = "f/8";
    at(auto[0], this.index(auto[0]) + this.thirds(this.values) - (this.index("light") - 9));
  }

  /**
   * Sends the values to the camera. It answers later, and the user can turn on meanwhile: the newest values follow. A camera takes
   * all values of an answer or none. So a refused aperture also takes back the shutter speed that came with it.
   */
  private send(rig: Rig) {
    const keys = (Object.keys(rig.values) as Setting[]).filter((k) => rig.values[k] !== rig.real[k]);
    if (rig.sending || !keys.length) return;
    const wanted = { ...rig.values };
    rig.sending = true;
    setTimeout(() => {
      rig.sending = false;
      const no = rig.large.includes("aperture") ? keys.find((k) => refuses[k]?.includes(wanted[k])) : undefined;
      if (!no) rig.real = wanted;
      else if (rig.values[no] === wanted[no]) {
        rig.refused = { [no]: wanted[no] };
        rig.values = { ...rig.real };
      }
      this.paint();
      this.send(rig);
    }, 700);
  }

  /** The part of the photo that a camera sees. */
  private frame(rig: Rig, { naturalWidth: w, naturalHeight: h }: HTMLImageElement) {
    const width = Math.min(w, h * rig.shape), height = width / rig.shape, k = this.scale(rig), [x, y] = rig.from;
    return [(w - width) / 2 + (width - width / k) * (x / 100), (h - height) / 2 + (height - height / k) * (y / 100), width / k, height / k] as const;
  }
  private scale(rig: Rig) { return Math.max(1, near(this.shot) * rig.near * (rig.large.includes("zoom") ? Number.parseFloat(rig.real.zoom) : 1)); }

  /** Takes the picture: the photo with the light and the colour of the settings. */
  private async expose(rig = this.active): Promise<Shot> {
    const image = Object.assign(new Image(), { src: shots[this.shot].photo.src });
    await image.decode();
    const from = this.frame(rig, image), out = canvas(Math.round(from[2]), Math.round(from[3])), ctx = out.getContext("2d")!, light = this.thirds(rig.real);
    const draw = (gain: number) => {
      ctx.filter = `brightness(${gain})`;
      ctx.drawImage(image, ...from, 0, 0, out.width, out.height);
      return out.toDataURL("image/jpeg", 0.9);
    };
    return { reference: draw(1), src: draw(this.gain(light)), light, white: this.white(rig), text: rig.large.map((k) => rig.real[k]).join("  ") };
  }
  private reference = "";
  private gallery: Gallery;
  /** False until the constructor is done: a part that paints earlier waits. */
  private built = false;

  /** The cameras that the next picture comes from. */
  private get takers() { return this.isAll ? this.used.filter((r) => r.inShot && r.state === "ready") : this.ready ? [this.active] : []; }

  /** Takes a picture with these cameras. One that finds no focus stops it, and the user decides at the shutter button. `anyway`: without focus. */
  private async take(rigs: Rig[], anyway = false) {
    if (!rigs.length || rigs.some((r) => r.busy)) return;
    this.large = undefined;
    for (const rig of rigs) rig.busy = true;
    this.paint();
    if (this.focusFirst && !anyway) await Promise.all(rigs.map((rig) => this.focus(rig)));
    const lost = anyway ? undefined : rigs.find((rig) => rig.at.status === "failed" && this.focusFirst);
    if (lost) {
      for (const rig of rigs) rig.busy = false;
      lost.lost = "shot";
      this.active = lost;
      return this.paint();
    }
    const { name, reference } = shots[this.shot];
    for (const rig of rigs) {
      const shot = await this.expose(rig), { shutter, aperture, iso } = rig.real;
      Object.assign(rig, { busy: false, lost: undefined, left: rig.left - 1, last: { light: shot.light, of: lightOf(rig.real) } });
      if (rig === this.active) this.keepShot(shot);
      this.gallery.add(name, shot.src, { shutter, aperture, iso }, reference ? shot.light / 3 : undefined);
    }
    reference && !this.isAll && rigs[0] === this.active ? this.go("check") : this.paint();
  }
  private keepShot(shot: Shot) {
    this.taken = shot;
    this.reference = shot.reference;
  }

  private shoot = () => {
    if (!this.video) return void this.take(this.takers);
    if (!this.ready) return;
    clearInterval(this.clock);
    this.since = this.since ? 0 : Date.now();
    if (this.since) this.clock = setInterval(() => (this.root.isConnected ? this.paint() : clearInterval(this.clock)), 500);
    else this.active.left -= 1;
    this.paint();
  };

  /** Focuses. The demo camera finds nothing in the upper part of the picture: there is no edge. */
  private focus(rig: Rig) {
    rig.at.status = "seeking";
    this.paint();
    return new Promise<void>((done) => setTimeout(() => {
      rig.at.status = rig.at.y < 24 ? "failed" : "locked";
      if (rig.at.status === "locked") rig.lost = undefined;
      else rig.lost ??= "focus";
      this.paint();
      done();
    }, 450));
  }

  /** The focus fields of the zone: after the answer of the camera, it shows which ones are sharp. */
  private fields({ at, real }: Rig): FocusField[] {
    if (real.focus !== "Zone") return [];
    return Array.from({ length: 9 }, (_, i) => ({ x: at.x + ((i % 3) - 1) * 7, y: at.y + (Math.floor(i / 3) - 1) * 8, width: 4, height: 5, status: at.status === "locked" && [1, 4, 5].includes(i) ? "locked" as const : "idle" as const }));
  }

  /** The brightness of the picture, counted again only when the light or the picture changes. */
  private count() {
    if (!this.image) return undefined;
    const seen = `${this.image.src} ${this.active.id} ${this.active.real.zoom}`, key = `${seen} ${this.thirds()} ${this.white()}`;
    if (this.counted?.key === key) return this.counted;
    if (this.pixels?.key !== seen) {
      const ctx = canvas(WIDTH, HEIGHT).getContext("2d")!;
      ctx.drawImage(this.image, ...this.frame(this.active, this.image), 0, 0, WIDTH, HEIGHT);
      this.pixels = { key: seen, data: ctx.getImageData(0, 0, WIDTH, HEIGHT) };
    }
    const g = this.gain(), from = this.pixels.data.data, data = new Uint8ClampedArray(from.length), mask = new ImageData(WIDTH, HEIGHT);
    const gains = [g * (1 + this.white() * 0.02), g, g * (1 - this.white() * 0.02)];
    let bright = 0;
    for (let i = 0; i < data.length; i += 4) {
      for (let c = 0; c < 3; c++) data[i + c] = from[i + c] * gains[c];
      if (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11 <= 242) continue;
      bright += 1;
      // Stripes at the places without detail.
      const pixel = i / 4, dark = ((pixel % WIDTH) + Math.floor(pixel / WIDTH)) % 8 < 3;
      mask.data.set(dark ? [0, 0, 0, 200] : [255, 255, 255, 130], i);
    }
    this.bright.getContext("2d")!.putImageData(mask, 0, 0);
    return (this.counted = { key, levels: imageLevels({ data }), bright: bright / (data.length / 4) });
  }

  private loaded = (e: Event) => {
    const image = e.target as HTMLImageElement;
    if (this.image?.src === image.src) return;
    this.image = image;
    if (!this.taken) {
      const from = this.frame(this.active, image), out = canvas(Math.round(from[2]), Math.round(from[3]));
      out.getContext("2d")!.drawImage(image, ...from, 0, 0, out.width, out.height);
      this.reference = out.toDataURL("image/jpeg", 0.9);
    }
    this.paint();
  };

  // What the user does -----------------------------------------------------------------------------------------------

  private go(step: Step) {
    if (step !== "shoot") {
      this.video = false;
      // The help with the position and the check are for one camera.
      this.look = "one";
    }
    this.since = 0;
    this.step = step;
    this.large = undefined;
    clearInterval(this.clock);
    if (step === "setup") {
      this.move = 0;
      this.offs = moves.map((m) => m.off);
      if (shots[this.shot].reference) this.clock = setInterval(this.turn, 500);
    }
    this.paint();
  }

  /** The tripod comes nearer to its goal twice a second. The next step starts a moment after the last one is right. */
  private wait = 0;
  private turn = () => {
    if (this.root.firstElementChild && !this.root.isConnected && this.wait++ > 20) return clearInterval(this.clock);
    const off = this.offs[this.move];
    if (off) this.offs[this.move] = Math.abs(off) <= Math.max(Math.abs(moves[this.move].off) / 7, moves[this.move].unit === "°" ? 0.05 : 0.5) ? 0 : off - moves[this.move].off / 7;
    else if (++this.wait > 2) { this.wait = 0; this.move += 1; }
    if (this.move >= moves.length) clearInterval(this.clock);
    this.paint();
  };

  private place(shot: number) {
    this.shot = shot;
    const [x, y] = shots[shot].at;
    for (const rig of this.rigs) Object.assign(rig, { at: { x: rig.near === 1 ? x : 50, y: rig.near === 1 ? y : 55, status: "locked" }, lost: undefined });
  }
  private to(shot: number) {
    this.place(shot);
    this.image = this.taken = undefined;
  }

  /** Shows all cameras, or one. The panel and the keys belong to the active one. */
  private choose(id: string) {
    this.look = id === "all" ? "all" : "one";
    if (id === "all") this.video = false;
    else this.pick(this.rigs.find((r) => r.id === id)!);
    this.paint();
  }
  private pick(rig: Rig) {
    if (rig !== this.active) this.taken = undefined;
    this.active = rig;
    if (this.step === "check") this.step = "shoot";
    this.paint();
  }

  /** The camera comes back from a restart with settings of its own. */
  private restart(rig: Rig) {
    rig.before = { ...rig.real };
    rig.values = { ...rig.real, shutter: "1/200", aperture: "f/5.6", iso: "200" };
    rig.real = { ...rig.values };
  }

  private next = () => {
    this.to((this.shot + 1) % shots.length);
    this.go(shots[this.shot].reference ? "setup" : "shoot");
  };

  private connect(state: CameraState, rig = this.active) {
    const before = rig.state;
    rig.state = state;
    if (before === "unplugged" && state === "ready") this.restart(rig);
    if (rig.at.status === "seeking") rig.at.status = "idle";
    if (state === "released" && rig === this.active && this.used.length) this.pick(this.used[0]);
    if (state !== "released" && this.active.state === "released") this.pick(rig);
    if (!this.multi) this.look = "one";
    else if (before === "released" && this.step === "shoot") this.look = "all";
    this.paint();
    if (state === "connecting") setTimeout(() => { if (rig.state === "connecting") { rig.state = "ready"; this.paint(); } }, 1600);
  }

  private magnify = async () => {
    this.large = this.taken && this.step !== "shoot" ? { src: this.taken.src, alt: "Shot" } : { src: (await this.expose()).src, alt: "Live picture" };
    this.paint();
    this.root.querySelector("bk-image-viewer")?.focus();
  };
  private small = () => { this.large = undefined; this.paint(); };

  /** Runs a command with its key, from any place of the page. It ends when the app goes away. */
  private onKey(id: string, run: () => boolean | void, ...pages: Page[]) {
    let shown = false;
    const off = onShortcut(id, () => {
      if (!this.root.isConnected) { if (shown) off(); return false; }
      shown = true;
      return (pages.length ? pages : ["camera"]).includes(this.page) && (this.page !== "camera" || this.ready) ? run() : false;
    });
  }

  // What the user sees -----------------------------------------------------------------------------------------------

  private stage() {
    const { photo, reference } = shots[this.shot], rig = this.active, state = states[rig.state], setup = this.step === "setup" && reference, done = this.move >= moves.length, ratio = `${rig.shape * 1000}/1000`;
    if (!this.used.length) return this.cameraList();
    if (this.isAll && !this.large) return this.wall();
    if (!this.ready) return html`<div class="photo state"><bk-empty-state heading=${this.multi ? `${rig.name}: ${state.label}` : state.label}>${state.text}</bk-empty-state></div>`;
    if (this.large) return html`<bk-image-viewer class="photo" .items=${[this.large]} @dismiss=${this.small}></bk-image-viewer>`;
    if (this.step === "check" && this.taken && this.tools.has("split")) return html`<bk-stage class="photo" ratio=${ratio}><bk-image-compare label="Reference and shot" before-label="Reference" after-label="Shot"
      before-src=${this.taken.reference} before-alt=${photo.alt} after-src=${this.taken.src} after-alt="The shot"></bk-image-compare></bk-stage>`;
    const [zoom, level, tilt, height, distance, side] = this.offs, size = ((45 + zoom) / 45) * (62 / (62 + distance));
    const stands = setup ? `translate(${-side * 2}%, ${(height - tilt) * 0.5}%) rotate(${level}deg) scale(${size})` : "none";
    const light = this.step === "shoot" ? this.gain() : this.step === "check" && this.taken ? this.gain(this.taken.light) : 1, white = this.step === "shoot" ? this.white() : 0;
    const bright = this.step === "shoot" && this.tools.has("bright") ? this.count()?.bright : undefined;
    return html`<bk-stage class="photo" ratio=${ratio} label=${this.multi ? `Live picture of ${rig.name}` : "Live picture"}>
      <div class="live"><div class="moves" .style=${`transform: ${stands}`}><img src=${photo.src} alt=${photo.alt} .style=${`filter: brightness(${light.toFixed(3)}); inline-size: 100%; block-size: 100%; object-fit: cover; transform: scale(${this.scale(rig)}); transform-origin: ${rig.from[0]}% ${rig.from[1]}%`} @load=${this.loaded}>
          ${setup && this.tools.has("target") && !done ? html`<svg class="lines near" viewBox="0 0 960 640" aria-hidden="true"><path class="now" d="M503 318V298H523M678 298H698V318M698 477V497H678M523 497H503V477" vector-effect="non-scaling-stroke"></path></svg>` : nothing}</div><div class="tint" .style=${`background: ${white > 0 ? `oklch(0.75 0.17 65 / ${white * 0.05})` : `oklch(0.55 0.2 260 / ${-white * 0.05})`}`}></div></div>
      ${bright === undefined ? nothing : html`<div slot="overlay" class="live">${this.bright}</div><bk-chip slot="overlay" class="note" size="sm">${bright ? `${Math.max(1, Math.round(bright * 100))} % too bright` : "Nothing too bright"}</bk-chip>`}
      <svg slot="overlay" class="lines" viewBox="0 0 960 640" aria-hidden="true">
        ${this.tools.has("grid") ? svg`<path class="grid" d="M320 0V640M640 0V640M0 213.5H960M0 426.5H960" vector-effect="non-scaling-stroke"></path>` : nothing}
        ${this.step === "shoot" && this.tools.has("level") ? svg`<path class="level" d="M14 320H46M914 320H946" vector-effect="non-scaling-stroke"></path>` : nothing}
        ${setup && this.tools.has("target") ? svg`<path class="target ${done ? "ok" : ""}" d="M510 292H764V550H510Z" vector-effect="non-scaling-stroke"></path>` : nothing}
      </svg>
      ${this.step === "shoot" ? html`<bk-image-focus slot="overlay" movable .x=${rig.at.x} .y=${rig.at.y} .width=${rig.real.focus === "1-point" ? 7 : 24} .height=${rig.real.focus === "1-point" ? 7 * rig.shape : 26} .fields=${this.fields(rig)} status=${rig.at.status}
        @input=${(e: Event) => { const { x, y } = e.target as BkImageFocus; rig.at = { x, y, status: "idle" }; this.paint(); }} @change=${() => this.focus(rig)}></bk-image-focus>` : nothing}
      ${this.counts ? html`<div slot="overlay" class="countdown" aria-hidden="true"><span>${this.counts}</span></div>` : nothing}
    </bk-stage>`;
  }

  /** All cameras beside each other. Each one has its own shutter button, and its picture chooses the camera of the panel. */
  private wall() {
    const { photo } = shots[this.shot], rows = this.stacked || this.low;
    return html`<div class=${`photo wall cams-${this.used.length} ${rows ? "rows" : ""}`}>${this.used.map((rig) => html`<section class=${`cam ${rig === this.active ? "now" : ""}`} aria-label=${rig.name} .style=${`--shape: ${rig.shape}`}><div class="tile">
      <bk-bar class="cam-head"><bk-text strong>${rig.name}</bk-text><bk-text slot="end" variant="small" muted>${rig.charge} %</bk-text></bk-bar>
      <bk-image-tile class="sees" .ratio=${rows ? "3/2" : `${rig.shape * 1000}/1000`} clickable ?selected=${rig === this.active} @open=${() => this.pick(rig)}>
        ${rig.state === "ready" ? html`<img src=${photo.src} alt=${`Live picture of ${rig.name}`} .style=${`filter: brightness(${this.gain(this.thirds(rig.real)).toFixed(3)}); transform: scale(${this.scale(rig)}); transform-origin: ${rig.from[0]}% ${rig.from[1]}%`} @load=${this.loaded}>`
          : html`<span slot="empty" class="why"><bk-text variant="small" strong>${states[rig.state].label}</bk-text><bk-text class="how" variant="caption" muted>${states[rig.state].text}</bk-text></span>`}</bk-image-tile>
      <div class="cam-foot"><bk-switch size="sm" ?checked=${rig.inShot} .checked=${rig.inShot} @change=${(e: Event) => { rig.inShot = (e.target as BkSwitch).checked; this.paint(); }}>In shot</bk-switch>
        <bk-text class="light" variant="small" muted>${rig.large.map((k) => (k === "iso" ? `ISO ${rig.values.iso}` : rig.values[k])).join(" · ")}</bk-text>
        <bk-button-shutter size="sm" label=${`Take a picture with ${rig.name} only`} ?busy=${rig.busy} ?disabled=${rig.state !== "ready"} @click=${() => this.take([rig])}></bk-button-shutter></div></div></section>`)}</div>`;
  }

  /** No camera in use: which ones there are, in the place of the live picture. */
  private cameraList() {
    return html`<div class="photo state"><bk-stack class="choose"><bk-lines><bk-text variant="h3">No camera in use</bk-text><bk-text variant="small" muted>Choose the camera for the next pictures.</bk-text></bk-lines>
      <bk-item-group divided>${this.rigs.map((rig) => html`<bk-item size="sm">${rig.name}<bk-button slot="end" size="sm" label=${`Use ${rig.name}`} @click=${() => this.connect("connecting", rig)}>Use</bk-button></bk-item>`)}</bk-item-group></bk-stack></div>`;
  }

  private bar() {
    if (this.large) return html`<bk-toolbar label="Picture"><bk-button variant="ghost" icon="photo-camera" @click=${this.small}>Live picture<bk-kbd slot="end" keys="Escape" size="sm"></bk-kbd></bk-button></bk-toolbar>`;
    const off = !this.ready, all = this.isAll, tools = all ? [] : TOOLS[this.step].filter(([key]) => key !== "target" || shots[this.shot].reference);
    return html`<bk-toolbar label="View">
      ${tools.map(([key, icon, label]) => html`<bk-button variant="ghost" collapse icon=${icon} ?disabled=${off} .pressed=${this.tools.has(key)} @click=${() => { if (!this.tools.delete(key)) this.tools.add(key); this.paint(); }}>${label}</bk-button>`)}
      ${this.step === "shoot" ? html`${all ? nothing : html`<bk-button variant="ghost" collapse icon="videocam" ?disabled=${off || !!this.since} .pressed=${this.video} @click=${() => { this.video = !this.video; this.paint(); }}>Video</bk-button>`}
        <bk-menu label="Self-timer" placement="top"><bk-button slot="trigger" variant="ghost" collapse icon="timer" ?disabled=${off || !!this.since}>${this.delay ? `${this.delay} s` : "Timer"}</bk-button>
          ${[0, 2, 5, 10].map((n) => html`<bk-menu-item type="radio" name="timer" value=${n} ?checked=${this.delay === n} @click=${() => { this.delay = n; this.paint(); }}>${n ? `${n} seconds` : "Off"}</bk-menu-item>`)}</bk-menu>` : nothing}
      ${all ? nothing : html`<bk-button variant="ghost" collapse icon="frame-inspect" ?disabled=${off} @click=${this.magnify}>Magnifier</bk-button>`}
      <bk-button variant="ghost" collapse icon="fullscreen" @click=${() => (document.fullscreenElement ? document.exitFullscreen() : this.root.querySelector(".camera")!.requestFullscreen()).catch(() => undefined)}>Full screen</bk-button>
    </bk-toolbar>`;
  }

  private value(key: Setting, size: "sm" | "lg", align: "start" | "center" | "end" = "start") {
    const rig = this.active, auto = automatic[rig.values.mode].includes(key), pick = auto ? "light" : key;
    return html`<bk-button-value size=${size} align=${align} label=${settings[key].label} value=${rig.values[key]} note=${auto ? "Auto" : nothing} ?pressed=${rig.chosen === pick && (!auto || automatic[rig.values.mode][0] === key)}
      ?pending=${rig.values[key] !== rig.real[key]} .refused=${rig.refused[key] ?? ""} ?disabled=${!this.ready} steppable @click=${() => { rig.chosen = pick; this.paint(); }}
      @step=${(e: CustomEvent<ValueStepDetail>) => { rig.chosen = pick; this.adjust(this.index(pick) + e.detail.steps); }}></bk-button-value>`;
  }

  /** The dial or the wheel on a value changes the chosen setting. A setting that the camera now chooses itself gives the dial to the exposure. */
  private adjust(index: number) {
    const rig = this.active;
    rig.refused = {};
    this.set(rig.chosen, index);
    if (automatic[rig.values.mode].includes(rig.chosen)) rig.chosen = "light";
    this.send(rig);
    this.paint();
  }

  /** One place between the dial and the shutter button, always as high: what the user has to decide, the option of the focus, or the exposure. */
  private note() {
    const rig = this.active, { lost, before } = rig;
    const ask = (text: string, yes: string, act: () => void, no: string, other: () => void) => html`<div class="ask"><div class="says"><bk-icon name="warning" size="sm"></bk-icon><bk-text variant="small" strong>${text}</bk-text></div>
      <bk-cluster nowrap><bk-button size="sm" @click=${act}>${yes}</bk-button><bk-button size="sm" variant="ghost" @click=${other}>${no}</bk-button></bk-cluster></div>`;
    const scale = () => html`<bk-scale label="Exposure of the last shot" size=${this.low ? "sm" : nothing} show-value .value=${rig.last.light / 3} ?stale=${rig.last.of !== lightOf(rig.real)} min="-3" max="3" major="1" .minor=${1 / 3} value-text=${`${signed(rig.last.light / 3)} EV`} .formatOptions=${{ signDisplay: "exceptZero", maximumFractionDigits: 1 }}></bk-scale>`;
    return html`<div class="note-place"><div role="status">${!this.ready ? nothing
      : lost ? ask(lost === "shot" ? "No focus, no picture." : "The camera finds no focus.", "Shoot anyway", () => void this.take([rig], true), "Focus again", () => void this.focus(rig))
      : before ? ask(`Restarted. Before: ${rig.large.map((k) => (k === "iso" ? `ISO ${before.iso}` : before[k])).join(", ")}`, "Set again", () => { rig.values = { ...before }; rig.before = undefined; this.send(rig); this.paint(); }, "Dismiss", () => { rig.before = undefined; this.paint(); })
      : nothing}</div>${(lost || before) && this.ready ? nothing : rig.chosen === "focus" ? html`<bk-switch label-position="start" description="Without focus, no picture" ?checked=${this.focusFirst} .checked=${this.focusFirst} ?disabled=${!this.ready} @change=${(e: Event) => { this.focusFirst = (e.target as BkSwitch).checked; }}>Focus before shot</bk-switch>` : scale()}</div>`;
  }

  private shooting() {
    const rig = this.active, { label, options } = settings[rig.chosen], sides = ["start", "center", "end"] as const, auto = automatic[rig.values.mode];
    const waits = rig.chosen === "light" ? auto.some((k) => rig.values[k] !== rig.real[k]) : rig.values[rig.chosen] !== rig.real[rig.chosen];
    return html`${this.multi ? html`<bk-bar class="whose"><bk-text strong>${rig.name}</bk-text><bk-text slot="end" variant="small" muted>${rig.left} left</bk-text>${this.isAll ? nothing : html`<bk-text slot="end" variant="small" muted>${rig.charge} %</bk-text>`}</bk-bar>` : nothing}
      ${this.stacked ? nothing : html`<bk-chart-levels .levels=${this.count()?.levels}></bk-chart-levels>`}
      <bk-stack class="set"><div class="trio">${rig.large.map((key, i) => html`${this.value(key, "lg", sides[i])}${i ? nothing : html`<bk-button class="keep" size="sm" variant="ghost" icon="link" label="Keep brightness" ?disabled=${!this.ready || !!auto.length} .pressed=${this.keep && !auto.length} @click=${() => { this.keep = !this.keep; this.paint(); }}></bk-button>`}`)}</div>
        <div class="more">${rig.small.map((key, i) => this.value(key, "sm", i === rig.small.length - 1 ? "end" : "start"))}</div>
        <bk-input-dial size="lg" aria-label=${label} ?disabled=${!this.ready} .options=${options} .value=${rig.values[rig.chosen]} ?pending=${waits} .refused=${rig.refused[rig.chosen] ?? ""}
          @input=${(e: Event) => { const { value } = e.target as BkInputDial; this.adjust(options.findIndex((o) => o.value === value)); }}></bk-input-dial></bk-stack>
      ${this.note()}`;
  }

  /** A list of what is right and what is not: rows beside the picture, a few words under each other below it. */
  private list(rows: { name: string; state: "ok" | "now" | "next"; text?: string }[]) {
    const mark = (state: string) => html`<span class="mark" slot=${this.stacked ? nothing : "start"}>${state === "ok" ? html`<bk-icon class="ok" name="check" size="sm"></bk-icon>` : html`<bk-status-dot tone=${state === "now" ? "warning" : "neutral"}></bk-status-dot>`}</span>`;
    if (this.stacked) return html`<bk-grid cols="3" min="none">${rows.map((r) => html`<bk-cluster nowrap>${mark(r.state)}<bk-text variant="small" ?muted=${r.state !== "now"}>${r.name}</bk-text></bk-cluster>`)}</bk-grid>`;
    return html`<bk-item-group divided>${rows.map((r) => html`<bk-item size="sm">${mark(r.state)}${r.name}${r.text ? html`<bk-text slot="end" variant="small" ?muted=${r.state !== "now"}>${r.text}</bk-text>` : nothing}</bk-item>`)}</bk-item-group>`;
  }

  private picture() {
    const { photo } = shots[this.shot];
    return this.stacked ? nothing : html`<bk-image-tile class="reference" ratio="3/2"><img src=${this.reference || photo.src} alt=${photo.alt}><bk-text slot="caption" variant="caption" muted>Reference</bk-text></bk-image-tile>`;
  }

  private setup() {
    if (!shots[this.shot].reference) return html`<bk-empty-state heading="No reference">Choose a picture to get help with the position. Without one, this is a plain viewfinder.
      <bk-button slot="actions" variant="solid" size="lg">Choose a reference</bk-button></bk-empty-state>`;
    const done = this.move >= moves.length, i = Math.min(this.move, moves.length - 1), m = moves[i], off = this.offs[i], way = off > 0 ? 1 : 0;
    const say = (n: number, unit: string) => `${Math.abs(n).toFixed(unit === "°" ? 1 : 0)}${unit}`;
    const rows = moves.map(({ name, unit, goal, words }, k) => ({ name, state: k < this.move || !this.offs[k] ? "ok" as const : k === this.move ? "now" as const : "next" as const,
      text: !this.offs[k] ? undefined : goal ? `${Math.round(goal + this.offs[k])} → ${goal}${unit}` : `${words[this.offs[k] > 0 ? 1 : 0]} ${say(this.offs[k], unit)}` }));
    return html`${this.picture()}
      <bk-stack><bk-instruction ?done=${!off || done} icon=${m.icons[way]} value=${off ? say(off, m.unit) : nothing}>${done ? "All set" : off ? m.words[way] : `${m.name} set`}
        ${done ? html`<bk-button slot="detail" variant="solid" size="lg" full @click=${() => this.go("shoot")}>Shoot</bk-button>` : html`<bk-scale slot="detail" aria-label=${m.name} .value=${m.goal + off} .min=${m.goal - m.range} .max=${m.goal + m.range} .goal=${m.goal} .tolerance=${m.range / 12} .minor=${m.range / 10} value-text=${say(m.goal + off, m.unit)}></bk-scale>`}</bk-instruction></bk-stack>
      ${this.list(rows)}`;
  }

  private check() {
    const taken = this.taken!, dark = taken.light < 0, steps = Math.abs(taken.light / 3), wrong = steps > 0.5, warm = Math.abs(taken.white) > 2;
    const better = settings.shutter.options[this.index("shutter") + taken.light]?.value;
    const size = this.stacked ? "lg" : "md", far = `${steps.toFixed(1)} EV`;
    return html`${this.picture()}
      <bk-stack><bk-instruction ?done=${!wrong && !warm} value=${wrong ? far : nothing}>${wrong ? (dark ? "Too dark" : "Too bright") : warm ? (taken.white > 0 ? "Too warm" : "Too cool") : "Matches"}</bk-instruction>
        <div class="do">${wrong && better ? html`<bk-button variant="solid" size=${size} @click=${() => { this.active.chosen = "shutter"; this.adjust(this.index("shutter") + taken.light); this.go("shoot"); }}>${dark ? "Brighter" : "Darker"} ${better}</bk-button>` : nothing}
          <bk-button size=${size} @click=${() => this.go("shoot")}>Again</bk-button><bk-button variant=${wrong ? nothing : "solid"} size=${size} @click=${this.next}>Next</bk-button></div></bk-stack>
      ${this.list([{ name: "Focus", state: "ok" }, { name: "Light", state: wrong ? "now" : "ok", text: wrong ? `${far} too ${dark ? "dark" : "bright"}` : undefined }, { name: "Colour", state: warm ? "now" : "ok" }, { name: "Level", state: "ok" }, { name: "Position", state: "ok" }])}`;
  }

  private cameraPage() {
    const shot = shots[this.shot], levels = this.count()?.levels, rig = this.active, all = this.isAll, takers = this.takers, last = this.taken?.src ?? shots[2].photo.src;
    const steps = html`<div class="steps"><bk-tabs value=${this.step} size="lg" aria-label="Step" @change=${(e: Event) => this.go((e.target as BkTabs).value as Step)}>
      <bk-tabs-item value="setup">Set up</bk-tabs-item><bk-tabs-item value="shoot">Shoot</bk-tabs-item><bk-tabs-item value="check" ?disabled=${!this.taken || !shot.reference}>Check</bk-tabs-item></bk-tabs></div>`;
    return html`<bk-pane class="camera-page" label="Camera"><div class="camera" data-bk-scope><div class=${`rig ${this.stacked ? "stacked" : ""}`}>
      <div class="desk">
        <bk-bar>${this.multi ? html`<bk-segmented size="sm" aria-label="Cameras" .value=${all ? "all" : rig.id} @change=${(e: Event) => this.choose((e.target as BkSegmented).value)}><bk-segmented-item value="all" ?disabled=${this.step !== "shoot"}>All</bk-segmented-item>${this.used.map((r) => html`<bk-segmented-item value=${r.id}>${r.name}</bk-segmented-item>`)}</bk-segmented>`
          : html`<bk-text strong>${shot.name}</bk-text> <bk-text variant="small" muted>${this.shot + 1} of ${shots.length}</bk-text>`}
          ${this.since ? html`<bk-cluster slot="end" nowrap><bk-status-dot tone="danger" label="Recording" pulse></bk-status-dot><bk-text variant="small" strong>${time(Date.now() - this.since)}</bk-text></bk-cluster>` : this.multi || !this.ready ? nothing : html`<bk-text slot="end" variant="small" muted>${this.video ? "4K 25" : "RAW"}</bk-text>`}
          ${this.multi ? html`<bk-text slot="end" variant="small" muted>${shot.name}</bk-text>` : !this.ready ? nothing : html`<bk-text slot="end" variant="small" muted>${rig.left} left</bk-text><bk-cluster slot="end" nowrap><bk-icon name="battery-5-bar" size="sm"></bk-icon><bk-text variant="small" muted>${rig.charge} %</bk-text></bk-cluster>`}</bk-bar>
        ${this.stage()}${this.bar()}
      </div>
      <div class="controls">${this.stacked ? nothing : steps}
        <div class="values">${this.step === "setup" ? this.setup() : this.step === "check" && this.taken ? this.check() : this.shooting()}</div>
        <div class="release">
          <bk-image-tile ratio="3/2" clickable @open=${() => { this.large = { src: last, alt: "Last shot" }; this.paint(); }}><img src=${last} alt="Last shot"></bk-image-tile>
          <bk-button-shutter class="shutter" variant=${this.video && this.step === "shoot" ? "video" : "photo"} ?recording=${!!this.since} .delay=${this.delay} ?busy=${takers.some((r) => r.busy)} ?disabled=${!takers.length}
            @tick=${(e: CustomEvent<ShutterTickDetail>) => { this.counts = e.detail.remaining; this.paint(); }} @click=${this.shoot}></bk-button-shutter>
          <div class="beside"><bk-button size=${this.stacked ? "lg" : "md"} variant="ghost" icon="center-focus" label=${this.multi ? `Autofocus of ${rig.name}` : "Autofocus"} ?loading=${rig.at.status === "seeking"} ?disabled=${!this.ready || this.step !== "shoot"} @click=${() => void this.focus(rig)}></bk-button>
            ${this.stacked ? html`<bk-chart-levels compact .levels=${levels}></bk-chart-levels>` : html`<bk-kbd keys="Space"></bk-kbd>`}</div>
          ${this.multi ? html`<bk-text class="takes" variant="small" muted>${!takers.length ? (all ? "No camera is in the shot" : states[rig.state].label) : html`Takes a picture with <strong>${takers.map((r) => r.name).join(", ")}</strong>`}</bk-text>` : nothing}
        </div>${this.stacked ? steps : nothing}
      </div></div></div></bk-pane>`;
  }

  private open(page: Page) {
    this.page = page;
    clearInterval(this.clock);
    if (page === "camera") this.go(this.step);
    else this.paint();
  }

  private view(): TemplateResult {
    const used = this.used, state = states[(used.find((r) => r.state !== "ready") ?? this.active).state], open = (page: Page) => (e: Event) => { e.preventDefault(); this.open(page); };
    return html`<bk-shell-app class="driftdeck" data-bk-scope data-theme="dark">
      <bk-brand slot="header" href="#"><bk-icon slot="start" name="demo-driftdeck-duo"></bk-icon>Driftdeck</bk-brand>
      <bk-nav slot="nav" orientation="horizontal" label="Main"><bk-nav-item href="#" icon="photo-camera" ?current=${this.page === "camera"} @click=${open("camera")}>Camera</bk-nav-item>
        <bk-nav-item href="#" icon="photo-library" ?current=${this.page === "library"} @click=${(e: Event) => { e.preventDefault(); if (this.page === "library") void this.gallery.back(); else this.open("library"); }}>Library</bk-nav-item></bk-nav>
      ${this.page === "library" && this.gallery.all ? this.gallery.panel() : nothing}
      <bk-menu slot="header-end" label="Camera" placement="bottom-end"><bk-button slot="trigger" variant="ghost"><bk-status-dot slot="start" tone=${state.tone}></bk-status-dot>${used.length > 1 ? `${used.length} cameras` : !used.length ? "No camera" : this.active === this.rigs[0] ? state.label : this.active.name}</bk-button>
        <bk-menu-label>Cameras in use</bk-menu-label>
        ${this.rigs.map((rig) => html`<bk-menu-item type="checkbox" ?checked=${rig.state !== "released"} .checked=${rig.state !== "released"} @click=${() => this.connect(rig.state === "released" ? "connecting" : "released", rig)}>${rig.name}</bk-menu-item>`)}
        <bk-menu-divider></bk-menu-divider><bk-menu-label>${`Try the states: ${this.active.name}`}</bk-menu-label>
        ${(Object.keys(states) as CameraState[]).filter((key) => key !== "released").map((key) => html`<bk-menu-item type="radio" name="camera" value=${key} ?checked=${this.active.state === key} @click=${() => this.connect(key)}>${states[key].label}</bk-menu-item>`)}</bk-menu>
      <bk-menu slot="header-end" label="More" placement="bottom-end"><bk-button slot="trigger" variant="ghost" icon="more-vert" label="More"></bk-button>
        <bk-menu-item icon="save">Save preset</bk-menu-item><bk-menu-item icon="smartphone">Connect a phone</bk-menu-item><bk-menu-item icon="settings">Settings</bk-menu-item>
        <bk-menu-divider></bk-menu-divider>
        <bk-menu-item icon="power-settings-new" ?disabled=${!used.length} @click=${() => { for (const rig of this.rigs) rig.state = "released"; this.look = "one"; this.go("shoot"); }}>Release all cameras</bk-menu-item></bk-menu>
      ${this.page === "camera" ? this.cameraPage() : this.gallery.page()}
    </bk-shell-app>`;
  }

  private watched: Element | null = null;
  private sizes = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect, stacked = width > 0 && width < 1000 && height > width, low = height > 0 && height < 480 && !stacked, slim = width > 0 && width <= 672;
    if (stacked !== this.stacked || low !== this.low || slim !== this.slim) { Object.assign(this, { stacked, low, slim }); this.paint(); }
  });

  private paint() {
    if (!this.built) return;
    render(this.view(), this.root);
    const camera = this.root.querySelector(".camera, .develop");
    if (camera === this.watched) return;
    this.sizes.disconnect();
    this.watched = camera;
    if (camera) this.sizes.observe(camera);
  }
}
