import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-chip.js";
import "./bk-cluster.js";
import { contrast, over, parseColor, type Rgba } from "../internal/color/oklch.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  for (const el of host.querySelectorAll("*")) await (el as unknown as { updateComplete?: Promise<boolean> }).updateComplete;
  return host;
}
const base = (el: Element) => getComputedStyle(el.shadowRoot!.querySelector("[part=base]")!);

describe("bk-chip border", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("--bk-chip-border colours the border of every variant", async () => {
    const host = await mount(`<bk-chip id="a">a</bk-chip><bk-chip id="b" style="--bk-chip-border: rgb(1, 2, 3)">b</bk-chip><bk-chip id="c" variant="outline" style="--bk-chip-border: rgb(1, 2, 3)">c</bk-chip>`);
    const chip = (id: string) => host.querySelector(`#${id}`)!;
    expect(base(chip("a")).borderTopColor).toBe("rgba(0, 0, 0, 0)");
    expect(base(chip("b")).borderTopColor).toBe("rgb(1, 2, 3)");
    expect(base(chip("c")).borderTopColor).toBe("rgb(1, 2, 3)");
  });
});

describe("bk-chip font", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("--bk-chip-font-family sets the font of the text and the count; without it the chip uses --bk-font", async () => {
    const host = await mount(`<bk-chip id="a" style="--bk-font: serif">a</bk-chip><bk-chip id="b" count="3" style="--bk-chip-font-family: monospace">#12</bk-chip>`);
    expect(base(host.querySelector("#a")!).fontFamily).toBe("serif");
    const b = host.querySelector("#b")!;
    expect(base(b).fontFamily).toBe("monospace");
    expect(getComputedStyle(b.shadowRoot!.querySelector(".count")!).fontFamily).toBe("monospace");
  });
});

describe("bk-chip overflow", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("keeps descenders whole, at the height of a chip without them", async () => {
    const host = await mount(`<bk-chip size="sm">Working</bk-chip><bk-chip size="sm">Done</bk-chip>`);
    const [working, done] = host.querySelectorAll("bk-chip");
    const label = working.shadowRoot!.querySelector<HTMLElement>(".label")!;
    expect(label.scrollHeight).toBeLessThanOrEqual(label.clientHeight);
    const height = (chip: Element) => chip.shadowRoot!.querySelector("[part=base]")!.getBoundingClientRect().height;
    expect(height(working)).toBe(height(done));
    expect(height(working)).toBe(parseFloat(base(working).height));
  });

  it("gets narrower than its text and ends in an ellipsis; in a nowrap cluster the rest keeps its width", async () => {
    const host = await mount(`<div style="width: 160px"><bk-cluster nowrap>
      <bk-chip overflow="ellipsis">A model with a very long name that does not fit</bk-chip><span class="rest" style="white-space: nowrap">12k tokens</span></bk-cluster></div>`);
    await new Promise((r) => requestAnimationFrame(r));
    const chip = host.querySelector("bk-chip")!;
    const label = chip.shadowRoot!.querySelector<HTMLElement>(".label")!;
    const rest = host.querySelector<HTMLElement>(".rest")!;
    const box = host.firstElementChild!.getBoundingClientRect();
    expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
    expect(chip.shadowRoot!.querySelector("[part=base]")!.getBoundingClientRect().right).toBeLessThanOrEqual(chip.getBoundingClientRect().right + 0.5);
    expect(rest.getBoundingClientRect().right).toBeLessThanOrEqual(box.right + 0.5);
    expect(rest.scrollWidth).toBeLessThanOrEqual(rest.clientWidth);
  });
});

describe("bk-chip remove", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("has no opacity and a hit area of at least --bk-target-min", async () => {
    const host = await mount(`<bk-chip removable size="sm">Tag</bk-chip>`);
    const remove = host.querySelector("bk-chip")!.shadowRoot!.querySelector<HTMLElement>("[part=remove]")!;
    expect(getComputedStyle(remove).opacity).toBe("1");
    const hit = getComputedStyle(remove, "::before");
    expect(parseFloat(hit.width)).toBeGreaterThanOrEqual(24);
    expect(parseFloat(hit.height)).toBeGreaterThanOrEqual(24);
  });
});

describe("bk-chip href", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("renders a real link with target, rel and download", async () => {
    const host = await mount(`<bk-chip href="https://example.com/spec" target="_blank">Spec</bk-chip><bk-chip href="/f.pdf" download="f.pdf">File</bk-chip><bk-chip>Plain</bk-chip>`);
    const [a, b, c] = [...host.querySelectorAll("bk-chip")].map((el) => el.shadowRoot!.querySelector<HTMLAnchorElement>("a"));
    expect(a?.getAttribute("href")).toBe("https://example.com/spec");
    expect(a?.rel).toBe("noopener noreferrer");
    expect(a?.textContent).toContain("opens in a new tab");
    expect(b?.hasAttribute("download")).toBe(true);
    expect(b?.textContent).not.toContain("new tab");
    expect(c).toBeNull();
  });

  it("is a Tab stop with the focus ring on the chip, and a removable one has two stops", async () => {
    const host = await mount(`<bk-chip href="#x" removable>Spec</bk-chip>`);
    const chip = host.querySelector("bk-chip")!;
    const a = chip.shadowRoot!.querySelector<HTMLAnchorElement>("a")!;
    const btn = chip.shadowRoot!.querySelector<HTMLButtonElement>("button")!;
    expect(btn.tabIndex).toBe(0);
    a.focus();
    expect(chip.shadowRoot!.activeElement).toBe(a);
  });

  it("the link covers the whole chip", async () => {
    const host = await mount(`<bk-chip href="#x" icon="description">Spec</bk-chip>`);
    const chip = host.querySelector("bk-chip")!;
    const box = chip.shadowRoot!.querySelector("[part=base]")!.getBoundingClientRect();
    const after = getComputedStyle(chip.shadowRoot!.querySelector("a")!, "::after");
    expect(after.position).toBe("absolute");
    expect(parseFloat(after.width)).toBeGreaterThanOrEqual(box.width - 1);
  });
});

describe("bk-chip hue", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("hue maps to the --bk-hue-N tokens and wins over tone", async () => {
    const host = await mount(`<bk-chip id="a" hue="3">a</bk-chip><bk-chip id="b" hue="3" tone="danger">b</bk-chip><bk-chip id="c" tone="danger">c</bk-chip>`);
    const probe = document.createElement("i");
    host.append(probe);
    const colour = (prop: string, token: string) => { probe.style.cssText = `${prop}: var(${token})`; return getComputedStyle(probe)[prop as "color"]; };
    const el = (id: string) => host.querySelector<HTMLElement>(`#${id}`)!;
    const hued = base(el("a"));
    expect(hued.backgroundColor).toBe(colour("background-color", "--bk-hue-3-soft"));
    expect(base(el("b")).backgroundColor).toBe(hued.backgroundColor);
    expect(base(el("c")).backgroundColor).not.toBe(hued.backgroundColor);
  });
});

describe("bk-chip copy", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });
  type Chip = HTMLElement & { updateComplete: Promise<boolean> };
  const button = (el: Element) => el.shadowRoot!.querySelector<HTMLButtonElement>("[part=copy]")!;
  const live = (el: Element) => el.shadowRoot!.querySelector("[aria-live]")!.textContent;

  it("copies the text of the chip, is a button named Copy {label} and announces Copied", async () => {
    const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    const host = await mount(`<bk-chip copy count="12">Bracket</bk-chip>`);
    const el = host.querySelector("bk-chip") as Chip;
    expect(button(el).getAttribute("aria-label")).toBe("Copy Bracket 12");
    expect(el.shadowRoot!.querySelector(".count")!.textContent).toBe("12");
    button(el).click();
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    expect(write).toHaveBeenCalledWith("Bracket");
    expect(live(el)).toBe("Copied");
    expect(el.shadowRoot!.querySelector("bk-icon")!.getAttribute("name")).toBe("check");
  });

  it("a copy-label without the visible text gets the text after it (WCAG 2.5.3)", async () => {
    const host = await mount(`<bk-chip copy copy-label="Copy the page ID">ID 42</bk-chip><bk-chip copy copy-label="Copy ID 42 now">ID 42</bk-chip>`);
    const [a, b] = [...host.querySelectorAll("bk-chip")] as Chip[];
    expect(button(a).getAttribute("aria-label")).toBe("Copy the page ID: ID 42");
    expect(button(b).getAttribute("aria-label")).toBe("Copy ID 42 now");
  });

  it("the name ignores comments in the text, such as the markers of a Lit template", async () => {
    const host = await mount(`<bk-chip copy>ID <!--?lit$1$-->42</bk-chip>`);
    expect(button(host.querySelector("bk-chip")!).getAttribute("aria-label")).toBe("Copy ID 42");
  });

  it("copies copy-text instead of the label", async () => {
    const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    const host = await mount(`<bk-chip copy copy-text="#benchy">Bracket</bk-chip>`);
    button(host.firstElementChild!).click();
    await new Promise((r) => setTimeout(r, 0));
    expect(write).toHaveBeenCalledWith("#benchy");
  });

  it("opens the dialog of the copy by hand when the copy fails", async () => {
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
    vi.spyOn(document, "execCommand").mockReturnValue(false);
    const host = await mount(`<bk-chip copy copy-text="#benchy">Bracket</bk-chip>`);
    const el = host.firstElementChild as Chip & { copyToClipboard(): Promise<boolean> };
    expect(await el.copyToClipboard()).toBe(false);
    await vi.waitFor(() => expect(document.querySelector("bk-dialog bk-input-text")).not.toBeNull());
    expect(document.querySelector<HTMLInputElement>("bk-dialog bk-input-text")!.value).toBe("#benchy");
  });

  it("falls back to execCommand and reports a failure", async () => {
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
    const exec = vi.spyOn(document, "execCommand").mockReturnValue(true);
    const host = await mount(`<bk-chip copy>Bracket</bk-chip>`);
    const el = host.firstElementChild as Chip & { copyToClipboard(): Promise<boolean> };
    expect(await el.copyToClipboard()).toBe(true);
    expect(exec).toHaveBeenCalledWith("copy");
    exec.mockReturnValue(false);
    const seen: Error[] = [];
    host.addEventListener("copyfailed", (e) => {
      e.preventDefault();
      seen.push((e as CustomEvent<{ error: Error }>).detail.error);
    });
    expect(await el.copyToClipboard()).toBe(false);
    await el.updateComplete;
    expect(seen).toHaveLength(1);
    expect(live(el)).toBe("Cannot copy.");
  });

  it("Enter and Space activate the button", async () => {
    const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    const host = await mount(`<bk-chip copy>Bracket</bk-chip>`);
    const b = button(host.firstElementChild!);
    expect(b.localName).toBe("button");
    b.focus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    await new Promise((r) => setTimeout(r, 0));
    expect(write).toHaveBeenCalledTimes(2);
  });

  it("variant dashed draws a dashed border", async () => {
    const host = await mount(`<bk-chip variant="dashed">Spool holder</bk-chip>`);
    expect(base(host.firstElementChild!).borderTopStyle).toBe("dashed");
  });

  it("says the name and the confirmation in German", async () => {
    vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    const host = await mount(`<bk-chip copy lang="de">Bracket</bk-chip>`);
    const el = host.firstElementChild as Chip;
    expect(button(el).getAttribute("aria-label")).toBe("Bracket kopieren");
    button(el).click();
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    expect(live(el)).toBe("Kopiert");
  });
});

describe("bk-chip copy a11y", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    document.documentElement.removeAttribute("data-theme");
    document.body.style.background = "";
    document.documentElement.lang = "en";
  });

  it("the name holds the visible text, in English and German", async () => {
    for (const [lang, name] of [["en", "Copy PLA 12"], ["de", "PLA 12 kopieren"]]) {
      document.documentElement.lang = lang;
      const host = await mount(`<bk-chip copy count="12">PLA</bk-chip>`);
      const el = host.firstElementChild!;
      await (el as unknown as { updateComplete: Promise<boolean> }).updateComplete;
      const label = el.shadowRoot!.querySelector("[part=copy]")!.getAttribute("aria-label")!;
      expect(label).toBe(name);
      expect(label).toContain("PLA 12");
      host.remove();
    }
  });

  it.each(["light", "dark"])("the text and the count keep 4.5:1 in %s", async (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    document.body.style.background = "var(--bk-surface)";
    const host = await mount(`<bk-chip copy count="12">PLA</bk-chip><bk-chip copy variant="dashed" count="3" tone="accent">PLA</bk-chip>`);
    for (const el of host.querySelectorAll("bk-chip")) {
      const chip = el.shadowRoot!.querySelector<HTMLElement>("[part=base]")!;
      for (const node of [el.shadowRoot!.querySelector<HTMLElement>(".label")!, el.shadowRoot!.querySelector<HTMLElement>(".count")!]) {
        const cs = getComputedStyle(node);
        let fg = parseColor(cs.color)!;
        if (fg[3] < 1) fg = [...fg.slice(0, 3), fg[3] * Number(cs.opacity)] as Rgba;
        else if (Number(cs.opacity) < 1) fg = [...fg.slice(0, 3), Number(cs.opacity)] as Rgba;
        let bg = parseColor(getComputedStyle(chip).backgroundColor)!;
        if (bg[3] < 1) bg = over(bg, parseColor(getComputedStyle(document.body).backgroundColor)!);
        expect(contrast(over(fg, bg), bg)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

describe("bk-chip variant text", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    document.documentElement.removeAttribute("data-theme");
    document.body.style.background = "";
  });
  const tones = ["neutral", "accent", "success", "warning", "danger", "attention", "info"];

  it("has no fill, no border and no inline padding", async () => {
    const host = await mount(`<bk-chip variant="text" tone="success" selected>Online</bk-chip>`);
    const cs = base(host.firstElementChild!);
    expect(cs.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(cs.borderTopColor).toBe("rgba(0, 0, 0, 0)");
    expect(cs.paddingLeft).toBe("0px");
    expect(cs.paddingRight).toBe("0px");
  });

  it("--bk-chip-text-padding-inline sets the padding", async () => {
    const host = await mount(`<bk-chip variant="text" style="--bk-chip-text-padding-inline: 7px">Online</bk-chip>`);
    expect(base(host.firstElementChild!).paddingLeft).toBe("7px");
  });

  it.each(["light", "dark"])("the text of every tone keeps 4.5:1 on the page in %s", async (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    document.body.style.background = "var(--bk-bg)";
    const host = await mount(tones.map((t) => `<bk-chip variant="text" tone="${t}" dot>${t}</bk-chip>`).join(""));
    const bg = parseColor(getComputedStyle(document.body).backgroundColor)!;
    for (const el of host.querySelectorAll("bk-chip")) {
      const fg = parseColor(getComputedStyle(el.shadowRoot!.querySelector(".label")!).color)!;
      expect(contrast(over(fg, bg), bg), el.getAttribute("tone")!).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("a copy chip and a link chip have a hit area of at least --bk-target-min, and keep the focus ring", async () => {
    const host = await mount(`<bk-chip variant="text" size="sm" copy>Tag</bk-chip><bk-chip variant="text" size="sm" href="#x">Tag</bk-chip>`);
    for (const el of host.querySelectorAll("bk-chip")) {
      const hit = getComputedStyle(el.shadowRoot!.querySelector(".link")!, "::after");
      expect(parseFloat(hit.height)).toBeGreaterThanOrEqual(24);
      expect(parseFloat(hit.width)).toBeGreaterThanOrEqual(24);
    }
    const copy = host.querySelector("bk-chip")!.shadowRoot!.querySelector<HTMLElement>("[part=copy]")!;
    await userEvent.tab();
    expect(host.querySelector("bk-chip")!.shadowRoot!.activeElement).toBe(copy);
    expect(getComputedStyle(copy.closest(".chip")!).outlineStyle).not.toBe("none");
  });
});

describe("bk-chip end slot", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });

  it("uses no space when empty and sits after the text and the count", async () => {
    const host = await mount(`<bk-chip count="4">Tag</bk-chip><bk-chip count="4">Tag<b slot="end">#1</b></bk-chip>`);
    await new Promise((r) => requestAnimationFrame(r));
    const [empty, filled] = [...host.querySelectorAll("bk-chip")];
    await (filled as unknown as { updateComplete: Promise<boolean> }).updateComplete;
    const end = (el: Element) => el.shadowRoot!.querySelector<HTMLElement>("[part=end]")!;
    expect(getComputedStyle(end(empty)).display).toBe("none");
    expect(getComputedStyle(end(filled)).display).not.toBe("none");
    const count = filled.shadowRoot!.querySelector(".count")!.getBoundingClientRect();
    expect(end(filled).getBoundingClientRect().left).toBeGreaterThanOrEqual(count.right);
    expect(filled.querySelector("b")!.getBoundingClientRect().width).toBeGreaterThan(0);
  });

  it("a copy chip names the end text after the count and copies only the text", async () => {
    const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    const host = await mount(`<bk-chip copy count="12">Bracket<b slot="end">#3</b></bk-chip>`);
    const el = host.firstElementChild!;
    const btn = el.shadowRoot!.querySelector<HTMLButtonElement>("[part=copy]")!;
    expect(btn.getAttribute("aria-label")).toBe("Copy Bracket 12 #3");
    btn.click();
    await new Promise((r) => setTimeout(r, 0));
    expect(write).toHaveBeenCalledWith("Bracket");
  });
});

describe("bk-chip removed", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.lang = "en";
    document.body.style.background = "";
  });
  const part = (el: Element, name: string) => el.shadowRoot!.querySelector<HTMLElement>(name)!;

  it("strikes the text through and says Removed to a screen reader, in English and German", async () => {
    for (const [lang, text] of [["en", "Removed"], ["de", "Entfernt"]]) {
      document.documentElement.lang = lang;
      const host = await mount(`<bk-chip removed variant="dashed">Tag</bk-chip>`);
      const el = host.firstElementChild!;
      expect(getComputedStyle(part(el, ".label")).textDecorationLine).toBe("line-through");
      expect(part(el, ".sr-only").textContent).toBe(text);
      host.remove();
    }
    const host = await mount(`<bk-chip>Tag</bk-chip>`);
    expect(getComputedStyle(part(host.firstElementChild!, ".label")).textDecorationLine).toBe("none");
  });

  it("--bk-chip-removed-decoration changes the decoration", async () => {
    const host = await mount(`<bk-chip removed style="--bk-chip-removed-decoration: underline">Tag</bk-chip>`);
    expect(getComputedStyle(part(host.firstElementChild!, ".label")).textDecorationLine).toBe("underline");
  });

  it("the restore button has its own icon and name and fires restore, not remove", async () => {
    const host = await mount(`<bk-chip removable removed>Tag</bk-chip>`);
    const el = host.firstElementChild!;
    const button = part(el, "[part=remove]");
    expect(button.getAttribute("aria-label")).toBe("Restore Tag");
    expect(button.querySelector("bk-icon")!.getAttribute("name")).toBe("undo");
    const seen: string[] = [];
    host.addEventListener("restore", (e) => seen.push(e.type + (e.bubbles && e.composed ? "!" : "")));
    host.addEventListener("remove", (e) => seen.push(e.type));
    button.click();
    expect(seen).toEqual(["restore!"]);
    (el as unknown as { removed: boolean }).removed = false;
    await (el as unknown as { updateComplete: Promise<boolean> }).updateComplete;
    expect(part(el, "[part=remove]").getAttribute("aria-label")).toBe("Remove Tag");
  });

  it("Backspace and Delete in a group restore a removed chip and remove a kept one", async () => {
    await import("./bk-chip-group.js");
    const host = await mount(`<bk-chip-group label="Tags"><bk-chip removable>A</bk-chip><bk-chip removable removed>B</bk-chip></bk-chip-group>`);
    const [a, b] = [...host.querySelectorAll("bk-chip")];
    const seen: string[] = [];
    host.addEventListener("restore", (e) => seen.push("restore " + (e.target as HTMLElement).textContent));
    host.addEventListener("remove", (e) => seen.push("remove " + (e.target as HTMLElement).textContent));
    b.focus();
    await userEvent.keyboard("{Backspace}");
    a.focus();
    await userEvent.keyboard("{Delete}");
    expect(seen).toEqual(["restore B", "remove A"]);
  });

  it.each(["light", "dark"])("the text keeps 4.5:1 in %s, in every variant", async (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    document.body.style.background = "var(--bk-surface)";
    const host = await mount(["soft", "solid", "outline", "dashed", "text"].map((v) => `<bk-chip removed variant="${v}" tone="success">Tag</bk-chip>`).join(""));
    for (const el of host.querySelectorAll("bk-chip")) {
      const cs = getComputedStyle(part(el, ".label"));
      const fg = parseColor(cs.color)!;
      let bg = parseColor(getComputedStyle(part(el, "[part=base]")).backgroundColor)!;
      if (bg[3] < 1) bg = over(bg, parseColor(getComputedStyle(document.body).backgroundColor)!);
      expect(contrast(over(fg, bg), bg)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("bk-chip text tokens", () => {
  it("transforms and spaces the text only with the tokens", async () => {
    const host = await mount(`<bk-chip>Draft</bk-chip><bk-chip style="--bk-chip-transform: uppercase; --bk-chip-tracking: 0.1em">Draft</bk-chip>`);
    const [plain, set] = [...host.querySelectorAll("bk-chip")].map(base);
    expect(plain.textTransform).toBe("none");
    expect(plain.letterSpacing).toMatch(/^(normal|0px)$/);
    expect(set.textTransform).toBe("uppercase");
    expect(parseFloat(set.letterSpacing)).toBeGreaterThan(0);
  });

  it("a token of the size changes only the chips of that size", async () => {
    const host = await mount(`<div style="--bk-chip-transform-sm: uppercase; --bk-chip-tracking-sm: 0.1em"><bk-chip size="sm">Draft</bk-chip><bk-chip>Draft</bk-chip></div>`);
    const [sm, md] = [...host.querySelectorAll("bk-chip")].map(base);
    expect(sm.textTransform).toBe("uppercase");
    expect(parseFloat(sm.letterSpacing)).toBeGreaterThan(0);
    expect(md.textTransform).toBe("none");
    expect(md.letterSpacing).toMatch(/^(normal|0px)$/);
  });
});

describe("bk-chip: the accent gradient", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("starts at the outer edge of the transparent border", async () => {
    const host = await mount(`<bk-chip variant="solid" tone="accent" style="--bk-gradient: 1; --bk-accent-2: #e8890c">New</bk-chip>`);
    const c = getComputedStyle(host.querySelector("bk-chip")!.shadowRoot!.querySelector(".chip")!);
    expect(c.backgroundImage).toContain("linear-gradient");
    expect(c.backgroundOrigin).toBe("border-box");
  });
});

describe("bk-chip inline", () => {
  it("keeps the height of the line and is on its middle", async () => {
    const host = document.createElement("div");
    host.style.cssText = "font-size: 16px; line-height: 20px; width: 400px";
    host.innerHTML = `<p style="margin: 0">Name</p><p style="margin: 0">Name <bk-chip inline size="lg">New</bk-chip></p>`;
    document.body.append(host);
    const chip = host.querySelector("bk-chip")!;
    await (chip as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    const [plain, line] = [...host.querySelectorAll("p")].map((p) => p.getBoundingClientRect());
    expect(line.height).toBeCloseTo(plain.height, 1);
    const box = chip.shadowRoot!.querySelector("[part=base]")!.getBoundingClientRect();
    expect(box.height).toBeGreaterThan(line.height);
    expect((box.top + box.bottom) / 2).toBeCloseTo((line.top + line.bottom) / 2, 0);
    host.remove();
  });
});

describe("bk-chip variant media", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    document.documentElement.removeAttribute("data-theme");
  });
  const black: Rgba = [0, 0, 0, 1];
  const white: Rgba = [1, 1, 1, 1];
  const markup = ["", "tone=\"accent\" count=\"3\"", "removed removable", "selected", "removable", "href=\"#x\"", "copy"]
    .map((attrs) => `<bk-chip variant="media" ${attrs}>Draft</bk-chip>`).join("");

  it.each(["light", "dark"])("the text keeps 4.5:1 on a black and on a white picture in %s", async (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    const host = await mount(markup);
    for (const el of host.querySelectorAll("bk-chip")) {
      const fg = parseColor(base(el).color)!;
      const fill = parseColor(base(el).backgroundColor)!;
      for (const picture of [black, white]) {
        const bg = over(fill, picture);
        expect(contrast(over(fg, bg), bg), el.outerHTML).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("has the same fill in both themes and colours the dot of a tone", async () => {
    const host = await mount(`<bk-chip variant="media" dot>a</bk-chip><bk-chip variant="media" tone="danger" dot>b</bk-chip>`);
    const [plain, danger] = [...host.querySelectorAll("bk-chip")];
    document.documentElement.setAttribute("data-theme", "light");
    const light = base(plain).backgroundColor;
    document.documentElement.setAttribute("data-theme", "dark");
    expect(base(plain).backgroundColor).toBe(light);
    const dot = (el: Element) => getComputedStyle(el.shadowRoot!.querySelector(".dot")!).backgroundColor;
    expect(dot(danger)).not.toBe(dot(plain));
  });

  it("a focused link chip has a light ring with a dark halo", async () => {
    const host = await mount(`<bk-chip variant="media" href="#x">Link</bk-chip>`);
    await userEvent.tab();
    const cs = base(host.firstElementChild!);
    expect(cs.outlineStyle).toBe("solid");
    expect(cs.outlineColor).toBe(cs.color);
    expect(cs.boxShadow).not.toBe("none");
  });
});

describe("bk-chip overflow wrap", () => {
  afterEach(() => (document.body.innerHTML = ""));
  const sentence = "A draft of many words with three pictures, ready for review on Friday";
  const rect = (el: Element, selector: string) => el.shadowRoot!.querySelector(selector)!.getBoundingClientRect();

  it.each(["sm", "md", "lg"])("breaks a sentence into lines within its container at size %s; one line keeps the height", async (size) => {
    const host = await mount(`<div style="width: 180px"><bk-chip size="${size}" overflow="wrap" removable>${sentence}</bk-chip>
      <bk-chip size="${size}" overflow="wrap">Short</bk-chip> <bk-chip size="${size}">Short</bk-chip></div>`);
    const [long, short, plain] = [...host.querySelectorAll("bk-chip")];
    expect(rect(long, ".chip").width).toBeLessThanOrEqual(180);
    expect(rect(long, ".chip").height).toBeGreaterThan(rect(plain, ".chip").height * 1.5);
    const label = long.shadowRoot!.querySelector<HTMLElement>(".label")!;
    expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth);
    expect(rect(short, ".chip").height).toBe(rect(plain, ".chip").height);
    for (const chip of [long, short]) expect(Number.isInteger(rect(chip, ".chip").height)).toBe(true);
    const range = document.createRange();
    range.selectNodeContents(short);
    expect(Number.isInteger(range.getBoundingClientRect().top - rect(short, ".chip").top)).toBe(true);
  });

  it("keeps the text of more than one line off the edges, also after a change of the width", async () => {
    const host = await mount(`<div style="width: 180px"><bk-chip overflow="wrap">${sentence}</bk-chip></div>`);
    const chip = host.querySelector("bk-chip")!;
    const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const gap = () => {
      const range = document.createRange();
      range.selectNodeContents(chip);
      return range.getBoundingClientRect().top - rect(chip, ".chip").top;
    };
    await frame();
    expect(gap()).toBeGreaterThanOrEqual(6);
    host.querySelector<HTMLElement>("div")!.style.width = "900px";
    await frame();
    expect(rect(chip, ".chip").height).toBeLessThan(30);
    chip.overflow = undefined;
    await chip.updateComplete;
    expect(chip.shadowRoot!.querySelector(".lines")).toBeNull();
  });

  it("a pill radius stops at half the height of one line", async () => {
    const host = await mount(`<div style="width: 180px"><bk-chip overflow="wrap" style="--bk-chip-radius: 999px; --bk-chip-height: 24px">${sentence}</bk-chip></div>`);
    expect(base(host.querySelector("bk-chip")!).borderTopLeftRadius).toBe("12px");
  });

  it("breaks a word that is longer than the chip", async () => {
    const host = await mount(`<div style="width: 120px"><bk-chip overflow="wrap">${"x".repeat(60)}</bk-chip></div>`);
    const chip = host.querySelector("bk-chip")!;
    expect(rect(chip, ".chip").width).toBeLessThanOrEqual(120);
    expect(rect(chip, ".label").right).toBeLessThanOrEqual(rect(chip, ".chip").right);
  });
});
