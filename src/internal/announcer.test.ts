import { afterEach, describe, expect, it, vi } from "vitest";
import "../components/bk-dialog.js";
import type { BkDialog } from "../components/bk-dialog.js";
import { announce } from "./announcer.js";

afterEach(() => { document.body.innerHTML = ""; });

describe("announce()", () => {
  it("writes into the body region without a modal", async () => {
    announce("Saved");
    await vi.waitFor(() => expect(document.querySelector("[data-bk-announcer]")!.textContent).toBe("Saved"));
    expect(document.querySelector("[data-bk-announcer]")!.parentElement).toBe(document.body);
  });

  it("reads the messages of different senders in one short window together, each as its own line; a sender replaces its own", async () => {
    const [a, b] = [{}, {}];
    announce("Publishing", { source: a });
    announce("Published v1.0.1", { source: a });
    announce("This version removed width", { source: b });
    announce("1 selected");
    announce("2 selected");
    const region = () => document.querySelector("[data-bk-announcer='']")!;
    await vi.waitFor(() => expect(region().children.length).toBe(3));
    expect([...region().children].map((c) => c.textContent)).toEqual(["Published v1.0.1", "This version removed width", "2 selected"]);
    announce("Saved");
    await vi.waitFor(() => expect([...region().children].map((c) => c.textContent)).toEqual(["Saved"]));
  });

  it("{ assertive: true } uses a second, assertive region", async () => {
    announce("Failed", { assertive: true });
    const region = () => document.querySelector("[data-bk-announcer='assertive']")!;
    await vi.waitFor(() => expect(region().textContent).toBe("Failed"));
    expect(region().getAttribute("aria-live")).toBe("assertive");
  });

  it("moves the region into an open modal dialog, where it is not inert, and back after it closed", async () => {
    document.body.innerHTML = `<bk-dialog heading="Edit">Body</bk-dialog><p>Page</p>`;
    const dialog = document.querySelector("bk-dialog") as BkDialog;
    await dialog.updateComplete;
    dialog.show();
    await dialog.updateComplete;
    announce("Saved");
    const native = dialog.shadowRoot!.querySelector("dialog")!;
    expect(native.matches(":modal")).toBe(true);
    const region = native.querySelector("[data-bk-announcer]") as HTMLElement;
    expect(region).not.toBeNull(); // inside the modal: outside it everything is inert
    await vi.waitFor(() => expect(region.textContent).toBe("Saved"));
    expect(document.body.querySelector(":scope > [data-bk-announcer]")).toBeNull();
    dialog.close();
    await dialog.updateComplete;
    announce("Done");
    await vi.waitFor(() => expect(region.textContent).toBe("Done"));
    expect(region.parentElement).toBe(document.body);
  });
});
