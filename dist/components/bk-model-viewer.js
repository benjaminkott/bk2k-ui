import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { emitDetail } from "../internal/events.js";
import { limitLightness } from "../internal/lightness.js";
import { LoadingController } from "../internal/loading.js";
import { resizeObserver } from "../internal/server.js";
import { SlotController } from "../internal/slots.js";
import { base, srOnly, containScroll } from "../internal/styles.js";
import { loadThree } from "../internal/three.js";
import "./bk-button.js";
import "./bk-icon.js";
import "./bk-spinner.js";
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
import "#bk/i18n/parts/en/components/bk-model-viewer.js";
import "#bk/i18n/parts/de/components/bk-model-viewer.js";
const TURN = Math.PI / 12;
const ZOOM = 0.8;
const VIEW = { x: 1.5, y: -2.1, z: 1.4 };
const LIGHT = { ambient: 0.7, sun: 2.7, from: [0.43, -1.03, 2.44] };
function typeOf(item) {
  if (item.type)
    return item.type;
  const path = item.src.split(/[?#]/)[0].toLowerCase();
  return path.endsWith(".3mf") ? "3mf" : path.endsWith(".obj") ? "obj" : "stl";
}
let paint;
function bytes(colour) {
  paint ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!paint)
    return [128, 128, 128, 255];
  paint.clearRect(0, 0, 1, 1);
  paint.fillStyle = "#000";
  paint.fillStyle = colour;
  paint.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = paint.getImageData(0, 0, 1, 1).data;
  return [r, g, b, a];
}
const hex = ([r, g, b]) => r << 16 | g << 8 | b;
const OWN = "bkOwnMaterial";
function dispose(object) {
  if (!object)
    return;
  if ("isBufferGeometry" in object) {
    object.dispose();
    return;
  }
  object.traverse((child) => {
    const mesh = child;
    mesh.geometry?.dispose();
    for (const m of [mesh.material ?? [], mesh.userData?.[OWN] ?? []].flat())
      m.dispose();
  });
}
function ownColour(material, type, fallback) {
  const m = material;
  return !!m.vertexColors || !!m.map || type === "3mf" && m.name !== fallback;
}
function limitColours(THREE, material, geometry, done) {
  const m = material;
  m.specular?.setScalar(0);
  const colours = m.vertexColors ? geometry.getAttribute("color") : void 0;
  if (colours) {
    if (done.has(colours))
      return;
    done.add(colours);
    let from = [], to = [];
    for (let i = 0; i < colours.count; i++) {
      const r = colours.getX(i), g = colours.getY(i), b = colours.getZ(i);
      if (r !== from[0] || g !== from[1] || b !== from[2])
        to = limitLightness(...from = [r, g, b]);
      colours.setXYZ(i, to[0], to[1], to[2]);
    }
    return;
  }
  if (done.has(m))
    return;
  done.add(m);
  if (m.map)
    limitTexture(THREE, m.map);
  else
    m.color?.setRGB(...limitLightness(m.color.r, m.color.g, m.color.b));
}
function limitTexture(THREE, texture) {
  const image = texture.image;
  if (!image?.width || !image.height)
    return;
  const canvas = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height });
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context)
    return;
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = pixels;
  const colour = new THREE.Color();
  const known = /* @__PURE__ */ new Map();
  for (let i = 0; i < data.length; i += 4) {
    const key = data[i] << 16 | data[i + 1] << 8 | data[i + 2];
    let out = known.get(key);
    if (out === void 0) {
      colour.setHex(key);
      out = colour.setRGB(...limitLightness(colour.r, colour.g, colour.b)).getHex();
      known.set(key, out);
    }
    data[i] = out >> 16;
    data[i + 1] = out >> 8 & 255;
    data[i + 2] = out & 255;
  }
  context.putImageData(pixels, 0, 0);
  texture.image = canvas;
  texture.needsUpdate = true;
}
class BkModelViewer extends BkElement {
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
    attempt: { state: true }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  loader = new LoadingController(this);
  resizer = resizeObserver(() => this.measure());
  kit;
  renderer;
  scene;
  camera;
  controls;
  model;
  grid;
  /** The material in the colour of the part: the meshes without colours of their own, or all with an explicit colour. */
  partMaterial;
  /** The sun, in a group that turns with the camera. */
  lights;
  /** The objects of the overlays. */
  layer;
  overlays = /* @__PURE__ */ new Set();
  frame = 0;
  /** Counts the loads: only the last one shows its model. */
  ticket = 0;
  abort;
  /** The source of the model in the scene (or loading). */
  shown = "";
  motion;
  /** The viewer is on the screen or near it: only then does it have a renderer and a WebGL context. */
  visible = false;
  /** Resolves when the observer has reported the visibility once: until then the viewer does not know it. */
  sighted = Promise.resolve();
  seen;
  /** The timer that frees the context of a viewer that stays outside the screen. */
  away = 0;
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
  static styles = [base, srOnly, containScroll(":host([fill]) .details"), css`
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
  get current() {
    return this.items[this.index] ?? { src: this.src, label: this.label, type: this.type, color: this.color };
  }
  /** The explicit colour of the part: `color` of the item, else `color` of the viewer. */
  get partColour() {
    return this.current.color || this.color || "";
  }
  get many() {
    return this.items.length > 1;
  }
  connectedCallback() {
    super.connectedCallback();
    this.motion = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
    this.motion?.addEventListener("change", this.onMotion);
    let sight;
    this.sighted = new Promise((resolve) => sight = resolve);
    this.seen = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      sight();
      clearTimeout(this.away);
      if (this.visible)
        this.attach();
      else
        this.away = window.setTimeout(() => this.release(), 1e3);
    }, { rootMargin: "50%" });
    this.seen.observe(this);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.motion?.removeEventListener("change", this.onMotion);
    this.resizer.disconnect();
    this.seen?.disconnect();
    this.seen = void 0;
    clearTimeout(this.away);
    this.visible = false;
    this.teardown();
  }
  willUpdate(changed) {
    if (changed.has("items") || changed.has("index")) {
      const n = this.items.length;
      if (n && (this.index < 0 || this.index >= n))
        this.index = Math.min(Math.max(0, this.index), n - 1);
    }
    this.loader.set(this.state === "loading");
  }
  firstUpdated() {
    const root = this.renderRoot;
    for (const sel of [".layout", ".stage", ".stack-probe"]) {
      const el = root.querySelector(sel);
      if (el)
        this.resizer.observe(el);
    }
  }
  updated(changed) {
    const item = this.current;
    const key = item.src ? `${item.src}|${typeOf(item)}|${this.attempt}` : "";
    if (key !== this.shown)
      void this.load(key);
    else if (changed.has("color") || changed.has("items") || changed.has("index"))
      this.applyColours();
  }
  /** Reads the width of the viewer against the token of the breakpoint, and the size of the view. */
  measure() {
    const layout = this.renderRoot.querySelector(".layout"), probe = this.renderRoot.querySelector(".stack-probe");
    if (layout && probe) {
      const stacked = layout.getBoundingClientRect().width < probe.getBoundingClientRect().width;
      if (stacked !== this.stacked)
        this.stacked = stacked;
    }
    return this.readView();
  }
  resize() {
    this.readView()();
  }
  readView() {
    const stage = this.renderRoot.querySelector(".stage");
    if (!stage)
      return () => {
      };
    const w = stage.clientWidth, h = stage.clientHeight;
    return () => {
      if (!w || !h || !this.renderer || !this.camera)
        return;
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.requestRender();
    };
  }
  // ---- the scene ----
  /** Builds the scene, the camera, the lights and the controls once. False when the viewer left the page. */
  async ensureScene() {
    if (this.scene)
      return true;
    this.kit ??= await loadThree();
    if (!this.isConnected)
      return false;
    if (this.scene)
      return true;
    const { THREE, OrbitControls } = this.kit;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 5e3);
    camera.up.set(0, 0, 1);
    scene.add(new THREE.AmbientLight(16777215, LIGHT.ambient));
    const sun = new THREE.DirectionalLight(16777215, LIGHT.sun);
    sun.position.set(...LIGHT.from);
    const lights = new THREE.Group().add(sun);
    scene.add(lights);
    this.lights = lights;
    this.layer = new THREE.Group();
    scene.add(this.layer);
    const controls = new OrbitControls(camera);
    controls.enableDamping = !this.motion?.matches;
    controls.dampingFactor = 0.25;
    controls.addEventListener("change", this.requestRender);
    Object.assign(this, { scene, camera, controls });
    await this.sighted;
    if (!this.isConnected)
      return false;
    this.attach();
    return true;
  }
  /** Makes the renderer and its WebGL context when the viewer is on the screen. False without WebGL. */
  attach() {
    if (this.renderer || !this.visible || !this.scene || !this.kit)
      return true;
    const view = this.renderRoot.querySelector(".view");
    if (!view)
      return true;
    let renderer;
    try {
      renderer = new this.kit.THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      this.ticket++;
      this.abort?.abort();
      this.clearModel();
      this.state = "unavailable";
      return false;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.setAttribute("aria-hidden", "true");
    view.append(renderer.domElement);
    this.renderer = renderer;
    this.controls.connect(renderer.domElement);
    this.resize();
    this.applyColours();
    if (this.model)
      this.updateOverlays();
    return true;
  }
  /** Frees the renderer and its WebGL context. The scene, the model and the view stay for the next attach. */
  release() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    if (!this.renderer)
      return;
    if (this.controls) {
      this.controls.disconnect();
      this.controls.domElement = null;
    }
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
    this.renderer = void 0;
  }
  /** Loads the model of `key`. A later load replaces one that still runs. */
  async load(key) {
    this.shown = key;
    const ticket = ++this.ticket;
    this.abort?.abort();
    this.abort = void 0;
    if (!key) {
      this.clearModel();
      this.state = "empty";
      return;
    }
    if (!this.isConnected)
      return;
    const item = this.current;
    this.state = "loading";
    try {
      if (!await this.ensureScene() || ticket !== this.ticket)
        return;
    } catch {
      if (ticket === this.ticket)
        this.state = "unavailable";
      return;
    }
    const abort = this.abort = new AbortController();
    try {
      const response = await fetch(item.src, { signal: abort.signal });
      if (!response.ok)
        throw new Error(`HTTP ${response.status}`);
      const object = await this.kit.parse(typeOf(item), await response.arrayBuffer(), abort.signal);
      if (ticket !== this.ticket || !this.scene) {
        dispose(object);
        return;
      }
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
  show(object, type) {
    const { THREE } = this.kit;
    this.clearModel();
    const material = new THREE.MeshLambertMaterial({ flatShading: type === "3mf" });
    this.partMaterial = material;
    let root;
    if ("isBufferGeometry" in object) {
      object.computeVertexNormals();
      root = new THREE.Mesh(object, material);
    } else {
      root = object;
      const fallback = THREE.Loader.DEFAULT_MATERIAL_NAME;
      const done = /* @__PURE__ */ new Set();
      root.traverse((child) => {
        const mesh = child;
        if (!mesh.isMesh)
          return;
        const own = [mesh.material].flat();
        if (own.some((m) => ownColour(m, type, fallback))) {
          mesh.userData[OWN] = mesh.material;
          for (const m of own)
            limitColours(THREE, m, mesh.geometry, done);
        } else
          for (const m of own)
            m.dispose();
        if (!mesh.geometry.getAttribute("normal"))
          mesh.geometry.computeVertexNormals();
        mesh.material = material;
      });
    }
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3()), centre = box.getCenter(new THREE.Vector3());
    root.position.x -= centre.x;
    root.position.y -= centre.y;
    root.position.z -= box.min.z;
    const span = Math.max(size.x, size.y, size.z) || 1;
    const cells = Math.max(1, Math.ceil(span * 1.6 / 10));
    const grid = new THREE.GridHelper(cells * 10, cells);
    grid.rotation.x = Math.PI / 2;
    Object.assign(grid.material, { vertexColors: false, transparent: true, depthWrite: false });
    this.model = root;
    this.grid = grid;
    this.scene.add(root, grid);
    const camera = this.camera, controls = this.controls;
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
  addOverlay(overlay) {
    this.overlays.add(overlay);
    const lent = this.lent();
    if (lent)
      overlay.update(lent);
    this.requestRender();
    return () => {
      if (!this.overlays.delete(overlay))
        return;
      overlay.update(null);
      this.requestRender();
    };
  }
  /** What an overlay gets: nothing without a model or a canvas. */
  lent() {
    const { kit, camera, renderer, model, layer, requestRender } = this;
    return kit && camera && renderer && model && layer ? { THREE: kit.THREE, camera, canvas: renderer.domElement, model, layer, requestRender } : null;
  }
  updateOverlays() {
    const lent = this.lent();
    if (lent || !this.model)
      for (const overlay of [...this.overlays])
        overlay.update(lent);
  }
  /** Reads the colours of the tokens through the probe and sets them on the scene. */
  applyColours = () => {
    const probe = this.renderRoot.querySelector(".probe");
    if (!probe || !this.scene)
      return;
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
      const keep = !this.partColour;
      this.model?.traverse((child) => {
        const mesh = child;
        if (mesh.isMesh)
          mesh.material = keep && mesh.userData[OWN] || material;
      });
    }
    this.requestRender();
  };
  /** A colour of the probe has changed: the theme, a scope or the colour of the part. */
  onProbe = () => this.applyColours();
  requestRender = () => {
    if (!this.frame && this.renderer)
      this.frame = requestAnimationFrame(this.draw);
  };
  /** Draws one frame. The controls ask for the next one while the view still moves (damping). */
  draw = () => {
    this.frame = 0;
    if (!this.renderer || !this.scene || !this.camera)
      return;
    this.controls?.update();
    const { x, y } = this.camera.position, target = this.controls?.target;
    if (this.lights && target)
      this.lights.rotation.z = Math.atan2(y - target.y, x - target.x) - Math.atan2(VIEW.y, VIEW.x);
    for (const overlay of this.overlays)
      overlay.draw?.();
    this.renderer.render(this.scene, this.camera);
  };
  onMotion = () => {
    if (this.controls)
      this.controls.enableDamping = !this.motion?.matches;
  };
  clearModel() {
    const had = !!this.model;
    if (this.model) {
      this.scene?.remove(this.model);
      dispose(this.model);
    }
    if (this.grid) {
      this.scene?.remove(this.grid);
      dispose(this.grid);
    }
    this.model = void 0;
    this.grid = void 0;
    this.partMaterial = void 0;
    if (had)
      this.updateOverlays();
    this.requestRender();
  }
  /** Frees everything that the viewer made: the model, the controls and the renderer with its context. */
  teardown() {
    this.ticket++;
    this.abort?.abort();
    this.abort = void 0;
    this.clearModel();
    this.release();
    this.controls?.removeEventListener("change", this.requestRender);
    this.scene = this.camera = this.controls = this.lights = this.layer = void 0;
    this.shown = "";
    if (this.state === "loading")
      this.state = "empty";
  }
  // ---- the user ----
  turn(left, up) {
    if (!this.controls || this.state !== "ready")
      return;
    if (left)
      this.controls.rotateLeft(left);
    if (up)
      this.controls.rotateUp(up);
    this.requestRender();
  }
  zoom(zoomIn) {
    if (!this.controls || this.state !== "ready")
      return;
    if (zoomIn)
      this.controls.dollyIn(ZOOM);
    else
      this.controls.dollyOut(ZOOM);
    this.requestRender();
  }
  /** The view of the start: the camera from the front right, from above. */
  resetView() {
    if (!this.controls || this.state !== "ready")
      return;
    this.controls.reset();
    this.requestRender();
  }
  go(i) {
    const n = this.items.length;
    if (n < 2)
      return;
    const next = (i % n + n) % n;
    if (next === this.index)
      return;
    this.index = next;
    emitDetail(this, "change", { index: next });
  }
  retry() {
    this.attempt++;
  }
  onKey(e) {
    if (e.altKey || e.ctrlKey || e.metaKey)
      return;
    const turn = this.matches(":dir(rtl)") ? -TURN : TURN;
    const keys = {
      ArrowLeft: () => this.turn(turn, 0),
      ArrowRight: () => this.turn(-turn, 0),
      ArrowUp: () => this.turn(0, TURN),
      ArrowDown: () => this.turn(0, -TURN),
      "+": () => this.zoom(true),
      "=": () => this.zoom(true),
      "-": () => this.zoom(false),
      _: () => this.zoom(false),
      Home: () => this.resetView(),
      ...this.many ? { PageUp: () => this.go(this.index - 1), PageDown: () => this.go(this.index + 1) } : {}
    };
    const run = keys[e.key];
    if (!run)
      return;
    e.preventDefault();
    run();
  }
  status() {
    const name = this.current.label || "";
    if (!this.many)
      return name;
    const position = { index: this.index + 1, total: this.items.length };
    return name ? this.i18n.t("modelStatus", { ...position, name }) : this.i18n.t("modelCounter", position);
  }
  render() {
    const item = this.current;
    const ready = this.state === "ready";
    const shows = this.state === "loading" || ready;
    const details = this.slots.has("details");
    const help = this.many ? `${this.i18n.t("modelViewerHelp")} ${this.i18n.t("modelViewerStepHelp")}` : this.i18n.t("modelViewerHelp");
    const tool = (icon, label, run) => html`<bk-button variant="ghost" size="sm" icon=${icon} label=${label} ?disabled=${!ready} @click=${run}></bk-button>`;
    const layout = details ? this.stacked ? "below" : "side" : "";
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
          <span class="probe" aria-hidden="true" style=${styleMap({ "--_bk-model-viewer-own-color": this.partColour || void 0 })} @transitionend=${this.onProbe}></span>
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
export {
  BkModelViewer
};
//# sourceMappingURL=bk-model-viewer.js.map
