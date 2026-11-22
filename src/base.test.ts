import { afterEach, describe, expect, it } from "vitest";
import { LitElement, css, html } from "lit";
import { base } from "./base.js";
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
