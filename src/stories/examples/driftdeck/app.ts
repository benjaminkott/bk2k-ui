import { html, nothing, render, svg, type TemplateResult } from "lit";
import type { ShutterTickDetail } from "../../../components/bk-button-shutter.js";
import { imageLevels, type ImageLevels } from "../../../components/bk-chart-levels.js";
import type { BkImageFocus } from "../../../components/bk-image-focus.js";
import type { ValueStepDetail } from "../../../components/bk-button-value.js";
import type { BkInputDial } from "../../../components/bk-input-dial.js";
import type { BkTabs } from "../../../components/bk-tabs.js";
import { Gallery, type Mode } from "./gallery.js";
import { onShortcut, registerShortcuts } from "../../../shortcuts.js";
import { automatic, moves, settings, shots, signed, states, type CameraState, type Setting } from "./data.js";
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
import "../../../components/bk-menu.js";
import "../../../components/bk-menu-divider.js";
import "../../../components/bk-menu-item.js";
import "../../../components/bk-menu-label.js";
import "../../../components/bk-nav.js";
import "../../../components/bk-nav-item.js";
import "../../../components/bk-pane.js";
import "../../../components/bk-scale.js";
import "../../../components/bk-shell-app.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-stage.js";
import "../../../components/bk-status-dot.js";
import "../../../components/bk-tabs.js";
import "../../../components/bk-tabs-item.js";
import "../../../components/bk-text.js";
import "../../../components/bk-toolbar.js";
import "../../demo-logos/driftdeck.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/aim.js";
import "../../../icons/set/battery-5-bar.js";
import "../../../icons/set/brightness-alert.js";
import "../../../icons/set/check.js";
import "../../../icons/set/compare.js";
import "../../../icons/set/frame-inspect.js";
import "../../../icons/set/fullscreen.js";
import "../../../icons/set/grid-lines.js";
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
interface Shot { light: number; white: number; src: string; text: string }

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
  private camera: CameraState = "ready";
  private values: Record<Setting, string> = { shutter: "1/125", aperture: "f/8", iso: "100", mode: "M", white: "5200 K", focus: "1-point", flash: "Off", light: "0.0" };
  private chosen: Setting = "shutter";
  private tools = new Set<Tool>(["level", "target", "split"]);
  private shot = 0;
  private left = 412;
  private at = { x: shots[0].at[0], y: shots[0].at[1], status: "locked" as BkImageFocus["status"] };
  private move = 0;
  private offs = moves.map((m) => m.off);
  private taken: Shot | undefined;
  /** The picture in the viewer, in place of the live picture. */
  private large: { src: string; alt: string } | undefined;
  private busy = false;
  /** The seconds of the self-timer, and those that are left while it counts. */
  private delay = 0;
  private counts = 0;
  private video = false;
  /** When the recording began; 0 while the camera does not record. */
  private since = 0;
  private stacked = false;
  /** No room for two groups of tools in one row: the width where the editor puts its tools at the bottom. */
  private slim = false;
  private clock: ReturnType<typeof setInterval> | undefined;
  private pixels: ImageData | undefined;
  private counted: { key: string; levels: ImageLevels; bright: number } | undefined;
  private bright = canvas(WIDTH, HEIGHT);

  constructor(options: { page?: Page | "develop"; step?: Step; light?: number; camera?: CameraState; mode?: Mode } = {}) {
    this.page = options.page === "develop" ? "library" : options.page ?? "camera";
    this.camera = options.camera ?? "ready";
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
        this.step = "shoot";
        this.open("camera");
      },
    }, options.page === "develop" ? "develop" : options.mode);
    for (const key of ["next", "previous", "pick", "reject", "compare"] as const) this.onKey(`driftdeck-${key}`, () => this.gallery.key(key), "library");
    this.onKey("driftdeck-shoot", () => this.root.querySelector("bk-button-shutter")?.click());
    this.onKey("driftdeck-magnify", () => (this.large ? this.small() : void this.magnify()));
    this.onKey("driftdeck-live", () => (this.large ? this.small() : false));
    this.ready = true;
    this.paint();
    if (options.light) this.set("shutter", this.place("shutter") - options.light);
    if (options.step === "check") void this.expose().then(() => this.go("check"));
    else if (options.step) this.go(options.step);
  }

  // The camera -------------------------------------------------------------------------------------------------------

  private place(key: Setting) { return settings[key].options.findIndex((o) => o.value === this.values[key]); }

  /** How far the picture is from the right light, in thirds of a step. */
  private get thirds() { return 15 - this.place("shutter") + 9 - this.place("aperture") + this.place("iso"); }
  private get white() { return this.place("white") - 12; }
  private gain(thirds = this.thirds) { return 2 ** (thirds / 4); }

  /** Sets a value. In the modes Av, Tv and P the camera then chooses its own values for the exposure that the user wants. */
  private set(key: Setting, index: number) {
    const options = settings[key].options;
    this.values[key] = options[Math.min(options.length - 1, Math.max(0, index))].value;
    const auto = automatic[this.values.mode];
    if (!auto.length) { this.values.light = signed(this.thirds / 3); return; }
    if (auto.length > 1) this.values.aperture = "f/8";
    const own = auto[0], last = settings[own].options.length - 1;
    const to = this.place(own) + this.thirds - (this.place("light") - 9);
    this.values[own] = settings[own].options[Math.min(last, Math.max(0, to))].value;
  }

  /** Takes the picture: the photo with the light and the colour of the settings. */
  private async expose() {
    const { photo } = shots[this.shot], size = near(this.shot);
    const image = Object.assign(new Image(), { src: photo.src });
    await image.decode();
    const { naturalWidth: w, naturalHeight: h } = image, out = canvas(Math.round(w / size), Math.round(h / size)), ctx = out.getContext("2d")!;
    const draw = (gain: number) => {
      ctx.filter = `brightness(${gain})`;
      ctx.drawImage(image, (w - out.width) / 2, (h - out.height) / 2, out.width, out.height, 0, 0, out.width, out.height);
      return out.toDataURL("image/jpeg", 0.9);
    };
    const reference = draw(1), src = draw(this.gain());
    this.reference = reference;
    this.taken = { light: this.thirds, white: this.white, src, text: `${this.values.shutter}  ${this.values.aperture}  ISO ${this.values.iso}` };
  }
  private reference = "";
  private gallery: Gallery;
  /** False until the constructor is done: a part that paints earlier waits. */
  private ready = false;

  private shoot = async () => {
    if (this.busy || this.camera !== "ready") return;
    if (this.video) {
      clearInterval(this.clock);
      this.since = this.since ? 0 : Date.now();
      if (this.since) this.clock = setInterval(() => (this.root.isConnected ? this.paint() : clearInterval(this.clock)), 500);
      else this.left -= 1;
      this.paint();
      return;
    }
    this.busy = true;
    this.large = undefined;
    this.paint();
    await this.expose();
    this.busy = false;
    this.left -= 1;
    const { name, reference } = shots[this.shot], { shutter, aperture, iso } = this.values;
    this.gallery.add(name, this.taken!.src, { shutter, aperture, iso }, reference ? this.thirds / 3 : undefined);
    shots[this.shot].reference ? this.go("check") : this.paint();
  };

  /** The brightness of the picture, counted again only when the light or the picture changes. */
  private count() {
    if (!this.pixels) return undefined;
    const key = `${this.shot} ${this.thirds} ${this.white}`;
    if (this.counted?.key === key) return this.counted;
    const g = this.gain(), from = this.pixels.data, data = new Uint8ClampedArray(from.length), mask = new ImageData(WIDTH, HEIGHT);
    const gains = [g * (1 + this.white * 0.02), g, g * (1 - this.white * 0.02)];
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
    const image = e.target as HTMLImageElement, ctx = canvas(WIDTH, HEIGHT).getContext("2d")!, w = image.naturalWidth / near(this.shot), h = image.naturalHeight / near(this.shot);
    ctx.drawImage(image, (image.naturalWidth - w) / 2, (image.naturalHeight - h) / 2, w, h, 0, 0, WIDTH, HEIGHT);
    if (!this.taken) this.reference = ctx.canvas.toDataURL("image/jpeg", 0.9);
    this.pixels = ctx.getImageData(0, 0, WIDTH, HEIGHT);
    this.counted = undefined;
    this.paint();
  };

  // What the user does -----------------------------------------------------------------------------------------------

  private go(step: Step) {
    if (step !== "shoot") this.video = false;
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

  private to(shot: number) {
    this.shot = shot;
    this.at = { x: shots[shot].at[0], y: shots[shot].at[1], status: "locked" };
    this.pixels = this.taken = undefined;
  }

  private next = () => {
    this.to((this.shot + 1) % shots.length);
    this.go(shots[this.shot].reference ? "setup" : "shoot");
  };

  private connect = (state: CameraState) => {
    this.camera = state;
    this.paint();
    if (state === "connecting") setTimeout(() => { if (this.camera === "connecting") this.connect("ready"); }, 1600);
  };

  private magnify = async () => {
    if (!this.taken || this.step === "shoot") {
      const kept = this.taken;
      await this.expose();
      this.large = { src: this.taken!.src, alt: "Live picture" };
      this.taken = kept;
    } else this.large = { src: this.taken.src, alt: "Shot" };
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
      return (pages.length ? pages : ["camera"]).includes(this.page) && (this.page !== "camera" || this.camera === "ready") ? run() : false;
    });
  }

  // What the user sees -----------------------------------------------------------------------------------------------

  private stage() {
    const { photo, reference } = shots[this.shot], state = states[this.camera], setup = this.step === "setup" && reference, done = this.move >= moves.length;
    if (this.camera !== "ready") return html`<bk-stage class="photo" ratio="3/2" label="Live picture"><div class="state"><bk-empty-state heading=${state.label}>${state.text}
      ${state.action ? html`<bk-button slot="actions" variant="solid" @click=${() => this.connect("connecting")}>${state.action}</bk-button>` : nothing}</bk-empty-state></div></bk-stage>`;
    if (this.large) return html`<bk-image-viewer class="photo" .items=${[this.large]} @dismiss=${this.small}></bk-image-viewer>`;
    if (this.step === "check" && this.taken && this.tools.has("split")) return html`<bk-stage class="photo" ratio="3/2"><bk-image-compare label="Reference and shot" before-label="Reference" after-label="Shot"
      before-src=${this.reference} before-alt=${photo.alt} after-src=${this.taken.src} after-alt="The shot"></bk-image-compare></bk-stage>`;
    const [zoom, level, tilt, height, distance, side] = this.offs, size = ((45 + zoom) / 45) * (62 / (62 + distance));
    const stands = setup ? `translate(${-side * 2}%, ${(height - tilt) * 0.5}%) rotate(${level}deg) scale(${size})` : "none";
    const light = this.step === "shoot" ? this.gain() : this.step === "check" && this.taken ? this.gain(this.taken.light) : 1, white = this.step === "shoot" ? this.white : 0;
    const bright = this.step === "shoot" && this.tools.has("bright") ? this.count()?.bright : undefined;
    return html`<bk-stage class="photo" ratio="3/2" label="Live picture">
      <div class="live"><div class="moves" .style=${`transform: ${stands}`}><img class=${reference ? "near" : ""} src=${photo.src} alt=${photo.alt} .style=${`filter: brightness(${light.toFixed(3)}); inline-size: 100%; block-size: 100%; object-fit: cover`} @load=${this.loaded}>
          ${setup && this.tools.has("target") && !done ? html`<svg class="lines near" viewBox="0 0 960 640" aria-hidden="true"><path class="now" d="M503 318V298H523M678 298H698V318M698 477V497H678M523 497H503V477" vector-effect="non-scaling-stroke"></path></svg>` : nothing}</div><div class="tint" .style=${`background: ${white > 0 ? `oklch(0.75 0.17 65 / ${white * 0.05})` : `oklch(0.55 0.2 260 / ${-white * 0.05})`}`}></div></div>
      ${bright === undefined ? nothing : html`<div slot="overlay" class="live">${this.bright}</div><bk-chip slot="overlay" class="note" size="sm">${bright ? `${Math.max(1, Math.round(bright * 100))} % too bright` : "Nothing too bright"}</bk-chip>`}
      <svg slot="overlay" class="lines" viewBox="0 0 960 640" aria-hidden="true">
        ${this.tools.has("grid") ? svg`<path class="grid" d="M320 0V640M640 0V640M0 213.5H960M0 426.5H960" vector-effect="non-scaling-stroke"></path>` : nothing}
        ${this.step === "shoot" && this.tools.has("level") ? svg`<path class="level" d="M14 320H46M914 320H946" vector-effect="non-scaling-stroke"></path>` : nothing}
        ${setup && this.tools.has("target") ? svg`<path class="target ${done ? "ok" : ""}" d="M510 292H764V550H510Z" vector-effect="non-scaling-stroke"></path>` : nothing}
      </svg>
      ${this.step === "shoot" ? html`<bk-image-focus slot="overlay" movable .x=${this.at.x} .y=${this.at.y} .width=${this.values.focus === "1-point" ? 7 : 24} .height=${this.values.focus === "1-point" ? 10.5 : 26} status=${this.at.status}
        @input=${(e: Event) => { const { x, y } = e.target as BkImageFocus; this.at = { x, y, status: "idle" }; this.paint(); }}
        @change=${() => { this.at.status = "seeking"; this.paint(); setTimeout(() => { this.at.status = "locked"; this.paint(); }, 450); }}></bk-image-focus>` : nothing}
      ${this.counts ? html`<div slot="overlay" class="countdown" aria-hidden="true"><span>${this.counts}</span></div>` : nothing}
    </bk-stage>`;
  }

  private bar() {
    if (this.large) return html`<bk-toolbar label="Picture"><bk-button variant="ghost" icon="photo-camera" @click=${this.small}>Live picture<bk-kbd slot="end" keys="Escape" size="sm"></bk-kbd></bk-button></bk-toolbar>`;
    const off = this.camera !== "ready", tools = TOOLS[this.step].filter(([key]) => key !== "target" || shots[this.shot].reference);
    return html`<bk-toolbar label="View">
      ${tools.map(([key, icon, label]) => html`<bk-button variant="ghost" collapse icon=${icon} ?disabled=${off} .pressed=${this.tools.has(key)} @click=${() => { if (!this.tools.delete(key)) this.tools.add(key); this.paint(); }}>${label}</bk-button>`)}
      ${this.step === "shoot" ? html`<bk-button variant="ghost" collapse icon="videocam" ?disabled=${off || !!this.since} .pressed=${this.video} @click=${() => { this.video = !this.video; this.paint(); }}>Video</bk-button>
        <bk-menu label="Self-timer" placement="top"><bk-button slot="trigger" variant="ghost" collapse icon="timer" ?disabled=${off || !!this.since}>${this.delay ? `${this.delay} s` : "Timer"}</bk-button>
          ${[0, 2, 5, 10].map((n) => html`<bk-menu-item type="radio" name="timer" value=${n} ?checked=${this.delay === n} @click=${() => { this.delay = n; this.paint(); }}>${n ? `${n} seconds` : "Off"}</bk-menu-item>`)}</bk-menu>` : nothing}
      <bk-button variant="ghost" collapse icon="frame-inspect" ?disabled=${off} @click=${this.magnify}>Magnifier</bk-button>
      <bk-button variant="ghost" collapse icon="fullscreen" @click=${() => (document.fullscreenElement ? document.exitFullscreen() : this.root.querySelector(".camera")!.requestFullscreen()).catch(() => undefined)}>Full screen</bk-button>
    </bk-toolbar>`;
  }

  private value(key: Setting, size: "sm" | "lg", align: "start" | "center" | "end" = "start") {
    const auto = automatic[this.values.mode].includes(key), pick = auto ? "light" : key;
    return html`<bk-button-value size=${size} align=${align} label=${settings[key].label} value=${this.values[key]} note=${auto ? "Auto" : nothing} ?pressed=${this.chosen === pick && (!auto || automatic[this.values.mode][0] === key)}
      ?disabled=${this.camera !== "ready"} steppable @click=${() => { this.chosen = pick; this.paint(); }}
      @step=${(e: CustomEvent<ValueStepDetail>) => { this.chosen = pick; this.adjust(this.place(pick) + e.detail.steps); }}></bk-button-value>`;
  }

  /** The dial or the wheel on a value changes the chosen setting. A setting that the camera now chooses itself gives the dial to the exposure. */
  private adjust(index: number) {
    this.set(this.chosen, index);
    if (automatic[this.values.mode].includes(this.chosen)) this.chosen = "light";
    this.paint();
  }

  private shooting() {
    const { label, options } = settings[this.chosen];
    return html`${this.stacked ? nothing : html`<bk-chart-levels .levels=${this.count()?.levels}></bk-chart-levels>`}
      <bk-stack><div class="three">${this.value("shutter", "lg")}${this.value("aperture", "lg", "center")}${this.value("iso", "lg", "end")}</div>
        <div class="more">${this.value("mode", "sm")}${this.value("white", "sm")}${this.value("focus", "sm")}${this.value("flash", "sm", "end")}</div>
        <bk-input-dial size="lg" aria-label=${label} ?disabled=${this.camera !== "ready"} .options=${options} .value=${this.values[this.chosen]}
          @input=${(e: Event) => { const { value } = e.target as BkInputDial; this.adjust(options.findIndex((o) => o.value === value)); }}></bk-input-dial></bk-stack>
      <bk-scale label="Exposure" show-value .value=${this.thirds / 3} min="-3" max="3" major="1" .minor=${1 / 3} value-text=${`${signed(this.thirds / 3)} EV`} .formatOptions=${{ signDisplay: "exceptZero", maximumFractionDigits: 1 }}></bk-scale>`;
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
    const better = settings.shutter.options[this.place("shutter") + taken.light]?.value;
    const size = this.stacked ? "lg" : "md", far = `${steps.toFixed(1)} EV`;
    return html`${this.picture()}
      <bk-stack><bk-instruction ?done=${!wrong && !warm} value=${wrong ? far : nothing}>${wrong ? (dark ? "Too dark" : "Too bright") : warm ? (taken.white > 0 ? "Too warm" : "Too cool") : "Matches"}</bk-instruction>
        <div class="do">${wrong && better ? html`<bk-button variant="solid" size=${size} @click=${() => { this.chosen = "shutter"; this.set("shutter", this.place("shutter") + taken.light); this.go("shoot"); }}>${dark ? "Brighter" : "Darker"} ${better}</bk-button>` : nothing}
          <bk-button size=${size} @click=${() => this.go("shoot")}>Again</bk-button><bk-button variant=${wrong ? nothing : "solid"} size=${size} @click=${this.next}>Next</bk-button></div></bk-stack>
      ${this.list([{ name: "Focus", state: "ok" }, { name: "Light", state: wrong ? "now" : "ok", text: wrong ? `${far} too ${dark ? "dark" : "bright"}` : undefined }, { name: "Colour", state: warm ? "now" : "ok" }, { name: "Level", state: "ok" }, { name: "Position", state: "ok" }])}`;
  }

  private cameraPage() {
    const shot = shots[this.shot], levels = this.count()?.levels;
    const steps = html`<div class="steps"><bk-tabs value=${this.step} size="lg" aria-label="Step" @change=${(e: Event) => this.go((e.target as BkTabs).value as Step)}>
      <bk-tabs-item value="setup">Set up</bk-tabs-item><bk-tabs-item value="shoot">Shoot</bk-tabs-item><bk-tabs-item value="check" ?disabled=${!this.taken || !shot.reference}>Check</bk-tabs-item></bk-tabs></div>`;
    return html`<bk-pane class="camera-page" label="Camera"><div class="camera" data-bk-scope><div class=${`rig ${this.stacked ? "stacked" : ""}`}>
      <div class="desk">
        <bk-bar><bk-text strong>${shot.name}</bk-text> <bk-text variant="small" muted>${this.shot + 1} of ${shots.length}</bk-text>
          ${this.since ? html`<bk-cluster slot="end" nowrap><bk-status-dot tone="danger" label="Recording" pulse></bk-status-dot><bk-text variant="small" strong>${time(Date.now() - this.since)}</bk-text></bk-cluster>` : html`<bk-text slot="end" variant="small" muted>${this.video ? "4K 25" : "RAW"}</bk-text>`}<bk-text slot="end" variant="small" muted>${this.left} left</bk-text><bk-cluster slot="end" nowrap><bk-icon name="battery-5-bar" size="sm"></bk-icon><bk-text variant="small" muted>78 %</bk-text></bk-cluster></bk-bar>
        ${this.stage()}${this.bar()}
      </div>
      <div class="controls">${this.stacked ? nothing : steps}
        <div class="values">${this.step === "setup" ? this.setup() : this.step === "check" && this.taken ? this.check() : this.shooting()}</div>
        <div class="release">
          <bk-image-tile ratio="3/2" clickable @open=${() => { this.large = { src: this.taken?.src ?? shots[2].photo.src, alt: "Last shot" }; this.paint(); }}><img src=${this.taken?.src ?? shots[2].photo.src} alt="Last shot"></bk-image-tile>
          <bk-button-shutter variant=${this.video && this.step === "shoot" ? "video" : "photo"} ?recording=${!!this.since} .delay=${this.delay} ?busy=${this.busy} ?disabled=${this.camera !== "ready"}
            @tick=${(e: CustomEvent<ShutterTickDetail>) => { this.counts = e.detail.remaining; this.paint(); }} @click=${this.shoot}></bk-button-shutter>
          ${this.stacked ? html`<bk-chart-levels compact .levels=${levels}></bk-chart-levels>` : html`<bk-kbd keys="Space"></bk-kbd>`}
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
    const state = states[this.camera], open = (page: Page) => (e: Event) => { e.preventDefault(); this.open(page); };
    return html`<bk-shell-app class="driftdeck" data-bk-scope data-theme="dark">
      <bk-brand slot="header" href="#"><bk-icon slot="start" name="demo-driftdeck-duo"></bk-icon>Driftdeck</bk-brand>
      <bk-nav slot="nav" orientation="horizontal" label="Main"><bk-nav-item href="#" icon="photo-camera" ?current=${this.page === "camera"} @click=${open("camera")}>Camera</bk-nav-item>
        <bk-nav-item href="#" icon="photo-library" ?current=${this.page === "library"} @click=${(e: Event) => { e.preventDefault(); if (this.page === "library") void this.gallery.back(); else this.open("library"); }}>Library</bk-nav-item></bk-nav>
      ${this.page === "library" && this.gallery.all ? this.gallery.panel() : nothing}
      <bk-menu slot="header-end" label="Camera" placement="bottom-end"><bk-button slot="trigger" variant="ghost"><bk-status-dot slot="start" tone=${state.tone}></bk-status-dot>${state.label}</bk-button>
        <bk-menu-label>Try the states</bk-menu-label>
        ${(Object.keys(states) as CameraState[]).map((key) => html`<bk-menu-item type="radio" name="camera" value=${key} ?checked=${this.camera === key} @click=${() => this.connect(key)}>${states[key].label}</bk-menu-item>`)}</bk-menu>
      <bk-menu slot="header-end" label="More" placement="bottom-end"><bk-button slot="trigger" variant="ghost" icon="more-vert" label="More"></bk-button>
        <bk-menu-item icon="save">Save preset</bk-menu-item><bk-menu-item icon="smartphone">Connect a phone</bk-menu-item><bk-menu-item icon="settings">Settings</bk-menu-item>
        <bk-menu-divider></bk-menu-divider>
        <bk-menu-item icon="power-settings-new" @click=${() => this.connect("released")}>Release the camera</bk-menu-item></bk-menu>
      ${this.page === "camera" ? this.cameraPage() : this.gallery.page()}
    </bk-shell-app>`;
  }

  private watched: Element | null = null;
  private sizes = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect, stacked = width > 0 && width < 1000 && height > width, slim = width > 0 && width <= 672;
    if (stacked !== this.stacked || slim !== this.slim) { this.stacked = stacked; this.slim = slim; this.paint(); }
  });

  private paint() {
    if (!this.ready) return;
    render(this.view(), this.root);
    const camera = this.root.querySelector(".camera, .develop");
    if (camera === this.watched) return;
    this.sizes.disconnect();
    this.watched = camera;
    if (camera) this.sizes.observe(camera);
  }
}
