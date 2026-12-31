import { afterEach, describe, expect, it } from "vitest";
import { LitElement, html } from "lit";
import { LoadingController, readLoadingTimes } from "./loading.js";

class LoadingProbe extends LitElement {
  loader = new LoadingController(this);
  loading = false;
  render() {
    return html`${this.loader.visible ? "spinner" : "none"}`;
  }
  start() { this.loader.set(true); }
  stop() { this.loader.set(false); }
}
customElements.define("loading-probe", LoadingProbe);

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const text = (el: LoadingProbe) => el.shadowRoot!.textContent;

afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.removeAttribute("style");
});

describe("LoadingController", () => {
  it("reads the tokens as milliseconds (the defaults are 200 and 400)", async () => {
    const el = document.createElement("loading-probe") as LoadingProbe;
    document.body.append(el);
    await el.updateComplete;
    expect(readLoadingTimes(el)).toEqual({ delay: 200, min: 400 });
    document.documentElement.style.setProperty("--bk-loading-delay", "0.5s");
    expect(readLoadingTimes(el).delay).toBe(500);
  });

  it("a load of 50 ms never shows the visual; one of 250 ms shows it for at least the minimum", async () => {
    const el = document.createElement("loading-probe") as LoadingProbe;
    document.body.append(el);
    await el.updateComplete;
    el.start();
    await wait(50);
    el.stop();
    await wait(300);
    await el.updateComplete;
    expect(text(el)).toBe("none");
    el.start();
    await wait(250);
    await el.updateComplete;
    expect(text(el)).toBe("spinner");
    const shown = performance.now();
    el.stop();
    await wait(100);
    await el.updateComplete;
    expect(text(el)).toBe("spinner");
    await wait(Math.max(0, 450 - (performance.now() - shown)));
    await el.updateComplete;
    expect(text(el)).toBe("none");
  });

  it("with both tokens at 0 it follows the state in the same frame", async () => {
    document.documentElement.style.setProperty("--bk-loading-delay", "0ms");
    document.documentElement.style.setProperty("--bk-loading-min", "0ms");
    const el = document.createElement("loading-probe") as LoadingProbe;
    document.body.append(el);
    await el.updateComplete;
    el.start();
    await new Promise(requestAnimationFrame);
    await el.updateComplete;
    expect(text(el)).toBe("spinner");
    el.stop();
    await el.updateComplete;
    expect(text(el)).toBe("none");
  });
});
