import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-video.js";
import type { BkVideo } from "./bk-video.js";
import { DEMO_CAPTIONS_DE, DEMO_CAPTIONS_EN, DEMO_VIDEO } from "../stories/media.js";
import { settled } from "../test-utils.js";

afterEach(() => (document.body.innerHTML = ""));

const until = async (check: () => boolean, ms = 3000) => {
  const end = performance.now() + ms;
  while (!check()) {
    if (performance.now() > end) throw new Error("timed out");
    await new Promise((r) => setTimeout(r, 20));
  }
};

async function mount(markup: string) {
  document.body.innerHTML = markup;
  const el = document.querySelector("bk-video") as BkVideo;
  await settled();
  await until(() => (el.media?.readyState ?? 0) >= HTMLMediaElement.HAVE_METADATA);
  await el.updateComplete;
  return el;
}

/**
 * Waits until the player shows the start time of the video (`#t=3`). `currentTime` is not enough: the video can have the new
 * time before it fires its first event, and the player reads the video on its events.
 */
async function shows(el: BkVideo, seconds: number) {
  await until(() => q(el, "[part=seek]")?.getAttribute("aria-valuenow") === String(seconds) && !el.media!.seeking);
  await el.updateComplete;
}

const q = <T extends Element = HTMLElement>(el: BkVideo, sel: string) => el.shadowRoot!.querySelector<T>(sel);
const inner = (el: BkVideo, sel: string) => q(el, sel)!.shadowRoot!.querySelector<HTMLButtonElement>("button")!;

describe("bk-video", () => {
  it("a video in the slot fills the ratio of the player", async () => {
    const el = await mount(`<bk-video ratio="1/1" style="inline-size: 300px"><video src="${DEMO_VIDEO}"></video></bk-video>`);
    const video = el.querySelector("video")!;
    expect(getComputedStyle(video).objectFit).toBe("cover");
    expect(video.getBoundingClientRect().height).toBeCloseTo(q(el, ".frame")!.getBoundingClientRect().height, 0);
  });

  it("turns off the native controls of a video in the slot and names the player", async () => {
    const el = await mount(`<bk-video label="A tour"><video src="${DEMO_VIDEO}" controls muted></video></bk-video>`);
    expect(el.media!.controls).toBe(false);
    const player = q(el, "[part=base]")!;
    expect(player.getAttribute("role")).toBe("group");
    expect(player.getAttribute("aria-label")).toBe("A tour");
  });

  it("shows a large play button before the first play; it plays, and the controls take the focus", async () => {
    const el = await mount(`<bk-video src="${DEMO_VIDEO}"></bk-video>`);
    el.media!.muted = true;
    expect(q(el, "[part=controls]")).toBeNull();
    inner(el, ".start").focus();
    await userEvent.keyboard("{Enter}");
    await until(() => !el.media!.paused);
    await el.updateComplete;
    expect(q(el, ".start")).toBeNull();
    expect(q(el, "[part=controls]")).not.toBeNull();
    expect(el.shadowRoot!.activeElement?.classList.contains("toggle")).toBe(true);
    expect(q(el, ".toggle")!.getAttribute("label")).toBe("Pause");
  });

  it("the position slider moves 5 seconds with the arrow keys and says the time", async () => {
    const el = await mount(`<bk-video src="${DEMO_VIDEO}#t=3"></bk-video>`);
    await shows(el, 3);
    const seek = q(el, "[part=seek]")!;
    expect(seek.getAttribute("role")).toBe("slider");
    expect(seek.getAttribute("aria-valuemax")).toBe("8");
    seek.focus();
    await userEvent.keyboard("{ArrowRight}");
    await el.updateComplete;
    expect(Math.round(el.media!.currentTime)).toBe(8);
    await userEvent.keyboard("{Home}");
    await el.updateComplete;
    expect(el.media!.currentTime).toBe(0);
    expect(seek.getAttribute("aria-valuenow")).toBe("0");
    expect(seek.getAttribute("aria-valuetext")).toBe("0 seconds of 8 seconds");
  });

  it("the arrow keys follow the writing direction", async () => {
    const el = await mount(`<div dir="rtl"><bk-video src="${DEMO_VIDEO}#t=3"></bk-video></div>`);
    await shows(el, 3);
    q(el, "[part=seek]")!.focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(Math.round(el.media!.currentTime)).toBe(8);
  });

  it("mute is a toggle button", async () => {
    const el = await mount(`<bk-video src="${DEMO_VIDEO}#t=3"></bk-video>`);
    await shows(el, 3);
    await userEvent.click(inner(el, ".mute"));
    await el.updateComplete;
    expect(el.media!.muted).toBe(true);
    expect(inner(el, ".mute").getAttribute("aria-pressed")).toBe("true");
  });

  it("writes the captions of a track itself and prefers the track in the language of the page", async () => {
    const el = await mount(`<bk-video lang="de"><video src="${DEMO_VIDEO}#t=1" preload="auto">
      <track kind="captions" src="${DEMO_CAPTIONS_EN}" srclang="en" label="English">
      <track kind="captions" src="${DEMO_CAPTIONS_DE}" srclang="de" label="Deutsch">
    </video></bk-video>`);
    await shows(el, 1);
    const cc = q(el, ".cc")!;
    expect(cc.getAttribute("label")).toBe("Untertitel");
    await userEvent.click(inner(el, ".cc"));
    await until(() => !!q(el, "[part=captions]"));
    expect(q(el, "[part=captions]")!.textContent).toBe("Morgenlicht über den Hügeln.");
    // The browser draws no captions of its own.
    expect([...el.media!.textTracks].some((t) => t.mode === "showing")).toBe(false);
    await userEvent.click(inner(el, ".cc"));
    await el.updateComplete;
    expect(q(el, "[part=captions]")).toBeNull();
  });

  it("ambient shows only a pause button, and Space plays or pauses", async () => {
    const el = await mount(`<bk-video ambient><video src="${DEMO_VIDEO}" muted loop></video></bk-video>`);
    expect(q(el, "[part=controls]")).toBeNull();
    expect(q(el, ".start")).toBeNull();
    const corner = inner(el, ".corner");
    corner.focus();
    await userEvent.keyboard("k");
    await until(() => !el.media!.paused);
    await userEvent.keyboard("k");
    await until(() => el.media!.paused);
  });

  it("says when the video cannot play", async () => {
    document.body.innerHTML = `<bk-video src="data:video/webm;base64,AAAA"></bk-video>`;
    const el = document.querySelector("bk-video") as BkVideo;
    await until(() => !!el.media?.error);
    await el.updateComplete;
    const error = q(el, ".error")!;
    expect(error.getAttribute("role")).toBe("alert");
    expect(error.textContent).toContain("Cannot play the video.");
  });
});
