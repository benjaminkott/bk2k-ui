import { afterEach, describe, expect, it } from "vitest";
import "./bk-alert-offline.js";
import type { BkAlertOffline } from "./bk-alert-offline.js";

async function mount(): Promise<BkAlertOffline> {
  const el = document.createElement("bk-alert-offline");
  el.style.setProperty("--bk-alert-offline-notice", "150ms");
  document.body.append(el);
  await el.updateComplete;
  return el;
}
afterEach(() => (document.body.innerHTML = ""));
const alert = (el: BkAlertOffline) => el.shadowRoot!.querySelector("bk-alert");
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("bk-alert-offline", () => {
  it("shows the band when the browser goes offline, the notice when it is back, then nothing", async () => {
    const el = await mount();
    expect(alert(el)).toBeNull();
    window.dispatchEvent(new Event("offline"));
    await el.updateComplete;
    expect(alert(el)).not.toBeNull();
    expect(alert(el)!.tone).toBe("warning");
    expect(alert(el)!.banner).toBe(true);
    expect(alert(el)!.live).toBe(true);
    expect(alert(el)!.textContent).toContain("offline");
    // navigator.onLine is the real state: the event alone decides what the controller shows.
    window.dispatchEvent(new Event("online"));
    await el.updateComplete;
    expect(alert(el)!.tone).toBe("success");
    expect(alert(el)!.textContent).toContain("Back online");
    await wait(400);
    await el.updateComplete;
    expect(alert(el)).toBeNull();
  });

  it("the labels override the texts", async () => {
    const el = await mount();
    el.offlineLabel = "No network";
    window.dispatchEvent(new Event("offline"));
    await el.updateComplete;
    expect(alert(el)!.textContent).toContain("No network");
  });
});
