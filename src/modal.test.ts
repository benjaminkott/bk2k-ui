import { afterEach, describe, expect, it, vi } from "vitest";
import "./components/bk-dialog.js";
import "./components/bk-drawer.js";
import type { BkDialog } from "./components/bk-dialog.js";
import { confirmDialog } from "./components/confirm.js";
import { isModalOpen, onModalChange } from "./modal.js";

const settle = () => new Promise((r) => setTimeout(r, 0));

async function mount<T extends BkDialog>(markup: string, root: ParentNode = document.body): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  root.append(host);
  const el = host.firstElementChild as T;
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("modal.js", () => {
  it("tells whether a modal is open, and calls the listener when the first opens and the last closes", async () => {
    const calls: boolean[] = [];
    const stop = onModalChange((open) => calls.push(open));
    const dialog = await mount<BkDialog>(`<bk-dialog heading="Settings"><p>Body</p></bk-dialog>`);
    expect(isModalOpen()).toBe(false);
    dialog.show();
    await dialog.updateComplete;
    expect(isModalOpen()).toBe(true);
    // A drawer in a shadow root, as the drawers of bk-shell-app, on top of the dialog.
    const frame = document.createElement("div");
    document.body.append(frame);
    const shadow = frame.attachShadow({ mode: "open" });
    const drawer = await mount<BkDialog>(`<bk-drawer heading="Navigation"></bk-drawer>`, shadow);
    drawer.show();
    await drawer.updateComplete;
    expect(calls).toEqual([true]);
    dialog.close();
    await dialog.updateComplete;
    expect(isModalOpen()).toBe(true);
    drawer.close();
    await drawer.updateComplete;
    expect(isModalOpen()).toBe(false);
    expect(calls).toEqual([true, false]);
    stop();
    dialog.show();
    await dialog.updateComplete;
    expect(calls).toEqual([true, false]);
    dialog.close();
    await dialog.updateComplete;
  });

  it("sees a native dialog that opens and closes", async () => {
    const calls: boolean[] = [];
    const stop = onModalChange((open) => calls.push(open));
    const dialog = document.createElement("dialog");
    document.body.append(dialog);
    dialog.showModal();
    await vi.waitFor(() => expect(calls).toEqual([true]));
    dialog.close();
    await vi.waitFor(() => expect(calls).toEqual([true, false]));
    dialog.show();
    await new Promise((r) => setTimeout(r, 50));
    expect(calls).toEqual([true, false]);
    stop();
  });

  it("knows confirmDialog(), and a removed dialog closes the modal state", async () => {
    const calls: boolean[] = [];
    const stop = onModalChange((open) => calls.push(open));
    const answer = confirmDialog({ heading: "Delete?" });
    await settle();
    const el = document.querySelector("bk-dialog")!;
    await el.updateComplete;
    expect(isModalOpen()).toBe(true);
    el.querySelector<HTMLElement>('[value="cancel"]')!.click();
    expect(await answer).toBe(false);
    expect(isModalOpen()).toBe(false);
    const other = await mount<BkDialog>(`<bk-dialog heading="Gone"></bk-dialog>`);
    other.show();
    await other.updateComplete;
    other.parentElement!.remove();
    expect(isModalOpen()).toBe(false);
    expect(calls).toEqual([true, false, true, false]);
    stop();
  });

  it("a floating dialog is not a modal", async () => {
    const el = await mount<BkDialog>(`<bk-dialog floating heading="Notes"></bk-dialog>`);
    el.show();
    await el.updateComplete;
    expect(isModalOpen()).toBe(false);
  });
});
