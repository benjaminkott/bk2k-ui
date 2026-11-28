import { afterEach, describe, expect, it } from "vitest";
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

describe("bk-chip truncate", () => {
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
      <bk-chip truncate>A model with a very long name that does not fit</bk-chip><span class="rest" style="white-space: nowrap">12k tokens</span></bk-cluster></div>`);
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
