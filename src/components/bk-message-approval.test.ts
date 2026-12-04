import { afterEach, describe, expect, it } from "vitest";
import "./bk-message-approval.js";
import type { ApprovalDecideDetail, BkMessageApproval } from "./bk-message-approval.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as T;
}

afterEach(() => (document.body.innerHTML = ""));

describe("bk-message-approval", () => {
  it("decide fires and sets outcome; the actions go and a line stays", async () => {
    const el = await mount<BkMessageApproval>(`<bk-message-approval heading="Run a command">rm -rf dist/</bk-message-approval>`);
    const got: boolean[] = [];
    el.addEventListener("decide", (e) => got.push((e as CustomEvent<ApprovalDecideDetail>).detail.approved));
    const allow = el.shadowRoot!.querySelector<HTMLElement>("[data-decision=allow]")!;
    expect(allow.textContent!.trim()).toBe("Allow");
    allow.click();
    await el.updateComplete;
    expect(got).toEqual([true]);
    expect(el.outcome).toBe("approved");
    expect(el.shadowRoot!.querySelector("[part=actions]")).toBeNull();
    expect(el.shadowRoot!.querySelector("[part=outcome]")!.textContent!.trim()).toBe("You approved");
    // Decided once: a second decision does nothing.
    expect(el.decide(false)).toBe(false);
  });

  it("a cancelled decide leaves the request open; slotted buttons with data-decision decide", async () => {
    const el = await mount<BkMessageApproval>(`<bk-message-approval heading="Deploy"><button slot="actions" data-decision="deny">No</button></bk-message-approval>`);
    el.addEventListener("decide", (e) => e.preventDefault(), { once: true });
    el.querySelector("button")!.click();
    await el.updateComplete;
    expect(el.outcome).toBeUndefined();
    el.querySelector("button")!.click();
    await el.updateComplete;
    expect(el.outcome).toBe("denied");
  });

  it("is a group named by its heading", async () => {
    const el = await mount<BkMessageApproval>(`<bk-message-approval heading="Run a command"></bk-message-approval>`);
    const internals = (el as unknown as { internals: ElementInternals }).internals;
    expect(internals.role).toBe("group");
    expect(internals.ariaLabel).toBe("Run a command");
    expect([el.tone, el.hasAttribute("tone")]).toEqual(["attention", false]);
  });
});
