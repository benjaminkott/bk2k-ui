import { afterEach, describe, expect, it } from "vitest";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-chip.js";
import "./bk-cluster.js";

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
