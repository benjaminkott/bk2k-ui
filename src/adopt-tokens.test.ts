import { afterEach, describe, expect, it } from "vitest";
import { adoptTokens, tokensCss } from "./tokens.js";

/** A page of its own: adoptTokens reads the computed style of its root. */
async function page(head = "") {
  const frame = document.createElement("iframe");
  document.body.append(frame);
  const doc = frame.contentDocument!;
  doc.open();
  doc.write(`<!doctype html><html><head>${head}</head><body></body></html>`);
  doc.close();
  return doc;
}

afterEach(() => (document.body.innerHTML = ""));

describe("adoptTokens", () => {
  it("puts the tokens first into the head, once", async () => {
    const doc = await page(`<style>p { color: red; }</style>`);
    adoptTokens(doc);
    adoptTokens(doc);
    expect(doc.querySelectorAll("[data-bk-tokens]")).toHaveLength(1);
    expect(doc.head.firstElementChild!.hasAttribute("data-bk-tokens")).toBe(true);
  });

  it("adds nothing when a link with data-bk-tokens is there", async () => {
    const doc = await page(`<link rel="stylesheet" href="data:text/css," data-bk-tokens>`);
    adoptTokens(doc);
    expect(doc.querySelectorAll("style")).toHaveLength(0);
  });

  it("adds nothing when a bundle holds tokens.css without the attribute (the marker shows it)", async () => {
    // A bundler such as Vite puts tokens.css into its own stylesheet and drops data-bk-tokens.
    const doc = await page(`<style>${tokensCss}</style>`);
    expect(doc.defaultView!.getComputedStyle(doc.documentElement).getPropertyValue("--bk-tokens-loaded").trim()).toBe("yes");
    adoptTokens(doc);
    expect(doc.querySelectorAll("[data-bk-tokens]")).toHaveLength(0);
    expect(doc.querySelectorAll("style")).toHaveLength(1);
  });
});
