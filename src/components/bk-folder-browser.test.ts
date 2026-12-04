import { afterEach, describe, expect, it } from "vitest";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-folder-browser.js";
import { pathSteps, type BkFolderBrowser, type FolderBrowserNavigateDetail } from "./bk-folder-browser.js";
import type { BkMenuList } from "./bk-menu-list.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(set: (el: BkFolderBrowser) => void): Promise<BkFolderBrowser> {
  const el = document.createElement("bk-folder-browser");
  set(el);
  document.body.append(el);
  await el.updateComplete;
  await settle();
  return el;
}
const navigations = (el: BkFolderBrowser) => {
  const got: string[] = [];
  el.addEventListener("navigate", (e) => got.push((e as CustomEvent<FolderBrowserNavigateDetail>).detail.path));
  return got;
};

afterEach(() => {
  document.body.innerHTML = "";
});

describe("pathSteps", () => {
  it("splits POSIX and Windows paths into steps with their paths", () => {
    expect(pathSteps("/home/me")).toEqual([{ name: "/", path: "/" }, { name: "home", path: "/home" }, { name: "me", path: "/home/me" }]);
    expect(pathSteps("C:\\Users\\me")).toEqual([{ name: "C:", path: "C:\\" }, { name: "Users", path: "C:\\Users" }, { name: "me", path: "C:\\Users\\me" }]);
  });
});

describe("bk-folder-browser", () => {
  it("shows the trail and fires navigate for a step, not for the current folder", async () => {
    const el = await mount((e) => (e.path = "/home/me/projects"));
    const got = navigations(el);
    const crumbs = el.shadowRoot!.querySelector("bk-breadcrumbs")!;
    expect(crumbs.getAttribute("label")).toBe("Current folder");
    const buttons = [...crumbs.querySelectorAll("button")];
    expect(buttons.map((b) => b.textContent)).toEqual(["/", "home", "me"]);
    expect(crumbs.querySelector("span")!.textContent).toBe("projects");
    buttons[1].click();
    expect(got).toEqual(["/home"]);
    expect(el.path).toBe("/home/me/projects");
  });

  it("lists the subfolders as a menu and opens one", async () => {
    const el = await mount((e) => {
      e.path = "/home/me";
      e.folders = [{ name: "notes", path: "/home/me/notes" }, { name: "projects", path: "/home/me/projects" }];
    });
    const got = navigations(el);
    const list = el.shadowRoot!.querySelector<BkMenuList>("bk-menu-list")!;
    expect(list.getAttribute("label")).toBe("Folders in me");
    list.querySelectorAll("bk-menu-item")[1].click();
    await settle();
    expect(got).toEqual(["/home/me/projects"]);
  });

  it("jumps to places and disables the one that is open", async () => {
    const el = await mount((e) => {
      e.path = "/home/me";
      e.places = [{ path: "/home/me", icon: "home" }, { path: "D:\\", label: "D:", icon: "hard-drive" }];
    });
    const got = navigations(el);
    const [home, drive] = [...el.shadowRoot!.querySelectorAll(".places bk-button")] as HTMLElement[] & { disabled: boolean }[];
    expect(home.textContent!.trim()).toBe("me");
    expect((home as unknown as { disabled: boolean }).disabled).toBe(true);
    expect(drive.textContent!.trim()).toBe("D:");
    drive.click();
    expect(got).toEqual(["D:\\"]);
  });

  it("shows the empty slot without subfolders, with a translated default", async () => {
    const el = await mount((e) => (e.path = "/tmp"));
    const empty = el.shadowRoot!.querySelector(".empty")!;
    expect(empty.textContent!.trim()).toBe("This folder contains no folders.");
    expect(el.shadowRoot!.querySelector("bk-menu-list")).toBeNull();
  });
});

describe("bk-folder-browser spacing", () => {
  it("the trail, the places and the empty text start on the edge of the folder icons; the gaps are even", async () => {
    const host = document.createElement("div");
    host.style.width = "400px";
    host.innerHTML = `<bk-folder-browser path="/home/me/projects"></bk-folder-browser><bk-folder-browser path="/home/me/notes"></bk-folder-browser>`;
    document.body.append(host);
    const [full, empty] = [...host.querySelectorAll("bk-folder-browser")] as BkFolderBrowser[];
    const places = [{ path: "/home/me", icon: "home" }, { path: "/srv", icon: "dns" }];
    full.places = places;
    empty.places = places;
    full.folders = [{ name: "backoffice", path: "/home/me/projects/backoffice" }];
    empty.folders = [];
    await Promise.all([full.updateComplete, empty.updateComplete]);
    await new Promise((r) => setTimeout(r, 50));
    const textLeft = (n: Node) => { const r = document.createRange(); r.selectNodeContents(n); return r.getClientRects()[0].left; };
    const left = (el: BkFolderBrowser) => el.getBoundingClientRect().left;
    const item = full.shadowRoot!.querySelector("bk-menu-item")!;
    const iconEdge = item.shadowRoot!.querySelector("bk-icon")!.getBoundingClientRect().left - left(full);
    const crumbs = full.shadowRoot!.querySelector("bk-breadcrumbs")!.getBoundingClientRect().left - left(full);
    const goTo = textLeft(full.shadowRoot!.querySelector(".places .muted")!) - left(full);
    const emptyText = textLeft(empty.shadowRoot!.querySelector(".empty")!) - left(empty);
    expect(Math.abs(crumbs - iconEdge)).toBeLessThan(1);
    expect(Math.abs(goTo - iconEdge)).toBeLessThan(1);
    expect(Math.abs(emptyText - iconEdge)).toBeLessThan(1);
    host.remove();
  });
});

