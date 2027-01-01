import { afterEach, describe, expect, it } from "vitest";
import { LitElement, css, html } from "lit";
import { base, cloak } from "./base.js";
import { cloakTags } from "./internal/cloak.js";
import "./components/bk-stack.js";
import "./components/bk-chip.js";

/** An app's own component: the library's elements in its shadow root, one inside a layout primitive. */
class XAppView extends LitElement {
  static styles = [base, css``];
  render() {
    return html`<bk-stack><bk-chip>Chip</bk-chip></bk-stack><button>Native</button>`;
  }
}
customElements.define("x-app-view", XAppView);

afterEach(() => (document.body.innerHTML = ""));

describe("base (styles for an app's own components)", () => {
  it("keeps the library's elements in the app's shadow root at border-box, also inside a slot", async () => {
    const view = document.createElement("x-app-view") as XAppView;
    document.body.append(view);
    await view.updateComplete;
    const chip = view.shadowRoot!.querySelector("bk-chip")!;
    expect(getComputedStyle(chip).boxSizing).toBe("border-box");
    expect(getComputedStyle(view.shadowRoot!.querySelector("button")!).boxSizing).toBe("border-box");
  });
});

/** An app's own component with the cloak: an element of the library that nobody defined, and an element of the app. */
class XCloakedView extends LitElement {
  static styles = [base, cloak];
  render() {
    return html`<bk-zoom-never-defined></bk-zoom-never-defined><bk-tree>Tree</bk-tree><x-app-thing>Thing</x-app-thing>`;
  }
}
customElements.define("x-cloaked-view", XCloakedView);

describe("cloak (for an app's own components)", () => {
  it("hides an undefined element of the library in the app's shadow root, and not other elements", async () => {
    const view = document.createElement("x-cloaked-view") as XCloakedView;
    document.body.append(view);
    await view.updateComplete;
    const root = view.shadowRoot!;
    // bk-tree is a tag of the library; this test does not import its module, so it is not defined.
    expect(customElements.get("bk-tree")).toBeUndefined();
    expect(getComputedStyle(root.querySelector("bk-tree")!).visibility).toBe("hidden");
    expect(getComputedStyle(root.querySelector("x-app-thing")!).visibility).toBe("visible");
    expect(getComputedStyle(root.querySelector("bk-zoom-never-defined")!).visibility).toBe("visible");
  });

  it("is off with --bk-cloak-timeout: 0s", async () => {
    const view = document.createElement("x-cloaked-view") as XCloakedView;
    view.style.setProperty("--bk-cloak-timeout", "0s");
    document.body.append(view);
    await view.updateComplete;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect(getComputedStyle(view.shadowRoot!.querySelector("bk-tree")!).visibility).toBe("visible");
  });

  it("names the tag of each module in src/components", () => {
    const modules = Object.keys(import.meta.glob(["./components/bk-*.ts", "!./components/*.test.ts", "!./components/*.stories.ts"]))
      .map((f) => f.slice("./components/".length, -".ts".length));
    expect([...cloakTags].sort()).toEqual(modules.sort());
  });
  it("names every tag that define() registers (dist/reset.css is generated from this list)", () => {
    const sources = import.meta.glob(["./components/bk-*.ts", "!./components/*.test.ts", "!./components/*.stories.ts"], { query: "?raw", import: "default", eager: true }) as Record<string, string>;
    const registered = Object.values(sources).flatMap((code) => [...code.matchAll(/\bdefine\(\s*"(bk-[a-z0-9-]+)"/g)].map((m) => m[1]));
    expect(registered.length).toBeGreaterThan(100);
    expect([...cloakTags].sort()).toEqual([...new Set(registered)].sort());
  });
});

describe("cloak: an undefined table", () => {
  it("is never wider than its container before its module runs", async () => {
    const style = document.createElement("style");
    style.textContent = (await import("./internal/cloak.js")).cloakCss;
    document.head.append(style);
    const box = document.createElement("div");
    box.setAttribute("data-bk-cloak", "off");
    box.style.width = "300px";
    // An unknown tag of the same rule: this test file never defines bk-table.
    box.innerHTML = `<bk-table><table><tr><td style="white-space: nowrap">${"wide ".repeat(60)}</td></tr></table></bk-table>`;
    document.body.append(box);
    const table = box.querySelector("bk-table")!;
    expect(customElements.get("bk-table")).toBeUndefined();
    expect(table.getBoundingClientRect().width).toBeLessThanOrEqual(300);
    expect(table.scrollWidth).toBeGreaterThan(300);
    box.remove();
    style.remove();
  });
});

describe("the browser of the tests", () => {
  it("shows scroll bars that take room, as for a user", () => {
    const box = document.createElement("div");
    box.style.cssText = "block-size: 50px; inline-size: 100px; overflow-y: scroll";
    document.body.append(box);
    expect(box.offsetWidth - box.clientWidth).toBeGreaterThan(0);
  });
});
