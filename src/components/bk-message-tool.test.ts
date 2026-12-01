import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-message-tool.js";
import type { BkMessageTool } from "./bk-message-tool.js";
import type { BkDisclosure } from "./bk-disclosure.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as T;
}
const polite = () => document.querySelector("[data-bk-announcer='']")?.textContent ?? "";
const assertive = () => document.querySelector("[data-bk-announcer='assertive']")?.textContent ?? "";

afterEach(() => (document.body.innerHTML = ""));

const disclosure = (el: BkMessageTool) => el.shadowRoot!.querySelector<BkDisclosure>("bk-disclosure")!;

describe("bk-message-tool", () => {
  it("each state shows an icon and a text; error opens the row", async () => {
    const el = await mount<BkMessageTool>(`<bk-message-tool name="search_docs" state="running"><span slot="input">q</span></bk-message-tool>`);
    const status = () => el.shadowRoot!.querySelector("[part=status]")!.textContent;
    expect(status()).toBe("Running");
    expect(el.shadowRoot!.querySelector("bk-spinner")).not.toBeNull();
    expect(el.open).toBe(false);
    for (const [state, text, icon] of [["pending", "Pending", "schedule"], ["waiting", "Waiting for you", "front-hand"], ["done", "Done", "check-circle"], ["denied", "Denied", "block"]] as const) {
      el.state = state;
      await el.updateComplete;
      expect(status()).toBe(text);
      expect(el.shadowRoot!.querySelector("slot[name=icon] > bk-icon")!.getAttribute("name")).toBe(icon);
    }
    el.state = "error";
    await el.updateComplete;
    expect(status()).toBe("Failed");
    expect(el.open).toBe(true);
    await disclosure(el).updateComplete;
    expect(disclosure(el).open).toBe(true);
  });

  it("a state change is announced once: politely, an error assertively; the first state is not", async () => {
    const el = await mount<BkMessageTool>(`<bk-message-tool name="search_docs" state="running"></bk-message-tool>`);
    await new Promise((r) => setTimeout(r, 80));
    expect(polite()).not.toContain("search_docs");
    el.state = "done";
    await el.updateComplete;
    await vi.waitFor(() => expect(polite()).toBe("search_docs: Done"));
    el.state = "error";
    await el.updateComplete;
    await vi.waitFor(() => expect(assertive()).toBe("search_docs: Failed"));
  });

  it("the user toggles it; it fires toggle and shows input and output under labels", async () => {
    const el = await mount<BkMessageTool>(`<bk-message-tool name="t" lang="de"><span slot="input">in</span><span slot="output">out</span></bk-message-tool>`);
    const toggles: string[] = [];
    el.addEventListener("toggle", (e) => toggles.push((e as ToggleEvent).newState));
    disclosure(el).shadowRoot!.querySelector("button")!.click();
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(toggles).toEqual(["open"]);
    const labels = [...el.shadowRoot!.querySelectorAll(".label")].map((l) => l.textContent);
    expect(labels).toEqual(["Eingabe", "Ergebnis"]);
  });
});

describe("bk-message-tool line", () => {
  it("runs over the full width with the state and the chevron at its end", async () => {
    const el = await mount<BkMessageTool>(`<div style="width: 600px"><bk-message-tool name="search_docs" state="done"></bk-message-tool></div>`);
    const tool = el.querySelector<BkMessageTool>("bk-message-tool")!;
    await tool.updateComplete;
    await disclosure(tool).updateComplete;
    const root = disclosure(tool).shadowRoot!;
    const line = root.querySelector(".button")!.getBoundingClientRect();
    const caret = root.querySelector(".caret")!.getBoundingClientRect();
    const status = tool.shadowRoot!.querySelector("[part=status]")!.getBoundingClientRect();
    // The hover reaches past the text around it by the padding; the icon lines up with that text.
    const box = el.getBoundingClientRect();
    const icon = tool.shadowRoot!.querySelector("slot[name=icon] > *")!.getBoundingClientRect();
    expect(Math.round(line.width)).toBe(608);
    expect(Math.abs(icon.left - box.left)).toBeLessThan(1);
    expect(caret.left).toBeGreaterThan(status.right);
    expect(line.right - caret.right).toBeLessThan(12);
  });
});

describe("bk-message-tool content", () => {
  it("a long line in the input or the result stays within the row's width", async () => {
    // The content's own width (a row of steps whose text is cut inside) must not widen the row.
    const long = "cd /home/user/projects/site; ".repeat(20);
    const el = await mount<HTMLElement>(`<div style="width: 400px"><bk-message-tool name="t" open>
      <div slot="input"><div style="display: flex; white-space: nowrap">${long}</div></div>
      <div slot="output"><div style="display: flex; white-space: nowrap">${long}</div></div>
    </bk-message-tool></div>`);
    const tool = el.querySelector<BkMessageTool>("bk-message-tool")!;
    await disclosure(tool).updateComplete;
    for (const part of tool.shadowRoot!.querySelectorAll(".part")) expect(part.getBoundingClientRect().width).toBeLessThanOrEqual(400);
    for (const slot of ["input", "output"]) expect(tool.querySelector(`[slot=${slot}]`)!.getBoundingClientRect().width).toBeLessThanOrEqual(400);
  });
});

describe("bk-message-tool framed", () => {
  it("is a card: the line spans it without a fill of its own; the focus ring runs around the card, a click shows none", async () => {
    const el = await mount<HTMLElement>(`<div style="width: 500px"><bk-message-tool name="Map the stylesheets" framed>
      <span slot="input">steps</span><span slot="output">report</span></bk-message-tool></div>`);
    const tool = el.querySelector<BkMessageTool>("bk-message-tool")!;
    await disclosure(tool).updateComplete;
    const frame = tool.shadowRoot!.querySelector<HTMLElement>(".frame")!;
    const button = disclosure(tool).shadowRoot!.querySelector<HTMLButtonElement>(".button")!;
    expect(getComputedStyle(frame).borderTopStyle).toBe("solid");
    expect(Math.round(button.getBoundingClientRect().width)).toBe(Math.round(frame.clientWidth));
    expect(getComputedStyle(button).outlineStyle).toBe("none");
    await userEvent.tab();
    await tool.updateComplete;
    expect(button.matches(":focus-visible")).toBe(true);
    expect(getComputedStyle(frame).outlineStyle).not.toBe("none");
    button.blur();
    await tool.updateComplete;
    expect(getComputedStyle(frame).outlineStyle).toBe("none");
    await userEvent.click(button);
    await tool.updateComplete;
    expect(getComputedStyle(frame).outlineStyle).toBe("none");
    const output = tool.shadowRoot!.querySelector<HTMLElement>("[part=output]")!;
    expect(getComputedStyle(output).borderTopStyle).toBe("solid");
  });

  it("without framed there is no card", async () => {
    const el = await mount<BkMessageTool>(`<bk-message-tool name="t"></bk-message-tool>`);
    expect(getComputedStyle(el.shadowRoot!.querySelector(".frame")!).borderTopStyle).toBe("none");
  });
});

describe("bk-message-tool icon", () => {
  it("an icon in the icon slot takes the place of the state's icon; the state text stays", async () => {
    const el = await mount<BkMessageTool>(`<bk-message-tool name="t" state="running"><span slot="icon" id="robot">R</span></bk-message-tool>`);
    const slot = el.shadowRoot!.querySelector<HTMLSlotElement>("slot[name=icon]")!;
    expect(slot.assignedElements()[0].id).toBe("robot");
    // While it runs the own icon dances in place of the pulse.
    expect(getComputedStyle(slot.assignedElements()[0]).animationName).toBe("bk-message-tool-dance");
    expect(el.shadowRoot!.querySelector("bk-spinner")!.getBoundingClientRect().width).toBe(0);
    el.state = "done";
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("[part=status]")!.textContent).toBe("Done");
    expect(getComputedStyle(slot.assignedElements()[0]).animationName).toBe("none");
  });
});

describe("bk-message-tool size", () => {
  it("passes size to the disclosure and keeps the muted line", async () => {
    const el = await mount<BkMessageTool>(`<bk-message-tool name="t" size="sm"></bk-message-tool>`);
    expect(disclosure(el).getAttribute("size")).toBe("sm");
  });
});

describe("bk-message-tool running", () => {
  it("a detail in the end slot takes the place of the state text while it runs", async () => {
    const el = await mount<BkMessageTool>(`<bk-message-tool name="t" state="running"><span slot="end">12 s</span></bk-message-tool>`);
    const status = () => el.shadowRoot!.querySelector<HTMLElement>("[part=status]")!;
    expect(status().hidden).toBe(true);
    el.state = "done";
    await el.updateComplete;
    expect(status().hidden).toBe(false);
  });
});
