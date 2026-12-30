import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-alert.js";
import "./bk-button.js";
import "./bk-status-dot.js";
import "./bk-toast.js";
import type { BkAlert } from "./bk-alert.js";

async function mount(markup: string): Promise<BkAlert> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector("bk-alert")!;
  await el.updateComplete;
  return el;
}
const box = (el: BkAlert) => getComputedStyle(el.shadowRoot!.querySelector(".box")!);

afterEach(() => (document.body.innerHTML = ""));

describe("bk-alert", () => {
  it("plain: the raised layer; soft: the box in the tone's tint", async () => {
    const plain = await mount(`<bk-alert tone="danger" style="--bk-layer-raised-bg: rgb(1, 2, 3); --bk-danger-soft: rgb(4, 5, 6)">x</bk-alert>`);
    expect(box(plain).backgroundColor).toBe("rgb(1, 2, 3)");
    const soft = await mount(`<bk-alert tone="danger" variant="soft" style="--bk-layer-raised-bg: rgb(1, 2, 3); --bk-danger-soft: rgb(4, 5, 6)">x</bk-alert>`);
    expect(box(soft).backgroundColor).toBe("rgb(4, 5, 6)");
  });

  it("content that cannot wrap scrolls in the alert and does not make it wider", async () => {
    const line = "x".repeat(400);
    for (const actions of ["", `<button slot="actions">Retry</button>`]) {
      const el = await mount(`<bk-alert tone="danger" heading="Failed" style="width: 300px"><p>Text</p><pre style="overflow-x: auto">${line}</pre>${actions}</bk-alert>`);
      const inner = el.shadowRoot!.querySelector(".box")!.getBoundingClientRect();
      const pre = el.querySelector("pre")!;
      expect(pre.getBoundingClientRect().right).toBeLessThanOrEqual(inner.right);
      expect(el.querySelector("p")!.getBoundingClientRect().right).toBeLessThanOrEqual(inner.right);
      expect(pre.scrollWidth).toBeGreaterThan(pre.clientWidth);
    }
  });

  it("bk-toast uses the same layout: content that cannot wrap scrolls in it", async () => {
    document.body.innerHTML = `<bk-toast style="width: 300px"><pre style="overflow-x: auto">${"x".repeat(400)}</pre></bk-toast>`;
    const el = document.querySelector("bk-toast")!;
    await el.updateComplete;
    expect(el.querySelector("pre")!.getBoundingClientRect().right).toBeLessThanOrEqual(el.getBoundingClientRect().right);
  });

  it("inline: no box, no padding, the text in the tone", async () => {
    const el = await mount(`<bk-alert tone="success" variant="inline" style="--bk-success-text: rgb(1, 2, 3)">Saved.</bk-alert>`);
    const b = box(el);
    expect(b.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(b.borderTopWidth).toBe("0px");
    expect(b.paddingTop).toBe("0px");
    expect(b.paddingInlineStart).toBe("0px");
    expect(b.color).toBe("rgb(1, 2, 3)");
    expect(getComputedStyle(el).display).toBe("inline-block");
  });

  it("the component tokens win over the variant", async () => {
    const el = await mount(`<bk-alert tone="warning" variant="soft" style="--bk-alert-bg: rgb(7, 8, 9)">x</bk-alert>`);
    expect(box(el).backgroundColor).toBe("rgb(7, 8, 9)");
  });
});

describe("bk-alert live", () => {
  it("announces once through the shared region on connect and on text change, and has no live role", async () => {
    const el = await mount(`<bk-alert live tone="info">Could not save.</bk-alert>`);
    const region = () => document.querySelector("[data-bk-announcer='']")!;
    await vi.waitFor(() => expect(region().textContent).toContain("Could not save."));
    expect(el.hasAttribute("role")).toBe(false);
    el.textContent = "Still failing.";
    await vi.waitFor(() => expect(region().textContent).toContain("Still failing."));
  });

  it("two live alerts that connect in one update are both announced, in their order", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-alert live tone="info">Published v1.0.1.</bk-alert><bk-alert live tone="warning">This version removed the width.</bk-alert>`;
    document.body.append(host);
    const region = () => document.querySelector("[data-bk-announcer='']")!;
    await vi.waitFor(() => expect(region().children.length).toBe(2));
    expect(region().children[0].textContent).toContain("Published v1.0.1.");
    expect(region().children[1].textContent).toContain("This version removed the width.");
  });

  it("announces no marker comments of a template library (Lit renders its content)", async () => {
    const el = await mount(`<bk-alert live tone="warning"><!--?lit$074186629$-->This version removed the width.<!----></bk-alert>`);
    const region = () => document.querySelector("[data-bk-announcer='']")!;
    await vi.waitFor(() => expect(region().textContent).toContain("This version removed the width."));
    expect(region().textContent).not.toContain("lit$");
    expect(region().textContent).not.toContain("?");
    el.remove();
  });

  it("an empty live status says nothing, then announces the text that the app sets", async () => {
    const el = await mount(`<bk-alert live variant="inline" tone="success"></bk-alert>`);
    const region = () => document.querySelector("[data-bk-announcer='']");
    await new Promise((r) => setTimeout(r, 150));
    expect(region()?.textContent ?? "").not.toMatch(/^Success$/);
    el.textContent = "Saved.";
    await vi.waitFor(() => expect(region()!.textContent).toContain("Saved."));
  });

  it("a danger alert announces assertively", async () => {
    await mount(`<bk-alert live tone="danger">Payment failed.</bk-alert>`);
    const region = () => document.querySelector("[data-bk-announcer='assertive']")!;
    await vi.waitFor(() => expect(region().textContent).toContain("Payment failed."));
    expect(region().getAttribute("aria-live")).toBe("assertive");
  });

  it("a static alert does not announce", async () => {
    await mount(`<bk-alert>Plain</bk-alert>`);
    await new Promise((r) => setTimeout(r, 250));
    expect(document.querySelector("[data-bk-announcer]")?.textContent ?? "").not.toContain("Plain");
  });
});

describe("bk-alert autofocus", () => {
  it("takes focus once when it is first rendered, as a named region, and gives it up on blur", async () => {
    const el = await mount(`<bk-alert tone="success" heading="Saved" autofocus>Your changes are saved.</bk-alert>`);
    expect(document.activeElement).toBe(el);
    expect(el.getAttribute("tabindex")).toBe("-1");
    const internals = (el as unknown as { internals: ElementInternals }).internals;
    expect(internals.role).toBe("region");
    expect(internals.ariaLabel).toBe("Saved");
    el.blur();
    expect(el.hasAttribute("tabindex")).toBe(false);
    expect(internals.role).toBeNull();
  });

  it("an alert without autofocus does not take focus", async () => {
    const el = await mount(`<bk-alert>x</bk-alert>`);
    expect(document.activeElement).not.toBe(el);
  });
});

describe("bk-alert persist-key", () => {
  it("keeps a dismissal: the alert stays hidden on the next load", async () => {
    localStorage.removeItem("bk:alert:launch");
    const el = await mount(`<bk-alert banner dismissible persist-key="launch" heading="New: previews for every branch">Read the notes.</bk-alert>`);
    expect(el.hidden).toBe(false);
    el.shadowRoot!.querySelector<HTMLElement>("[part=close]")!.click();
    await el.updateComplete;
    expect(el.hidden).toBe(true);
    expect(localStorage.getItem("bk:alert:launch")).toBe("true");
    document.body.innerHTML = "";
    const again = await mount(`<bk-alert banner dismissible persist-key="launch" heading="New: previews for every branch">Read the notes.</bk-alert>`);
    expect(again.hidden).toBe(true);
    const other = await mount(`<bk-alert banner dismissible persist-key="next" heading="Another">Text.</bk-alert>`);
    expect(other.hidden).toBe(false);
    localStorage.removeItem("bk:alert:launch");
  });

  it("a cancelled dismissal keeps nothing", async () => {
    localStorage.removeItem("bk:alert:kept");
    const el = await mount(`<bk-alert dismissible persist-key="kept">Text.</bk-alert>`);
    el.addEventListener("cancel", (e) => e.preventDefault());
    el.dismiss();
    expect(el.hidden).toBe(false);
    expect(localStorage.getItem("bk:alert:kept")).toBeNull();
  });

  it("a status row: the dot is in the middle of the line, and the action does not change the height", async () => {
    const row = (action: string) => `<bk-alert variant="soft" tone="warning" style="width: 380px"><bk-status-dot slot="icon" tone="warning"></bk-status-dot><span>No printer connected</span>${action}</bk-alert>`;
    const plain = await mount(row(""));
    const height = plain.getBoundingClientRect().height;
    const el = await mount(row(`<bk-button slot="actions" size="sm">Connect</bk-button>`));
    await el.querySelector("bk-button")!.updateComplete;
    const middle = (e: Element) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; };
    expect(Math.abs(middle(el.querySelector("bk-status-dot")!) - middle(el.querySelector("span")!))).toBeLessThanOrEqual(1);
    expect(Math.abs(middle(el.querySelector("bk-button")!) - middle(el.querySelector("span")!))).toBeLessThanOrEqual(1);
    expect(el.getBoundingClientRect().height).toBe(height);
    const inner = el.shadowRoot!.querySelector(".box")!.getBoundingClientRect();
    expect(inner.right - el.querySelector("bk-button")!.getBoundingClientRect().right).toBeLessThanOrEqual(18);
  });
});
