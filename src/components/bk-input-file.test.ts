import { afterEach, describe, expect, it } from "vitest";
import "./bk-input-file.js";
import { acceptsFile, type BkInputFile, type FileAddDetail } from "./bk-input-file.js";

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

function pasteEvent(files: File[], text?: string) {
  const dt = new DataTransfer();
  for (const f of files) dt.items.add(f);
  if (text) dt.setData("text/plain", text);
  return new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, composed: true, cancelable: true });
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-input-file", () => {
  it("matches accept like the native input", () => {
    expect(acceptsFile(file("a.PDF", "application/pdf"), ".pdf")).toBe(true);
    expect(acceptsFile(file("a.png", "image/png"), "image/*")).toBe(true);
    expect(acceptsFile(file("a.txt", "text/plain"), "image/*,.pdf")).toBe(false);
    expect(acceptsFile(file("a.txt", "text/plain"), "")).toBe(true);
  });

  it("drop adds matching files, fires input and change, shows a list", async () => {
    const el = (await mount(`<bk-input-file name="f" accept="image/*" multiple></bk-input-file>`)) as BkInputFile;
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

  it("add says where the files come from, before input and change; a cancelled add adds nothing", async () => {
    const el = (await mount(`<bk-input-file paste="page" accept="image/*" multiple></bk-input-file>`)) as BkInputFile;
    const seen: string[] = [];
    el.addEventListener("add", (e) => {
      const d = (e as CustomEvent<FileAddDetail>).detail;
      seen.push(`${d.source}:${d.files.map((f) => f.name).join(",")}`);
    });
    el.addEventListener("change", () => seen.push("change"));
    document.body.dispatchEvent(pasteEvent([file("p.png", "image/png")]));
    el.shadowRoot!.querySelector(".zone")!.dispatchEvent(dropEvent("drop", [file("d.png", "image/png"), file("x.txt", "text/plain")]));
    el.addFiles([file("a.png", "image/png")]);
    el.addFiles([file("g.png", "image/png")], "browse");
    expect(seen).toEqual(["paste:p.png", "change", "drop:d.png", "change", "api:a.png", "change", "browse:g.png", "change"]);
    el.addEventListener("add", (e) => e.preventDefault());
    expect(el.addFiles([file("no.png", "image/png")])).toEqual([]);
    expect(el.files.map((f) => f.name)).toEqual(["p.png", "d.png", "a.png", "g.png"]);
    expect(seen.at(-1)).toBe("api:no.png");
  });

  it("without multiple a new file replaces the old one", async () => {
    const el = (await mount(`<bk-input-file></bk-input-file>`)) as BkInputFile;
    el.addFiles([file("a.txt")]);
    el.addFiles([file("b.txt"), file("c.txt")]);
    expect(el.files.map((f) => f.name)).toEqual(["b.txt"]);
  });

  it("submits files as FormData, validates required and resets", async () => {
    const form = (await mount(`<form><bk-input-file name="docs" multiple required label="Docs"></bk-input-file></form>`)) as HTMLFormElement;
    const el = form.querySelector("bk-input-file")!;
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
    const el = (await mount(`<bk-input-file label="Docs" multiple></bk-input-file>`)) as BkInputFile;
    const button = el.shadowRoot!.querySelector<HTMLButtonElement>("button.browse")!;
    expect(button.getAttribute("aria-labelledby")).toBe("label control");
    el.addFiles([file("a.txt"), file("b.txt")]);
    await el.updateComplete;
    const remove = el.shadowRoot!.querySelector<HTMLElement>(".file bk-button.remove")!;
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

  it("folders: a second button for the folder dialog; files keep their path, in the list and in the form", async () => {
    const form = await mount(`<form><bk-input-file name="site" label="Site" folders></bk-input-file></form>`) as HTMLFormElement;
    const el = form.querySelector<BkInputFile>("bk-input-file")!;
    const folderButton = el.shadowRoot!.querySelector<HTMLButtonElement>("[part=browse-folder]")!;
    expect(folderButton.textContent).toBe("select a folder");
    expect(el.shadowRoot!.querySelector("input[webkitdirectory]")).not.toBeNull();
    // Files of a chosen folder carry their path, as the native folder input gives them.
    const inFolder = (path: string) => Object.defineProperty(file(path.split("/").pop()!, "text/html"), "webkitRelativePath", { value: path });
    el.addFiles([inFolder("site/index.html"), inFolder("site/docs/index.html"), file("notes.txt", "text/plain")]);
    await el.updateComplete;
    expect(el.files.length).toBe(3);
    expect(el.files.map((f) => el.pathOf(f))).toEqual(["site/index.html", "site/docs/index.html", "notes.txt"]);
    const names = [...el.shadowRoot!.querySelectorAll(".file .name")].map((n) => n.textContent);
    expect(names).toEqual(["site/index.html", "site/docs/index.html", "notes.txt"]);
    expect((new FormData(form).getAll("site") as File[]).map((f) => f.name)).toEqual(["site/index.html", "site/docs/index.html", "notes.txt"]);
  });

  it("folders: a dropped folder gives all its files, walked to the end, each with its path", async () => {
    const el = await mount(`<bk-input-file label="Site" folders accept=".html,.css"></bk-input-file>`) as BkInputFile;
    const fileEntry = (path: string) => ({ isFile: true, isDirectory: false, fullPath: path, file: (ok: (f: File) => void) => ok(file(path.split("/").pop()!)) });
    // A reader gives its entries in parts, and an empty part at the end.
    const dirEntry = (path: string, parts: unknown[][]) => ({
      isFile: false, isDirectory: true, fullPath: path,
      createReader: () => { const left = [...parts, []]; return { readEntries: (ok: (e: unknown[]) => void) => ok(left.shift()!) }; },
    });
    const tree = dirEntry("/site", [
      [fileEntry("/site/index.html"), dirEntry("/site/css", [[fileEntry("/site/css/main.css")]])],
      [fileEntry("/site/about.html"), fileEntry("/site/photo.png")],
    ]);
    const drop = dropEvent("drop", [file("site")]);
    Object.defineProperty(drop.dataTransfer, "items", { value: [{ kind: "file", webkitGetAsEntry: () => tree }] });
    el.shadowRoot!.querySelector(".zone")!.dispatchEvent(drop);
    await settle();
    await settle();
    await el.updateComplete;
    // The picture is left out by `accept`.
    expect(el.files.map((f) => el.pathOf(f))).toEqual(["site/index.html", "site/css/main.css", "site/about.html"]);
  });

  it("paste: the focused field takes pasted files, also a picture that is only an item, and names a nameless one", async () => {
    const el = (await mount(`<bk-input-file accept="image/*" multiple></bk-input-file>`)) as BkInputFile;
    const named = pasteEvent([file("a.png", "image/png")]);
    el.shadowRoot!.querySelector("button.browse")!.dispatchEvent(named);
    expect(named.defaultPrevented).toBe(true);
    const nameless = pasteEvent([new File([new Uint8Array(4)], "", { type: "image/png" })]);
    el.shadowRoot!.querySelector("button.browse")!.dispatchEvent(nameless);
    expect(el.files.map((f) => f.name)).toEqual(["a.png", "pasted.png"]);
  });

  it("paste=page: a paste anywhere adds the files; a paste with text into a text box stays there", async () => {
    const host = await mount(`<div><bk-input-file paste="page" accept="image/*" multiple></bk-input-file><textarea></textarea></div>`);
    const el = host.querySelector("bk-input-file")!;
    const box = host.querySelector("textarea")!;
    document.body.dispatchEvent(pasteEvent([file("a.png", "image/png")]));
    expect(el.files.map((f) => f.name)).toEqual(["a.png"]);
    const withText = pasteEvent([file("b.png", "image/png")], "some text");
    box.dispatchEvent(withText);
    expect(withText.defaultPrevented).toBe(false);
    box.dispatchEvent(pasteEvent([file("c.png", "image/png")]));
    expect(el.files.map((f) => f.name)).toEqual(["a.png", "c.png"]);
  });

  it("paste=focus (default) ignores a paste elsewhere on the page", async () => {
    const el = (await mount(`<bk-input-file multiple></bk-input-file>`)) as BkInputFile;
    document.body.dispatchEvent(pasteEvent([file("a.png", "image/png")]));
    expect(el.files).toEqual([]);
  });

  it("max-files takes only the free places, announces the rest and shows the count", async () => {
    const el = (await mount(`<bk-input-file multiple max-files="3"></bk-input-file>`)) as BkInputFile;
    expect(el.addFiles([file("a.txt"), file("b.txt")]).length).toBe(2);
    expect(el.addFiles([file("c.txt"), file("d.txt"), file("e.txt")]).map((f) => f.name)).toEqual(["c.txt"]);
    await el.updateComplete;
    expect(el.files.map((f) => f.name)).toEqual(["a.txt", "b.txt", "c.txt"]);
    expect(el.shadowRoot!.querySelector("[aria-live]")!.textContent).toBe("Cannot add 2 files. Remove files to add them.");
    expect(el.shadowRoot!.querySelector(".footer")!.textContent).toContain("3 of 3 files");
  });

  it("the footer removes all files and moves the focus to the browse button", async () => {
    const el = (await mount(`<bk-input-file multiple></bk-input-file>`)) as BkInputFile;
    el.addFiles([file("a.txt"), file("b.txt")]);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".footer")!.textContent).toContain("2 files");
    let changes = 0;
    el.addEventListener("change", () => changes++);
    el.shadowRoot!.querySelector<HTMLElement>("bk-button.remove-all")!.click();
    await el.updateComplete;
    await el.updateComplete;
    expect(el.files).toEqual([]);
    expect(changes).toBe(1);
    expect(el.shadowRoot!.querySelector(".footer")).toBeNull();
    expect(el.shadowRoot!.activeElement?.classList.contains("browse")).toBe(true);
  });

  it("without multiple there is no footer", async () => {
    const el = (await mount(`<bk-input-file></bk-input-file>`)) as BkInputFile;
    el.addFiles([file("a.txt")]);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".footer")).toBeNull();
  });

  it("replaceFile puts the new file in the place of the old one", async () => {
    const el = (await mount(`<bk-input-file multiple></bk-input-file>`)) as BkInputFile;
    const [a] = el.addFiles([file("a.png", "image/png"), file("b.png", "image/png")]);
    let changes = 0;
    el.addEventListener("change", () => changes++);
    el.replaceFile(a, file("a-cropped.png", "image/png"));
    expect(el.files.map((f) => f.name)).toEqual(["a-cropped.png", "b.png"]);
    expect(changes).toBe(1);
  });

  it("the actions slot shows after the browse button; a click on it does not open the file dialog", async () => {
    const el = (await mount(`<bk-input-file multiple><button slot="actions" type="button">From gallery</button></bk-input-file>`)) as BkInputFile;
    await el.updateComplete;
    const slot = el.shadowRoot!.querySelector<HTMLSlotElement>("slot[name=actions]")!;
    expect(slot.assignedElements().length).toBe(1);
    let opened = 0;
    el.shadowRoot!.querySelector<HTMLInputElement>("input[type=file]")!.addEventListener("click", (e) => { e.preventDefault(); opened++; });
    el.querySelector("button")!.click();
    expect(opened).toBe(0);
  });

  it("preview: the zone shows the slotted preview in place of the icon, and no list, tiles or footer", async () => {
    const el = (await mount(`<bk-input-file label="Image" accept="image/*" variant="tiles" multiple>
      <button slot="actions" type="button">From gallery</button><img slot="preview" alt="Preview"></bk-input-file>`)) as BkInputFile;
    el.addFiles([file("a.png", "image/png")]);
    await el.updateComplete;
    const root = el.shadowRoot!;
    const zone = root.querySelector(".zone")!;
    expect(zone.classList.contains("has-preview")).toBe(true);
    expect(zone.querySelector(":scope > bk-icon")).toBeNull();
    expect(root.querySelector<HTMLElement>(".preview")!.hidden).toBe(false);
    expect(root.querySelector(".files, .tiles, .footer")).toBeNull();
    expect(root.querySelector("#control")).not.toBeNull();
    expect(root.querySelector<HTMLSlotElement>("slot[name=actions]")!.assignedElements().length).toBe(1);
  });

  it("preview: drop and browse still set files and fire change; a click on the preview does not open the dialog", async () => {
    const el = (await mount(`<bk-input-file accept="image/*"><img slot="preview" alt="Preview"></bk-input-file>`)) as BkInputFile;
    let changes = 0;
    el.addEventListener("change", () => changes++);
    const zone = el.shadowRoot!.querySelector(".zone")!;
    zone.dispatchEvent(dropEvent("dragenter", [file("a.png", "image/png")]));
    await el.updateComplete;
    expect(zone.classList.contains("dragging")).toBe(true);
    zone.dispatchEvent(dropEvent("drop", [file("a.png", "image/png")]));
    await el.updateComplete;
    expect(el.files.map((f) => f.name)).toEqual(["a.png"]);
    const input = el.shadowRoot!.querySelector<HTMLInputElement>("input[type=file]")!;
    let opened = 0;
    input.addEventListener("click", (e) => { e.preventDefault(); opened++; });
    el.querySelector("img")!.click();
    expect(opened).toBe(0);
    // The browse button: a choice in the file dialog replaces the file without multiple.
    el.shadowRoot!.querySelector<HTMLButtonElement>(".browse")!.click();
    expect(opened).toBe(1);
    const dt = new DataTransfer();
    dt.items.add(file("b.png", "image/png"));
    input.files = dt.files;
    input.dispatchEvent(new Event("change"));
    await el.updateComplete;
    expect(el.files.map((f) => f.name)).toEqual(["b.png"]);
    expect(changes).toBe(2);
    expect(el.shadowRoot!.querySelector(".files")).toBeNull();
  });

  it("preview: removing the preview shows the icon and the prompt again", async () => {
    const el = (await mount(`<bk-input-file><img slot="preview" alt="Preview"></bk-input-file>`)) as BkInputFile;
    el.addFiles([file("a.txt")]);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".zone > bk-icon")).toBeNull();
    el.querySelector("img")!.remove();
    el.files = [];
    await settle();
    await el.updateComplete;
    const zone = el.shadowRoot!.querySelector(".zone")!;
    expect(zone.classList.contains("has-preview")).toBe(false);
    expect(zone.querySelector(":scope > bk-icon")).not.toBeNull();
    expect(el.shadowRoot!.querySelector<HTMLElement>(".preview")!.hidden).toBe(true);
    expect(el.shadowRoot!.querySelector(".prompt")!.textContent).toContain("Drop a file here or");
  });

  it("tiles: the files show as tiles in place of the zone; the add tile is the labelled control", async () => {
    const el = (await mount(`<bk-input-file label="Images" variant="tiles" accept="image/*" multiple></bk-input-file>`)) as BkInputFile;
    expect(el.shadowRoot!.querySelector(".zone")).not.toBeNull();
    el.addFiles([file("a.png", "image/png"), file("b.png", "image/png")]);
    await el.updateComplete;
    const root = el.shadowRoot!;
    expect(root.querySelector(".zone")).toBeNull();
    expect(root.querySelectorAll(".tile").length).toBe(2);
    expect(root.querySelector(".files")).toBeNull();
    const add = root.querySelector<HTMLButtonElement>("button.add")!;
    expect(add.id).toBe("control");
    expect(add.getAttribute("aria-labelledby")).toBe("label control");
    expect(add.textContent!.trim()).toBe("Add");
    expect(root.querySelector(".footer")!.textContent).toContain("2 files");
    expect(root.querySelector(".tiles")!.contains(root.querySelector("slot[name=actions]"))).toBe(true);
  });

  it("tiles: a drop on the tiles adds files; a full set hides the add tile and the actions, and the focus goes to a remove button", async () => {
    const el = (await mount(`<bk-input-file variant="tiles" multiple max-files="2"><button slot="actions" type="button">Gallery</button></bk-input-file>`)) as BkInputFile;
    el.addFiles([file("a.txt")]);
    await el.updateComplete;
    const tiles = el.shadowRoot!.querySelector(".tiles")!;
    tiles.dispatchEvent(dropEvent("drop", [file("b.txt"), file("c.txt")]));
    await el.updateComplete;
    expect(el.files.map((f) => f.name)).toEqual(["a.txt", "b.txt"]);
    expect(el.shadowRoot!.querySelector<HTMLButtonElement>("button.add")!.hidden).toBe(true);
    expect(el.shadowRoot!.querySelector<HTMLSlotElement>("slot[name=actions]")!.hidden).toBe(true);
    el.focus();
    expect(el.shadowRoot!.activeElement?.classList.contains("tile-remove")).toBe(true);
  });

  it("tiles without multiple: the add tile replaces the file", async () => {
    const el = (await mount(`<bk-input-file variant="tiles"></bk-input-file>`)) as BkInputFile;
    el.addFiles([file("a.png", "image/png")]);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("button.add")!.textContent!.trim()).toBe("Replace");
    expect(el.shadowRoot!.querySelector(".footer")).toBeNull();
  });

  it("sortable: each tile shows its position; the keyboard moves a tile and the field fires change with the new order", async () => {
    const el = (await mount(`<bk-input-file variant="tiles" multiple sortable></bk-input-file>`)) as BkInputFile;
    el.addFiles([file("a.txt"), file("b.txt"), file("c.txt")]);
    await el.updateComplete;
    await settle();
    const handles = () => [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>("button.position")];
    expect(handles().map((h) => h.textContent)).toEqual(["1", "2", "3"]);
    expect(handles()[0].getAttribute("aria-label")).toBe("1: Move a.txt");
    let changes = 0;
    let leaked = 0;
    el.addEventListener("change", () => changes++);
    el.addEventListener("reorder", () => leaked++);
    const press = async (k: string) => {
      handles()[0].dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true }));
      await settle();
    };
    handles()[0].focus();
    await press(" ");
    await press("ArrowRight");
    await press(" ");
    await el.updateComplete;
    expect(el.files.map((f) => f.name)).toEqual(["b.txt", "a.txt", "c.txt"]);
    expect(changes).toBe(1);
    expect(leaked).toBe(0);
    expect(handles().map((h) => h.textContent)).toEqual(["1", "2", "3"]);
  });

  it("disabled: no files added, button disabled", async () => {
    const el = (await mount(`<bk-input-file disabled></bk-input-file>`)) as BkInputFile;
    el.shadowRoot!.querySelector(".zone")!.dispatchEvent(dropEvent("drop", [file("a.txt")]));
    expect(el.files).toEqual([]);
    expect(el.shadowRoot!.querySelector<HTMLButtonElement>("button.browse")!.disabled).toBe(true);
  });

  it("size sets padding, text and icon size of the zone (md by default, reflected when set)", async () => {
    const el = (await mount(`<bk-input-file></bk-input-file>`)) as BkInputFile;
    expect([el.size, el.hasAttribute("size")]).toEqual(["md", false]);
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
    const el = (await mount(`<bk-input-file lang="de"></bk-input-file>`)) as BkInputFile;
    expect(el.shadowRoot!.querySelector("button.browse")!.textContent).toBe("auswählen");
  });

  it("max-size keeps a larger file in the list and reports it with the formatted limit; removing it clears the error", async () => {
    const el = await mount(`<bk-input-file label="Files" multiple max-size="1000000"></bk-input-file>`) as BkInputFile;
    const big = file("big.bin", "", 2_500_000);
    el.addFiles([file("small.txt", "text/plain", 100), big]);
    await el.updateComplete;
    expect(el.validity.rangeOverflow).toBe(true);
    expect(el.validationMessage).toBe("big.bin is larger than 1 MB.");
    await settle();
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("[part=error]")?.textContent).toContain("1 MB");
    el.removeFile(big);
    await el.updateComplete;
    expect(el.validity.valid).toBe(true);
  });

  it("setFileState shows progress with a percentage, done, and failed with a retry that fires retry; the row keeps its look", async () => {
    const el = await mount(`<bk-input-file label="Files" multiple></bk-input-file>`) as BkInputFile;
    const a = file("a.txt", "text/plain", 1000);
    const b = file("b.txt", "text/plain");
    el.addFiles([a, b]);
    await el.updateComplete;
    const [ra, rb] = [...el.shadowRoot!.querySelectorAll<HTMLElement>(".file")];
    const height = ra.getBoundingClientRect().height;
    el.setFileState(a, { state: "uploading", progress: 0.4 });
    el.setFileState(b, { state: "failed", error: "Offline" });
    await el.updateComplete;
    expect(ra.querySelector(".meta")!.textContent).toBe("40% · 1 kB");
    expect(ra.querySelector("bk-progress")!.getAttribute("label")).toBe("Uploading…: a.txt");
    expect(ra.getBoundingClientRect().height).toBe(height);
    expect(rb.classList.contains("failed")).toBe(true);
    expect(rb.querySelector(".meta")!.textContent).toBe("Offline");
    let retried: File | undefined;
    el.addEventListener("retry", (e) => (retried = (e as CustomEvent<{ file: File }>).detail.file));
    rb.querySelector<HTMLElement>("bk-button.retry")!.click();
    expect(retried).toBe(b);
    el.setFileState(a, { state: "done" });
    await el.updateComplete;
    expect(ra.querySelector("bk-progress")).toBeNull();
    expect(ra.querySelector(".meta")!.textContent).toBe("1 kB");
  });

  it("an image shows a thumbnail that fires select; the field releases its URL when the file leaves", async () => {
    const png = await new Promise<Blob>((ok) => { const c = document.createElement("canvas"); c.width = c.height = 4; c.toBlob((x) => ok(x!), "image/png"); });
    const img = new File([png], "photo.png", { type: "image/png" });
    const revoked: string[] = [];
    const revoke = URL.revokeObjectURL;
    URL.revokeObjectURL = (u: string) => { revoked.push(u); revoke(u); };
    try {
      const el = await mount(`<bk-input-file label="Files" multiple></bk-input-file>`) as BkInputFile;
      el.addFiles([img, file("notes.txt", "text/plain")]);
      await el.updateComplete;
      const thumb = el.shadowRoot!.querySelector<HTMLButtonElement>(".file button.thumb")!;
      expect(thumb.getAttribute("aria-label")).toBe("View photo.png");
      const url = thumb.querySelector("img")!.src;
      expect(url.startsWith("blob:")).toBe(true);
      expect(el.shadowRoot!.querySelectorAll(".file button.thumb").length).toBe(1);
      let selected: File | undefined;
      el.addEventListener("select", (e) => (selected = (e as CustomEvent<{ file: File }>).detail.file));
      thumb.click();
      expect(selected).toBe(img);
      el.removeFile(img);
      await el.updateComplete;
      expect(revoked).toContain(url);
    } finally {
      URL.revokeObjectURL = revoke;
    }
  });
});
