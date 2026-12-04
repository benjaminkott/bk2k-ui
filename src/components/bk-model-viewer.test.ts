import { afterEach, describe, expect, it, vi } from "vitest";
import { DEMO_BRACKET, DEMO_MODELS } from "../stories/models.js";
import { setThreeImporters } from "../internal/three.js";
import "./bk-model-viewer.js";
import "./model-viewer-three.js";
import type { BkModelViewer } from "./bk-model-viewer.js";

// The test reads the private state of the viewer: the renderer and the scene are not part of the API.
type Internals = { state: string; renderer?: import("three").WebGLRenderer; model?: import("three").Object3D; stacked: boolean };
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
    setThreeImporters({ three: missing, controls: missing, stl: missing, "3mf": missing, obj: missing });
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
        "3mf": () => import("three/addons/loaders/3MFLoader.js"),
        obj: () => import("three/addons/loaders/OBJLoader.js"),
      });
    }
  });
});
