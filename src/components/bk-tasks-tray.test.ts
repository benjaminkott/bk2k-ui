import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-tasks-tray.js";
import "./bk-tasks.js";
import "./bk-tasks-item.js";
import type { BkTasksTray } from "./bk-tasks-tray.js";
import { settled } from "../testing.js";

const mount = async (attrs = "") => {
  document.body.innerHTML = `<bk-tasks-tray heading="Rendering 3 scenes" summary="1 failed" ${attrs}><p>Job</p></bk-tasks-tray>`;
  const el = document.querySelector<BkTasksTray>("bk-tasks-tray")!;
  await settled(el);
  return { el, button: el.shadowRoot!.querySelector<HTMLButtonElement>("[part=button]")!, job: el.querySelector("p")! };
};

describe("bk-tasks-tray", () => {
  afterEach(() => { document.body.innerHTML = ""; localStorage.clear(); });

  it("the button opens the list above the header, and the header stays where it is", async () => {
    const { el, button, job } = await mount(), heard = vi.fn();
    document.body.append(Object.assign(document.createElement("div"), { id: "corner" }));
    const corner = document.querySelector<HTMLElement>("#corner")!;
    corner.style.cssText = "position: fixed; inset-block-end: 0";
    corner.append(el);
    await settled(el);
    el.addEventListener("toggle", heard);
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(job.checkVisibility()).toBe(false);
    const { top } = button.getBoundingClientRect(), body = el.shadowRoot!.querySelector(".body")!;
    button.click();
    await settled(el);
    await Promise.all(body.getAnimations().map((a) => a.finished));
    expect(el.open).toBe(true);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(job.checkVisibility()).toBe(true);
    expect(job.getBoundingClientRect().bottom).toBeLessThanOrEqual(top);
    expect(button.getBoundingClientRect().top).toBeCloseTo(top, 0);
    button.click();
    await settled(el);
    await vi.waitFor(() => expect(job.checkVisibility()).toBe(false));
    expect((heard.mock.calls[0][0] as ToggleEvent).newState).toBe("open");
  });

  it("the button has the heading and the summary as its name", async () => {
    const { button } = await mount();
    expect(button.textContent!.replace(/\s+/g, " ").trim()).toBe("Rendering 3 scenes 1 failed");
  });

  it("pill: a small button while it is closed, that keeps the heading in its name", async () => {
    const { el, button } = await mount('variant="pill"'), root = el.shadowRoot!, wide = () => el.getBoundingClientRect().width;
    const closed = wide(), heading = root.querySelector<HTMLElement>(".heading")!;
    expect(heading.offsetWidth).toBeLessThanOrEqual(1);
    expect(button.textContent).toContain("Rendering 3 scenes");
    el.toggle();
    await settled(el);
    expect(wide()).toBeGreaterThan(closed);
    expect(heading.offsetWidth).toBeGreaterThan(20);
  });

  it("without jobs there is nothing to open: no button and no empty list, until a job comes", async () => {
    const { el, job } = await mount("open"), root = el.shadowRoot!;
    const button = () => root.querySelector("button"), list = () => root.querySelector<HTMLElement>(".body")!;
    expect(button()).not.toBeNull();
    job.remove();
    await vi.waitFor(() => expect(button()).toBeNull());
    expect(list().hidden).toBe(true);
    expect(root.querySelector(".text")!.textContent).toContain("1 failed");
    el.append(job);
    await vi.waitFor(() => expect(button()).not.toBeNull());
    expect(list().hidden).toBe(false);
  });

  for (const variant of ["box", "pill"]) it(`the tint of a row keeps off its content, which is in line with the heading, and a long line stays inside (${variant})`, async () => {
    document.body.innerHTML = `<bk-tasks-tray heading="Rendering" summary="1 of 2" variant=${variant} open><bk-tasks label="Jobs" divided>
      <bk-tasks-item state="running" href="#x" overflow="ellipsis" heading="${"A long title ".repeat(12)}" description="${"and a long line ".repeat(12)}"></bk-tasks-item></bk-tasks></bk-tasks-tray>`;
    const tray = document.querySelector<BkTasksTray>("bk-tasks-tray")!, item = document.querySelector("bk-tasks-item")!;
    await settled(tray);
    const box = (host: Element, at: string) => host.shadowRoot!.querySelector(at)!.getBoundingClientRect();
    const tint = box(item, ".cover"), symbol = box(item, "[part=symbol]"), text = box(item, "[part=title]"), surface = box(tray, ".surface");
    expect(symbol.left - tint.left).toBeCloseTo(8, 0);
    expect(tint.right - text.right).toBeGreaterThanOrEqual(7.5);
    expect(symbol.left).toBeCloseTo(box(tray, ".heading").left, 0);
    expect(tint.left - surface.left).toBeGreaterThan(1);
    expect(surface.right - tint.right).toBeCloseTo(tint.left - surface.left, 0);
  });

  it("persist-key keeps the state that the user chose", async () => {
    const first = await mount('persist-key="test-tray"');
    first.button.click();
    await settled(first.el);
    first.el.remove();
    const { el } = await mount('persist-key="test-tray"');
    expect(el.open).toBe(true);
    el.toggle(false);
  });
});
