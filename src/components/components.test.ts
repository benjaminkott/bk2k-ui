import { afterEach, describe, expect, it } from "vitest";
import "../index.js";
import type { BkDialog } from "./bk-dialog.js";
import type { BkInputText } from "./bk-input-text.js";
import type { BkSelect } from "./bk-select.js";
import type { BkSwitch } from "./bk-switch.js";
import { chooseDialog, confirmDialog } from "./confirm.js";
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement = HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as T;
}
const shadow = (el: Element, sel: string) => el.shadowRoot!.querySelector(sel) as HTMLElement;

afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.removeAttribute("data-theme");
});

describe("tokens", () => {
  it("are the first stylesheet in <head>, in the lowest layer", () => {
    const first = document.head.firstElementChild!;
    expect(first.hasAttribute("data-bk-tokens")).toBe(true);
    expect(first.textContent).toContain("@layer bk.tokens");
  });

  it("lose to app CSS, plain and layered", async () => {
    const style = document.createElement("style");
    style.textContent = "@layer app { :root { --bk-radius-md: 3px; } } :root { --bk-accent: rgb(1, 2, 3); }";
    document.head.append(style);
    const css = getComputedStyle(document.documentElement);
    expect(css.getPropertyValue("--bk-accent").trim()).toBe("rgb(1, 2, 3)");
    expect(css.getPropertyValue("--bk-radius-md").trim()).toBe("3px");
    style.remove();
  });

  it("give every scroll area a thin scroll bar in line colours, in the light and the shadow DOM", async () => {
    const root = await mount(`<div data-bk-scope><div class="area" style="overflow: auto"></div><bk-panel heading="P">x</bk-panel></div>`);
    const body = shadow(root.querySelector("bk-panel")!, ".body");
    for (const el of [root.querySelector(".area")!, body]) {
      const css = getComputedStyle(el);
      expect(css.scrollbarWidth).toBe("thin");
      expect(css.scrollbarColor).not.toBe("auto");
      expect(css.scrollbarColor).toContain("rgba(0, 0, 0, 0)");
    }
    const own = await mount(`<div style="--bk-scrollbar-width: none; overflow: auto"></div>`);
    expect(getComputedStyle(own).scrollbarWidth).toBe("none");
  });

  it("component tokens restyle the shadow DOM", async () => {
    const btn = await mount(`<bk-button style="--bk-button-radius: 13px">Go</bk-button>`);
    expect(getComputedStyle(shadow(btn, ".control")).borderTopLeftRadius).toBe("13px");
  });

  it("knobs restyle every component: focus colour, label, group label, control weight, row radius", async () => {
    const root = await mount(`<div data-bk-scope style="--bk-focus-color: rgb(1, 2, 3); --bk-label-color: rgb(4, 5, 6);
      --bk-group-label-transform: uppercase; --bk-control-weight: 700; --bk-radius-row: 9px; --bk-motion: 0">
      <bk-input-text label="Name"></bk-input-text><bk-button>Go</bk-button>
      <bk-table><table><thead><tr><th>Head</th></tr></thead><tbody><tr><td>x</td></tr></tbody></table></bk-table></div>`);
    const input = root.querySelector("bk-input-text")!;
    expect(getComputedStyle(shadow(input, ".label")).color).toBe("rgb(4, 5, 6)");
    expect(getComputedStyle(shadow(input, ".label")).textTransform).toBe("none");
    expect(getComputedStyle(root.querySelector("th")!).textTransform).toBe("uppercase");
    expect(getComputedStyle(shadow(root.querySelector("bk-button")!, ".control")).fontWeight).toBe("700");
    expect(getComputedStyle(root).getPropertyValue("--bk-row-radius").trim()).toBe("9px");
    input.focus();
    await settle();
    expect(getComputedStyle(shadow(input, ".box")).borderTopColor).toBe("rgb(1, 2, 3)");
  });

  it("--bk-gradient turns accent fills into a gradient to --bk-accent-2; flat by default", async () => {
    const root = await mount(`<div data-bk-scope style="--bk-accent: rgb(0, 0, 200); --bk-accent-2: rgb(200, 0, 0); --bk-motion: 0">
      <bk-button variant="solid" tone="accent">Flat</bk-button>
      <div data-bk-scope style="--bk-gradient: 1"><bk-button variant="solid" tone="accent">Gradient</bk-button><bk-text gradient>Word</bk-text></div></div>`);
    const [flat, grad] = [...root.querySelectorAll("bk-button")].map((b) => getComputedStyle(shadow(b, ".control")));
    const ends = (img: string) => img.match(/oklch\([^)]*\)/g) ?? [];
    const [a, b] = ends(flat.backgroundImage);
    expect(a).toBeTruthy();
    expect(a).toBe(b); // both stops equal: a flat fill
    const [c, d] = ends(grad.backgroundImage);
    expect(c).not.toBe(d);
    expect(getComputedStyle(root.querySelector("bk-text")!).backgroundImage).toContain("linear-gradient");
  });

  it("reduced motion sets every duration to 0, also inside scope roots", async () => {
    const { cdp } = await import("vitest/browser");
    const session = cdp();
    await session.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    try {
      const root = await mount(`<div data-bk-scope><div data-theme="dark"><span>x</span></div></div>`);
      for (const el of [document.documentElement, root, root.firstElementChild!]) {
        expect(getComputedStyle(el).getPropertyValue("--bk-duration").trim()).toBe("0ms");
      }
    } finally {
      await session.send("Emulation.setEmulatedMedia", { features: [] });
    }
  });

  it("data-theme switches colour scheme", async () => {
    document.documentElement.setAttribute("data-theme", "dark");
    expect(getComputedStyle(document.documentElement).colorScheme).toBe("dark");
  });
});

describe("bk-button", () => {
  it("submits its form with name=value", async () => {
    const form = await mount<HTMLFormElement>(`<form><bk-button type="submit" name="action" value="publish">Go</bk-button></form>`);
    const submitted = new Promise<string | null>((resolve) => form.addEventListener("submit", (e) => {
      e.preventDefault();
      resolve(new FormData(form, e.submitter).get("action") as string | null);
    }));
    shadow(form.querySelector("bk-button")!, "button").click();
    expect(await submitted).toBe("publish");
  });

  it("swallows clicks while disabled", async () => {
    const btn = await mount(`<bk-button disabled>Go</bk-button>`);
    let clicks = 0;
    document.body.addEventListener("click", () => clicks++);
    btn.click();
    expect(clicks).toBe(0);
  });

  it("renders a link with href", async () => {
    const btn = await mount(`<bk-button href="/x">Go</bk-button>`);
    expect(shadow(btn, "a").getAttribute("href")).toBe("/x");
  });
});

describe("form controls", () => {
  it("checkValidity() only answers: no inline message, no focus; reportValidity() shows both", async () => {
    const form = await mount<HTMLFormElement>(`<form><button>x</button><bk-input-text name="a" label="A" required></bk-input-text></form>`);
    const field = form.querySelector("bk-input-text")!;
    const other = form.querySelector("button")!;
    other.focus();
    expect(field.checkValidity()).toBe(false);
    expect(form.checkValidity()).toBe(false);
    await settle();
    expect(field.hasAttribute("invalid")).toBe(false);
    expect(document.activeElement).toBe(other);
    expect(form.reportValidity()).toBe(false);
    await settle();
    expect(field.hasAttribute("invalid")).toBe(true);
    expect(document.activeElement).toBe(field);
  });

  it("bk-input-text takes part in FormData, validity and reset", async () => {
    const form = await mount<HTMLFormElement>(`<form><bk-input-text name="email" type="email" required value="a@b.c"></bk-input-text></form>`);
    const input = form.querySelector<BkInputText>("bk-input-text")!;
    expect(new FormData(form).get("email")).toBe("a@b.c");
    input.value = "";
    await input.updateComplete;
    expect(input.checkValidity()).toBe(false);
    form.reset();
    await input.updateComplete;
    expect(input.value).toBe("a@b.c");
    expect(input.checkValidity()).toBe(true);
  });

  it("bk-input-text updates value on typing and fires input/change from the host", async () => {
    const input = await mount<BkInputText>(`<bk-input-text></bk-input-text>`);
    const events: string[] = [];
    input.addEventListener("input", (e) => events.push(`input:${(e.target as BkInputText).value}`));
    input.addEventListener("change", () => events.push("change"));
    const native = shadow(input, "input") as HTMLInputElement;
    native.value = "hi";
    native.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    native.dispatchEvent(new Event("change", { bubbles: true }));
    expect(events).toEqual(["input:hi", "change"]);
  });

  it("bk-select reads <option> children and submits the value", async () => {
    const form = await mount<HTMLFormElement>(`<form><bk-select name="role" value="b"><option value="a">A</option><option value="b">B</option></bk-select></form>`);
    const select = form.querySelector<BkSelect>("bk-select")!;
    expect(select.allOptions.map((o) => o.value)).toEqual(["a", "b"]);
    expect(shadow(select, "#value").textContent!.trim()).toBe("B");
    expect(new FormData(form).get("role")).toBe("b");
  });

  it("bk-select defaults to the first enabled option, like a native select", async () => {
    const select = await mount<BkSelect>(`<bk-select><option disabled>X</option><option value="y">Y</option></bk-select>`);
    expect(select.value).toBe("y");
  });

  it("bk-select is a keyboard-operable combobox", async () => {
    const select = await mount<BkSelect>(`<bk-select label="Fruit"><option>Apple</option><option>Banana</option><option disabled>Cherry</option><option>Date</option></bk-select>`);
    const box = shadow(select, "[role=combobox]");
    const key = async (k: string, init: KeyboardEventInit = {}) => { box.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, ...init })); await select.updateComplete; };
    const changes: string[] = [];
    select.addEventListener("change", () => changes.push(select.value));

    await key("ArrowDown");
    expect(box.getAttribute("aria-expanded")).toBe("true");
    expect(shadow(select, "[role=listbox]").matches(":popover-open")).toBe(true);
    await key("ArrowDown"); // Banana
    await key("ArrowDown"); // skips disabled Cherry -> Date
    expect(box.getAttribute("aria-activedescendant")).toMatch(/opt-3$/);
    await key("Enter");
    expect(select.value).toBe("Date");
    expect(box.getAttribute("aria-expanded")).toBe("false");

    await key("b"); // typeahead while closed opens the list at the match (APG), no change yet
    expect(box.getAttribute("aria-expanded")).toBe("true");
    expect(box.getAttribute("aria-activedescendant")).toMatch(/opt-1$/);
    expect(select.value).toBe("Date");
    await key("Enter");
    expect(select.value).toBe("Banana");
    expect(changes).toEqual(["Date", "Banana"]);

    await key(" ");
    await key("Escape");
    expect(select.value).toBe("Banana");
    expect(box.getAttribute("aria-expanded")).toBe("false");
  });

  it("bk-select required with placeholder is invalid until chosen", async () => {
    const select = await mount<BkSelect>(`<bk-select required placeholder="Pick one"><option value="a">A</option></bk-select>`);
    expect(select.value).toBe("");
    expect(select.checkValidity()).toBe(false);
    select.value = "a";
    await select.updateComplete;
    expect(select.checkValidity()).toBe(true);
  });

  it("bk-input-text: Enter submits the form (implicit submission)", async () => {
    const form = await mount<HTMLFormElement>(`<form><bk-input-text name="q" value="x"></bk-input-text></form>`);
    const submitted = new Promise<boolean>((r) => form.addEventListener("submit", (e) => { e.preventDefault(); r(true); }));
    shadow(form.querySelector("bk-input-text")!, "input").dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, composed: true }));
    expect(await submitted).toBe(true);
  });

  it("forwards an outer <label for> as the inner control's accessible name", async () => {
    const wrap = await mount<HTMLDivElement>(`<div><label for="em">Email address</label><bk-input-text id="em"></bk-input-text></div>`);
    const input = wrap.querySelector<BkInputText>("bk-input-text")!;
    await new Promise((r) => setTimeout(r, 0));
    await input.updateComplete;
    expect(shadow(input, "input").getAttribute("aria-label")).toBe("Email address");
  });

  it("shows the browser's validation message after a failed submit", async () => {
    const form = await mount<HTMLFormElement>(`<form><bk-input-text name="n" required></bk-input-text></form>`);
    const input = form.querySelector<BkInputText>("bk-input-text")!;
    form.requestSubmit();
    await input.updateComplete;
    expect(input.invalid).toBe(true);
    expect(shadow(input, ".error").textContent!.length).toBeGreaterThan(0);
  });

  it("bk-switch submits only when checked and follows disabled fieldsets", async () => {
    const form = await mount<HTMLFormElement>(`<form><fieldset><bk-switch name="n" value="yes"></bk-switch></fieldset></form>`);
    const sw = form.querySelector<BkSwitch>("bk-switch")!;
    expect(new FormData(form).get("n")).toBeNull();
    sw.toggle();
    await sw.updateComplete;
    expect(new FormData(form).get("n")).toBe("yes");
    form.querySelector("fieldset")!.disabled = true;
    await sw.updateComplete;
    expect((shadow(sw, "input") as HTMLInputElement).disabled).toBe(true);
  });

  it("bk-checkbox required blocks validity until checked", async () => {
    const cb = await mount<HTMLElement & { checkValidity(): boolean; toggle(): void; updateComplete: Promise<unknown> }>(`<bk-checkbox required>Terms</bk-checkbox>`);
    expect(cb.checkValidity()).toBe(false);
    cb.toggle();
    await cb.updateComplete;
    expect(cb.checkValidity()).toBe(true);
  });

  it("bk-checkbox, bk-radio and bk-switch grow with size; a checkbox and a radio of one size are equal", async () => {
    const host = await mount(`<div>${["sm", "md", "lg"].map((s) => `<bk-checkbox size="${s}">C</bk-checkbox>
      <bk-radio-group size="${s}" label="R"><bk-radio value="a">A</bk-radio></bk-radio-group><bk-switch size="${s}">S</bk-switch>`).join("")}</div>`);
    await settle();
    const width = (el: Element, sel: string) => shadow(el, sel).getBoundingClientRect().width;
    const boxes = [...host.querySelectorAll("bk-checkbox")].map((c) => width(c, ".indicator"));
    const radios = [...host.querySelectorAll("bk-radio")].map((r) => width(r, ".control"));
    const tracks = [...host.querySelectorAll("bk-switch")].map((s) => width(s, ".indicator"));
    expect(boxes[0]).toBeLessThan(boxes[1]);
    expect(boxes[1]).toBeLessThan(boxes[2]);
    expect(radios).toEqual(boxes);
    expect(tracks[0]).toBeLessThan(tracks[1]);
    expect(tracks[1]).toBeLessThan(tracks[2]);
  });

  it("bk-checkbox and bk-switch hints read the shared field tokens", async () => {
    const cb = await mount(`<bk-checkbox description="Help" style="--bk-field-hint-color: rgb(1, 2, 3)">C</bk-checkbox>`);
    expect(getComputedStyle(shadow(cb, ".hint")).color).toBe("rgb(1, 2, 3)");
  });
});

describe("bk-dialog", () => {
  it("a heading alone sits on the middle of the start visual; with a description the titles start at the top", async () => {
    const dialog = await mount<BkDialog>(`<bk-dialog heading="New session" open><span slot="start" style="display:block;width:52px;height:52px"></span></bk-dialog>`);
    await new Promise((r) => setTimeout(r, 50));
    const mid = (r: DOMRect) => r.top + r.height / 2;
    const tile = dialog.querySelector("span")!.getBoundingClientRect();
    const heading = dialog.shadowRoot!.querySelector("[part=heading]")!.getBoundingClientRect();
    expect(Math.abs(mid(heading) - mid(tile))).toBeLessThan(1.5);
    const close = dialog.shadowRoot!.querySelector("[part=close]")!.getBoundingClientRect();
    expect(Math.abs(mid(close) - mid(tile))).toBeLessThan(1.5);
    dialog.description = "Pick a folder and an agent. It starts in that folder and keeps running in the background.";
    await dialog.updateComplete;
    const titles = dialog.shadowRoot!.querySelector(".titles")!.getBoundingClientRect();
    if (titles.height > tile.height) expect(Math.round(titles.top)).toBe(Math.round(dialog.querySelector("span")!.getBoundingClientRect().top));
    dialog.close();
  });

  it("a heading alone that wraps: the start visual, its first line and the close button share one middle line", async () => {
    const dialog = await mount<BkDialog>(`<bk-dialog open sheet="never" style="--bk-dialog-width: 360px"
      heading="End “A session with a title long enough to wrap onto three lines”?"><span slot="start" style="display:block;width:44px;height:44px"></span></bk-dialog>`);
    await new Promise((r) => setTimeout(r, 50));
    const mid = (r: DOMRect) => r.top + r.height / 2;
    const tile = dialog.querySelector("span")!.getBoundingClientRect();
    const heading = dialog.shadowRoot!.querySelector("[part=heading]")!.getBoundingClientRect();
    const close = dialog.shadowRoot!.querySelector("[part=close]")!.getBoundingClientRect();
    const text = [...dialog.shadowRoot!.querySelector("[part=heading]")!.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim())!;
    const range = document.createRange();
    range.setStart(text, 0);
    range.setEnd(text, 1);
    const firstLine = range.getClientRects()[0];
    expect(heading.height).toBeGreaterThan(2 * tile.height);
    expect(Math.abs(mid(firstLine) - mid(tile))).toBeLessThan(1.5);
    expect(Math.abs(mid(close) - mid(tile))).toBeLessThan(1.5);
    expect(heading.left - tile.right).toBeGreaterThan(8);
    expect(close.left - heading.right).toBeGreaterThan(8);
    dialog.close();
  });

  it("closes from a [data-close] child with its value", async () => {
    const dialog = await mount<BkDialog>(`<bk-dialog heading="Hi" open><bk-button slot="footer" data-close value="ok">OK</bk-button></bk-dialog>`);
    expect(shadow(dialog, "dialog").hasAttribute("open")).toBe(true);
    const closed = new Promise<string>((r) => dialog.addEventListener("close", (e) => r((e as CustomEvent).detail.returnValue)));
    dialog.querySelector("bk-button")!.click();
    expect(await closed).toBe("ok");
    expect(dialog.open).toBe(false);
  });

  it("keeps a gap between a scrolled body and the footer; without a footer the body keeps it", async () => {
    const dialog = await mount<BkDialog>(`<bk-dialog heading="Long" open style="--bk-dialog-max-height: 300px">
      <div style="height: 1000px">Tall</div><bk-button slot="footer">OK</bk-button></bk-dialog>`);
    const body = shadow(dialog, ".body");
    body.scrollTop = body.scrollHeight;
    const button = dialog.querySelector("bk-button")!.getBoundingClientRect();
    expect(button.top - body.getBoundingClientRect().bottom).toBeGreaterThanOrEqual(8);
    const plain = await mount<BkDialog>(`<bk-dialog heading="Short" open><p>Text</p></bk-dialog>`);
    expect(parseFloat(getComputedStyle(shadow(plain, ".body")).paddingBlockEnd)).toBeGreaterThan(8);
  });

  it("a cancelled cancel event keeps it open", async () => {
    const dialog = await mount<BkDialog>(`<bk-dialog heading="Hi" open></bk-dialog>`);
    dialog.addEventListener("cancel", (e) => e.preventDefault());
    shadow(dialog, "bk-button").click();
    await dialog.updateComplete;
    expect(dialog.open).toBe(true);
  });

  it("confirmDialog resolves true on confirm", async () => {
    const result = confirmDialog({ heading: "Sure?" });
    await settle();
    const dialog = document.querySelector("bk-dialog")!;
    await dialog.updateComplete;
    (dialog.querySelector('bk-button[value="confirm"]') as HTMLElement).click();
    expect(await result).toBe(true);
  });

  it("confirmDialog shows an icon before the heading and keeps paragraphs and line breaks", async () => {
    const result = confirmDialog({ heading: "Start fresh?", icon: "refresh", message: "First part.\n\nSecond part,\nnext line." });
    await settle();
    const dialog = [...document.querySelectorAll("bk-dialog")].at(-1)!;
    await dialog.updateComplete;
    const tile = dialog.querySelector('bk-icon-tile[slot="start"]')!;
    expect(tile.getAttribute("icon")).toBe("refresh");
    const header = dialog.shadowRoot!.querySelector(".header")!;
    expect(header.classList.contains("header-empty")).toBe(false);
    const paragraphs = [...dialog.querySelectorAll("p")];
    expect(paragraphs.map((p) => p.textContent)).toEqual(["First part.", "Second part,next line."]);
    expect(paragraphs[1].querySelectorAll("br").length).toBe(1);
    (dialog.querySelector('bk-button[value="cancel"]') as HTMLElement).click();
    expect(await result).toBe(false);
    const danger = confirmDialog({ heading: "Delete?", danger: true });
    await settle();
    const d2 = [...document.querySelectorAll("bk-dialog")].at(-1)!;
    expect(d2.querySelector("bk-icon-tile")!.getAttribute("tone")).toBe("danger");
    expect(d2.querySelector("bk-icon-tile")!.getAttribute("icon")).toBe("warning");
    (d2.querySelector('bk-button[value="cancel"]') as HTMLElement).click();
    await danger;
  });

  it("chooseDialog resolves to the chosen answer, confirm, or null", async () => {
    const ask = async (pick: string) => {
      const result = chooseDialog({ heading: "Start fresh?", confirmLabel: "Start fresh", choices: [{ value: "handoff", label: "Hand off first" }] });
      await settle();
      const dialog = [...document.querySelectorAll("bk-dialog")].at(-1)!;
      await dialog.updateComplete;
      const buttons = [...dialog.querySelectorAll("bk-button")].map((b) => b.textContent!.trim());
      expect(buttons).toEqual(["Cancel", "Hand off first", "Start fresh"]);
      (dialog.querySelector(`bk-button[value="${pick}"]`) as HTMLElement).click();
      return result;
    };
    expect(await ask("choice:handoff")).toBe("handoff");
    expect(await ask("confirm")).toBe("confirm");
    expect(await ask("cancel")).toBe(null);
  });
});

describe("display", () => {
  it("bk-icon renders a registered icon and is decorative without label", async () => {
    const icon = await mount(`<bk-icon name="close"></bk-icon>`);
    expect(icon.shadowRoot!.querySelector("svg")).not.toBeNull();
    expect(internals(icon).ariaHidden).toBe("true");
  });

  it("layout primitives are spaced by the global role tokens", async () => {
    const host = await mount(`<div style="--bk-space-flow: 11px; --bk-space-cluster: 7px; --bk-space-components: 23px">
      <bk-stack></bk-stack><bk-cluster></bk-cluster><bk-grid></bk-grid></div>`);
    const [stack, cluster, grid] = [...host.querySelectorAll("bk-stack, bk-cluster, bk-grid")].map((el) => getComputedStyle(el));
    expect(stack.rowGap).toBe("11px");
    expect(cluster.columnGap).toBe("7px");
    expect(grid.rowGap).toBe("23px");
  });

  it("toast() creates a toaster in the top layer", async () => {
    const { toast } = await import("./bk-toast-group.js");
    toast("Saved", { tone: "success" });
    const toaster = document.querySelector("bk-toast-group")!;
    await toaster.updateComplete;
    expect(toaster.matches(":popover-open")).toBe(true);
    expect(toaster.shadowRoot!.textContent).toContain("Saved");
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect(toaster.shadowRoot!.querySelector("#polite")!.textContent).toBe("Saved");
  });
});
