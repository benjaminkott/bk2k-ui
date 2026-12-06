import { describe, expect, it, vi } from "vitest";
import "./autoload.js";

// The test imports no element: autoload.js must load each one when it is in the page.
describe("autoload", () => {
  it("loads an element of the document, also one that the page adds later", async () => {
    expect(customElements.get("bk-badge")).toBeUndefined();
    const host = document.createElement("div");
    host.innerHTML = `<bk-badge>3</bk-badge>`;
    document.body.append(host);
    await vi.waitFor(() => expect(customElements.get("bk-badge")).toBeDefined());
    host.remove();
  });

  it("loads an element in a shadow root of a component of the app", async () => {
    expect(customElements.get("bk-meter")).toBeUndefined();
    class AppView extends HTMLElement {
      connectedCallback() {
        this.attachShadow({ mode: "closed" }).innerHTML = `<bk-meter value="0.5" label="Used"></bk-meter>`;
      }
    }
    customElements.define("x-autoload-view", AppView);
    const view = document.createElement("x-autoload-view");
    document.body.append(view);
    await vi.waitFor(() => expect(customElements.get("bk-meter")).toBeDefined());
    view.remove();
  });

  it("does not load a tag that is not an element of the library", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-no-such-element></bk-no-such-element>`;
    document.body.append(host);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(customElements.get("bk-no-such-element")).toBeUndefined();
    host.remove();
  });
});
