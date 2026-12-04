import { afterAll, beforeAll, describe, expect, it } from "vitest";
import "./bk-input-slider.js";
import "./bk-toast-group.js";
import type { BkInputSlider } from "./bk-input-slider.js";
import type { BkToastGroup } from "./bk-toast-group.js";

// An app with a strict CSP (`style-src 'self'` without 'unsafe-inline') blocks every inline style attribute.
// The components set their properties through the CSSOM (`styleMap`), which the CSP allows.
const settle = () => new Promise((r) => setTimeout(r, 0));
const prop = (el: Element, name: string) => getComputedStyle(el).getPropertyValue(name).trim();

describe("a strict CSP (style-src 'self')", () => {
  let meta: HTMLMetaElement;
  beforeAll(() => {
    meta = document.createElement("meta");
    meta.httpEquiv = "Content-Security-Policy";
    meta.content = "style-src 'self'";
    document.head.append(meta);
  });
  afterAll(() => meta.remove());

  it("blocks a style attribute in markup (the control of this test)", () => {
    const host = document.createElement("div");
    host.innerHTML = `<span style="--bk-csp-probe: 1"></span>`;
    document.body.append(host);
    expect(prop(host.firstElementChild!, "--bk-csp-probe")).toBe("");
    host.remove();
  });

  it("bk-input-slider places the thumb and the fill at the value", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-input-slider label="Volume" min="0" max="100" value="40"></bk-input-slider>`;
    document.body.append(host);
    await settle();
    const el = host.querySelector<BkInputSlider>("bk-input-slider")!;
    await el.updateComplete;
    expect(prop(el.shadowRoot!.querySelector("[role=slider]")!, "--_bk-slider-pos")).toBe("0.4");
    expect(prop(el.shadowRoot!.querySelector("[part=control]")!, "--_bk-slider-to")).toBe("0.4");
    host.remove();
  });

  it("bk-toast-group gives each toast its depth in the deck", async () => {
    const group = document.createElement("bk-toast-group") as BkToastGroup;
    document.body.append(group);
    group.show("First", { duration: 0 });
    group.show("Second", { duration: 0 });
    await group.updateComplete;
    const toasts = [...group.shadowRoot!.querySelectorAll(".toast")];
    expect(toasts.map((t) => prop(t, "--_bk-toast-group-depth"))).toEqual(["1", "0"]);
    group.remove();
  });
});
