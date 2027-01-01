import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-button.js";
import "./bk-toast.js";
import "./bk-dialog.js";
import type { BkDialog } from "./bk-dialog.js";
import type { BkToast } from "./bk-toast.js";
import { toast } from "./bk-toast-group.js";
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;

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

// Vitest runs test files in parallel pages. A page in the background has `document.hidden`, and the group then holds
// its timers. Each test starts with a visible page, so the timers of a toast run.
// An earlier test file can leave the pointer where the toasts show. The group then holds its timers, as it does for a
// user. Each test moves the pointer to the top-left corner, away from the toasts.
beforeEach(async () => {
  Object.defineProperty(document, "hidden", { value: false, configurable: true });
  const corner = document.createElement("div");
  Object.assign(corner.style, { position: "fixed", insetBlockStart: "0", insetInlineStart: "0", inlineSize: "8px", blockSize: "8px" });
  document.body.append(corner);
  await userEvent.hover(corner);
  corner.remove();
});

afterEach(() => {
  document.body.innerHTML = "";
  delete (document as unknown as Record<string, unknown>).hidden;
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

  it("an action is beside a short text and below a long one, which keeps its width", async () => {
    const show = async (text: string) => {
      const el = await mount(`<bk-toast dismissible>${text}<bk-button slot="actions" size="sm" variant="ghost">Open settings</bk-button></bk-toast>`);
      el.style.width = "328px";
      const box = (e: Element) => e.getBoundingClientRect();
      return { text: box($(el, ".text")), action: box(el.querySelector("bk-button")!), close: box($(el, ".close")), host: box(el) };
    };
    const short = await show("Saved");
    expect(short.action.top).toBeLessThan(short.text.bottom);
    expect(short.action.left).toBeGreaterThanOrEqual(short.text.right);
    expect(short.close.left).toBeGreaterThanOrEqual(short.action.right);
    const long = await show("A new version is available. New projects still start on the old one, and you can change that in the settings.");
    expect(long.text.width).toBeGreaterThan(220);
    // A solid button needs a visible distance from the text.
    expect(long.action.top - long.text.bottom).toBeGreaterThanOrEqual(8);
    expect(long.action.right).toBeLessThanOrEqual(long.host.right);
    expect(long.close.top).toBeLessThan(long.text.top + 8);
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

describe("bk-toast-group with bk-toast", () => {
  it("renders each toast as a bk-toast on its own overlay surface", async () => {
    toast("Upload failed", { tone: "danger", heading: "Error", duration: 0 });
    const toaster = document.querySelector("bk-toast-group")!;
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
    const toaster = document.querySelector("bk-toast-group")!;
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

  it("the handle still hides the toast when called, and update() changes it in place", async () => {
    const handle = toast("Uploading", { loading: true });
    const toaster = document.querySelector("bk-toast-group")!;
    await toaster.updateComplete;
    expect(typeof handle).toBe("function");
    expect(typeof handle.id).toBe("number");
    expect(toaster.shadowRoot!.querySelector("bk-spinner")).not.toBeNull();
    handle.update("Uploaded", { tone: "success" });
    await toaster.updateComplete;
    const el = toaster.shadowRoot!.querySelector("bk-toast")!;
    expect(el.textContent).toContain("Uploaded");
    expect(el.tone).toBe("success");
    expect(toaster.shadowRoot!.querySelector("bk-spinner")).toBeNull();
    expect(toaster.shadowRoot!.querySelectorAll("bk-toast").length).toBe(1);
    await vi.waitFor(() => expect(toaster.shadowRoot!.querySelector("#polite")!.textContent).toContain("Uploaded"));
    handle();
    await toaster.updateComplete;
    expect(toaster.shadowRoot!.querySelectorAll(".toast.leaving").length).toBe(1);
  });

  it("progress() moves the bar and the text in place; update() ends the bar", async () => {
    const cancel = vi.fn();
    const handle = toast("File 1 of 4", { heading: "Export", progress: null, actions: [{ label: "Cancel", onClick: cancel }] });
    const toaster = document.querySelector("bk-toast-group")!, root = toaster.shadowRoot!;
    await toaster.updateComplete;
    const bar = root.querySelector("bk-progress")!, button = root.querySelector("bk-toast bk-button") as HTMLElement;
    await bar.updateComplete;
    expect([bar.value, bar.running, bar.label]).toEqual([undefined, true, "Export"]);
    // The bar is the bottom edge of the toast, from side to side.
    const box = root.querySelector(".toast")!.getBoundingClientRect(), edge = bar.getBoundingClientRect();
    expect(Math.abs(edge.width - box.width)).toBeLessThanOrEqual(2);
    expect(Math.abs(edge.bottom - box.bottom)).toBeLessThanOrEqual(1);
    await vi.waitFor(() => expect(root.querySelector("#polite")!.textContent).toContain("File 1 of 4"));
    button.focus();
    handle.progress(0.5, "File 2 of 4");
    await toaster.updateComplete;
    expect(root.querySelector("bk-progress")).toBe(bar);
    expect(bar.value).toBe(0.5);
    expect(root.querySelector("bk-toast")!.textContent).toContain("File 2 of 4");
    expect(root.activeElement).toBe(button);
    expect(root.querySelector("#polite")!.textContent).not.toContain("File 2 of 4");
    handle.progress(0.75);
    await toaster.updateComplete;
    expect(root.querySelector("bk-toast")!.textContent).toContain("File 2 of 4");
    handle.update("4 files are ready.", { tone: "success" });
    await toaster.updateComplete;
    // The full bar shows for a moment, for the eye only.
    expect([bar.isConnected, bar.value, bar.tone, bar.getAttribute("aria-hidden")]).toEqual([true, 1, "success", "true"]);
    expect(root.querySelector("bk-toast bk-button")).toBeNull();
    await vi.waitFor(() => expect(root.querySelector("bk-progress")).toBeNull(), { timeout: 3000 });
    handle.close();
  });

  it("toast.promise shows loading, then success or error from the result", async () => {
    const ok = toast.promise(Promise.resolve(2), { loading: "Saving", success: (n) => `Saved ${n}`, error: "No" });
    const toaster = document.querySelector("bk-toast-group")!;
    await toaster.updateComplete;
    expect(toaster.shadowRoot!.querySelector("bk-toast")!.textContent).toContain("Saving");
    await ok;
    await settle();
    await toaster.updateComplete;
    expect(toaster.shadowRoot!.querySelector("bk-toast")!.textContent).toContain("Saved 2");
    const bad = toast.promise(Promise.reject(new Error("x")), { loading: "Saving", success: "Ok", error: (e) => `Failed ${(e as Error).message}` });
    await bad.catch(() => {});
    await settle();
    await toaster.updateComplete;
    const toasts = [...toaster.shadowRoot!.querySelectorAll("bk-toast")];
    expect(toasts.at(-1)!.textContent).toContain("Failed x");
    expect(toasts.at(-1)!.tone).toBe("danger");
  });
});

describe("bk-toast-group timing and modals", () => {
  it("keeps a toast with an action until it is dismissed; one without hides by its duration", async () => {
    vi.useFakeTimers();
    try {
      toast("Deleted", { action: { label: "Undo", onClick: () => {} } });
      toast("Saved", { duration: 100 });
      const toaster = document.querySelector("bk-toast-group")!;
      await vi.advanceTimersByTimeAsync(10000);
      await toaster.updateComplete;
      const texts = [...toaster.shadowRoot!.querySelectorAll("bk-toast")].map((t) => t.textContent);
      expect(texts.length).toBe(1);
      expect(texts[0]).toContain("Deleted");
    } finally { vi.useRealTimers(); }
  });

  it("moves into an open modal dialog so toasts are not inert, and back when it closes", async () => {
    document.body.innerHTML = `<bk-dialog heading="Edit">Body</bk-dialog>`;
    const dialog = document.querySelector("bk-dialog") as BkDialog;
    await dialog.updateComplete;
    dialog.show();
    await dialog.updateComplete;
    toast("Saved", { duration: 0 });
    const toaster = document.querySelector("bk-toast-group")!;
    await toaster.updateComplete;
    expect(toaster.parentElement).toBe(dialog);
    expect(toaster.matches(":popover-open")).toBe(true);
    expect(toaster.matches(":is([inert], [inert] *)")).toBe(false);
    dialog.close();
    await vi.waitFor(() => expect(toaster.parentElement).toBe(document.body));
  });

  it("toasts that show move into a native dialog that opens later, and back when it closes", async () => {
    document.body.innerHTML = `<dialog>First</dialog><dialog>Second</dialog>`;
    const [first, second] = document.querySelectorAll("dialog");
    toast("Saved", { duration: 0 });
    const toaster = document.querySelector("bk-toast-group")!;
    await toaster.updateComplete;
    first.showModal();
    await vi.waitFor(() => expect(toaster.parentElement).toBe(first));
    expect(toaster.matches(":popover-open")).toBe(true);
    second.showModal();
    await vi.waitFor(() => expect(toaster.parentElement).toBe(second));
    second.close();
    await vi.waitFor(() => expect(toaster.parentElement).toBe(first));
    first.close();
    await vi.waitFor(() => expect(toaster.parentElement).toBe(document.body));
    expect(toaster.matches(":popover-open")).toBe(true);
  });

  it.each(["bk-dialog", "dialog"])("an open %s that the app removes does not take the toasts with it", async (tag) => {
    document.body.innerHTML = `<bk-toast-group position="top-center"></bk-toast-group><${tag}>Edit</${tag}>`;
    const dialog = document.querySelector(tag) as BkDialog & HTMLDialogElement;
    const toaster = document.querySelector("bk-toast-group")!;
    await dialog.updateComplete;
    if (tag === "dialog") dialog.showModal();
    else dialog.show();
    await dialog.updateComplete;
    toast("Saved", { duration: 0 });
    expect(toaster.parentElement).toBe(dialog);
    dialog.remove();
    toast("Again", { duration: 0 });
    expect([...document.querySelectorAll("bk-toast-group")]).toEqual([toaster]);
    await toaster.updateComplete;
    expect(toaster.matches(":popover-open")).toBe(true);
    expect(toaster.shadowRoot!.querySelectorAll(".toast")).toHaveLength(2);
    // The app removes the group itself: it stays away.
    toaster.remove();
    await settle();
    expect(document.querySelector("bk-toast-group")).toBeNull();
  });
});

describe("bk-toast-group stacked, swipe and hidden tab", () => {
  const group = async () => {
    const g = document.createElement("bk-toast-group");
    g.stacked = true;
    document.body.append(g);
    await g.updateComplete;
    return g;
  };
  const surfaces = (g: Element) => [...g.shadowRoot!.querySelectorAll<HTMLElement>(".toast")];

  it("items is no public property", async () => {
    const g = await group();
    expect((g.constructor as unknown as { properties: Record<string, unknown> }).properties.items).toMatchObject({ state: true });
  });

  it("a deck: the newest toast is in front and the older ones are smaller; it opens on focus", async () => {
    const g = await group();
    g.show("First", { duration: 0, action: { label: "Undo", onClick: () => {} } });
    g.show("Second", { duration: 0 });
    g.show("Third", { duration: 0 });
    await g.updateComplete;
    const [a, , c] = surfaces(g);
    expect(a.style.getPropertyValue("--_bk-toast-group-depth")).toBe("2");
    expect(c.style.getPropertyValue("--_bk-toast-group-depth")).toBe("0");
    expect(getComputedStyle(g).display).toBe("grid");
    const small = a.getBoundingClientRect().width, big = c.getBoundingClientRect().width;
    expect(small).toBeLessThan(big);
    g.dispatchEvent(new FocusEvent("focusin"));
    expect(g.hasAttribute("data-expanded")).toBe(true);
    expect(getComputedStyle(g).display).toBe("flex");
    g.dispatchEvent(new FocusEvent("focusout"));
    expect(g.hasAttribute("data-expanded")).toBe(false);
  });

  it("a swipe past the threshold removes the toast and fires close; a short swipe snaps back", async () => {
    const g = await group();
    g.show("Swipe me", { duration: 0 });
    await g.updateComplete;
    const el = surfaces(g)[0];
    const toastEl = el.querySelector("bk-toast")!;
    let closed = 0;
    toastEl.addEventListener("close", () => closed++);
    const fire = (type: string, x: number) => el.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: "touch", isPrimary: true, clientX: x, clientY: 10, bubbles: true }));
    fire("pointerdown", 100);
    fire("pointermove", 120);
    fire("pointerup", 120);
    expect(closed).toBe(0);
    expect(el.style.translate).toBe("");
    fire("pointerdown", 100);
    fire("pointermove", 220);
    fire("pointerup", 420);
    expect(closed).toBe(1);
    await vi.waitFor(() => expect(surfaces(g)).toHaveLength(0));
  });

  it("the name of the region follows the language; a name of the app stays", async () => {
    const g = await group();
    expect(internals(g).ariaLabel).toBe("Notifications");
    document.documentElement.lang = "de";
    try {
      await vi.waitFor(() => expect(internals(g).ariaLabel).toBe("Benachrichtigungen"));
      const own = document.createElement("bk-toast-group");
      own.setAttribute("aria-label", "Messages");
      document.body.append(own);
      await own.updateComplete;
      expect(own.getAttribute("aria-label")).toBe("Messages");
    } finally {
      document.documentElement.lang = "";
    }
    await vi.waitFor(() => expect(internals(g).ariaLabel).toBe("Notifications"));
  });

  it("max: a new toast dismisses the oldest toast with a timer; toasts without a timer wait behind a line", async () => {
    const g = document.createElement("bk-toast-group");
    g.max = 2;
    document.body.append(g);
    await g.updateComplete;
    const live = () => surfaces(g).filter((t) => !t.classList.contains("leaving")).map((t) => t.querySelector("bk-toast")!.textContent!.trim());
    const more = () => g.shadowRoot!.querySelector<HTMLElement>("[part=more]");
    g.show("Saved 1");
    g.show("Saved 2");
    g.show("Saved 3");
    await g.updateComplete;
    expect(live()).toEqual(["Saved 2", "Saved 3"]);
    expect(more()).toBeNull();
    const sticky = [1, 2, 3].map((n) => g.show(`Sticky ${n}`, { duration: 0 }));
    await g.updateComplete;
    // The toasts with a timer go first; the oldest sticky toast waits.
    expect(live()).toEqual(["Sticky 2", "Sticky 3"]);
    expect(more()!.textContent!.trim()).toBe("1 more notification");
    sticky[2].close();
    await g.updateComplete;
    expect(live()).toEqual(["Sticky 1", "Sticky 2"]);
    expect(more()).toBeNull();
  });

  it("timers wait while the tab is hidden", async () => {
    vi.useFakeTimers();
    try {
      const g = await group();
      g.show("Soon", { duration: 100 });
      await g.updateComplete;
      Object.defineProperty(document, "hidden", { value: true, configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
      await vi.advanceTimersByTimeAsync(5000);
      await g.updateComplete;
      expect(surfaces(g)).toHaveLength(1);
      Object.defineProperty(document, "hidden", { value: false, configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
      await vi.advanceTimersByTimeAsync(1000);
      await g.updateComplete;
      expect(surfaces(g)).toHaveLength(0);
    } finally {
      delete (document as unknown as Record<string, unknown>).hidden;
      vi.useRealTimers();
    }
  });
});

describe("bk-toast-group repeats", () => {
  const group = async () => {
    const g = document.createElement("bk-toast-group");
    document.body.append(g);
    await g.updateComplete;
    return g;
  };
  const live = (g: Element) => [...g.shadowRoot!.querySelectorAll<HTMLElement>(".toast:not(.leaving) bk-toast")];

  it("an equal toast replaces the toast that shows; another tone, heading, `duplicate` or `loading` shows a new toast", async () => {
    const g = await group();
    g.max = 10;
    const a = g.show("Saved", { tone: "success" });
    const b = g.show("Saved", { tone: "success" });
    await g.updateComplete;
    expect(live(g)).toHaveLength(1);
    expect(b.id).toBe(a.id);
    g.show("Saved");
    g.show("Saved", { tone: "success", heading: "Draft" });
    g.show("Saved", { tone: "success", duplicate: true });
    g.show("Saving", { loading: true });
    g.show("Saving", { loading: true });
    await g.updateComplete;
    expect(live(g)).toHaveLength(5 + 1);
    b.close();
    await g.updateComplete;
    expect(live(g)).toHaveLength(5);
  });

  it("a repeat starts the timer of the toast again", async () => {
    vi.useFakeTimers();
    try {
      const g = await group();
      g.show("Saved", { duration: 1000 });
      await vi.advanceTimersByTimeAsync(800);
      g.show("Saved", { duration: 1000 });
      await vi.advanceTimersByTimeAsync(800);
      await g.updateComplete;
      expect(live(g)).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(500);
      await g.updateComplete;
      expect(live(g)).toHaveLength(0);
    } finally { vi.useRealTimers(); }
  });

  it("announces a repeated error again, and a quick series of repeats only once more", async () => {
    const g = await group();
    const region = g.shadowRoot!.querySelector("#assertive")!;
    const said: string[] = [];
    new MutationObserver(() => region.textContent && said.push(region.textContent)).observe(region, { childList: true, characterData: true, subtree: true });
    g.show("Cannot save.", { tone: "danger" });
    await vi.waitFor(() => expect(said).toEqual(["Cannot save."]));
    await new Promise((r) => setTimeout(r, 1100));
    g.show("Cannot save.", { tone: "danger" });
    await vi.waitFor(() => expect(said).toHaveLength(2));
    // Three repeats in the same second: one announcement at the end of the second.
    g.show("Cannot save.", { tone: "danger" });
    g.show("Cannot save.", { tone: "danger" });
    g.show("Cannot save.", { tone: "danger" });
    await new Promise((r) => setTimeout(r, 300));
    expect(said).toHaveLength(2);
    await vi.waitFor(() => expect(said).toHaveLength(3), { timeout: 2000 });
    await new Promise((r) => setTimeout(r, 1200));
    expect(said).toHaveLength(3);
    expect(live(g)).toHaveLength(1);
  });
});

describe("bk-toast-group actions and silent updates", () => {
  const toaster = () => document.querySelector("bk-toast-group")!;
  const buttons = () => [...toaster().shadowRoot!.querySelectorAll<HTMLElement & { variant: string }>(".toast:not(.leaving) bk-button[slot=actions]")];
  const rendered = async () => {
    await toaster().updateComplete;
    for (const b of buttons()) await (b as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  };
  const listen = (id: string) => {
    const region = toaster().shadowRoot!.querySelector(`#${id}`)!;
    const said: string[] = [];
    new MutationObserver(() => region.textContent && said.push(region.textContent)).observe(region, { childList: true, characterData: true, subtree: true });
    return said;
  };
  const restart = (ran: string[] = []) => ({ actions: [
    { label: "Restart now", variant: "solid" as const, onClick: () => ran.push("now") },
    { label: "In 5 minutes", onClick: () => ran.push("later") },
    { label: "Do not restart", onClick: () => ran.push("no") },
  ] });
  const opener = () => {
    const b = document.createElement("button");
    b.textContent = "Open";
    document.body.append(b);
    b.focus();
    return b;
  };

  it("shows each action with its variant, after `action`; a click runs it once and hides the toast", async () => {
    const ran: string[] = [];
    toast("Restart", { action: { label: "Details", onClick: () => ran.push("details") }, ...restart(ran) });
    await rendered();
    expect(buttons().map((b) => b.textContent)).toEqual(["Details", "Restart now", "In 5 minutes", "Do not restart"]);
    expect(buttons().map((b) => b.variant)).toEqual(["ghost", "solid", "ghost", "ghost"]);
    const later = buttons()[2];
    later.click();
    later.click();
    expect(ran).toEqual(["later"]);
    await rendered();
    expect(toaster().shadowRoot!.querySelectorAll(".toast.leaving")).toHaveLength(1);
  });

  it("a toast with actions has no timer and waits over `max`", async () => {
    vi.useFakeTimers();
    try {
      const g = document.createElement("bk-toast-group");
      g.max = 1;
      document.body.append(g);
      g.show("Restart", restart());
      g.show("Saved", { duration: 100 });
      await vi.advanceTimersByTimeAsync(10000);
      await g.updateComplete;
      expect([...g.shadowRoot!.querySelectorAll("bk-toast")].map((t) => t.textContent!.includes("Restart"))).toEqual([true]);
    } finally { vi.useRealTimers(); }
  });

  it("the action labels count for equality; a repeat does not double the buttons", async () => {
    const a = toast("Restart", restart());
    expect(toast("Restart", restart()).id).toBe(a.id);
    expect(toast("Restart", { actions: restart().actions.slice(1) }).id).not.toBe(a.id);
    const one = { label: "Undo", onClick: () => {} };
    const b = toast("Deleted", { action: one });
    expect(toast("Deleted", { actions: [one] }).id).toBe(b.id);
    await rendered();
    expect(buttons().filter((x) => x.textContent === "Undo")).toHaveLength(1);
  });

  it("update() removes the actions unless it sets them again", async () => {
    const t = toast("Restart", restart());
    t.update("Still", restart());
    await rendered();
    expect(buttons()).toHaveLength(3);
    t.update("Done", { silent: true });
    await rendered();
    expect(buttons()).toHaveLength(0);
  });

  it("a silent update announces nothing and keeps the focus and the button; a normal update announces", async () => {
    const ran: string[] = [];
    const t = toast("Restart in 42 s", restart());
    await rendered();
    const said = listen("polite");
    await vi.waitFor(() => expect(said).toEqual(["Restart in 42 s"]));
    const button = buttons()[1];
    button.focus();
    t.update("Restart in 41 s", { ...restart(ran), silent: true });
    await rendered();
    await new Promise((r) => setTimeout(r, 100));
    expect(said).toEqual(["Restart in 42 s"]);
    expect(toaster().shadowRoot!.querySelector("bk-toast")!.textContent).toContain("41 s");
    expect(buttons()[1]).toBe(button);
    expect(toaster().shadowRoot!.activeElement).toBe(button);
    t.update("Restart in 10 s", restart(ran));
    await vi.waitFor(() => expect(said).toEqual(["Restart in 42 s", "Restart in 10 s"]));
    await userEvent.keyboard("{Enter}");
    expect(ran).toEqual(["later"]);
  });

  it("a silent update keeps the running timer; `duration` sets a new one", async () => {
    vi.useFakeTimers();
    try {
      const t = toast("3", { duration: 1000 });
      const count = () => toaster().shadowRoot!.querySelectorAll(".toast").length;
      await vi.advanceTimersByTimeAsync(800);
      t.update("2", { silent: true });
      await vi.advanceTimersByTimeAsync(500);
      await toaster().updateComplete;
      expect(count()).toBe(0);
      const u = toast("3", { duration: 1000 });
      await vi.advanceTimersByTimeAsync(800);
      u.update("2", { silent: true, duration: 1000 });
      await vi.advanceTimersByTimeAsync(800);
      await toaster().updateComplete;
      expect(count()).toBe(1);
    } finally { vi.useRealTimers(); }
  });

  it("gives the focus back when a toast hides or loses its buttons while one has the focus", async () => {
    const before = opener();
    toast("Restart", restart());
    await rendered();
    buttons()[0].focus();
    await userEvent.keyboard("{Enter}");
    expect(document.activeElement).toBe(before);
    const t = toast("Again", restart());
    await rendered();
    buttons()[0].focus();
    t.update("Restarting");
    await rendered();
    await vi.waitFor(() => expect(document.activeElement).toBe(before));
    const u = toast("Close me", restart());
    await rendered();
    buttons()[2].focus();
    u.close();
    expect(document.activeElement).toBe(before);
  });

  it("gives the focus back into a shadow root, and leaves a focus that the action moved", async () => {
    const host = document.createElement("div");
    const inner = document.createElement("input");
    host.attachShadow({ mode: "open" }).append(document.createElement("input"), inner);
    const other = document.createElement("button");
    document.body.append(host, other);
    inner.focus();
    const t = toast("Restart", restart());
    await rendered();
    buttons()[0].focus();
    t.close();
    expect(host.shadowRoot!.activeElement).toBe(inner);
    toast("Go", { actions: [{ label: "Go", onClick: () => other.focus() }] });
    await rendered();
    buttons()[0].focus();
    await userEvent.keyboard("{Enter}");
    expect(document.activeElement).toBe(other);
  });

  it("several actions over an open bk-dialog are not inert and can be clicked; the focus goes back into the dialog", async () => {
    document.body.innerHTML = `<bk-dialog heading="Edit"><input></bk-dialog>`;
    const dialog = document.querySelector("bk-dialog") as BkDialog;
    await dialog.updateComplete;
    dialog.show();
    await dialog.updateComplete;
    const input = dialog.querySelector("input")!;
    input.focus();
    const ran: string[] = [];
    toast("Restart", restart(ran));
    await rendered();
    expect(toaster().parentElement).toBe(dialog);
    expect(buttons()).toHaveLength(3);
    for (const b of buttons()) expect(b.matches(":is([inert], [inert] *)")).toBe(false);
    await userEvent.click(buttons()[2]);
    expect(ran).toEqual(["no"]);
    expect(document.activeElement).toBe(input);
    dialog.close();
  });

  it("`dismissible: false` has no close button and no swipe; it stays with an update, and a repeat starts from its own options", async () => {
    const close = () => toaster().shadowRoot!.querySelector("bk-toast")!.shadowRoot!.querySelector(".close");
    const swipe = () => {
      const el = toaster().shadowRoot!.querySelector<HTMLElement>(".toast")!;
      const at = (type: string, clientX: number) => el.dispatchEvent(new PointerEvent(type, { pointerType: "touch", pointerId: 1, isPrimary: true, bubbles: true, composed: true, clientX, clientY: 10 }));
      at("pointerdown", 10); at("pointermove", 60); at("pointermove", 300); at("pointerup", 300);
      return !el.classList.contains("leaving");
    };
    const options = { ...restart(), duration: 0 };
    const t = toast("Restart", { ...options, dismissible: false });
    await rendered();
    expect(close()).toBeNull();
    // The last button has the same distance from the side and from the bottom.
    const box = toaster().shadowRoot!.querySelector(".toast")!.getBoundingClientRect();
    const last = buttons()[2].getBoundingClientRect();
    expect(box.right - last.right).toBeCloseTo(box.bottom - last.bottom, 0);
    expect(swipe()).toBe(true);
    await rendered();
    expect(swipe()).toBe(true);
    t.update("Restart soon", { ...options, silent: true });
    await rendered();
    expect(close()).toBeNull();
    toast("Restart soon", options);
    await rendered();
    await vi.waitFor(() => expect(close()).not.toBeNull());
    swipe();
    await rendered();
    expect(toaster().shadowRoot!.querySelector(".toast:not(.leaving)")).toBeNull();
  });

  it("a press on an action or on the close button does not take the focus from a field", async () => {
    const field = document.createElement("input");
    document.body.append(field);
    field.value = "draft";
    field.focus();
    field.setSelectionRange(2, 2);
    const blur = vi.fn();
    field.addEventListener("blur", blur);
    const ran: string[] = [];
    toast("Restart", restart(ran));
    await rendered();
    await userEvent.click(buttons()[1]);
    expect(ran).toEqual(["later"]);
    toast("Saved");
    await rendered();
    await userEvent.click(toaster().shadowRoot!.querySelector(".toast:not(.leaving) bk-toast")!.shadowRoot!.querySelector(".close")!);
    expect(blur).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(field);
    expect(field.selectionStart).toBe(2);
  });

  it("three actions wrap in a narrow toast, inside it, each line at the same end", async () => {
    const el = await mount(`<bk-toast dismissible>The server restarts in 42 s.
      <bk-button slot="actions" size="sm" variant="solid">Restart now</bk-button>
      <bk-button slot="actions" size="sm" variant="ghost">In 5 minutes</bk-button>
      <bk-button slot="actions" size="sm" variant="ghost">Do not restart</bk-button></bk-toast>`);
    el.style.width = "300px";
    const boxes = [...el.querySelectorAll("bk-button")].map((b) => b.getBoundingClientRect());
    const host = el.getBoundingClientRect();
    expect(new Set(boxes.map((b) => Math.round(b.top))).size).toBeGreaterThan(1);
    for (const b of boxes) {
      expect(b.left).toBeGreaterThanOrEqual(host.left);
      expect(b.right).toBeLessThanOrEqual(host.right);
    }
    const ends = new Map<number, number>();
    for (const b of boxes) ends.set(Math.round(b.top), Math.max(ends.get(Math.round(b.top)) ?? 0, Math.round(b.right)));
    expect(new Set(ends.values()).size).toBe(1);
  });
});

describe("bk-toast-group and a fixed control", () => {
  it("--bk-toast-group-bottom lifts the toasts at the bottom; the width and the inline inset stay, and a group at the top does not move", async () => {
    for (const position of ["bottom-end", "top-end"] as const) {
      const g = document.createElement("bk-toast-group");
      g.position = position;
      document.body.append(g);
      g.show("Saved", { duration: 0 });
      await g.updateComplete;
      const before = g.getBoundingClientRect();
      g.style.setProperty("--bk-toast-group-bottom", "100px");
      const after = g.getBoundingClientRect();
      expect(Math.round(before.bottom - after.bottom)).toBe(position === "bottom-end" ? 100 : 0);
      expect(after.width).toBe(before.width);
      expect(after.right).toBe(before.right);
      g.remove();
    }
  });
});
