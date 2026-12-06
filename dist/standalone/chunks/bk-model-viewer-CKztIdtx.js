import { a as e, n as t, t as n, u as r } from "./lit-D8x-qXgH.js";
import { t as i } from "./style-map-BMvn17E7.js";
import { o as a, t as o } from "./define-BM8h1JiS.js";
import { c as s, l as c, t as l } from "./i18n-BpRq73k0.js";
import { n as u } from "./events-CslF_ewR.js";
import { t as d } from "./loading-B37QBUkv.js";
import { t as f } from "./slots-BHTtBbPo.js";
import { t as p, x as m } from "./styles-DasXxGNe.js";
import "../bk-button.js";
import "./bk-icon-DDjn7bcX.js";
import "../bk-spinner.js";
import "./arrow-down-yAm1AGV7.js";
import "./arrow-up-BfHTuP3c.js";
import "./chevron-left-BHF34JzQ.js";
import "./chevron-right-CxqvZ6TS.js";
import "./error-BWRRZUg8.js";
import "./fit-screen-zMv7w7bk.js";
import "./refresh-BeOCgDeL.js";
import "./rotate-left-CdO5oYih.js";
import "./rotate-right-B54TGd4k.js";
import "./zoom-in-C934gQ2K.js";
import "./zoom-out-wKpHan14.js";
// dist/internal/three.js
var h = (e) => () => import(
	/* @vite-ignore */
	e
), g = {
	three: h("three"),
	controls: h("three/addons/controls/OrbitControls.js"),
	stl: h("three/addons/loaders/STLLoader.js"),
	"3mf": h("three/addons/loaders/3MFLoader.js"),
	obj: h("three/addons/loaders/OBJLoader.js")
}, _, v = !1;
function y() {
	return _ ??= (async () => {
		let [e, t] = await Promise.all([g.three(), g.controls()]);
		return {
			THREE: e,
			OrbitControls: t.OrbitControls,
			parse: async (e, t) => {
				let n = await g[e]();
				return e === "stl" ? new n.STLLoader().parse(t) : e === "3mf" ? new n.ThreeMFLoader().parse(t) : new n.OBJLoader().parse(new TextDecoder().decode(t));
			}
		};
	})().catch((e) => {
		throw v || (v = !0, console.error("bk-model-viewer: cannot load the package \"three\" (an optional peer dependency of @bk2k/ui). With a bundler: install three and import \"@bk2k/ui/model-viewer-three.js\" once. Without a bundler: map \"three\" and \"three/addons/\" in the import map of the page.", e)), e;
	}), _;
}
// dist/i18n/parts/load/components/bk-model-viewer.js
c("en", "components/bk-model-viewer", {
	details: "Details",
	loading: "Loading…",
	modelCounter: "{index} of {total}",
	modelError: "Cannot load the model.",
	modelLoading: "Loading the model…",
	modelStatus: "{index} of {total} · {name}",
	modelUnavailable: "Cannot show 3D models on this page.",
	modelViewer: "3D view",
	modelViewerHelp: "Drag the model, or turn and tilt it with the arrow keys. Scroll or press Plus and Minus to zoom. Home resets the view.",
	modelViewerStepHelp: "Page Up and Page Down show the previous or next model.",
	nextModel: "Next model",
	pictureRetry: "Try again",
	previousModel: "Previous model",
	resetView: "Reset view",
	tiltDown: "Tilt down",
	tiltUp: "Tilt up",
	turnLeft: "Turn left",
	turnRight: "Turn right",
	zoomIn: "Zoom in",
	zoomOut: "Zoom out"
}), s("components/bk-model-viewer", { de: () => import("./bk-model-viewer-CM0mlP8X.js") });
// dist/components/bk-model-viewer.js
var b = Math.PI / 12, x = .8;
function S(e) {
	if (e.type) return e.type;
	let t = e.src.split(/[?#]/)[0].toLowerCase();
	return t.endsWith(".3mf") ? "3mf" : t.endsWith(".obj") ? "obj" : "stl";
}
var C;
function w(e) {
	if (C ??= document.createElement("canvas").getContext("2d", { willReadFrequently: !0 }), !C) return [
		128,
		128,
		128,
		255
	];
	C.clearRect(0, 0, 1, 1), C.fillStyle = "#000", C.fillStyle = e, C.fillRect(0, 0, 1, 1);
	let [t, n, r, i] = C.getImageData(0, 0, 1, 1).data;
	return [
		t,
		n,
		r,
		i
	];
}
var T = ([e, t, n]) => e << 16 | t << 8 | n, E = "bkOwnMaterial";
function D(e) {
	e && ("isBufferGeometry" in e ? e.dispose() : e.traverse((e) => {
		let t = e;
		t.geometry?.dispose();
		for (let e of [t.material ?? [], t.userData?.[E] ?? []].flat()) e.dispose();
	}));
}
function O(e, t, n) {
	let r = e;
	return !!r.vertexColors || !!r.map || t === "3mf" && r.name !== n;
}
var k = class extends n {
	static properties = {
		src: {},
		type: {},
		label: {},
		color: {},
		fill: {
			type: Boolean,
			reflect: !0
		},
		items: { attribute: !1 },
		index: { type: Number },
		prevLabel: { attribute: "prev-label" },
		nextLabel: { attribute: "next-label" },
		errorLabel: { attribute: "error-label" },
		retryLabel: { attribute: "retry-label" },
		state: { state: !0 },
		stacked: { state: !0 },
		attempt: { state: !0 }
	};
	i18n = new l(this);
	slots = new f(this);
	loader = new d(this);
	resizer = a(() => this.measure());
	kit;
	renderer;
	scene;
	camera;
	controls;
	model;
	grid;
	partMaterial;
	frame = 0;
	ticket = 0;
	abort;
	shown = "";
	motion;
	constructor() {
		super(), this.src = "", this.label = "", this.fill = !1, this.items = [], this.index = 0, this.prevLabel = "", this.nextLabel = "", this.errorLabel = "", this.retryLabel = "", this.state = "empty", this.stacked = !1, this.attempt = 0;
	}
	static styles = [
		p,
		m,
		r`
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
    :host([fill]) .details { overflow: auto; overscroll-behavior: contain; }
    @media (forced-colors: active) { .stage { border: var(--bk-border-width) solid CanvasText; } }
  `
	];
	get current() {
		return this.items[this.index] ?? {
			src: this.src,
			label: this.label,
			type: this.type,
			color: this.color
		};
	}
	get partColour() {
		return this.current.color || this.color || "";
	}
	get many() {
		return this.items.length > 1;
	}
	connectedCallback() {
		super.connectedCallback(), this.motion = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)"), this.motion?.addEventListener("change", this.onMotion);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.motion?.removeEventListener("change", this.onMotion), this.resizer.disconnect(), this.teardown();
	}
	willUpdate(e) {
		if (e.has("items") || e.has("index")) {
			let e = this.items.length;
			e && (this.index < 0 || this.index >= e) && (this.index = Math.min(Math.max(0, this.index), e - 1));
		}
		this.loader.set(this.state === "loading");
	}
	firstUpdated() {
		let e = this.renderRoot;
		for (let t of [
			".layout",
			".stage",
			".stack-probe"
		]) {
			let n = e.querySelector(t);
			n && this.resizer.observe(n);
		}
	}
	updated(e) {
		let t = this.current, n = t.src ? `${t.src}|${S(t)}|${this.attempt}` : "";
		n === this.shown ? (e.has("color") || e.has("items") || e.has("index")) && this.applyColours() : this.load(n);
	}
	measure() {
		let e = this.renderRoot.querySelector(".layout"), t = this.renderRoot.querySelector(".stack-probe");
		if (e && t) {
			let n = e.getBoundingClientRect().width < t.getBoundingClientRect().width;
			n !== this.stacked && (this.stacked = n);
		}
		this.resize();
	}
	resize() {
		let e = this.renderRoot.querySelector(".stage");
		if (!e || !this.renderer || !this.camera) return;
		let t = e.clientWidth, n = e.clientHeight;
		t && n && (this.renderer.setSize(t, n, !1), this.camera.aspect = t / n, this.camera.updateProjectionMatrix(), this.requestRender());
	}
	async ensureScene() {
		if (this.renderer) return !0;
		if (this.kit ??= await y(), !this.isConnected) return !1;
		if (this.renderer) return !0;
		let e = this.renderRoot.querySelector(".view");
		if (!e) return !1;
		let { THREE: t, OrbitControls: n } = this.kit, r = new t.WebGLRenderer({
			antialias: !0,
			alpha: !0
		});
		r.setPixelRatio(window.devicePixelRatio), r.domElement.setAttribute("aria-hidden", "true"), e.append(r.domElement);
		let i = new t.Scene(), a = new t.PerspectiveCamera(35, 1, .1, 5e3);
		a.up.set(0, 0, 1), i.add(new t.AmbientLight(0xffffff, 1.1));
		let o = new t.DirectionalLight(0xffffff, 1.6);
		o.position.set(1, -1.4, 2);
		let s = new t.DirectionalLight(0xffffff, .5);
		s.position.set(-1, 1.2, .6), i.add(o, s);
		let c = new n(a, r.domElement);
		return c.enableDamping = !this.motion?.matches, c.addEventListener("change", this.requestRender), Object.assign(this, {
			renderer: r,
			scene: i,
			camera: a,
			controls: c
		}), this.resize(), this.applyColours(), !0;
	}
	async load(e) {
		this.shown = e;
		let t = ++this.ticket;
		if (this.abort?.abort(), this.abort = void 0, !e) {
			this.clearModel(), this.state = "empty";
			return;
		}
		if (!this.isConnected) return;
		let n = this.current;
		this.state = "loading";
		try {
			if (!await this.ensureScene() || t !== this.ticket) return;
		} catch {
			t === this.ticket && (this.state = "unavailable");
			return;
		}
		let r = this.abort = new AbortController();
		try {
			let e = await fetch(n.src, { signal: r.signal });
			if (!e.ok) throw Error(`HTTP ${e.status}`);
			let i = await this.kit.parse(S(n), await e.arrayBuffer());
			if (t !== this.ticket || !this.renderer) {
				D(i);
				return;
			}
			this.show(i, S(n)), this.state = "ready";
		} catch {
			t === this.ticket && !r.signal.aborted && (this.clearModel(), this.state = "error");
		}
	}
	show(e, t) {
		let { THREE: n } = this.kit;
		this.clearModel();
		let r = new n.MeshStandardMaterial({
			roughness: .75,
			metalness: .02
		});
		this.partMaterial = r;
		let i;
		if ("isBufferGeometry" in e) e.computeVertexNormals(), i = new n.Mesh(e, r);
		else {
			i = e;
			let a = n.Loader.DEFAULT_MATERIAL_NAME;
			i.traverse((e) => {
				let n = e;
				if (!n.isMesh) return;
				let i = [n.material].flat();
				if (i.some((e) => O(e, t, a))) n.userData[E] = n.material;
				else for (let e of i) e.dispose();
				n.geometry.getAttribute("normal") || n.geometry.computeVertexNormals(), n.material = r;
			});
		}
		let a = new n.Box3().setFromObject(i), o = a.getSize(new n.Vector3()), s = a.getCenter(new n.Vector3());
		i.position.x -= s.x, i.position.y -= s.y, i.position.z -= a.min.z;
		let c = Math.max(o.x, o.y, o.z) || 1, l = Math.max(1, Math.ceil(c * 1.6 / 10)), u = new n.GridHelper(l * 10, l);
		u.rotation.x = Math.PI / 2, Object.assign(u.material, {
			vertexColors: !1,
			transparent: !0,
			depthWrite: !1
		}), this.model = i, this.grid = u, this.scene.add(i, u);
		let d = this.camera, f = this.controls;
		d.near = c / 100, d.far = c * 100, d.updateProjectionMatrix(), f.target.set(0, 0, o.z / 2), d.position.set(c * 1.5, -c * 2.1, o.z / 2 + c * 1.4), f.minDistance = c * .2, f.maxDistance = c * 20, f.update(), f.saveState(), this.applyColours(), this.resize();
	}
	applyColours = () => {
		let e = this.renderRoot.querySelector(".probe");
		if (!e || !this.renderer) return;
		let t = getComputedStyle(e), n = w(t.backgroundColor), r = w(t.borderBlockStartColor), i = w(t.color);
		this.renderer.setClearColor(T(n), n[3] / 255), this.grid && (this.grid.material.color.setHex(T(r)), this.grid.material.opacity = r[3] / 255, this.grid.material.needsUpdate = !0);
		let a = this.partMaterial;
		if (a) {
			a.color.setHex(T(i));
			let e = !this.partColour;
			this.model?.traverse((t) => {
				let n = t;
				n.isMesh && (n.material = e && n.userData[E] || a);
			});
		}
		this.requestRender();
	};
	onProbe = () => this.applyColours();
	requestRender = () => {
		!this.frame && this.renderer && (this.frame = requestAnimationFrame(this.draw));
	};
	draw = () => {
		this.frame = 0, this.renderer && this.scene && this.camera && (this.controls?.update(), this.renderer.render(this.scene, this.camera));
	};
	onMotion = () => {
		this.controls && (this.controls.enableDamping = !this.motion?.matches);
	};
	clearModel() {
		this.model && (this.scene?.remove(this.model), D(this.model)), this.grid && (this.scene?.remove(this.grid), D(this.grid)), this.model = void 0, this.grid = void 0, this.partMaterial = void 0, this.requestRender();
	}
	teardown() {
		this.ticket++, this.abort?.abort(), this.abort = void 0, cancelAnimationFrame(this.frame), this.frame = 0, this.clearModel(), this.controls?.removeEventListener("change", this.requestRender), this.controls?.dispose(), this.renderer && (this.renderer.dispose(), this.renderer.forceContextLoss(), this.renderer.domElement.remove()), this.renderer = this.scene = this.camera = this.controls = void 0, this.shown = "", this.state === "loading" && (this.state = "empty");
	}
	turn(e, t) {
		this.controls && this.state === "ready" && (e && this.controls.rotateLeft(e), t && this.controls.rotateUp(t), this.requestRender());
	}
	zoom(e) {
		this.controls && this.state === "ready" && (e ? this.controls.dollyIn(x) : this.controls.dollyOut(x), this.requestRender());
	}
	resetView() {
		this.controls && this.state === "ready" && (this.controls.reset(), this.requestRender());
	}
	go(e) {
		let t = this.items.length;
		if (t < 2) return;
		let n = (e % t + t) % t;
		n !== this.index && (this.index = n, u(this, "change", { index: n }));
	}
	retry() {
		this.attempt++;
	}
	onKey(e) {
		if (e.altKey || e.ctrlKey || e.metaKey) return;
		let t = this.matches(":dir(rtl)") ? -b : b, n = {
			ArrowLeft: () => this.turn(t, 0),
			ArrowRight: () => this.turn(-t, 0),
			ArrowUp: () => this.turn(0, b),
			ArrowDown: () => this.turn(0, -b),
			"+": () => this.zoom(!0),
			"=": () => this.zoom(!0),
			"-": () => this.zoom(!1),
			_: () => this.zoom(!1),
			Home: () => this.resetView(),
			...this.many ? {
				PageUp: () => this.go(this.index - 1),
				PageDown: () => this.go(this.index + 1)
			} : {}
		}[e.key];
		n && (e.preventDefault(), n());
	}
	status() {
		let e = this.current.label || "";
		if (!this.many) return e;
		let t = {
			index: this.index + 1,
			total: this.items.length
		};
		return e ? this.i18n.t("modelStatus", {
			...t,
			name: e
		}) : this.i18n.t("modelCounter", t);
	}
	render() {
		let n = this.current, r = this.state === "ready", a = this.state === "loading" || r, o = this.slots.has("details"), s = this.many ? `${this.i18n.t("modelViewerHelp")} ${this.i18n.t("modelViewerStepHelp")}` : this.i18n.t("modelViewerHelp"), c = (t, n, i) => e`<bk-button variant="ghost" size="sm" icon=${t} label=${n} ?disabled=${!r} @click=${i}></bk-button>`, l = o ? this.stacked ? "below" : "side" : "";
		return e`<div class="layout ${l}" part="base">
      <div class="main">
        <div class="stage" part="stage">
          <div class="view ${r ? "ready" : ""}" part="view" role="application" tabindex=${a ? "0" : "-1"} ?hidden=${!a}
            aria-roledescription=${this.i18n.t("modelViewer")} aria-label=${n.label || this.i18n.t("modelViewer")}
            aria-describedby="view-keys" aria-busy=${this.state === "loading" ? "true" : "false"} @keydown=${this.onKey}></div>
          ${this.loader.visible ? e`<div class="loading"><bk-spinner size="lg" label=${this.i18n.t("modelLoading")}></bk-spinner></div>` : t}
          ${this.state === "error" ? e`<div class="message" part="message" role="alert">
            <bk-icon name="error"></bk-icon>
            <span>${this.errorLabel || this.i18n.t("modelError")}</span>
            <bk-button size="sm" variant="outline" icon="refresh" @click=${this.retry}>${this.retryLabel || this.i18n.t("pictureRetry")}</bk-button>
          </div>` : t}
          ${this.state === "unavailable" ? e`<div class="message" part="message" role="alert">
            <bk-icon name="error"></bk-icon><span>${this.i18n.t("modelUnavailable")}</span>
          </div>` : t}
          <span class="probe" aria-hidden="true" style=${i({ "--_bk-model-viewer-own-color": this.partColour || void 0 })} @transitionend=${this.onProbe}></span>
          <span class="sr-only" id="view-keys">${s}</span>
        </div>
        <div class="bar" part="bar">
          <span class="status" part="status" aria-live="polite" aria-atomic="true">${this.status()}</span>
          <div class="end">
            <div class="tools" part="tools">
              ${c("rotate-left", this.i18n.t("turnLeft"), () => this.turn(b, 0))}
              ${c("rotate-right", this.i18n.t("turnRight"), () => this.turn(-b, 0))}
              ${c("arrow-up", this.i18n.t("tiltUp"), () => this.turn(0, b))}
              ${c("arrow-down", this.i18n.t("tiltDown"), () => this.turn(0, -b))}
              ${c("zoom-out", this.i18n.t("zoomOut"), () => this.zoom(!1))}
              ${c("zoom-in", this.i18n.t("zoomIn"), () => this.zoom(!0))}
              ${c("fit-screen", this.i18n.t("resetView"), () => this.resetView())}
            </div>
            ${this.many ? e`<div class="nav" part="nav">
              <bk-button variant="ghost" size="sm" icon="chevron-left" label=${this.prevLabel || this.i18n.t("previousModel")} @click=${() => this.go(this.index - 1)}></bk-button>
              <bk-button variant="ghost" size="sm" icon="chevron-right" label=${this.nextLabel || this.i18n.t("nextModel")} @click=${() => this.go(this.index + 1)}></bk-button>
            </div>` : t}
          </div>
        </div>
      </div>
      <div class="details" part="details" ?hidden=${!o}><slot name="details"></slot></div>
      <span class="stack-probe" aria-hidden="true"></span>
    </div>`;
	}
};
o("bk-model-viewer", k);
export { k as t };
