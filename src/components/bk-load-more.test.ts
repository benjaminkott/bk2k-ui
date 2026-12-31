import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-load-more.js";
import type { BkLoadMore } from "./bk-load-more.js";
import { settled } from "../testing.js";

const mount = async (attrs: string, before = "") => {
  document.body.innerHTML = `${before}<bk-load-more ${attrs}></bk-load-more>`;
  const el = document.querySelector<BkLoadMore>("bk-load-more")!, heard = vi.fn();
  el.addEventListener("loadmore", heard);
  await settled(el);
  const part = (name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part=${name}]`);
  return { el, heard, part };
};
const frames = async (n = 6) => { for (let i = 0; i < n; i++) await new Promise((r) => requestAnimationFrame(r)); };

describe("bk-load-more", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("shows how much is there and asks for more once, not while it loads", async () => {
    const { el, heard, part } = await mount('count="48" total="120"');
    expect(part("text")!.textContent).toBe("48 of 120 loaded");
    part("button")!.click();
    expect((heard.mock.calls[0][0] as CustomEvent).detail).toEqual({ count: 48 });
    el.loading = true;
    await settled(el);
    part("button")!.click();
    expect(heard).toHaveBeenCalledTimes(1);
  });

  it("at the end the button goes and its focus moves to the text", async () => {
    const { el, part } = await mount('count="80" total="120"');
    part("button")!.focus();
    el.total = 1200;
    el.count = 1200;
    await settled(el);
    expect(part("button")).toBeNull();
    expect(part("text")!.textContent).toBe("All 1,200 entries are loaded");
    expect(el.shadowRoot!.activeElement).toBe(part("text"));
  });

  it("without a total it shows only the button until `complete`", async () => {
    const { el, part } = await mount('count="20" label="Older messages"');
    expect(part("text")).toBeNull();
    expect(part("button")!.textContent).toContain("Older messages");
    el.complete = true;
    await settled(el);
    expect(part("button")).toBeNull();
  });

  it("auto asks when the end comes into view, and waits for the user after an error", async () => {
    const { el, heard, part } = await mount('count="20" total="60" auto', '<div style="height: 5000px"></div>');
    await frames();
    expect(heard).not.toHaveBeenCalled();
    el.scrollIntoView();
    await vi.waitFor(() => expect(heard).toHaveBeenCalled());
    el.loading = true;
    await settled(el);
    const asked = heard.mock.calls.length;
    el.error = "Cannot load the entries.";
    el.loading = false;
    await settled(el);
    await frames();
    expect(heard).toHaveBeenCalledTimes(asked);
    expect(part("text")!.textContent).toBe("Cannot load the entries.");
    part("button")!.click();
    expect(heard).toHaveBeenCalledTimes(asked + 1);
  });
});
