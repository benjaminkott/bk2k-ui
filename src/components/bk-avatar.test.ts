import { afterEach, describe, expect, it } from "vitest";
import "./bk-avatar.js";
import "./bk-avatar-group.js";
import type { BkAvatar } from "./bk-avatar.js";
import type { BkAvatarGroup } from "./bk-avatar-group.js";
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;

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
  it("whitespace in the light DOM keeps the initials", async () => {
    const el = await mount<BkAvatar>(`<bk-avatar name="Ada Lindholm">
      </bk-avatar>`);
    await settle();
    await el.updateComplete;
    // The browser does not paint the fallback of a slot that has nodes: the initials must show.
    const walker = document.createTreeWalker(el.shadowRoot!, NodeFilter.SHOW_TEXT);
    const widths: number[] = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent!.includes("AL")) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      widths.push(range.getBoundingClientRect().width);
    }
    expect(Math.max(0, ...widths)).toBeGreaterThan(0);
  });

  it("is an image named by name and presence, decorative on request", async () => {
    const el = await mount<BkAvatar>(`<bk-avatar name="Ada Lindholm" status="online"></bk-avatar>`);
    expect(internals(el).role).toBe("img");
    expect(internals(el).ariaLabel).toBe("Ada Lindholm, online");
    expect(el.shadowRoot!.textContent).toContain("AL");
    el.decorative = true;
    await el.updateComplete;
    expect(internals(el).ariaHidden).toBe("true");
    expect(internals(el).role).toBeNull();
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

  it("the avatars overlap, and the initials stay in the middle of each avatar", async () => {
    const el = await mount<BkAvatarGroup>(`<bk-avatar-group><bk-avatar name="Alex Rivera" size="lg"></bk-avatar><bk-avatar name="Grace Holt" size="lg"></bk-avatar></bk-avatar-group>`);
    await settle();
    const [first, second] = [...el.querySelectorAll<BkAvatar>("bk-avatar")];
    await second.updateComplete;
    expect(second.getBoundingClientRect().left).toBeLessThan(first.getBoundingClientRect().right);
    const range = document.createRange();
    range.selectNodeContents(second.shadowRoot!.querySelector("slot")!);
    const text = range.getBoundingClientRect();
    const box = second.getBoundingClientRect();
    expect(Math.abs((text.left + text.right) / 2 - (box.left + box.right) / 2)).toBeLessThan(1);
  });

  it("shows at most max avatars and follows later changes of max", async () => {
    const group = await mount<BkAvatarGroup>(`<bk-avatar-group max="2"><bk-avatar name="A"></bk-avatar><bk-avatar name="B"></bk-avatar><bk-avatar name="C"></bk-avatar></bk-avatar-group>`);
    await group.updateComplete;
    const visible = () => [...group.querySelectorAll("bk-avatar")].filter((a) => !a.groupHidden && a.getBoundingClientRect().width > 0).length;
    const more = () => group.shadowRoot!.querySelector(".more")?.textContent;
    expect([visible(), more()]).toEqual([2, "+1"]);
    expect([...group.querySelectorAll("bk-avatar")].map((a) => a.getAttributeNames().join(" "))).toEqual(["name", "name", "name"]);
    group.max = 3;
    await group.updateComplete;
    expect([visible(), more()]).toEqual([3, undefined]);
  });
});

describe("bk-avatar hue", () => {
  it("hue maps to the --bk-hue-N tokens and wins over the name", async () => {
    const el = await mount<BkAvatar>(`<bk-avatar name="Ada Lindholm" hue="3"></bk-avatar>`);
    const plain = await mount<BkAvatar>(`<bk-avatar name="Ada Lindholm"></bk-avatar>`);
    const probe = document.createElement("i");
    document.body.append(probe);
    const colour = (css: string) => { probe.style.cssText = css; return getComputedStyle(probe).backgroundColor; };
    expect(getComputedStyle(el).backgroundColor).toBe(colour("background: var(--bk-hue-3-soft)"));
    expect(getComputedStyle(el).color).toBe(colour("background: var(--bk-hue-3-text)"));
    expect(getComputedStyle(plain).backgroundColor).not.toBe(getComputedStyle(el).backgroundColor);
  });
});

describe("bk-avatar status symbols", () => {
  const dot = (a: BkAvatar) => a.shadowRoot!.querySelector("bk-status-dot")!;
  it("shows a symbol per status from size md, a ring for offline at every size", async () => {
    document.body.innerHTML = ["online", "away", "busy", "offline"].map((s) => `<bk-avatar name="A B" status="${s}"></bk-avatar>`).join("")
      + `<bk-avatar name="A B" size="sm" status="online"></bk-avatar><bk-avatar name="A B" size="xs" status="offline"></bk-avatar>`;
    await settle();
    const avatars = [...document.querySelectorAll<BkAvatar>("bk-avatar")];
    await Promise.all(avatars.map((a) => a.updateComplete));
    expect(avatars.map((a) => [dot(a).getAttribute("icon"), dot(a).getAttribute("variant")])).toEqual([
      ["check", "solid"], ["schedule", "solid"], ["remove", "solid"], [null, "ring"], [null, "solid"], [null, "ring"],
    ]);
  });

  it("the offline ring is drawn, not empty", async () => {
    const a = await mount<BkAvatar>(`<bk-avatar name="A B" size="xl" status="offline"></bk-avatar>`);
    await dot(a).updateComplete;
    const inner = dot(a).shadowRoot!.querySelector(".dot")!;
    expect(getComputedStyle(inner).backgroundImage).toContain("radial-gradient");
  });
});

describe("bk-avatar-group: label, spread and the list of hidden people", () => {
  const group = (attrs: string) => mount<BkAvatarGroup>(`<bk-avatar-group ${attrs}>
    <bk-avatar name="Alex Rivera"></bk-avatar><bk-avatar name="Mina Okafor"></bk-avatar>
    <bk-avatar name="Jonas Lindqvist" status="away"></bk-avatar><bk-avatar name="Priya Raman"></bk-avatar></bk-avatar-group>`);
  const internals = (el: BkAvatarGroup) => (el as unknown as { internals: ElementInternals }).internals;

  it("label makes the row a named group", async () => {
    const el = await group(`label="Team"`);
    expect([internals(el).role, internals(el).ariaLabel]).toEqual(["group", "Team"]);
  });

  it("+N is a button that opens a list of the hidden people", async () => {
    const el = await group(`max="2"`);
    await settle();
    await el.updateComplete;
    const more = el.shadowRoot!.querySelector<HTMLButtonElement>("button.more")!;
    expect(more.getAttribute("aria-label")).toBe("Show 2 more people");
    more.click();
    await settle();
    const popover = el.shadowRoot!.querySelector("bk-popover")!;
    await (popover as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    const items = [...el.shadowRoot!.querySelectorAll("bk-item")];
    expect(items.map((i) => i.textContent!.trim())).toEqual(["Jonas Lindqvist", "Priya Raman"]);
    expect(items[0].getAttribute("description")).toBe("away");
    expect(popover.shadowRoot!.querySelector("[popover]")!.matches(":popover-open")).toBe(true);
  });

  it("spread puts the avatars side by side without overlap", async () => {
    const el = await group(`variant="spread"`);
    await settle();
    const [a, b] = [...el.querySelectorAll("bk-avatar")].map((x) => x.getBoundingClientRect());
    expect(b.left).toBeGreaterThan(a.right);
  });
});

describe("bk-avatar active", () => {
  it("draws the ring, names the state and lies on top in a group", async () => {
    const group = await mount<BkAvatarGroup>(`<bk-avatar-group><bk-avatar name="A B"></bk-avatar><bk-avatar name="C D" active></bk-avatar><bk-avatar name="E F"></bk-avatar></bk-avatar-group>`);
    await settle();
    const [, active, next] = [...group.querySelectorAll<BkAvatar>("bk-avatar")];
    await active.updateComplete;
    expect(internals(active).ariaLabel).toBe("C D, active");
    expect(getComputedStyle(active).boxShadow).toContain("0px 0px 0px 4px");
    expect(Number(getComputedStyle(active).zIndex)).toBeGreaterThan(Number(getComputedStyle(next).zIndex));
  });
});
