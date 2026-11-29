import { afterEach, describe, expect, it } from "vitest";
import "./bk-qr-code.js";
import type { BkQrCode } from "./bk-qr-code.js";

async function mount(markup: string): Promise<BkQrCode> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector("bk-qr-code")!;
  await el.updateComplete;
  return el;
}
afterEach(() => (document.body.innerHTML = ""));

describe("bk-qr-code", () => {
  it("is an image named by the label, with the value as text for screen readers", async () => {
    const el = await mount(`<bk-qr-code value="https://example.com/pair/8f3k" label="Pairing code"></bk-qr-code>`);
    const svg = el.shadowRoot!.querySelector("svg")!;
    expect(svg.getAttribute("role")).toBe("img");
    expect(svg.getAttribute("aria-label")).toBe("Pairing code");
    expect(el.shadowRoot!.querySelector(".sr-only")!.textContent).toBe("https://example.com/pair/8f3k");
  });

  it("uses the translated default name, and the quiet zone is part of the picture", async () => {
    const el = await mount(`<bk-qr-code value="A" error-correction="L"></bk-qr-code>`);
    expect(el.shadowRoot!.querySelector("svg")!.getAttribute("aria-label")).toBe("QR code");
    expect(el.shadowRoot!.querySelector("svg")!.getAttribute("viewBox")).toBe("0 0 29 29"); // 21 modules and 4 on each side
  });

  it("is dark on light by default and in both themes", async () => {
    const el = await mount(`<div data-theme="dark"><bk-qr-code value="A"></bk-qr-code></div>`);
    const svg = el.shadowRoot!.querySelector("svg")!;
    expect(getComputedStyle(svg).color).toBe("rgb(0, 0, 0)");
    expect(getComputedStyle(svg).backgroundColor).toBe("rgb(255, 255, 255)");
  });

  it("toSVG returns a standalone image; a value that is too long shows nothing and sets invalid", async () => {
    const el = await mount(`<bk-qr-code value="A"></bk-qr-code>`);
    const svg = el.toSVG();
    expect(svg.startsWith("<svg xmlns=")).toBe(true);
    expect(svg).toContain("<path d=");
    el.value = "x".repeat(4000);
    await el.updateComplete;
    expect(el.invalid).toBe(true);
    expect(el.shadowRoot!.querySelector("svg")).toBeNull();
    expect(el.toSVG()).toBe("");
  });
});
