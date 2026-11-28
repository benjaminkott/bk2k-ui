import { afterEach, describe, expect, it } from "vitest";
import "./bk-alert.js";
import "./bk-breadcrumbs.js";
import { getTheme, initTheme, setTheme } from "../theme.js";
import type { BkAlert } from "./bk-alert.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement = HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as T;
}

afterEach(() => {
  document.body.innerHTML = "";
  setTheme("system");
  localStorage.clear();
});

describe("theme", () => {
  it("setTheme applies, persists and initTheme restores", () => {
    setTheme("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem("bk-theme")).toBe("dark");
    delete document.documentElement.dataset.theme;
    expect(initTheme()).toBe("dark");
    expect(getTheme()).toBe("dark");
    setTheme("system");
    expect(document.documentElement.hasAttribute("data-theme")).toBe(false);
    expect(localStorage.getItem("bk-theme")).toBeNull();
  });
});

describe("bk-alert", () => {
  it("is static by default, live on request, and dismissible", async () => {
    const a = await mount<BkAlert>(`<bk-alert tone="danger" dismissible>Oops</bk-alert>`);
    expect(a.hasAttribute("role")).toBe(false);
    a.live = true;
    await a.updateComplete;
    expect(a.hasAttribute("role")).toBe(false); // announced through announce(), not a live role
    let closed = false;
    a.addEventListener("close", () => (closed = true));
    (a.shadowRoot!.querySelector("bk-button") as HTMLElement).click();
    expect(closed).toBe(true);
    expect(a.hidden).toBe(true);
  });

  it("prefixes the tone for screen readers", async () => {
    const a = await mount<BkAlert>(`<bk-alert tone="warning">Careful</bk-alert>`);
    expect(a.shadowRoot!.querySelector(".sr-only")!.textContent).toBe("Warning:");
  });
});

describe("bk-breadcrumbs", () => {
  it("lists items in a nav and marks the last as current", async () => {
    const b = await mount(`<bk-breadcrumbs><a href="/">Home</a><span>Here</span></bk-breadcrumbs>`);
    await (b as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    expect(b.shadowRoot!.querySelectorAll("li")).toHaveLength(2);
    expect(b.shadowRoot!.querySelector("nav")!.getAttribute("aria-label")).toBe("Breadcrumb");
    expect(b.lastElementChild!.getAttribute("aria-current")).toBe("page");
    expect((b.firstElementChild as HTMLElement).assignedSlot).not.toBeNull();
  });

  it("moves the current mark to a crumb appended later", async () => {
    const b = await mount(`<bk-breadcrumbs><a href="/">Home</a><a href="/p">Projects</a></bk-breadcrumbs>`);
    const projects = b.lastElementChild!;
    expect(projects.getAttribute("aria-current")).toBe("page");
    b.append(Object.assign(document.createElement("span"), { textContent: "Q3" }));
    await new Promise((r) => setTimeout(r, 0));
    await (b as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    expect(projects.hasAttribute("aria-current")).toBe(false);
    expect(b.lastElementChild!.getAttribute("aria-current")).toBe("page");
  });
});
