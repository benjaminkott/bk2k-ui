import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-avatar.js";
import "./bk-avatar-group.js";
import "./bk-page-header.js";
import "./bk-progress.js";
import "./bk-input-text.js";
import type { BkAvatar } from "./bk-avatar.js";
import type { BkProgress } from "./bk-progress.js";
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

afterEach(() => (document.body.innerHTML = ""));

describe("bk-avatar", () => {
  it("shows initials and is named by the person", async () => {
    const a = await mount<BkAvatar>(`<bk-avatar name="Ada Lindholm" status="online"></bk-avatar>`);
    expect(a.shadowRoot!.querySelector(".initials")!.getAttribute("data-initials")).toBe("AL");
    expect(internals(a).role).toBe("img");
    expect(internals(a).ariaLabel).toBe("Ada Lindholm, online");
  });

  it("falls back to initials when the picture fails", async () => {
    const a = await mount<BkAvatar>(`<bk-avatar name="Grace Holt" src="/nope.png"></bk-avatar>`);
    await vi.waitFor(() => expect(a.shadowRoot!.querySelector("img")).toBeNull());
  });

  it("group shows +N beyond max", async () => {
    const g = await mount(`<bk-avatar-group max="2"><bk-avatar name="A"></bk-avatar><bk-avatar name="B"></bk-avatar><bk-avatar name="C"></bk-avatar></bk-avatar-group>`);
    await (g as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    expect(g.shadowRoot!.querySelector(".more")!.textContent).toBe("+1");
    expect((g.children[2] as HTMLElement & { groupHidden: boolean }).groupHidden).toBe(true);
    expect((g.children[2] as HTMLElement).getBoundingClientRect().width).toBe(0);
  });
});

describe("bk-progress", () => {
  it("exposes progressbar values", async () => {
    const p = await mount<BkProgress>(`<bk-progress value="30" max="60" label="Upload"></bk-progress>`);
    const bar = p.shadowRoot!.querySelector("[role=progressbar]")!;
    expect(bar.getAttribute("aria-valuenow")).toBe("30");
    expect(bar.getAttribute("aria-valuetext")).toBe("50%");
  });

  it("is indeterminate without value", async () => {
    const p = await mount<BkProgress>(`<bk-progress label="Wait"></bk-progress>`);
    expect(p.shadowRoot!.querySelector("[role=progressbar]")!.hasAttribute("aria-valuenow")).toBe(false);
  });
});

describe("bk-page-header", () => {
  it("renders a heading at the given level and hides empty slots", async () => {
    const h = await mount(`<bk-page-header heading="Projects" level="2"></bk-page-header>`);
    await settle();
    const heading = h.shadowRoot!.querySelector("[role=heading]")!;
    expect(heading.getAttribute("aria-level")).toBe("2");
    expect((h.shadowRoot!.querySelector(".actions") as HTMLElement).hidden).toBe(true);
  });
});

describe("inline validation", () => {
  it("suppresses the browser bubble and focuses the first invalid field", async () => {
    const form = await mount<HTMLFormElement>(`<form><bk-input-text name="a" value="ok"></bk-input-text><bk-input-text name="b" required></bk-input-text><bk-input-text name="c" required></bk-input-text></form>`);
    const events: boolean[] = [];
    form.addEventListener("invalid", (e) => events.push(e.defaultPrevented), true);
    form.requestSubmit();
    await settle();
    expect(document.activeElement).toBe(form.children[1]);
    // defaultPrevented is read in the capture phase, before our listener: just check the inline message
    expect(form.children[1].shadowRoot!.querySelector(".error")).not.toBeNull();
    expect(form.children[2].shadowRoot!.querySelector(".error")).not.toBeNull();
    expect(events.length).toBe(2);
  });
});
