import { afterEach, describe, expect, it, vi } from "vitest";
import { DEMO_BRACKET, DEMO_KNOB_OBJ, DEMO_MODELS, DEMO_STAND, DEMO_STAND_3MF, DEMO_STRIP_3MF } from "../stories/models.js";
import { setThreeImporters } from "../internal/three.js";
import "./bk-model-viewer.js";
import "./model-viewer-three.js";
import "./bk-dialog.js";
import type { BkDialog } from "./bk-dialog.js";
import type { BkModelViewer, ModelViewerScene } from "./bk-model-viewer.js";

// The test reads the private state of the viewer: the renderer and the scene are not part of the API.
type Internals = {
  state: string; renderer?: import("three").WebGLRenderer; model?: import("three").Object3D; stacked: boolean;
  controls?: import("three/addons/controls/OrbitControls.js").OrbitControls; partMaterial?: import("three").Material;
};
const x = (el: BkModelViewer) => el as unknown as Internals;

async function mount(markup: string, width = "640px") {
  const host = document.createElement("div");
  host.style.width = width;
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector("bk-model-viewer") as BkModelViewer;
  await el.updateComplete;
  return el;
}

async function until(check: () => boolean, ms = 5000) {
  const end = performance.now() + ms;
  while (!check()) {
    if (performance.now() > end) throw new Error("timed out");
    await new Promise((r) => setTimeout(r, 20));
  }
}

const part = (el: BkModelViewer, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part='${name}']`);

/** The materials of the meshes of the model. */
function materials(el: BkModelViewer) {
  const out: import("three").Material[] = [];
  x(el).model!.traverse((child) => {
    const mesh = child as import("three").Mesh;
    if (mesh.isMesh) out.push(...[mesh.material].flat());
  });
  return out;
}

/** Sends a key to the view and returns the change of the azimuth of the camera (the turn around the vertical axis). */
async function turnBy(el: BkModelViewer, key: string) {
  const controls = x(el).controls!;
  // Without damping one update applies the whole turn: nothing of an earlier turn stays.
  controls.enableDamping = false;
  controls.reset();
  controls.update();
  const start = controls.getAzimuthalAngle();
  part(el, "view")!.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
  await until(() => Math.abs(controls.getAzimuthalAngle() - start) > 0.01);
  return controls.getAzimuthalAngle() - start;
}

afterEach(() => { document.body.innerHTML = ""; });

describe("bk-model-viewer", () => {
  it("loads an STL, draws it on a canvas and names it", async () => {
    const el = await mount(`<bk-model-viewer src="${DEMO_BRACKET}" label="Angle bracket"></bk-model-viewer>`);
    await until(() => x(el).state === "ready");
    await el.updateComplete;
    expect(part(el, "view")!.querySelector("canvas")).not.toBeNull();
    expect(part(el, "view")!.getAttribute("aria-label")).toBe("Angle bracket");
    expect(part(el, "status")!.textContent!.trim()).toBe("Angle bracket");
    expect(x(el).model).toBeDefined();
  });

  it("shows a message and loads the model again with retry", async () => {
    const el = await mount(`<bk-model-viewer src="/no-such-model.stl"></bk-model-viewer>`);
    await until(() => x(el).state === "error");
    await el.updateComplete;
    expect(part(el, "message")!.textContent).toContain("Cannot load the model.");
    part(el, "message")!.querySelector("bk-button")!.click();
    await el.updateComplete;
    expect(x(el).state).toBe("loading");
    await until(() => x(el).state === "error");
  });

  it("steps through items with Page Down and the buttons, and fires change", async () => {
    const el = await mount(`<bk-model-viewer></bk-model-viewer>`);
    el.items = DEMO_MODELS;
    await until(() => x(el).state === "ready");
    const changes: number[] = [];
    el.addEventListener("change", (e) => changes.push((e as CustomEvent).detail.index));
    part(el, "view")!.dispatchEvent(new KeyboardEvent("keydown", { key: "PageDown", bubbles: true }));
    await el.updateComplete;
    expect(el.index).toBe(1);
    expect(part(el, "status")!.textContent!.trim()).toBe("2 of 4 · Knob");
    part(el, "nav")!.querySelectorAll("bk-button")[0].click();
    part(el, "nav")!.querySelectorAll("bk-button")[0].click();
    await el.updateComplete;
    expect(changes).toEqual([1, 0, 3]);
    await until(() => x(el).state === "ready");
  });

  it("puts the details beside the view and under it in a narrow viewer", async () => {
    const markup = `<bk-model-viewer src="${DEMO_BRACKET}"><p slot="details">Details</p></bk-model-viewer>`;
    const wide = await mount(markup, "1200px");
    await until(() => part(wide, "base")!.classList.contains("side"));
    const narrow = await mount(markup, "480px");
    await until(() => x(narrow).stacked);
    await narrow.updateComplete;
    expect(part(narrow, "base")!.classList.contains("side")).toBe(false);
    const view = part(narrow, "stage")!.getBoundingClientRect(), details = part(narrow, "details")!.getBoundingClientRect();
    expect(details.top).toBeGreaterThanOrEqual(view.bottom);
  });

  it("fills its column with --bk-model-viewer-height, also beside the details and after a resize", async () => {
    const el = await mount(`<bk-model-viewer src="${DEMO_BRACKET}" style="--bk-model-viewer-height: 600px"><p slot="details">Details</p></bk-model-viewer>`, "1200px");
    await until(() => x(el).state === "ready" && part(el, "base")!.classList.contains("side"));
    const fits = async () => {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const main = part(el, "stage")!.parentElement!.getBoundingClientRect();
      const stage = part(el, "stage")!.getBoundingClientRect();
      const canvas = part(el, "view")!.querySelector("canvas")!;
      expect(stage.width).toBeCloseTo(main.width, 0);
      expect(stage.height).toBeCloseTo(600, 0);
      expect(canvas.getBoundingClientRect().right).toBeLessThanOrEqual(part(el, "details")!.getBoundingClientRect().left);
      expect(canvas.width / devicePixelRatio).toBeCloseTo(stage.width, 0);
    };
    await fits();
    el.style.setProperty("--bk-model-viewer-height", "300px");
    el.parentElement!.style.width = "1100px";
    await new Promise((r) => setTimeout(r, 100));
    const stage = part(el, "stage")!.getBoundingClientRect();
    expect(stage.height).toBeCloseTo(300, 0);
    expect(stage.width).toBeCloseTo(part(el, "stage")!.parentElement!.getBoundingClientRect().width, 0);
  });

  describe("fill", () => {
    // The tests read the layout boxes (offset and client sizes): a dialog scales in when it opens, and a transform does not change them.
    const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    /** The view, the bar and the canvas fit the viewer: the bar ends at the bottom, the canvas has the size of the view. */
    function fits(el: BkModelViewer) {
      const stage = part(el, "stage")!, bar = part(el, "bar")!, base = part(el, "base")!;
      const canvas = part(el, "view")!.querySelector("canvas")!;
      expect(bar.offsetTop + bar.offsetHeight).toBeLessThanOrEqual(base.clientHeight);
      expect(bar.offsetTop).toBeGreaterThan(stage.offsetTop + stage.offsetHeight);
      expect(canvas.height / devicePixelRatio).toBeCloseTo(stage.clientHeight, 0);
      expect(canvas.width / devicePixelRatio).toBeCloseTo(stage.clientWidth, 0);
    }

    it("fills the height of its container: the view takes the rest after the bar and follows a new height", async () => {
      const el = await mount(`<bk-model-viewer fill src="${DEMO_BRACKET}"></bk-model-viewer>`);
      el.parentElement!.style.height = "480px";
      await until(() => x(el).state === "ready");
      await frames();
      expect(el.offsetHeight).toBe(480);
      expect(part(el, "base")!.offsetHeight).toBe(480);
      const bar = part(el, "bar")!;
      expect(bar.offsetTop + bar.offsetHeight).toBe(480);
      fits(el);
      const before = part(el, "stage")!.offsetHeight;
      el.parentElement!.style.height = "360px";
      await new Promise((r) => setTimeout(r, 100));
      expect(part(el, "stage")!.offsetHeight).toBe(before - 120);
      fits(el);
    });

    it("keeps the ratio without fill", async () => {
      const el = await mount(`<bk-model-viewer src="${DEMO_BRACKET}"></bk-model-viewer>`);
      el.parentElement!.style.height = "900px";
      await el.updateComplete;
      const stage = part(el, "stage")!;
      expect(stage.offsetHeight).toBeCloseTo((stage.offsetWidth * 3) / 4, 0);
      expect(el.offsetHeight).toBeLessThan(900);
    });

    async function inDialog(details: string, heading = "Angle bracket") {
      const host = document.createElement("div");
      host.innerHTML = `<bk-dialog size="full" heading="${heading}">
        <bk-model-viewer fill src="${DEMO_BRACKET}">${details}</bk-model-viewer>
        <button slot="footer" data-close>Close</button></bk-dialog>`;
      document.body.append(host);
      const dialog = host.querySelector("bk-dialog") as BkDialog, el = host.querySelector("bk-model-viewer") as BkModelViewer;
      await dialog.updateComplete;
      dialog.show();
      await dialog.updateComplete;
      await until(() => x(el).state === "ready");
      await frames();
      const body = dialog.shadowRoot!.querySelector<HTMLElement>("[part='body']")!;
      return { dialog, el, body };
    }
    /** The height of the content box of the body of the dialog. */
    const inner = (body: HTMLElement) => {
      const cs = getComputedStyle(body);
      return body.clientHeight - parseFloat(cs.paddingBlockStart) - parseFloat(cs.paddingBlockEnd);
    };

    it("fills the body of a dialog of size full, and a heading that wraps makes the view lower", async () => {
      const { dialog, el, body } = await inDialog("");
      expect(el.offsetHeight).toBeCloseTo(inner(body), 0);
      expect(body.scrollHeight).toBeLessThanOrEqual(body.clientHeight);
      fits(el);
      const before = part(el, "stage")!.offsetHeight;
      dialog.heading = "A long heading that wraps onto more lines in the header of the dialog. ".repeat(6);
      await dialog.updateComplete;
      await new Promise((r) => setTimeout(r, 100));
      expect(part(el, "stage")!.offsetHeight).toBeLessThan(before - 20);
      expect(el.offsetHeight).toBeCloseTo(inner(body), 0);
      expect(body.scrollHeight).toBeLessThanOrEqual(body.clientHeight);
      fits(el);
    });

    it("scrolls the details on their own when they are taller, beside the view and under it, not the body of the dialog", async () => {
      const tall = `<div slot="details" style="block-size: 3000px">Parameters</div>`;
      // A narrow dialog puts the details under the view: they take at most 40% of the height.
      const under = await inDialog(tall);
      await until(() => x(under.el).stacked);
      await frames();
      let details = part(under.el, "details")!, base = part(under.el, "base")!;
      expect(details.offsetTop).toBeGreaterThan(part(under.el, "bar")!.offsetTop);
      expect(details.offsetHeight).toBeCloseTo(base.clientHeight * 0.4, 0);
      expect(details.offsetTop + details.offsetHeight).toBe(base.clientHeight);
      expect(details.scrollHeight).toBeGreaterThan(details.clientHeight);
      expect(under.body.scrollHeight).toBeLessThanOrEqual(under.body.clientHeight);
      fits(under.el);
      under.dialog.close();
      // A lower breakpoint puts the details beside the view: they take the whole height.
      const beside = await inDialog(tall);
      beside.el.style.setProperty("--bk-model-viewer-stack-below", "10rem");
      await until(() => part(beside.el, "base")!.classList.contains("side"));
      await frames();
      details = part(beside.el, "details")!;
      base = part(beside.el, "base")!;
      expect(details.offsetHeight).toBe(base.clientHeight);
      expect(details.scrollHeight).toBeGreaterThan(details.clientHeight);
      expect(beside.body.scrollHeight).toBeLessThanOrEqual(beside.body.clientHeight);
      fits(beside.el);
    });
  });

  it("frees the renderer, the geometry and the material when it leaves the page", async () => {
    const el = await mount(`<bk-model-viewer src="${DEMO_BRACKET}"></bk-model-viewer>`);
    await until(() => x(el).state === "ready");
    const renderer = vi.spyOn(x(el).renderer!, "dispose");
    const mesh = x(el).model as import("three").Mesh;
    const geometry = vi.spyOn(mesh.geometry, "dispose");
    const material = vi.spyOn(mesh.material as import("three").Material, "dispose");
    el.remove();
    expect(renderer).toHaveBeenCalled();
    expect(geometry).toHaveBeenCalled();
    expect(material).toHaveBeenCalled();
    expect(x(el).renderer).toBeUndefined();
  });

  it("frees its WebGL context outside the screen, and draws the same model again when it comes back", async () => {
    const el = await mount(`<bk-model-viewer src="${DEMO_BRACKET}"></bk-model-viewer>`);
    await until(() => x(el).state === "ready" && !!x(el).renderer);
    const model = x(el).model;
    const lose = vi.spyOn(x(el).renderer!, "forceContextLoss");
    const load = vi.spyOn(globalThis, "fetch");
    el.parentElement!.style.display = "none";
    await until(() => !x(el).renderer);
    expect(lose).toHaveBeenCalled();
    expect(part(el, "view")!.querySelector("canvas")).toBeNull();
    el.parentElement!.style.display = "";
    await until(() => !!x(el).renderer);
    expect(part(el, "view")!.querySelectorAll("canvas")).toHaveLength(1);
    expect(x(el).model).toBe(model);
    expect(x(el).state).toBe("ready");
    expect(load).not.toHaveBeenCalled();
    load.mockRestore();
  });

  it("gives an overlay the scene, again with a new model and a new canvas, and null after its removal", async () => {
    const el = await mount(`<bk-model-viewer src="${DEMO_BRACKET}"></bk-model-viewer>`);
    const seen: (ModelViewerScene | null)[] = [];
    let frames = 0;
    const remove = el.addOverlay({ update: (scene) => seen.push(scene), draw: () => { frames++; } });
    await until(() => x(el).state === "ready" && frames > 0);
    expect(seen).toHaveLength(1);
    expect(seen[0]!.model).toBe(x(el).model);
    expect(seen[0]!.canvas).toBe(part(el, "view")!.querySelector("canvas"));
    const cube = new (seen[0]!.THREE.Object3D)();
    seen[0]!.layer.add(cube);

    // An overlay that comes later gets the scene at once.
    const late: (ModelViewerScene | null)[] = [];
    el.addOverlay({ update: (scene) => late.push(scene) })();
    expect(late.map((scene) => scene?.model)).toEqual([x(el).model, undefined]);

    // Another model: first none, then the new one. The objects of the overlay stay in the layer.
    el.src = DEMO_STAND;
    await until(() => seen.length === 3);
    expect(seen[1]).toBeNull();
    expect(seen[2]!.model).toBe(x(el).model);
    expect(seen[2]!.model).not.toBe(seen[0]!.model);
    expect(seen[2]!.layer.children).toContain(cube);

    // Outside the screen the viewer frees its canvas. The overlay gets the same model with the new one.
    el.parentElement!.style.marginBlockStart = "400vh";
    await until(() => !x(el).renderer);
    expect(seen).toHaveLength(3);
    el.parentElement!.style.marginBlockStart = "";
    await until(() => !!x(el).renderer);
    expect(seen).toHaveLength(4);
    expect(seen[3]!.model).toBe(seen[2]!.model);
    expect(seen[3]!.canvas).not.toBe(seen[2]!.canvas);

    remove();
    expect(seen[4]).toBeNull();
    remove();
    expect(seen).toHaveLength(5);
  });

  it("takes the scene back from an overlay when it leaves the page", async () => {
    const el = await mount(`<bk-model-viewer src="${DEMO_BRACKET}"></bk-model-viewer>`);
    await until(() => x(el).state === "ready");
    const seen: (ModelViewerScene | null)[] = [];
    el.addOverlay({ update: (scene) => seen.push(scene) });
    el.remove();
    expect(seen).toHaveLength(2);
    expect(seen[1]).toBeNull();
  });

  it("follows the theme: the clear colour changes with data-theme", async () => {
    const el = await mount(`<bk-model-viewer src="${DEMO_BRACKET}"></bk-model-viewer>`);
    const scope = el.parentElement!;
    scope.dataset.theme = "light";
    await until(() => x(el).state === "ready");
    const { Color } = await import("three");
    const clear = () => x(el).renderer!.getClearColor(new Color()).getHSL({ h: 0, s: 0, l: 0 }).l;
    await until(() => clear() > 0.6);
    scope.dataset.theme = "dark";
    await until(() => clear() < 0.4);
  });

  it("says that it cannot show models when three is missing, and logs it once", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const missing = () => Promise.reject(new Error("no three"));
    setThreeImporters({ three: missing, controls: missing, stl: missing, obj: missing });
    try {
      const a = await mount(`<bk-model-viewer src="${DEMO_BRACKET}"></bk-model-viewer>`);
      const b = await mount(`<bk-model-viewer src="${DEMO_BRACKET}"></bk-model-viewer>`);
      await until(() => x(a).state === "unavailable" && x(b).state === "unavailable");
      await a.updateComplete;
      expect(part(a, "message")!.textContent).toContain("Cannot show 3D models on this page.");
      expect(error).toHaveBeenCalledTimes(1);
      expect(String(error.mock.calls[0][0])).toContain("\"three\"");
    } finally {
      error.mockRestore();
      setThreeImporters({
        three: () => import("three"),
        controls: () => import("three/addons/controls/OrbitControls.js"),
        stl: () => import("three/addons/loaders/STLLoader.js"),
        obj: () => import("three/addons/loaders/OBJLoader.js"),
      });
    }
  });

  it("follows the writing direction: the left and right arrow keys swap in right-to-left text", async () => {
    const ltr = await mount(`<bk-model-viewer src="${DEMO_BRACKET}"></bk-model-viewer>`);
    const rtl = await mount(`<bk-model-viewer dir="rtl" src="${DEMO_BRACKET}"></bk-model-viewer>`);
    await until(() => x(ltr).state === "ready" && x(rtl).state === "ready");
    const left = await turnBy(ltr, "ArrowLeft");
    expect(Math.sign(await turnBy(rtl, "ArrowLeft"))).toBe(-Math.sign(left));
    expect(Math.sign(await turnBy(rtl, "ArrowRight"))).toBe(Math.sign(left));
  });

  it("tilts the view with a button, without a drag", async () => {
    const el = await mount(`<bk-model-viewer src="${DEMO_BRACKET}"></bk-model-viewer>`);
    await until(() => x(el).state === "ready");
    await el.updateComplete;
    const controls = x(el).controls!;
    controls.enableDamping = false;
    const tilt = (label: string) => part(el, "tools")!.querySelector<HTMLElement>(`bk-button[label='${label}']`)!;
    expect(tilt("Tilt up")).not.toBeNull();
    let start = controls.getPolarAngle();
    tilt("Tilt up").click();
    await until(() => controls.getPolarAngle() < start - 0.01);
    controls.reset();
    controls.update();
    start = controls.getPolarAngle();
    tilt("Tilt down").click();
    await until(() => controls.getPolarAngle() > start + 0.01);
  });

  it("takes the part colour from --bk-model-part, lighter than --bk-line-strong in light", async () => {
    const el = await mount(`<bk-model-viewer src="${DEMO_BRACKET}"></bk-model-viewer>`);
    const scope = el.parentElement!;
    scope.dataset.theme = "light";
    const ref = document.createElement("span");
    scope.append(ref);
    ref.style.color = "var(--bk-model-part)";
    const token = getComputedStyle(ref).color;
    ref.style.color = "var(--bk-line-strong)";
    const strong = getComputedStyle(ref).color;
    expect(token).not.toBe("");
    expect(token).not.toBe(getComputedStyle(scope).color);
    await until(() => x(el).state === "ready");
    expect(getComputedStyle(el.shadowRoot!.querySelector(".probe")!).color).toBe(token);
    // The computed colour can stay oklch(): one painted pixel gives the sRGB bytes.
    const paint = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    const grey = (c: string) => {
      paint.fillStyle = c;
      paint.fillRect(0, 0, 1, 1);
      const [r, g, b] = paint.getImageData(0, 0, 1, 1).data;
      return (r + g + b) / 3;
    };
    expect(grey(token)).toBeGreaterThan(grey(strong));
  });

  it("keeps the colours of a 3MF file, and an explicit color replaces them", async () => {
    const el = await mount(`<bk-model-viewer type="3mf" src="${DEMO_STAND_3MF}"></bk-model-viewer>`);
    await until(() => x(el).state === "ready");
    const colours = () => new Set(materials(el).map((m) => (m as import("three").MeshPhongMaterial).color.getHexString()));
    expect(materials(el).some((m) => m === x(el).partMaterial)).toBe(false);
    expect(colours()).toEqual(new Set(["3060c0", "e07020"]));
    el.color = "#ff0000";
    await el.updateComplete;
    expect(materials(el).every((m) => m === x(el).partMaterial)).toBe(true);
    el.color = undefined;
    await el.updateComplete;
    expect(colours()).toEqual(new Set(["3060c0", "e07020"]));
  });

  it("keeps the vertex colours of an OBJ file", async () => {
    const el = await mount(`<bk-model-viewer type="obj" src="${DEMO_KNOB_OBJ}"></bk-model-viewer>`);
    await until(() => x(el).state === "ready");
    const all = materials(el);
    expect(all.length).toBeGreaterThan(0);
    expect(all.every((m) => (m as import("three").MeshPhongMaterial).vertexColors)).toBe(true);
  });

  describe("dark and light colours", () => {
    /** Draws the view and returns the grey of the pixel at a point of the model (millimetres of the file). */
    async function greyAt(el: BkModelViewer, x_: number, y: number, z: number) {
      const { Vector3 } = await import("three");
      const { renderer, scene, camera, model } = x(el) as unknown as { renderer: import("three").WebGLRenderer; scene: import("three").Scene; camera: import("three").Camera; model: import("three").Object3D };
      renderer.render(scene, camera);
      const at = new Vector3(x_, y, z).add(model.position).project(camera);
      const gl = renderer.getContext(), pixel = new Uint8Array(4);
      gl.readPixels(Math.round(((at.x + 1) / 2) * gl.drawingBufferWidth), Math.round(((at.y + 1) / 2) * gl.drawingBufferHeight), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      return (pixel[0] + pixel[1] + pixel[2]) / 3;
    }
    /** The top, the front and the right face of the lowest step of the stand. */
    const faces = async (el: BkModelViewer) => [await greyAt(el, 3, 3, 6), await greyAt(el, 18, 0, 3), await greyAt(el, 36, 18, 3)];

    it("draws the faces of a black and a white part with clear steps", async () => {
      for (const [color, top] of [["#000000", 64], ["#ffffff", 228]] as const) {
        const el = await mount(`<bk-model-viewer src="${DEMO_STAND}" color="${color}"></bk-model-viewer>`);
        await until(() => x(el).state === "ready" && !!x(el).renderer);
        const [up, front, right] = await faces(el);
        expect(Math.abs(up - top)).toBeLessThan(8);
        expect(front / up).toBeGreaterThan(0.6);
        expect(front / up).toBeLessThan(0.85);
        expect(right / up).toBeGreaterThan(0.45);
        expect(right).toBeLessThan(front - 5);
        expect(el.color).toBe(color);
      }
    });

    it("draws a mid colour with about its own value on top", async () => {
      const el = await mount(`<bk-model-viewer src="${DEMO_STAND}" color="#808080"></bk-model-viewer>`);
      await until(() => x(el).state === "ready" && !!x(el).renderer);
      expect(Math.abs((await faces(el))[0] - 128)).toBeLessThan(8);
    });

    it("limits the colours of a 3MF file and the vertex colours of an OBJ file", async () => {
      const lightness = async (markup: string) => {
        const el = await mount(markup);
        await until(() => x(el).state === "ready");
        const out: number[] = [];
        x(el).model!.traverse((child) => {
          const mesh = child as import("three").Mesh;
          if (!mesh.isMesh) return;
          const m = mesh.material as import("three").MeshPhongMaterial;
          out.push(m.vertexColors ? mesh.geometry.getAttribute("color").getX(0) : m.color.r);
        });
        return out;
      };
      const strip = await lightness(`<bk-model-viewer type="3mf" src="${DEMO_STRIP_3MF}"></bk-model-viewer>`);
      expect(Math.min(...strip)).toBeGreaterThan(0.03);
      expect(Math.max(...strip)).toBeLessThan(0.8);
      const obj = `data:model/obj;base64,${btoa("v 0 0 0 0 0 0\nv 9 0 0 0 0 0\nv 0 9 0 0 0 0\nf 1 2 3")}`;
      expect((await lightness(`<bk-model-viewer type="obj" src="${obj}"></bk-model-viewer>`))[0]).toBeGreaterThan(0.03);
    });
  });

  it("gives an STL file the colour of the part", async () => {
    const el = await mount(`<bk-model-viewer src="${DEMO_BRACKET}"></bk-model-viewer>`);
    await until(() => x(el).state === "ready");
    expect(materials(el).every((m) => m === x(el).partMaterial)).toBe(true);
  });
});
