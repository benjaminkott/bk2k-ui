import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-button.js";
import "./bk-button-copy.js";
import "./bk-input-text.js";
import "./bk-input-slider.js";
import { registerShortcuts } from "../shortcuts.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  for (const el of host.querySelectorAll("*")) await (el as unknown as { updateComplete?: Promise<boolean> }).updateComplete;
  return host;
}
const field = (el: Element) => el.shadowRoot!.querySelector<HTMLElement>("[part=input]")!;

describe("bk-input-text mono", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("shows the value in the monospace font with tabular numbers, also as a textarea", async () => {
    const host = await mount(`<bk-input-text id="a" value="abc"></bk-input-text><bk-input-text id="b" mono value="abc"></bk-input-text><bk-input-text id="c" mono multiline></bk-input-text>`);
    const css = (id: string) => getComputedStyle(field(host.querySelector(`#${id}`)!));
    expect(css("b").fontFamily).not.toBe(css("a").fontFamily);
    expect(css("b").fontVariantNumeric).toBe("tabular-nums");
    expect(css("c").fontFamily).toBe(css("b").fontFamily);
  });
});

const root = (el: Element) => el.shadowRoot!;
const input = async (markup: string) => {
  const host = await mount(markup);
  return host.querySelector("bk-input-text")!;
};
const press = (target: HTMLElement, key: string) =>
  target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, composed: true, cancelable: true }));

describe("bk-input-text clearable", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("optional shows the word after the label; a required field shows only its own marker", async () => {
    const host = await mount(`<bk-input-text id="a" label="Company" optional></bk-input-text><bk-input-text id="b" label="Name" optional required></bk-input-text>
      <div lang="de"><bk-input-text id="c" label="Firma" optional></bk-input-text></div>`);
    const label = (id: string) => host.querySelector(`#${id}`)!.shadowRoot!.querySelector("label")!;
    expect(label("a").textContent).toBe("Company (optional)");
    expect(label("b").querySelector(".opt")).toBeNull();
    expect(label("b").querySelector(".req")).not.toBeNull();
    expect(label("c").querySelector(".opt")!.textContent).toContain("optional");
  });

  it("shows the clear button only with a value, outside the tab order, and not when disabled or readonly", async () => {
    const el = await input(`<bk-input-text clearable label="Name"></bk-input-text>`);
    expect(root(el).querySelector("[part=clear-button]")).toBeNull();
    el.value = "abc";
    await el.updateComplete;
    const btn = root(el).querySelector<HTMLButtonElement>("[part=clear-button]")!;
    expect(btn.getAttribute("aria-label")).toBe("Clear");
    expect(btn.tabIndex).toBe(-1);
    expect(btn.getBoundingClientRect().width).toBeGreaterThanOrEqual(24);
    el.readonly = true;
    await el.updateComplete;
    expect(root(el).querySelector("[part=clear-button]")).toBeNull();
    el.readonly = false;
    el.disabled = true;
    await el.updateComplete;
    expect(root(el).querySelector("[part=clear-button]")).toBeNull();
  });

  it("clears, refocuses the field and fires input and change", async () => {
    const el = await input(`<bk-input-text clearable label="Name" value="abc" clear-label="Reset name"></bk-input-text>`);
    const events: string[] = [];
    el.addEventListener("input", () => events.push(`input:${el.value}`));
    el.addEventListener("change", () => events.push(`change:${el.value}`));
    const btn = root(el).querySelector<HTMLButtonElement>("[part=clear-button]")!;
    expect(btn.getAttribute("aria-label")).toBe("Reset name");
    btn.click();
    await el.updateComplete;
    expect(el.value).toBe("");
    expect((field(el) as HTMLInputElement).value).toBe("");
    expect(root(el).activeElement).toBe(field(el));
    expect(events).toEqual(["input:", "change:"]);
    expect(root(el).querySelector("[part=clear-button]")).toBeNull();
  });

  it("Escape clears a search field (also without clearable) and lets Escape through when empty", async () => {
    const el = await input(`<bk-input-text type="search" aria-label="Search" value="query"></bk-input-text>`);
    const events: string[] = [];
    el.addEventListener("input", () => events.push("input"));
    el.addEventListener("change", () => events.push("change"));
    let outside = 0;
    document.addEventListener("keydown", () => outside++, { once: true });
    expect(press(field(el), "Escape")).toBe(false);
    await el.updateComplete;
    expect(el.value).toBe("");
    expect(events).toEqual(["input", "change"]);
    expect(outside).toBe(0);
    expect(press(field(el), "Escape")).toBe(true);
    expect(outside).toBe(1);
  });

  it("after a typed edit and a clear, blur fires no second change", async () => {
    const el = await input(`<bk-input-text clearable type="search" aria-label="Search"></bk-input-text>`);
    const events: string[] = [];
    el.addEventListener("change", () => events.push(`change:${el.value}`));
    await userEvent.click(field(el));
    await userEvent.keyboard("abc");
    await el.updateComplete;
    await userEvent.click(root(el).querySelector<HTMLButtonElement>("[part=clear-button]")!);
    await el.updateComplete;
    expect(root(el).activeElement).toBe(field(el));
    field(el).blur();
    expect(events).toEqual(["change:"]);
  });

  it("Escape does not clear other types", async () => {
    const el = await input(`<bk-input-text aria-label="Name" value="abc"></bk-input-text>`);
    press(field(el), "Escape");
    await el.updateComplete;
    expect(el.value).toBe("abc");
  });
});

describe("bk-input-text password reveal", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("toggles the type, keeps value and selection, and hides again on form reset", async () => {
    const host = await mount(`<form><bk-input-text type="password" label="Password" value="secret"></bk-input-text></form>`);
    const el = host.querySelector("bk-input-text")!;
    const btn = root(el).querySelector<HTMLButtonElement>("[part=reveal-button]")!;
    expect(btn.getAttribute("aria-label")).toBe("Show password");
    expect(btn.getAttribute("aria-pressed")).toBe("false");
    expect(btn.tabIndex).toBe(0);
    const native = field(el) as HTMLInputElement;
    native.focus();
    native.setSelectionRange(2, 4);
    btn.click();
    await el.updateComplete;
    await el.updateComplete;
    expect(native.type).toBe("text");
    expect(native.value).toBe("secret");
    expect([native.selectionStart, native.selectionEnd]).toEqual([2, 4]);
    expect(btn.getAttribute("aria-pressed")).toBe("true");
    btn.click();
    await el.updateComplete;
    expect(native.type).toBe("password");
    btn.click();
    await el.updateComplete;
    host.querySelector("form")!.reset();
    await el.updateComplete;
    expect(native.type).toBe("password");
  });

  it("has no reveal toggle for other types", async () => {
    const el = await input(`<bk-input-text label="Name"></bk-input-text>`);
    expect(root(el).querySelector("[part=reveal-button]")).toBeNull();
  });
});

describe("bk-input-text prefix and suffix", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("renders the affixes as text in the box and in the description, not in the value", async () => {
    const el = await input(`<bk-input-text label="Price" prefix="€" suffix="per month" hint="Net" value="12"></bk-input-text>`);
    expect(root(el).querySelector("[part=prefix]")!.textContent).toBe("€");
    expect(root(el).querySelector("[part=suffix]")!.textContent).toBe("per month");
    expect(field(el).getAttribute("aria-describedby")).toBe("prefix suffix hint");
    expect(el.value).toBe("12");
    expect(el.prefix).toBeNull(); // the platform member stays untouched
  });

  it("are not shown with multiline", async () => {
    const el = await input(`<bk-input-text multiline prefix="€"></bk-input-text>`);
    expect(root(el).querySelector("[part=prefix]")).toBeNull();
  });
});

describe("bk-input-text counter", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("shows count / max, describes it and announces once at 90 % and once at the limit", async () => {
    const el = await input(`<bk-input-text label="Title" counter maxlength="80" value="Hello"></bk-input-text>`);
    const live = () => root(el).querySelector("[aria-live]")!.textContent;
    expect(root(el).querySelector("[part=counter]")!.textContent).toBe("5 / 80");
    expect(root(el).querySelector("#counter")!.textContent).toBe("5 of 80 characters");
    expect(field(el).getAttribute("aria-describedby")).toBe("counter");
    expect(live()).toBe("");
    el.value = "x".repeat(75);
    await el.updateComplete;
    expect(live()).toBe("5 characters left");
    // Once at 90 %: the next edits stay silent, the limit speaks again.
    el.value = "x".repeat(72);
    await el.updateComplete;
    expect(live()).toBe("5 characters left");
    el.value = "x".repeat(80);
    await el.updateComplete;
    expect(live()).toBe("0 characters left");
    el.value = "x".repeat(10);
    await el.updateComplete;
    expect(live()).toBe("");
  });

  it("turns to the warning colour from 90 % and to the danger colour at the limit", async () => {
    const el = await input(`<bk-input-text counter maxlength="100" value="${"x".repeat(89)}"></bk-input-text>`);
    const counter = () => root(el).querySelector<HTMLElement>("[part=counter]")!;
    const colour = () => getComputedStyle(counter()).color;
    const rest = colour();
    expect(counter().className).toBe("");
    el.value = "x".repeat(90);
    await el.updateComplete;
    expect(counter().className).toBe("warn");
    const warn = colour();
    el.value = "x".repeat(100);
    await el.updateComplete;
    expect(counter().className).toBe("limit");
    expect(new Set([rest, warn, colour()]).size).toBe(3);
  });

  it("does not announce a value that is near the limit on load", async () => {
    const el = await input(`<bk-input-text counter maxlength="10" value="123456789"></bk-input-text>`);
    expect(root(el).querySelector("[aria-live]")!.textContent).toBe("");
    expect(root(el).querySelector("[part=counter]")!.className).toBe("warn");
  });

  it("shows only the count after the app removes maxlength", async () => {
    const el = await input(`<bk-input-text counter maxlength="5" value="12345"></bk-input-text>`);
    expect(root(el).querySelector("[part=counter]")!.className).toBe("limit");
    el.removeAttribute("maxlength");
    await el.updateComplete;
    expect(root(el).querySelector("[part=counter]")!.textContent).toBe("5");
    expect(root(el).querySelector("[part=counter]")!.className).toBe("");
  });

  it("formats numbers in the locale, works for multiline and without maxlength", async () => {
    const host = await mount(`<div lang="de"><bk-input-text multiline counter maxlength="2000" value="abc"></bk-input-text><bk-input-text counter value="abcd"></bk-input-text></div>`);
    const [a, b] = host.querySelectorAll("bk-input-text");
    expect(root(a).querySelector("[part=counter]")!.textContent).toBe("3 / 2.000");
    expect(root(a).querySelector("#counter")!.textContent).toBe("3 von 2.000 Zeichen");
    expect(root(b).querySelector("[part=counter]")!.textContent).toBe("4");
  });
});

describe("bk-input-text autogrow", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("grows with the content up to max-rows", async () => {
    const el = await input(`<bk-input-text multiline autogrow max-rows="4" aria-label="Note"></bk-input-text>`);
    const ta = field(el) as HTMLTextAreaElement;
    const h0 = ta.getBoundingClientRect().height;
    el.value = "1\n2\n3";
    await el.updateComplete;
    const h3 = ta.getBoundingClientRect().height;
    expect(h3).toBeGreaterThan(h0);
    el.value = "1\n2\n3\n4\n5\n6\n7\n8";
    await el.updateComplete;
    const h8 = ta.getBoundingClientRect().height;
    const lh = parseFloat(getComputedStyle(ta).lineHeight);
    expect(h8).toBeLessThanOrEqual(4 * lh + 1);
    expect(h8).toBeGreaterThan(h3);
  });
});

describe("bk-input-text types", () => {
  it("renders only text types: other types render as text and warn once per type", async () => {
    const warn = console.warn;
    const messages: string[] = [];
    console.warn = (m: string) => { messages.push(String(m)); };
    try {
      const host = await mount(`<bk-input-text type="number" value="4"></bk-input-text><bk-input-text type="number"></bk-input-text>
        <bk-input-text type="color"></bk-input-text><bk-input-text type="email"></bk-input-text>`);
      const [num, num2, color, email] = host.querySelectorAll("bk-input-text");
      expect((field(num) as HTMLInputElement).type).toBe("text");
      expect((field(num2) as HTMLInputElement).type).toBe("text");
      expect((field(color) as HTMLInputElement).type).toBe("text");
      expect((field(email) as HTMLInputElement).type).toBe("email");
      expect(num.getAttribute("type")).toBe("number");
      expect(messages.filter((m) => m.includes('type="number"')).length).toBeLessThanOrEqual(1);
      expect(messages.some((m) => m.includes('type="color"') && m.includes("<bk-input-color>"))).toBe(true);
      expect(messages.some((m) => m.includes('type="email"'))).toBe(false);
    } finally {
      console.warn = warn;
      document.body.innerHTML = "";
    }
  });
  it("a search field shows a magnifier; its own icon replaces it, icon=\"\" removes it", async () => {
    document.body.insertAdjacentHTML("beforeend", `<bk-input-text id="s1" type="search" label="Search"></bk-input-text>
      <bk-input-text id="s2" type="search" icon="filter-list" label="Filter"></bk-input-text>
      <bk-input-text id="s3" type="search" icon="" label="Plain"></bk-input-text><bk-input-text id="s4" label="Text"></bk-input-text>`);
    const lead = async (id: string) => {
      const el = document.getElementById(id) as HTMLElement & { updateComplete: Promise<unknown> };
      await el.updateComplete;
      return el.shadowRoot!.querySelector("bk-icon.lead")?.getAttribute("name") ?? null;
    };
    expect(await lead("s1")).toBe("search");
    expect(await lead("s2")).toBe("filter-list");
    expect(await lead("s3")).toBeNull();
    expect(await lead("s4")).toBeNull();
    ["s1", "s2", "s3", "s4"].forEach((id) => document.getElementById(id)!.remove());
  });
});

describe("bk-input-text: touch target", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("a coarse pointer grows the hit area of the clear button, not the field or the button", async () => {
    const host = await mount(`<bk-input-text clearable label="Name" value="abc"></bk-input-text>`);
    const el = host.querySelector("bk-input-text")!;
    const clear = el.shadowRoot!.querySelector<HTMLElement>(".action")!;
    const size = () => [el.getBoundingClientRect().height, clear.getBoundingClientRect().height, clear.getBoundingClientRect().width];
    const fine = size();
    document.documentElement.style.setProperty("--bk-target-min", "44px");
    try {
      expect(size()).toEqual(fine);
      expect(getComputedStyle(clear, "::before").height).toBe("44px");
    } finally {
      document.documentElement.style.removeProperty("--bk-target-min");
    }
  });
});

describe("bk-input-text: label-end", () => {
  it("content in label-end stands in the label row and does not make the field taller", async () => {
    document.body.insertAdjacentHTML("beforeend", `<div id="lend"><bk-input-text id="with" label="Token"><button slot="label-end" style="block-size: 28px">?</button></bk-input-text>
      <bk-input-text id="without" label="Name"></bk-input-text></div>`);
    const withEnd = document.getElementById("with") as HTMLElement & { updateComplete: Promise<unknown> };
    const without = document.getElementById("without") as HTMLElement & { updateComplete: Promise<unknown> };
    await withEnd.updateComplete; await without.updateComplete;
    const row = withEnd.shadowRoot!.querySelector(".label-row")!;
    expect(row.querySelector<HTMLSlotElement>("slot[name=label-end]")!.assignedElements()).toHaveLength(1);
    expect(Math.round(withEnd.getBoundingClientRect().height)).toBe(Math.round(without.getBoundingClientRect().height));
    document.getElementById("lend")!.remove();
  });
});


describe("bk-input-text text size and border", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("the border is --bk-line-strong", async () => {
    const host = await mount(`<bk-input-text label="A"></bk-input-text><div id="probe" style="color: var(--bk-line-strong)"></div>`);
    const box = host.querySelector("bk-input-text")!.shadowRoot!.querySelector(".box")!;
    expect(getComputedStyle(box).borderTopColor).toBe(getComputedStyle(host.querySelector("#probe")!).color);
  });

  it("the text is at least --bk-field-font-min", async () => {
    const host = await mount(`<bk-input-text size="sm" label="A" style="--bk-field-font-min: 16px"></bk-input-text>`);
    expect(parseFloat(getComputedStyle(field(host.querySelector("bk-input-text")!)).fontSize)).toBeGreaterThanOrEqual(16);
  });
});

describe("bk-input-text field states", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("sets touched on the first blur and user-invalid with it; the error text waits for a change", async () => {
    const host = await mount(`<form><bk-input-text label="Email" type="email" required></bk-input-text><button>x</button></form>`);
    const el = host.querySelector("bk-input-text")! as HTMLElement & { touched: boolean; dirty: boolean };
    expect(el.matches(":state(touched)")).toBe(false);
    field(el).focus();
    field(el).blur();
    await (el as unknown as { updateComplete: Promise<boolean> }).updateComplete;
    expect(el.touched).toBe(true);
    expect(el.dirty).toBe(false);
    expect(el.matches(":state(touched)")).toBe(true);
    expect(el.matches(":state(user-invalid)")).toBe(true);
    // Touched without a change: no error text yet.
    expect(root(el).querySelector("[part=error]")).toBeNull();
  });

  it("sets dirty on a user edit, shows the error after the blur, and clears everything on reset", async () => {
    const host = await mount(`<form><bk-input-text label="Email" type="email" value="a@example.com"></bk-input-text></form>`);
    const el = host.querySelector("bk-input-text")! as HTMLElement & { dirty: boolean; touched: boolean; value: string; updateComplete: Promise<boolean> };
    expect(el.dirty).toBe(false);
    await userEvent.fill(field(el), "name@");
    await el.updateComplete;
    expect(el.dirty).toBe(true);
    expect(el.matches(":state(dirty)")).toBe(true);
    expect(root(el).querySelector("[part=error]")).toBeNull();
    field(el).blur();
    await el.updateComplete;
    await el.updateComplete;
    expect(el.matches(":state(user-invalid)")).toBe(true);
    expect(root(el).querySelector("[part=error]")).not.toBeNull();
    host.querySelector("form")!.reset();
    await el.updateComplete;
    expect(el.dirty).toBe(false);
    expect(el.touched).toBe(false);
    expect(el.matches(":state(touched), :state(dirty), :state(user-invalid)")).toBe(false);
  });

  it("a programmatic change is not a user edit", async () => {
    const host = await mount(`<bk-input-text value="a"></bk-input-text>`);
    const el = host.querySelector("bk-input-text")! as HTMLElement & { dirty: boolean; value: string; updateComplete: Promise<boolean> };
    el.value = "b";
    await el.updateComplete;
    expect(el.dirty).toBe(false);
    await userEvent.fill(field(el), "c");
    await el.updateComplete;
    expect(el.dirty).toBe(true);
    await userEvent.fill(field(el), "b");
    await el.updateComplete;
    expect(el.dirty).toBe(false);
  });
});

describe("bk-input-text mask", () => {
  afterEach(() => (document.body.innerHTML = ""));
  type Masked = HTMLElement & { value: string; formattedValue: string; updateComplete: Promise<boolean> };
  const masked = async (attrs = "") => (await mount(`<form><bk-input-text name="card" label="Card" mask="9999 9999 9999 9999" ${attrs}></bk-input-text></form>`)).querySelector("bk-input-text")! as Masked;

  it("shows groups, keeps the raw value and submits it", async () => {
    const el = await masked();
    await userEvent.fill(field(el), "4111111111");
    await el.updateComplete;
    expect((field(el) as HTMLInputElement).value).toBe("4111 1111 11");
    expect(el.value).toBe("4111111111");
    expect(el.formattedValue).toBe("4111 1111 11");
    expect(new FormData(el.closest("form")!).get("card")).toBe("4111111111");
    expect(field(el).getAttribute("inputmode")).toBe("numeric");
  });

  it("drops characters that do not fit and cuts at the end of the mask", async () => {
    const el = await masked();
    await userEvent.fill(field(el), "41a1-1111 1111 1111 99999");
    await el.updateComplete;
    expect(el.value).toBe("4111111111111119");
    expect((field(el) as HTMLInputElement).value).toBe("4111 1111 1111 1119");
  });

  it("takes a value with or without the fixed text, and an incomplete value is invalid", async () => {
    const el = await masked();
    el.value = "4111 1111";
    await el.updateComplete;
    expect(el.value).toBe("41111111");
    expect((field(el) as HTMLInputElement).value).toBe("4111 1111");
    expect((el as unknown as { checkValidity(): boolean }).checkValidity()).toBe(false);
    el.value = "4111111111111111";
    await el.updateComplete;
    expect((el as unknown as { checkValidity(): boolean }).checkValidity()).toBe(true);
  });

  it("keeps the caret after the same characters when the user edits in the middle", async () => {
    const el = await masked();
    el.value = "41111111";
    await el.updateComplete;
    const input = field(el) as HTMLInputElement;
    input.focus();
    input.setSelectionRange(2, 2);
    input.setRangeText("9", 2, 2, "end");
    input.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true, inputType: "insertText", data: "9" }));
    await el.updateComplete;
    expect(input.value).toBe("4191 1111 1");
    expect(input.selectionStart).toBe(3);
  });

  it("an `a` slot takes letters and fixed text is added before the next character", async () => {
    const host = await mount(`<bk-input-text mask="aa-99"></bk-input-text>`);
    const el = host.querySelector("bk-input-text")! as Masked;
    await userEvent.fill(field(el), "x");
    expect((field(el) as HTMLInputElement).value).toBe("x");
    await userEvent.fill(field(el), "xy7z12");
    expect((field(el) as HTMLInputElement).value).toBe("xy-71");
  });
});

describe("bk-input-text enterkeyhint", () => {
  afterEach(() => (document.body.innerHTML = ""));
  it("reaches the inner control, also of a textarea", async () => {
    const host = await mount(`<bk-input-text enterkeyhint="search"></bk-input-text><bk-input-text multiline enterkeyhint="send"></bk-input-text>`);
    const [a, b] = host.querySelectorAll("bk-input-text");
    expect(field(a!).getAttribute("enterkeyhint")).toBe("search");
    expect(field(b!).getAttribute("enterkeyhint")).toBe("send");
  });
});

describe("--bk-field-width", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("sets the width of the field, at most the width of the container; without it the field fills the container", async () => {
    const host = await mount(`<div style="inline-size: 400px"><bk-input-text id="a"></bk-input-text><bk-input-text id="b" style="--bk-field-width: 150px"></bk-input-text></div>
      <div style="inline-size: 100px"><bk-input-text id="c" style="--bk-field-width: 150px"></bk-input-text></div>`);
    const width = (id: string) => host.querySelector(`#${id}`)!.getBoundingClientRect().width;
    expect(width("a")).toBe(400);
    expect(width("b")).toBe(150);
    expect(width("c")).toBe(100);
  });

  it("does not reach a field inside a field", async () => {
    const host = await mount(`<bk-input-slider editable aria-label="Level" value="5" style="--bk-field-width: 400px"></bk-input-slider>`);
    const slider = host.querySelector("bk-input-slider")!;
    await (slider as unknown as { updateComplete: Promise<boolean> }).updateComplete;
    const inner = slider.shadowRoot!.querySelector("bk-input-number")!;
    expect(slider.getBoundingClientRect().width).toBe(400);
    expect(getComputedStyle(inner).getPropertyValue("--bk-field-width")).toBe("");
    expect(inner.getBoundingClientRect().width).toBeLessThan(400);
  });
});

describe("bk-input-text validation messages", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    document.documentElement.removeAttribute("lang");
  });

  it("takes each message from the catalog in the language of the element and keeps the native flags", async () => {
    const host = await mount(`<form novalidate lang="de">
      <bk-input-text id="req" required></bk-input-text>
      <bk-input-text id="email" type="email" value="nope"></bk-input-text>
      <bk-input-text id="url" type="url" value="foo"></bk-input-text>
      <bk-input-text id="pat" pattern="[A-Z]+" value="abc"></bk-input-text>
    </form>`);
    const el = (id: string) => host.querySelector<HTMLElement & { validity: ValidityState; validationMessage: string }>(`#${id}`)!;
    expect(el("req").validity.valueMissing).toBe(true);
    expect(el("req").validationMessage).toBe("Geben Sie einen Wert ein.");
    expect(el("email").validity.typeMismatch).toBe(true);
    expect(el("email").validationMessage).toBe("Geben Sie eine E-Mail-Adresse ein, zum Beispiel name@example.com.");
    expect(el("url").validationMessage).toBe("Geben Sie eine Webadresse ein, zum Beispiel https://example.com.");
    expect(el("pat").validity.patternMismatch).toBe(true);
    expect(el("pat").validationMessage).toBe("Geben Sie den Wert im verlangten Format ein.");
  });

  it("shows the message under the field after reportValidity(), also in English, and follows a change of <html lang>", async () => {
    const host = await mount(`<bk-input-text required label="Name"></bk-input-text>`);
    const el = host.querySelector("bk-input-text")!;
    el.reportValidity();
    await el.updateComplete;
    const error = () => el.shadowRoot!.querySelector("[part=error]")?.textContent?.trim();
    expect(error()).toBe("Enter a value.");
    document.documentElement.lang = "de";
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    expect(el.validationMessage).toBe("Geben Sie einen Wert ein.");
    expect(error()).toBe("Geben Sie einen Wert ein.");
  });

  it("names the length of a text that is too short", async () => {
    const host = await mount(`<div lang="de"><bk-input-text id="short" minlength="5"></bk-input-text></div>`);
    const el = host.querySelector("bk-input-text")!;
    field(el).focus();
    await userEvent.keyboard("abc");
    await el.updateComplete;
    expect(el.validity.tooShort).toBe(true);
    expect(el.validationMessage).toBe("Geben Sie mindestens 5 Zeichen ein.");
  });
});

describe("bk-input-text hint slot", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("puts rich hint content in the description of the input; the attribute still works", async () => {
    const { page } = await import("vitest/browser");
    const { settled } = await import("../testing.js");
    await mount(`<bk-input-text label="Slug"><span slot="hint">Lowercase letters, digits and hyphens: <code>storage-boxes</code></span></bk-input-text>
      <bk-input-text label="Name" hint="Your full name"></bk-input-text>`);
    await settled();
    await expect.element(page.getByRole("textbox", { name: "Slug" })).toHaveAccessibleDescription("Lowercase letters, digits and hyphens: storage-boxes");
    await expect.element(page.getByRole("textbox", { name: "Name" })).toHaveAccessibleDescription("Your full name");
  });

  it("takes no space without a hint, and hides the hint while an error shows", async () => {
    const { settled } = await import("../testing.js");
    const host = await mount(`<bk-input-text label="A"></bk-input-text><bk-input-text label="B"><span slot="hint">Rich</span></bk-input-text>`);
    await settled();
    const [a, b] = host.querySelectorAll("bk-input-text");
    const hint = (el: Element) => root(el).querySelector<HTMLElement>("[part=hint]")!;
    expect(hint(a).getBoundingClientRect().height).toBe(0);
    expect(field(a).hasAttribute("aria-describedby")).toBe(false);
    expect(hint(b).getBoundingClientRect().height).toBeGreaterThan(0);
    b.setAttribute("error", "Wrong");
    await settled();
    expect(hint(b).getBoundingClientRect().height).toBe(0);
    expect(field(b).getAttribute("aria-describedby")).toBe("error");
  });
});

describe("bk-input-text label-position", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("reflects only a value the app sets", async () => {
    const el = await input(`<bk-input-text label="A"></bk-input-text>`);
    expect(el.labelPosition).toBe("top");
    expect(el.hasAttribute("label-position")).toBe(false);
  });

  for (const dir of ["ltr", "rtl"] as const) {
    it(`start puts the label before the box, centred on it in whole pixels (${dir})`, async () => {
      const { settled } = await import("../testing.js");
      const host = await mount(`<div dir="${dir}" style="width: 480px">
        ${["sm", "md", "lg"].map((size) => `<bk-input-text label="Name" size="${size}" label-position="start" hint="A hint"></bk-input-text>`).join("")}</div>`);
      await settled();
      for (const el of host.querySelectorAll("bk-input-text")) {
        const label = root(el).querySelector("label")!.getBoundingClientRect();
        // The ink of the label: the text box of its line, not the padding.
        const range = document.createRange();
        range.selectNodeContents(root(el).querySelector("label")!);
        const text = range.getBoundingClientRect();
        const box = root(el).querySelector("[part=box]")!.getBoundingClientRect();
        const hint = root(el).querySelector("[part=hint]")!.getBoundingClientRect();
        if (dir === "ltr") expect(label.right).toBeLessThanOrEqual(box.left);
        else expect(label.left).toBeGreaterThanOrEqual(box.right);
        expect(Math.abs((text.top + text.bottom) / 2 - (box.top + box.bottom) / 2)).toBeLessThanOrEqual(1);
        expect(Number.isInteger(label.top) && Number.isInteger(box.top)).toBe(true);
        expect(hint.left).toBe(box.left);
        expect(hint.top).toBeGreaterThan(box.bottom - 1);
      }
    });
  }
});

describe("bk-input-text shortcut", () => {
  it("sets aria-keyshortcuts on the native input from the registry, and follows a change of the keys", async () => {
    const off = registerShortcuts([{ id: "find-field", keys: "Alt+K", label: "Search" }]);
    const host = await mount(`<bk-input-text type="search" label="Search" shortcut="find-field"></bk-input-text>`);
    const el = host.querySelector("bk-input-text")!;
    const input = field(el);
    expect(input.getAttribute("aria-keyshortcuts")).toBe("Alt+K");
    registerShortcuts([{ id: "find-field", keys: "Alt+Shift+F", label: "Search" }]);
    await el.updateComplete;
    expect(input.getAttribute("aria-keyshortcuts")).toBe("Alt+Shift+F");
    off();
    el.shortcut = undefined;
    await el.updateComplete;
    expect(input.hasAttribute("aria-keyshortcuts")).toBe(false);
  });

  it("binds its keys: a press moves the focus into the field, but not while the user types in another field", async () => {
    const host = await mount(`<button id="before">Before</button><bk-input-text id="other" label="Name"></bk-input-text>
      <bk-input-text id="hidden" label="Hidden" shortcut="/" hidden></bk-input-text><bk-input-text id="search" type="search" label="Search" shortcut="/"></bk-input-text>`);
    const search = host.querySelector<HTMLElement>("#search")!;
    const other = host.querySelector<HTMLElement>("#other")!;
    host.querySelector<HTMLElement>("#before")!.focus();
    await userEvent.keyboard("/");
    expect(document.activeElement).toBe(search);
    expect((field(search) as HTMLInputElement).value).toBe("");
    other.focus();
    await userEvent.keyboard("/");
    expect(document.activeElement).toBe(other);
    expect((field(other) as HTMLInputElement).value).toBe("/");
    search.remove();
    host.querySelector<HTMLElement>("#before")!.focus();
    await userEvent.keyboard("/");
    expect(document.activeElement).toBe(host.querySelector("#before"));
  });
});

describe("bk-input-text spellcheck", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("passes the host attribute to the input and the textarea", async () => {
    const host = await mount(`<bk-input-text id="a" spellcheck="false"></bk-input-text><bk-input-text id="b" multiline spellcheck="false"></bk-input-text><bk-input-text id="c"></bk-input-text>`);
    expect(field(host.querySelector("#a")!).getAttribute("spellcheck")).toBe("false");
    expect(field(host.querySelector("#b")!).getAttribute("spellcheck")).toBe("false");
    expect(field(host.querySelector("#c")!).hasAttribute("spellcheck")).toBe(false);
    const a = host.querySelector<HTMLElement>("#a")!;
    a.setAttribute("spellcheck", "true");
    await (a as unknown as { updateComplete: Promise<boolean> }).updateComplete;
    expect(field(a).getAttribute("spellcheck")).toBe("true");
  });

  it("is off by default with mono, and an explicit true switches it on", async () => {
    const host = await mount(`<bk-input-text id="a" mono></bk-input-text><bk-input-text id="b" mono multiline></bk-input-text><bk-input-text id="c" mono multiline spellcheck="true"></bk-input-text>`);
    expect(field(host.querySelector("#a")!).getAttribute("spellcheck")).toBe("false");
    expect(field(host.querySelector("#b")!).getAttribute("spellcheck")).toBe("false");
    expect(field(host.querySelector("#c")!).getAttribute("spellcheck")).toBe("true");
  });
});

describe("bk-input-text dictation", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    document.documentElement.style.removeProperty("--bk-loading-delay");
  });

  type Field = HTMLElementTagNameMap["bk-input-text"];
  const dictate = (el: Element) => root(el).querySelector<HTMLButtonElement>(".dictate");
  const box = (el: Element) => root(el).querySelector<HTMLElement>(".box")!;
  const rect = (el: Element) => el.getBoundingClientRect();
  /** The line box of the first line of the text. */
  const firstLine = (el: Element) => {
    const text = rect(field(el));
    return { top: text.top, bottom: text.top + parseFloat(getComputedStyle(field(el)).lineHeight) };
  };

  it("is an option: a field without dictation has no button, no waveform and no pulse line", async () => {
    const el = await input(`<bk-input-text multiline value="Text"></bk-input-text>`);
    expect(dictate(el)).toBeNull();
    expect(root(el).querySelector(".waveform, bk-spinner")).toBeNull();
    expect(getComputedStyle(field(el)).fontStyle).toBe("normal");
  });

  it("the microphone button fires dictate and moves the caret into the field; the same button stops the recording", async () => {
    const el = await input(`<bk-input-text dictation="ready" lang="de"></bk-input-text>`);
    const got: boolean[] = [];
    el.addEventListener("dictate", (e) => got.push((e as CustomEvent<{ active: boolean }>).detail.active));
    expect(dictate(el)!.getAttribute("aria-label")).toBe("Diktieren");
    expect(dictate(el)!.title).toBe("Diktieren");
    expect(root(el).querySelector(".waveform")).toBeNull();
    await userEvent.click(dictate(el)!);
    expect(root(el).activeElement).toBe(field(el));
    el.dictation = "recording";
    await el.updateComplete;
    expect(dictate(el)!.getAttribute("aria-label")).toBe("Diktat beenden");
    expect(dictate(el)!.querySelector("bk-icon")!.getAttribute("name")).toBe("stop");
    // A native click: the locator of userEvent looks for the button by the name that it had before.
    dictate(el)!.click();
    expect(got).toEqual([true, false]);
  });

  it("the page can name the two actions of the button", async () => {
    const el = await input(`<bk-input-text dictation="ready" dictate-label="Speak (Ctrl+D)" dictate-stop-label="Keep the text"></bk-input-text>`);
    expect(dictate(el)!.getAttribute("aria-label")).toBe("Speak (Ctrl+D)");
    el.dictation = "finishing";
    await el.updateComplete;
    expect(dictate(el)!.getAttribute("aria-label")).toBe("Keep the text");
  });

  it("the button is in the tab order, and Enter on it starts the dictation", async () => {
    const el = await input(`<bk-input-text dictation="ready"></bk-input-text>`);
    let fired = 0;
    el.addEventListener("dictate", () => fired++);
    el.focus();
    await userEvent.keyboard("{Tab}");
    expect(root(el).activeElement).toBe(dictate(el));
    expect(getComputedStyle(dictate(el)!).outlineStyle).not.toBe("none");
    await userEvent.keyboard("{Enter}");
    expect(fired).toBe(1);
    expect(root(el).activeElement).toBe(field(el));
  });

  it("a recording shows italic text and the newest levels before the button", async () => {
    for (const markup of [`<bk-input-text dictation="recording" value="one"></bk-input-text>`, `<bk-input-text multiline dictation="recording" value="one"></bk-input-text>`]) {
      const el = await input(markup);
      el.levels = [0, 0.5, 2, NaN];
      await el.updateComplete;
      const wave = root(el).querySelector<HTMLElement>(".waveform")!;
      expect([...wave.querySelectorAll<HTMLElement>("i")].map((bar) => bar.style.height)).toEqual(["0%", "40%", "80%", "0%"]);
      expect(wave.getAttribute("aria-hidden")).toBe("true");
      expect(rect(wave).right).toBeLessThanOrEqual(rect(dictate(el)!).left);
      expect(getComputedStyle(field(el)).fontStyle).toBe("italic");
      el.levels = Array.from({ length: 400 }, () => 0.5);
      await el.updateComplete;
      expect(wave.querySelectorAll("i").length).toBeLessThan(100);
      el.levels = undefined as unknown as number[];
      el.dictation = "ready";
      await el.updateComplete;
      expect(root(el).querySelector(".waveform")).toBeNull();
      expect(getComputedStyle(field(el)).fontStyle).toBe("normal");
      document.body.innerHTML = "";
    }
  });

  it("a recording that starts shows the end of a long text, and follows it until the user scrolls up", async () => {
    const lines = (n: number) => Array(n).fill("A line").join("\n");
    const el = await input(`<bk-input-text multiline autogrow rows="1" max-rows="3" dictation="ready"></bk-input-text>`);
    const area = () => field(el) as unknown as HTMLTextAreaElement;
    const atEnd = () => area().scrollTop > area().scrollHeight - area().clientHeight - 2;
    el.value = lines(9);
    await el.updateComplete;
    area().scrollTop = 0;
    el.dictation = "recording";
    await el.updateComplete;
    expect(atEnd()).toBe(true);
    el.value = lines(12);
    await expect.poll(atEnd).toBe(true);
    area().scrollTop = 0;
    el.value = lines(13);
    await el.updateComplete;
    await new Promise(requestAnimationFrame);
    expect(area().scrollTop).toBe(0);
  });

  it("a button that waits is busy, keeps the focus, fires nothing and shows a pulse line", async () => {
    document.documentElement.style.setProperty("--bk-loading-delay", "0ms");
    const el = await input(`<bk-input-text dictation="ready"></bk-input-text>`);
    let fired = 0;
    el.addEventListener("dictate", () => fired++);
    dictate(el)!.focus();
    for (const state of ["starting", "finishing"] as const) {
      el.dictation = state;
      await el.updateComplete;
      await el.updateComplete;
      expect(dictate(el)!.getAttribute("aria-busy")).toBe("true");
      expect(dictate(el)!.getAttribute("aria-disabled")).toBe("true");
      expect(dictate(el)!.disabled).toBe(false);
      expect(root(el).activeElement).toBe(dictate(el));
      dictate(el)!.click();
      expect(fired).toBe(0);
      const pulse = dictate(el)!.querySelector("bk-spinner")!;
      expect(pulse.getAttribute("variant")).toBe("pulse");
      expect(customElements.get("bk-spinner")).toBeDefined();
      expect(rect(pulse).width).toBeGreaterThan(0);
      expect(dictate(el)!.querySelector("bk-icon")).toBeNull();
    }
    el.dictation = "recording";
    await el.updateComplete;
    expect(dictate(el)!.hasAttribute("aria-busy")).toBe(false);
    expect(dictate(el)!.hasAttribute("aria-disabled")).toBe(false);
  });

  it("a disabled or read-only field offers no dictation", async () => {
    const host = await mount(`<bk-input-text id="a" dictation="ready" disabled></bk-input-text><bk-input-text id="b" dictation="ready" readonly></bk-input-text>`);
    for (const el of host.querySelectorAll<Field>("bk-input-text")) {
      let fired = 0;
      el.addEventListener("dictate", () => fired++);
      expect(dictate(el)!.disabled).toBe(true);
      dictate(el)!.click();
      expect(fired).toBe(0);
    }
  });

  it("announces the start of the recording", async () => {
    const el = await input(`<bk-input-text dictation="starting"></bk-input-text>`);
    el.dictation = "recording";
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 150));
    expect(document.querySelector("[data-bk-announcer]")!.textContent).toBe("Recording");
  });

  it("new dictated text leaves the caret where the user set it, and follows a caret at the end", async () => {
    for (const markup of [`<bk-input-text dictation="recording" value="one two"></bk-input-text>`, `<bk-input-text multiline dictation="recording" value="one two"></bk-input-text>`]) {
      const el = await input(markup);
      const say = async (value: string) => {
        el.value = value;
        await el.updateComplete;
      };
      el.focus();
      el.setSelectionRange(3, 3);
      await say("one two three");
      expect([el.selectionStart, el.selectionEnd]).toEqual([3, 3]);
      el.setSelectionRange(13, 13);
      await say("one two three four");
      expect(el.selectionStart).toBe(18);
      // The last words can come together with the end of the dictation.
      el.setSelectionRange(3, 7);
      el.dictation = "ready";
      await say("one two three four five");
      expect([el.selectionStart, el.selectionEnd]).toEqual([3, 7]);
      document.body.innerHTML = "";
    }
  });

  it("the button of a field with several lines is on the first line, as far from the end as from the top, and adds no height", async () => {
    for (const size of ["sm", "md", "lg"]) {
      const host = await mount(`<div style="width: 400px">
        <bk-input-text id="plain" size=${size} multiline autogrow rows="1"></bk-input-text>
        <bk-input-text id="one" size=${size} multiline autogrow rows="1" dictation="recording"></bk-input-text>
        <bk-input-text id="more" size=${size} multiline autogrow rows="1" dictation="ready" value="one\ntwo\nthree"></bk-input-text></div>`);
      const [plain, one, more] = ["plain", "one", "more"].map((id) => host.querySelector<Field>(`#${id}`)!);
      (one as Field).levels = [0.2, 0.8, 0.4];
      await one.updateComplete;
      expect(rect(box(one)).height, size).toBe(rect(box(plain)).height);
      for (const el of [one, more]) {
        const button = rect(dictate(el)!), line = firstLine(el), frame = rect(box(el));
        const border = parseFloat(getComputedStyle(box(el)).borderTopWidth);
        // The centre of the button is the centre of the first line, to a pixel.
        expect(Math.abs((button.top + button.bottom) / 2 - (line.top + line.bottom) / 2), size).toBeLessThanOrEqual(0.5);
        const top = button.top - frame.top - border, end = frame.right - border - button.right;
        expect(Math.abs(top - end), `${size}: top ${top}, end ${end}`).toBeLessThanOrEqual(0.5);
        expect(top, size).toBeGreaterThan(0);
        expect(button.top % 1, size).toBe(0);
      }
      const wave = rect(root(one).querySelector(".waveform")!), button = rect(dictate(one)!);
      expect([wave.top, wave.bottom], size).toEqual([button.top, button.bottom]);
      document.body.innerHTML = "";
    }
  });

  it("a button in the end slot of a field with several lines sits like the buttons of the field", async () => {
    const attach = `<bk-button slot="end" type="file" variant="ghost" size="sm" icon="attach-file" label="Attach"></bk-button>`;
    const copy = `<bk-button-copy slot="end"></bk-button-copy>`;
    const lines = "one\ntwo\nthree";
    for (const size of ["sm", "md", "lg"]) {
      const at = `size=${size} multiline autogrow rows="1"`;
      const host = await mount(`<div style="width: 400px">
        <bk-input-text id="plain" ${at}></bk-input-text>
        <bk-input-text id="lines" ${at} value="${lines}"></bk-input-text>
        <bk-input-text class="one" ${at} dictation="ready">${attach}</bk-input-text>
        <bk-input-text class="one" ${at} dictation="recording">${attach}${copy}</bk-input-text>
        <bk-input-text class="one" ${at}>${copy}</bk-input-text>
        <bk-input-text class="more" ${at} dictation="ready" clearable value="${lines}">${attach}<bk-button slot="end" size="lg" icon="close" label="Hidden" hidden></bk-button></bk-input-text></div>`);
      const height = (id: string) => rect(box(host.querySelector(`#${id}`)!)).height;
      for (const el of host.querySelectorAll<Field>(".one, .more")) {
        await el.updateComplete;
        const name = `${size} ${el.className} ${el.dictation}`;
        const inner = (b: Element): HTMLElement => b.localName === "bk-button-copy" ? inner(root(b).querySelector("bk-button")!) : root(b).querySelector<HTMLElement>("button")!;
        const slotted = [...el.querySelectorAll('[slot="end"]:not([hidden])')].map(inner);
        const buttons = [...root(el).querySelectorAll<HTMLElement>(".action"), ...slotted].map(rect);
        const line = firstLine(el), frame = rect(box(el)), border = parseFloat(getComputedStyle(box(el)).borderTopWidth);
        expect(frame.height, name).toBe(height(el.className === "one" ? "plain" : "lines"));
        for (const b of buttons) {
          expect([b.top, b.width, b.height], name).toEqual([buttons[0].top, buttons[0].width, buttons[0].width]);
          expect(Math.abs((b.top + b.bottom) / 2 - (line.top + line.bottom) / 2), name).toBeLessThanOrEqual(0.5);
        }
        const gap = parseFloat(getComputedStyle(box(el)).columnGap);
        for (let i = 1; i < buttons.length; i++) expect(buttons[i].left - buttons[i - 1].right, name).toBeCloseTo(gap, 1);
        const last = buttons.at(-1)!;
        expect(Math.abs(last.top - frame.top - border - (frame.right - border - last.right)), name).toBeLessThanOrEqual(0.5);
        const icons = [...root(el).querySelectorAll(".action bk-icon"), ...slotted.map((b) => b.querySelector("bk-icon")!)].map((i) => rect(i).width);
        expect(new Set(icons).size, `${name}: ${icons}`).toBe(1);
      }
      document.body.innerHTML = "";
    }
  });

  it("the last button keeps its distance to the end when a button in the end slot appears or goes", async () => {
    const el = await input(`<bk-input-text multiline autogrow rows="1" dictation="ready"></bk-input-text>`);
    const end = (b: Element) => rect(box(el)).right - rect(b).right;
    const alone = end(dictate(el)!);
    const extra = Object.assign(document.createElement("bk-button"), { slot: "end", icon: "attach-file", label: "Attach" });
    el.append(extra);
    await expect.poll(() => end(extra)).toBeCloseTo(alone, 1);
    extra.hidden = true;
    await expect.poll(() => end(dictate(el)!)).toBeCloseTo(alone, 1);
    extra.remove();
    await expect.poll(() => end(dictate(el)!)).toBeCloseTo(alone, 1);
  });

  it("the clear button of a field with several lines is on the first line too and adds no height", async () => {
    const host = await mount(`<div style="width: 400px; --bk-control-scale: 1.3"><bk-input-text id="plain" multiline autogrow rows="1" value="Text"></bk-input-text>
      <bk-input-text id="clear" multiline autogrow rows="1" clearable dictation="ready" value="Text"></bk-input-text></div>`);
    const plain = host.querySelector<Field>("#plain")!, el = host.querySelector<Field>("#clear")!;
    const clear = rect(root(el).querySelector(".clear")!), button = rect(dictate(el)!);
    expect(rect(box(el)).height).toBe(rect(box(plain)).height);
    expect([clear.top, clear.bottom]).toEqual([button.top, button.bottom]);
    expect(clear.right).toBeLessThanOrEqual(button.left);
  });

  it("the button of a field with one line sits like the clear button: the same gap on each side", async () => {
    for (const size of ["sm", "md", "lg"]) {
      const el = await input(`<bk-input-text size=${size} dictation="ready"></bk-input-text>`);
      const button = rect(dictate(el)!), frame = rect(box(el));
      const border = parseFloat(getComputedStyle(box(el)).borderTopWidth);
      const gaps = [button.top - frame.top - border, frame.bottom - border - button.bottom, frame.right - border - button.right];
      expect(Math.max(...gaps) - Math.min(...gaps), `${size}: ${gaps}`).toBeLessThanOrEqual(0.5);
      expect(button.width).toBe(button.height);
      document.body.innerHTML = "";
    }
  });

  it("in a narrow field the waveform gives its room to the text, and the button stays in the box", async () => {
    const host = await mount(`<div id="frame" style="width: 480px"><bk-input-text multiline autogrow rows="1" dictation="recording" value="one two three"></bk-input-text></div>`);
    const el = host.querySelector<Field>("bk-input-text")!;
    el.levels = Array.from({ length: 400 }, () => 0.5);
    await el.updateComplete;
    const wave = root(el).querySelector<HTMLElement>(".waveform")!;
    const full = rect(wave).width;
    expect(full).toBeGreaterThan(40);
    const widths: number[] = [];
    for (const width of [300, 240, 96]) {
      host.querySelector<HTMLElement>("#frame")!.style.width = `${width}px`;
      await el.updateComplete;
      widths.push(rect(wave).width);
      expect(rect(dictate(el)!).right, String(width)).toBeLessThanOrEqual(rect(box(el)).right);
      expect(rect(field(el)).width, String(width)).toBeGreaterThan(30);
      // The newest lines stay: the waveform ends before the button.
      expect(rect(wave).right, String(width)).toBeLessThanOrEqual(rect(dictate(el)!).left);
    }
    expect(widths[0]).toBeLessThan(full);
    expect(widths[0]).toBeGreaterThan(0);
    expect(widths[1]).toBe(0);
    expect(widths[2]).toBe(0);
  });

  it("right to left: the button is at the end of the box, on the left", async () => {
    const el = await input(`<bk-input-text dir="rtl" multiline autogrow rows="1" dictation="ready"></bk-input-text>`);
    const button = rect(dictate(el)!), frame = rect(box(el));
    const border = parseFloat(getComputedStyle(box(el)).borderTopWidth);
    expect(Math.abs((button.left - frame.left - border) - (button.top - frame.top - border))).toBeLessThanOrEqual(0.5);
    expect(button.right).toBeLessThan(rect(field(el)).left + 1);
  });
});
