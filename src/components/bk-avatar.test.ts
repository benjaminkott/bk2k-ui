import { afterEach, describe, expect, it } from "vitest";
import "./bk-avatar-group.js";
import type { BkAvatar } from "./bk-avatar.js";
import type { BkAvatarGroup } from "./bk-avatar-group.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.firstElementChild as T & { updateComplete: Promise<unknown> };
  await el.updateComplete;
  return el;
}

afterEach(() => (document.body.innerHTML = ""));

describe("bk-avatar", () => {
  it("is an image named by name and presence, decorative on request", async () => {
    const el = await mount<BkAvatar>(`<bk-avatar name="Ada Lovelace" status="online"></bk-avatar>`);
    expect(el.getAttribute("role")).toBe("img");
    expect(el.getAttribute("aria-label")).toBe("Ada Lovelace, online");
    expect(el.shadowRoot!.textContent).toContain("AL");
    el.decorative = true;
    await el.updateComplete;
    expect(el.getAttribute("aria-hidden")).toBe("true");
    expect(el.hasAttribute("role")).toBe(false);
  });

  it("shows the presence as a bk-status-dot in the matching tone", async () => {
    const el = await mount<BkAvatar>(`<bk-avatar name="Ada" status="busy"></bk-avatar>`);
    const dot = el.shadowRoot!.querySelector("bk-status-dot")!;
    expect(dot.getAttribute("tone")).toBe("danger");
    expect(dot.getAttribute("part")).toBe("status");
  });

  it("takes its diameter from size", async () => {
    const el = await mount<BkAvatar>(`<bk-avatar name="Ada" size="xl"></bk-avatar>`);
    expect(el.getBoundingClientRect().width).toBe(56);
  });
});

describe("bk-avatar-group", () => {
  it("the +N has the size of the avatars", async () => {
    const el = await mount<BkAvatarGroup>(`<bk-avatar-group max="2"><bk-avatar name="A B" size="sm"></bk-avatar><bk-avatar name="C D" size="sm"></bk-avatar>
      <bk-avatar name="E F" size="sm"></bk-avatar></bk-avatar-group>`);
    await settle();
    await el.updateComplete;
    const more = el.shadowRoot!.querySelector(".more")!.getBoundingClientRect();
    const avatar = el.querySelector("bk-avatar")!.getBoundingClientRect();
    expect(more.height).toBe(avatar.height);
  });

  it("shows at most max avatars and follows later changes of max", async () => {
    const group = await mount<BkAvatarGroup>(`<bk-avatar-group max="2"><bk-avatar name="A"></bk-avatar><bk-avatar name="B"></bk-avatar><bk-avatar name="C"></bk-avatar></bk-avatar-group>`);
    await group.updateComplete;
    const visible = () => [...group.querySelectorAll("bk-avatar")].filter((a) => !a.hidden).length;
    const more = () => group.shadowRoot!.querySelector(".more")?.textContent;
    expect([visible(), more()]).toEqual([2, "+1"]);
    group.max = 3;
    await group.updateComplete;
    expect([visible(), more()]).toEqual([3, undefined]);
  });
});
