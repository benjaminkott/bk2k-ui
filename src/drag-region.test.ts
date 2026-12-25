// The header of bk-shell-app can be the title bar of an app window (app-region: drag). The window takes each click in
// that area, also on an element above the header. So everything that opens above the page takes its area out.
import { expect, test } from "vitest";
import { LitElement } from "lit";
import "./index.js";
import { toast } from "./components/bk-toast-group.js";

const region = (el: Element) => getComputedStyle(el).getPropertyValue("app-region");
const frame = () => new Promise((r) => requestAnimationFrame(r));

test("each popup and each dialog of the library is out of the drag region of the window", async () => {
  const tags = Object.keys(import.meta.glob("./components/bk-*.ts"))
    .filter((f) => !/\.(test|stories)\.ts$/.test(f))
    .map((f) => f.slice(13, -3));
  const checked: string[] = [];
  const wrong: string[] = [];
  for (const tag of tags) {
    if (!customElements.get(tag)) continue;
    const el = document.createElement(tag) as LitElement;
    document.body.append(el);
    await el.updateComplete;
    await frame();
    for (const part of el.shadowRoot?.querySelectorAll("[popover], dialog") ?? []) {
      checked.push(tag);
      if (region(part) !== "no-drag") wrong.push(`${tag} ${part.className || part.getAttribute("part")}: ${region(part)}`);
    }
    el.remove();
  }
  expect(wrong).toEqual([]);
  expect(checked).toEqual(expect.arrayContaining(["bk-dialog", "bk-drawer", "bk-popover", "bk-menu", "bk-select", "bk-input-date", "bk-tooltip"]));
});

test("a floating element is out of the drag region", async () => {
  const el = document.createElement("bk-float") as LitElement;
  document.body.append(el);
  await el.updateComplete;
  expect(region(el)).toBe("no-drag");
  el.remove();
});

test("a toast is out of the drag region, the space between the toasts is not", async () => {
  toast("Saved");
  await frame();
  const group = document.querySelector("bk-toast-group") as LitElement;
  await group.updateComplete;
  expect(region(group.shadowRoot!.querySelector(".toast")!)).toBe("no-drag");
  expect(region(group)).toBe("none");
  group.remove();
});

test("a drawer and a toast in a corner keep clear of the window controls", async () => {
  const host = document.createElement("div");
  host.style.cssText = "--bk-window-controls-end: 48px; --bk-safe-top: 0px; --bk-toast-group-offset: 10px";
  host.innerHTML = `<bk-drawer heading="End">x</bk-drawer><bk-drawer heading="Start" placement="start">x</bk-drawer>
    <bk-drawer heading="Top" placement="top">x</bk-drawer><bk-dialog heading="Full" size="full">x</bk-dialog>
    <div dir="rtl"><bk-drawer heading="End">x</bk-drawer><bk-drawer heading="Start" placement="start">x</bk-drawer></div>
    <bk-toast-group position="top-end"></bk-toast-group>`;
  document.body.append(host);
  await frame();
  const pad = [...host.querySelectorAll("bk-drawer")].map((d) => getComputedStyle(d.shadowRoot!.querySelector("dialog")!).paddingBlockStart);
  expect(pad).toEqual(["48px", "0px", "48px", "0px", "48px"]);
  const full = host.querySelector<LitElement & { show(): void; close(): void }>("bk-dialog")!;
  full.show();
  await full.updateComplete;
  expect(innerHeight - full.shadowRoot!.querySelector("dialog")!.offsetHeight).toBe(96);
  full.close();
  expect(getComputedStyle(host.querySelector("bk-toast-group")!).insetBlockStart).toBe("58px");
  host.remove();
});

test("without a window controls overlay the controls take no space", () => {
  const probe = document.createElement("div");
  probe.style.cssText = "margin: var(--bk-window-controls-start) 0 var(--bk-window-controls-end)";
  document.body.append(probe);
  expect([getComputedStyle(probe).marginTop, getComputedStyle(probe).marginBottom]).toEqual(["0px", "0px"]);
  probe.remove();
});
