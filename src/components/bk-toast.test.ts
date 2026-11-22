import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-button.js";
import "./bk-toast.js";
import type { BkToast } from "./bk-toast.js";
import { toast } from "./bk-toaster.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkToast> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-toast")!;
  await el.updateComplete;
  return el;
}
const $ = (el: Element, sel: string) => el.shadowRoot!.querySelector<HTMLElement>(sel)!;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-toast", () => {
  it("renders inline content without a surface: tone icon, heading, message, action", async () => {
    const el = await mount(`<bk-toast tone="success" heading="Published">The project is live.<bk-button slot="actions">View</bk-button></bk-toast>`);
    expect($(el, ".icon").getAttribute("name")).toBe("check-circle");
    expect($(el, ".heading").textContent).toBe("Published");
    expect(el.textContent).toContain("The project is live.");
    expect($(el, ".actions").hidden).toBe(false);
    expect($(el, ".close")).toBeNull();
    const s = getComputedStyle($(el, "[part=base]"));
    expect(s.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(s.boxShadow).toBe("none");
    expect(s.borderTopStyle).toBe("none");
    expect(getComputedStyle(el).backgroundColor).toBe("rgba(0, 0, 0, 0)");
  });

  it("icon `none` hides the icon; no actions take no space", async () => {
    const el = await mount(`<bk-toast icon="none">Plain</bk-toast>`);
    expect($(el, ".icon")).toBeNull();
    expect($(el, ".actions").hidden).toBe(true);
  });

  it("dismiss button: keyboard reachable, cancel (cancelable) then hidden and close", async () => {
    const el = await mount(`<bk-toast dismissible>Saved</bk-toast>`);
    const events: string[] = [];
    el.addEventListener("cancel", () => events.push("cancel"));
    el.addEventListener("close", () => events.push("close"));
    const close = $(el, ".close");
    expect(close.getAttribute("label")).toBe("Dismiss");
    (document.activeElement as HTMLElement | null)?.blur();
    await userEvent.keyboard("{Tab}");
    await userEvent.keyboard("{Enter}");
    expect(events).toEqual(["cancel", "close"]);
    expect(el.hidden).toBe(true);
  });

  it("a cancelled cancel keeps it", async () => {
    const el = await mount(`<bk-toast dismissible dismiss-label="Hide">Saved</bk-toast>`);
    el.addEventListener("cancel", (e) => e.preventDefault());
    expect($(el, ".close").getAttribute("label")).toBe("Hide");
    el.dismiss();
    expect(el.hidden).toBe(false);
  });
});

describe("bk-toaster with bk-toast", () => {
  it("renders each toast as a bk-toast on its own overlay surface", async () => {
    toast("Upload failed", { tone: "danger", heading: "Error", duration: 0 });
    const toaster = document.querySelector("bk-toaster")!;
    await toaster.updateComplete;
    const surface = toaster.shadowRoot!.querySelector<HTMLElement>(".toast")!;
    const item = surface.querySelector("bk-toast")!;
    await item.updateComplete;
    expect(item.tone).toBe("danger");
    expect(item.heading).toBe("Error");
    expect(item.dismissible).toBe(true);
    expect(getComputedStyle(surface).boxShadow).not.toBe("none");
    expect(toaster.shadowRoot!.querySelector("#assertive")).not.toBeNull();
  });

  it("the action runs and hides the toast; dismiss hides it with the exit transition", async () => {
    let ran = 0;
    toast("Comment deleted", { duration: 0, action: { label: "Undo", onClick: () => ran++ } });
    toast("Second", { duration: 0, icon: false });
    const toaster = document.querySelector("bk-toaster")!;
    await toaster.updateComplete;
    const [first, second] = toaster.shadowRoot!.querySelectorAll("bk-toast");
    await second.updateComplete;
    expect(second.icon).toBe("none");
    first.querySelector("bk-button")!.click();
    expect(ran).toBe(1);
    await toaster.updateComplete;
    expect(toaster.shadowRoot!.querySelectorAll(".toast.leaving").length).toBe(1);
    second.dismiss();
    await toaster.updateComplete;
    expect(second.hidden).toBe(false); // the toaster animates it out instead
    expect(toaster.shadowRoot!.querySelectorAll(".toast.leaving").length).toBe(2);
    await vi.waitFor(() => expect(toaster.shadowRoot!.querySelectorAll("bk-toast").length).toBe(0));
    expect(toaster.matches(":popover-open")).toBe(false);
  });
});
