import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-chip.js";
import "./bk-input-tags.js";
import type { BkChip } from "./bk-chip.js";
import type { BkInputTags, InputTagsAddDetail, InputTagsRemoveDetail } from "./bk-input-tags.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkInputTags> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-input-tags")!;
  await el.updateComplete;
  return el;
}
const input = (el: BkInputTags) => el.shadowRoot!.querySelector("input")!;
const counter = (el: BkInputTags) => el.shadowRoot!.querySelector<HTMLElement>("[part=counter]")!;
const tags = (el: BkInputTags) => [...el.shadowRoot!.querySelectorAll("bk-chip")].map((c) => c.textContent!.trim());
async function type(el: BkInputTags, keys: string) {
  await userEvent.keyboard(keys);
  await el.updateComplete;
}
async function paste(el: BkInputTags, text: string) {
  const data = new DataTransfer();
  data.setData("text", text);
  const e = new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true });
  input(el).dispatchEvent(e);
  await el.updateComplete;
  return e;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-input-tags", () => {
  it("Enter and comma add the typed text; a value in the list is not added again", async () => {
    const el = await mount(`<bk-input-tags label="Tags"></bk-input-tags>`);
    const changes: string[][] = [];
    let inputs = 0;
    el.addEventListener("change", () => changes.push(el.values));
    el.addEventListener("input", () => inputs++);
    input(el).focus();
    await type(el, "design{Enter}forms,design{Enter}Design,");
    expect(el.values).toEqual(["design", "forms", "Design"]);
    expect(tags(el)).toEqual(["design", "forms", "Design"]);
    expect(input(el).value).toBe("");
    // The typed duplicate goes away and fires nothing.
    expect(changes).toEqual([["design"], ["design", "forms"], ["design", "forms", "Design"]]);
    expect(inputs).toBe(3);
  });

  it("Backspace in the empty text removes the last tag", async () => {
    const el = await mount(`<bk-input-tags label="Tags"></bk-input-tags>`);
    el.values = ["a", "b"];
    await el.updateComplete;
    input(el).focus();
    await type(el, "x{Backspace}");
    expect(el.values).toEqual(["a", "b"]);
    await type(el, "{Backspace}");
    expect(el.values).toEqual(["a"]);
  });

  it("the remove button of a chip removes its value and fires the remove event of the field", async () => {
    const el = await mount(`<bk-input-tags label="Tags"></bk-input-tags>`);
    el.values = ["a", "b"];
    await el.updateComplete;
    const removed: InputTagsRemoveDetail[] = [];
    el.addEventListener("remove", (e) => removed.push((e as CustomEvent<InputTagsRemoveDetail>).detail));
    const chip = el.shadowRoot!.querySelector("bk-chip")!;
    await chip.updateComplete;
    chip.shadowRoot!.querySelector<HTMLElement>(".remove")!.click();
    await el.updateComplete;
    expect(el.values).toEqual(["b"]);
    expect(removed).toEqual([{ value: "a", chip: undefined }]);
  });

  it("a pasted list adds one tag for each part; a text without a separator is pasted as text", async () => {
    const el = await mount(`<bk-input-tags label="To"></bk-input-tags>`);
    let changes = 0;
    el.addEventListener("change", () => changes++);
    input(el).focus();
    await type(el, "mina@example.com");
    expect((await paste(el, ", alex@example.com;\nmina@example.com\tjonas@example.com")).defaultPrevented).toBe(true);
    expect(el.values).toEqual(["mina@example.com", "alex@example.com", "jonas@example.com"]);
    expect(input(el).value).toBe("");
    expect(changes).toBe(1);
    expect((await paste(el, "one")).defaultPrevented).toBe(false);
  });

  it("add and remove are cancelable: the list stays, and the typed text stays in the field", async () => {
    const el = await mount(`<bk-input-tags label="Tags"></bk-input-tags>`);
    el.values = ["keep"];
    await el.updateComplete;
    el.addEventListener("add", (e) => {
      if (!(e as CustomEvent<InputTagsAddDetail>).detail.value.includes("@")) e.preventDefault();
    });
    el.addEventListener("remove", (e) => e.preventDefault());
    let changes = 0;
    el.addEventListener("change", () => changes++);
    input(el).focus();
    await type(el, "nope{Enter}");
    expect(el.values).toEqual(["keep"]);
    expect(input(el).value).toBe("nope");
    await paste(el, ", a@example.com, bad");
    expect(el.values).toEqual(["keep", "a@example.com"]);
    expect(input(el).value).toBe("nope, bad");
    input(el).value = "";
    input(el).dispatchEvent(new InputEvent("input", { bubbles: true, composed: true }));
    await type(el, "{Backspace}");
    expect(el.values).toEqual(["keep", "a@example.com"]);
    expect(changes).toBe(1);
  });

  it("blur adds the typed text", async () => {
    const el = await mount(`<bk-input-tags label="Tags"></bk-input-tags><button>after</button>`);
    input(el).focus();
    await type(el, "late");
    await userEvent.tab();
    await el.updateComplete;
    expect(el.values).toEqual(["late"]);
  });

  it("submits one entry for each value, resets to the first values and validates required", async () => {
    const host = document.createElement("form");
    host.innerHTML = `<bk-input-tags label="Tags" name="tags" required></bk-input-tags>`;
    document.body.append(host);
    const el = host.querySelector("bk-input-tags")!;
    await el.updateComplete;
    expect(el.checkValidity()).toBe(false);
    expect(el.validity.valueMissing).toBe(true);
    expect(el.validationMessage).toBe("Enter a value.");
    input(el).focus();
    await type(el, "a,b,");
    expect(new FormData(host).getAll("tags")).toEqual(["a", "b"]);
    expect(el.checkValidity()).toBe(true);
    host.reset();
    await el.updateComplete;
    expect(el.values).toEqual([]);
    expect(new FormData(host).getAll("tags")).toEqual([]);
  });

  it("more values than max are not valid; the field keeps them and still adds and removes tags", async () => {
    const el = await mount(`<bk-input-tags label="Tags" max="2"></bk-input-tags>`);
    el.values = ["a", "b"];
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
    input(el).focus();
    await type(el, "c{Enter}");
    expect(el.values).toEqual(["a", "b", "c"]);
    expect(el.validity.rangeOverflow).toBe(true);
    expect(el.validationMessage).toBe("Enter at most 2 values.");
    await type(el, "{Backspace}");
    expect(el.values).toEqual(["a", "b"]);
    expect(el.checkValidity()).toBe(true);
    // A new limit checks the values again, and without the attribute there is no limit.
    el.max = 1;
    await el.updateComplete;
    expect(el.validationMessage).toBe("Enter at most 1 value.");
    el.removeAttribute("max");
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
  });

  it("max and counter count the slotted chips that are not removed", async () => {
    const el = await mount(`<bk-input-tags label="Tags" max="1" counter><bk-chip>a</bk-chip><bk-chip>b</bk-chip><bk-chip removed>c</bk-chip></bk-input-tags>`);
    expect(counter(el).textContent).toBe("2 / 1");
    expect(el.validity.rangeOverflow).toBe(true);
    el.querySelector<BkChip>("bk-chip")!.removed = true;
    await expect.poll(() => counter(el).textContent).toBe("1 / 1");
    expect(el.checkValidity()).toBe(true);
  });

  it("counter shows and describes the count, warns from 90 % and announces each level once", async () => {
    const el = await mount(`<bk-input-tags label="Tags"></bk-input-tags>`);
    const list = (n: number) => Array.from({ length: n }, (_, i) => `t${i}`);
    const live = () => el.shadowRoot!.querySelector("[aria-live]")!.textContent;
    const set = async (n: number) => {
      el.values = list(n);
      await el.updateComplete;
    };
    expect(counter(el)).toBeNull();
    el.counter = true;
    await set(1);
    expect(counter(el).textContent).toBe("1");
    expect(el.shadowRoot!.querySelector("#counter")!.textContent).toBe("1 value");
    el.setAttribute("max", "10");
    await set(8);
    expect(counter(el).textContent).toBe("8 / 10");
    expect(counter(el).className).toBe("");
    expect(input(el).getAttribute("aria-describedby")).toBe("tags-text counter");
    expect(el.shadowRoot!.querySelector("#counter")!.textContent).toBe("8 of 10 values");
    const rest = getComputedStyle(counter(el)).color;
    await set(9);
    expect(counter(el).className).toBe("warn");
    expect(live()).toBe("1 value left");
    const warn = getComputedStyle(counter(el)).color;
    await set(12);
    expect(counter(el).className).toBe("limit");
    expect(counter(el).textContent).toBe("12 / 10");
    expect(live()).toBe("0 values left");
    expect(new Set([rest, warn, getComputedStyle(counter(el)).color]).size).toBe(3);
    el.removeAttribute("max");
    await el.updateComplete;
    expect(counter(el).textContent).toBe("12");
    expect(counter(el).className).toBe("");
  });

  it("the limit message and the counter are in the language of the page", async () => {
    const el = await mount(`<div lang="de"><bk-input-tags label="Schlagwörter" max="1" counter></bk-input-tags></div>`);
    el.values = ["a", "b"];
    await expect.poll(() => el.validationMessage).toBe("Geben Sie höchstens 1 Wert ein.");
    expect(el.shadowRoot!.querySelector("#counter")!.textContent).toBe("2 von 1 Werten");
  });

  it("reset restores the values of the first connection; disabled and readonly fields keep their tags", async () => {
    const form = document.createElement("form");
    const el = document.createElement("bk-input-tags");
    el.values = ["start"];
    form.append(el);
    document.body.append(form);
    await el.updateComplete;
    el.values = ["other"];
    form.reset();
    await el.updateComplete;
    expect(el.values).toEqual(["start"]);
    el.readonly = true;
    await el.updateComplete;
    input(el).focus();
    await type(el, "{Backspace}");
    expect(el.values).toEqual(["start"]);
    expect(el.shadowRoot!.querySelector("bk-chip")!.removable).toBe(false);
  });

  it("the description of the input lists the values", async () => {
    const el = await mount(`<bk-input-tags label="Tags"></bk-input-tags>`);
    el.values = ["a", "b"];
    await el.updateComplete;
    const ids = input(el).getAttribute("aria-describedby")!.split(" ");
    expect(ids).toContain("tags-text");
    expect(el.shadowRoot!.getElementById("tags-text")!.textContent).toBe("a, b");
  });
});

describe("bk-input-tags with slotted chips", () => {
  const diff = `<bk-input-tags label="Tags" name="tags">
    <bk-chip removable>design</bk-chip><bk-chip removable removed>legacy</bk-chip><bk-chip removable tone="success">tokens</bk-chip>
  </bk-input-tags>`;

  it("shows the slotted chips; the value ignores removed chips", async () => {
    const el = await mount(diff);
    expect(tags(el)).toEqual([]);
    expect(el.values).toEqual(["design", "tokens"]);
    const legacy = el.querySelector<BkChip>("bk-chip[removed]")!;
    legacy.removed = false;
    await legacy.updateComplete;
    await settle();
    await el.updateComplete;
    expect(el.values).toEqual(["design", "legacy", "tokens"]);
  });

  it("Enter fires add and the field adds no chip; Backspace fires remove for the last chip that is not removed", async () => {
    const el = await mount(diff);
    const added: string[] = [];
    const removed: InputTagsRemoveDetail[] = [];
    let changes = 0;
    el.addEventListener("add", (e) => added.push((e as CustomEvent<InputTagsAddDetail>).detail.value));
    el.addEventListener("remove", (e) => removed.push((e as CustomEvent<InputTagsRemoveDetail>).detail));
    el.addEventListener("change", () => changes++);
    input(el).focus();
    await type(el, "forms{Enter}");
    expect(added).toEqual(["forms"]);
    expect(input(el).value).toBe("");
    expect(el.values).toEqual(["design", "tokens"]);
    // A value that is there fires no add.
    await type(el, "design{Enter}");
    expect(added).toEqual(["forms"]);
    await type(el, "{Backspace}");
    const chips = [...el.querySelectorAll("bk-chip")];
    expect(removed).toEqual([{ value: "tokens", chip: chips[2] }]);
    expect(el.values).toEqual(["design", "tokens"]);
    expect(changes).toBe(0);
  });

  it("the app changes the chips in the add and remove events; Backspace skips removed chips", async () => {
    const el = await mount(diff);
    el.addEventListener("add", (e) => {
      const chip = document.createElement("bk-chip");
      chip.tone = "success";
      chip.textContent = (e as CustomEvent<InputTagsAddDetail>).detail.value;
      el.append(chip);
    });
    el.addEventListener("remove", (e) => {
      const chip = (e as CustomEvent<InputTagsRemoveDetail>).detail.chip!;
      chip.removed = true;
    });
    input(el).focus();
    await type(el, "forms,");
    expect(el.values).toEqual(["design", "tokens", "forms"]);
    await type(el, "{Backspace}");
    await settle();
    await type(el, "{Backspace}");
    await settle();
    expect(el.values).toEqual(["design"]);
    const form = document.createElement("form");
    form.append(el);
    document.body.append(form);
    await el.updateComplete;
    expect(new FormData(form).getAll("tags")).toEqual(["design"]);
  });

  it("the field fires its own remove for the remove button of a slotted chip; restore reaches the app unchanged", async () => {
    const el = await mount(diff);
    const seen: string[] = [];
    const onChip: string[] = [];
    el.addEventListener("remove", (e) => {
      const d = (e as CustomEvent<InputTagsRemoveDetail>).detail;
      seen.push(`remove ${(e.target as Element).localName} ${d.value} ${d.chip?.textContent} ${e.cancelable}`);
    });
    el.addEventListener("restore", (e) => seen.push(`restore ${(e.target as Element).textContent}`));
    const [design, legacy] = [...el.querySelectorAll<BkChip>("bk-chip")];
    design.addEventListener("remove", () => onChip.push("chip"));
    await design.updateComplete;
    design.shadowRoot!.querySelector<HTMLElement>(".remove")!.click();
    legacy.shadowRoot!.querySelector<HTMLElement>(".remove")!.click();
    expect(seen).toEqual(["remove bk-input-tags design design true", "restore legacy"]);
    expect(onChip).toEqual(["chip"]);
  });
});

describe("bk-input-tags separators", () => {
  it("separators sets the keys that end a value and the split of a paste; refused parts stay, joined by the first separator", async () => {
    const el = await mount(`<bk-input-tags label="To" separators=" ;"></bk-input-tags>`);
    el.addEventListener("add", (e) => { if (!(e as CustomEvent<InputTagsAddDetail>).detail.value.includes("@")) e.preventDefault(); });
    input(el).focus();
    await type(el, "a@example.com b@example.com;x,y ");
    expect(el.values).toEqual(["a@example.com", "b@example.com"]);
    expect(input(el).value).toBe("x,y");
    input(el).value = "";
    input(el).dispatchEvent(new Event("input"));
    await paste(el, "c@example.com\tnope  wrong");
    expect(el.values).toEqual(["a@example.com", "b@example.com", "c@example.com"]);
    expect(input(el).value).toBe("nope wrong");
  });
});
