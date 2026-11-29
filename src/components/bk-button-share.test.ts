import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-button-share.js";
import type { BkButtonShare, ShareDetail } from "./bk-button-share.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector<BkButtonShare>("bk-button-share")!;
  await el.updateComplete;
  return el;
}
const inner = (el: BkButtonShare) => el.shadowRoot!.querySelector<HTMLElement>("[part=button]")!;

function stubShare(impl?: (data: ShareData) => Promise<void>) {
  const fn = vi.fn(impl ?? (() => Promise.resolve()));
  Object.defineProperty(navigator, "share", { value: fn, configurable: true });
  Object.defineProperty(navigator, "canShare", { value: () => true, configurable: true });
  return fn;
}
function unstubShare() {
  delete (navigator as unknown as Record<string, unknown>).share;
  delete (navigator as unknown as Record<string, unknown>).canShare;
}

afterEach(() => {
  document.body.innerHTML = "";
  unstubShare();
  vi.restoreAllMocks();
});

describe("bk-button-share", () => {
  it("calls navigator.share with the title, text and url and fires share", async () => {
    const share = stubShare();
    const el = await mount(`<bk-button-share heading="Report" text="Q3" url="https://example.com/r/42"></bk-button-share>`);
    expect(inner(el).getAttribute("icon")).toBe("share");
    expect(inner(el).getAttribute("label")).toBe("Share");
    const events: ShareDetail[] = [];
    el.addEventListener("share", (e) => events.push((e as CustomEvent<ShareDetail>).detail));
    inner(el).click();
    await settle();
    expect(share).toHaveBeenCalledWith({ url: "https://example.com/r/42", title: "Report", text: "Q3" });
    expect(events).toEqual([{ method: "native", url: "https://example.com/r/42" }]);
  });

  it("uses the page address without a url", async () => {
    const share = stubShare();
    const el = await mount(`<bk-button-share></bk-button-share>`);
    inner(el).click();
    await settle();
    expect(share).toHaveBeenCalledWith({ url: location.href });
  });

  it("a user who closes the sheet is not an error: no event, no copy", async () => {
    stubShare(() => Promise.reject(new DOMException("closed", "AbortError")));
    const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    const el = await mount(`<bk-button-share url="https://example.com/a"></bk-button-share>`);
    const seen = vi.fn();
    el.addEventListener("share", seen);
    inner(el).click();
    await settle();
    expect(seen).not.toHaveBeenCalled();
    expect(write).not.toHaveBeenCalled();
  });

  it("without navigator.share it copies the url, changes name and icon, and announces it", async () => {
    const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    const el = await mount(`<bk-button-share url="https://example.com/a" lang="de"></bk-button-share>`);
    expect(inner(el).getAttribute("label")).toBe("Link kopieren");
    expect(inner(el).getAttribute("icon")).toBe("link");
    const events: ShareDetail[] = [];
    el.addEventListener("share", (e) => events.push((e as CustomEvent<ShareDetail>).detail));
    inner(el).click();
    await settle();
    await el.updateComplete;
    expect(write).toHaveBeenCalledWith("https://example.com/a");
    expect(events).toEqual([{ method: "copy", url: "https://example.com/a" }]);
    expect(inner(el).getAttribute("icon")).toBe("check");
    expect(el.shadowRoot!.querySelector("[aria-live]")!.textContent).toBe("Link kopiert");
  });

  it("a labelled button shows the slot text where it shares and Copy link where it copies", async () => {
    stubShare();
    const shared = await mount(`<bk-button-share>Share report</bk-button-share>`);
    expect(inner(shared).textContent).toContain("Share report");
    unstubShare();
    document.body.innerHTML = "";
    const copy = await mount(`<bk-button-share>Share report</bk-button-share>`);
    expect(inner(copy).textContent).toContain("Copy link");
  });
});
