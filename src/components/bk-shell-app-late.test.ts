import { afterEach, describe, expect, it } from "vitest";
import "./bk-shell-app.js";
import type { BkShellApp } from "./bk-shell-app.js";

const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

// This file imports only bk-shell-app: the drawer and the menu of the aside edge must load late.
afterEach(() => { document.body.innerHTML = ""; });

describe("bk-shell-app optional parts", () => {
  it("a wide shell loads no drawer; a narrow shell loads it before updateComplete resolves", async () => {
    const host = document.createElement("div");
    host.style.cssText = "width: 1200px; --bk-breakpoint-xl: 1300px";
    host.innerHTML = `<bk-shell-app><span slot="header">App</span><nav slot="sidebar">Links</nav><p>Content</p></bk-shell-app>`;
    document.body.append(host);
    const s = host.querySelector<BkShellApp>("bk-shell-app")!;
    await s.updateComplete;
    await frame();
    expect(s.narrow).toBe(false);
    expect(customElements.get("bk-drawer")).toBeUndefined();
    expect(customElements.get("bk-menu-context")).toBeUndefined();
    s.breakpoint = "xl";
    await s.updateComplete;
    expect(s.narrow).toBe(true);
    expect(customElements.get("bk-drawer")).toBeDefined();
    s.showNavigation();
    await s.updateComplete;
    expect(s.navigationOpen).toBe(true);
    expect(s.shadowRoot!.querySelector("bk-drawer.start")!.matches(":defined")).toBe(true);
  });
});
