import { afterEach, describe, expect, it } from "vitest";
import "./bk-file-drop.js";
import { acceptsFile, type BkFileDrop } from "./bk-file-drop.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<HTMLElement> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as HTMLElement;
}
const file = (name: string, type = "", size = 10) => new File([new Uint8Array(size)], name, { type });
function dropEvent(type: string, files: File[]) {
  const dt = new DataTransfer();
  for (const f of files) dt.items.add(f);
  return new DragEvent(type, { dataTransfer: dt, bubbles: true, composed: true, cancelable: true });
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-file-drop", () => {
  it("matches accept like the native input", () => {
    expect(acceptsFile(file("a.PDF", "application/pdf"), ".pdf")).toBe(true);
    expect(acceptsFile(file("a.png", "image/png"), "image/*")).toBe(true);
    expect(acceptsFile(file("a.txt", "text/plain"), "image/*,.pdf")).toBe(false);
    expect(acceptsFile(file("a.txt", "text/plain"), "")).toBe(true);
  });

  it("drop adds matching files, fires input and change, shows a list", async () => {
    const el = (await mount(`<bk-file-drop name="f" accept="image/*" multiple></bk-file-drop>`)) as BkFileDrop;
    const events: string[] = [];
    el.addEventListener("input", () => events.push("input"));
    el.addEventListener("change", () => events.push("change"));
    const zone = el.shadowRoot!.querySelector(".zone")!;
    zone.dispatchEvent(dropEvent("dragenter", [file("a.png", "image/png")]));
    await el.updateComplete;
    expect(zone.classList.contains("dragging")).toBe(true);
    zone.dispatchEvent(dropEvent("drop", [file("a.png", "image/png"), file("b.txt", "text/plain")]));
    await el.updateComplete;
    expect(zone.classList.contains("dragging")).toBe(false);
    expect(el.files.map((f) => f.name)).toEqual(["a.png"]);
    expect(events).toEqual(["input", "change"]);
    el.addFiles([file("c.jpg", "image/jpeg")]);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll(".file").length).toBe(2);
  });

  it("without multiple a new file replaces the old one", async () => {
    const el = (await mount(`<bk-file-drop></bk-file-drop>`)) as BkFileDrop;
    el.addFiles([file("a.txt")]);
    el.addFiles([file("b.txt"), file("c.txt")]);
    expect(el.files.map((f) => f.name)).toEqual(["b.txt"]);
  });

  it("submits files as FormData, validates required and resets", async () => {
    const form = (await mount(`<form><bk-file-drop name="docs" multiple required label="Docs"></bk-file-drop></form>`)) as HTMLFormElement;
    const el = form.querySelector("bk-file-drop")!;
    expect(el.checkValidity()).toBe(false);
    expect(el.validity.valueMissing).toBe(true);
    el.addFiles([file("a.txt"), file("b.txt")]);
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
    const data = new FormData(form);
    expect((data.getAll("docs") as File[]).map((f) => f.name)).toEqual(["a.txt", "b.txt"]);
    form.reset();
    await el.updateComplete;
    expect(el.files).toEqual([]);
    expect(new FormData(form).getAll("docs")).toEqual([]);
  });

  it("the browse button is the labelled control; remove buttons remove and move focus", async () => {
    const el = (await mount(`<bk-file-drop label="Docs" multiple></bk-file-drop>`)) as BkFileDrop;
    const button = el.shadowRoot!.querySelector<HTMLButtonElement>("button.browse")!;
    expect(button.getAttribute("aria-labelledby")).toBe("label control");
    el.addFiles([file("a.txt"), file("b.txt")]);
    await el.updateComplete;
    const remove = el.shadowRoot!.querySelector<HTMLElement>(".file bk-icon-button")!;
    expect(remove.getAttribute("label")).toBe("Remove a.txt");
    remove.click();
    await el.updateComplete;
    await settle();
    expect(el.files.map((f) => f.name)).toEqual(["b.txt"]);
    el.removeFile(el.files[0]);
    await el.updateComplete;
    await settle();
    expect(el.shadowRoot!.querySelector(".files")).toBeNull();
  });

  it("disabled: no files added, button disabled", async () => {
    const el = (await mount(`<bk-file-drop disabled></bk-file-drop>`)) as BkFileDrop;
    el.shadowRoot!.querySelector(".zone")!.dispatchEvent(dropEvent("drop", [file("a.txt")]));
    expect(el.files).toEqual([]);
    expect(el.shadowRoot!.querySelector<HTMLButtonElement>("button.browse")!.disabled).toBe(true);
  });

  it("size sets padding, text and icon size of the zone (md by default, reflected)", async () => {
    const el = (await mount(`<bk-file-drop></bk-file-drop>`)) as BkFileDrop;
    expect(el.getAttribute("size")).toBe("md");
    const zone = el.shadowRoot!.querySelector<HTMLElement>(".zone")!;
    const icon = el.shadowRoot!.querySelector<HTMLElement>(".zone bk-icon")!;
    const measure = () => ({ pad: parseFloat(getComputedStyle(zone).paddingTop), font: parseFloat(getComputedStyle(zone).fontSize), icon: icon.getBoundingClientRect().width });
    const md = measure();
    el.size = "sm";
    await el.updateComplete;
    const sm = measure();
    el.size = "lg";
    await el.updateComplete;
    const lg = measure();
    expect(sm.pad).toBeLessThan(md.pad);
    expect(lg.pad).toBeGreaterThan(md.pad);
    expect(sm.icon).toBeLessThan(md.icon);
    expect(lg.icon).toBeGreaterThan(md.icon);
    expect(lg.font).toBeGreaterThan(md.font);
  });

  it("speaks German", async () => {
    const el = (await mount(`<bk-file-drop lang="de"></bk-file-drop>`)) as BkFileDrop;
    expect(el.shadowRoot!.querySelector("button.browse")!.textContent).toBe("auswählen");
  });
});
