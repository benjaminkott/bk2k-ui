import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-folder-browser.js";
import "./bk-menu.js";
import "./bk-input-text.js";
import { joinPath, pathSteps, type BkFolderBrowser, type FolderBrowserCreateDetail, type FolderBrowserNavigateDetail, type FolderBrowserPickDetail } from "./bk-folder-browser.js";
import type { BkInputText } from "./bk-input-text.js";
import type { BkMenu } from "./bk-menu.js";
import type { BkMenuItem } from "./bk-menu-item.js";
import type { BkMenuList } from "./bk-menu-list.js";
import { isApplePlatform } from "../shortcuts.js";
import { settled } from "../testing.js";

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

  it("joinPath uses the separator of the parent", () => {
    expect(joinPath("/", "a")).toBe("/a");
    expect(joinPath("/home/me", "a")).toBe("/home/me/a");
    expect(joinPath("C:\\", "a")).toBe("C:\\a");
    expect(joinPath("C:\\Users", "a")).toBe("C:\\Users\\a");
  });
});

describe("bk-folder-browser", () => {
  it("shows the trail and fires navigate for a step, not for the current folder", async () => {
    const el = await mount((e) => (e.path = "/home/me/projects"));
    const got = navigations(el);
    const crumbs = el.shadowRoot!.querySelector("bk-breadcrumbs")!;
    expect(crumbs.getAttribute("label")).toBe("Current folder");
    const buttons = [...crumbs.querySelectorAll("button")];
    expect(buttons.map((b) => b.getAttribute("aria-label") ?? b.textContent)).toEqual(["Root folder", "home", "me"]);
    expect(crumbs.querySelector("span")!.textContent).toBe("projects");
    buttons[1].click();
    expect(got).toEqual(["/home"]);
    expect(el.path).toBe("/home/me/projects");
  });

  it("shows the root as an icon on the axis of the folder icons, with a hit area of full size, that opens the root", async () => {
    const el = await mount((e) => {
      e.path = "/home";
      e.folders = [{ name: "me", path: "/home/me" }];
    });
    const got = navigations(el);
    const crumbs = el.shadowRoot!.querySelector("bk-breadcrumbs")!;
    const root = crumbs.querySelector<HTMLButtonElement>("button.root")!;
    expect(root.getAttribute("aria-label")).toBe("Root folder");
    expect(root.querySelector("bk-icon")!.getAttribute("name")).toBe("hard-drive");
    // The hit area is a full target, centred on the icon.
    const hit = getComputedStyle(root, "::before");
    const box = root.getBoundingClientRect();
    const hitW = box.width - parseFloat(hit.insetInlineStart) - parseFloat(hit.insetInlineEnd);
    expect(hitW).toBeGreaterThanOrEqual(24);
    expect(parseFloat(hit.insetInlineStart)).toBe(parseFloat(hit.insetInlineEnd));
    expect(box.height).toBeGreaterThanOrEqual(24);
    // The icon starts on the same edge as the folder icon of a row.
    const icon = root.querySelector("bk-icon")!.getBoundingClientRect();
    const item = el.shadowRoot!.querySelector("bk-menu-item")!;
    const rowIcon = item.shadowRoot!.querySelector("bk-icon")!.getBoundingClientRect();
    expect(Math.round(icon.left)).toBe(Math.round(rowIcon.left));
    root.click();
    expect(got).toEqual(["/"]);
  });

  it("keeps a deep path on one row: a menu contains the steps between the root and the current folder", async () => {
    const el = document.createElement("bk-folder-browser");
    el.path = "/home/alex/projects/reports-for-the-quarter-with-a-long-name/2026/final";
    el.style.inlineSize = "560px";
    document.body.append(el);
    await settled(el);
    const got = navigations(el);
    const crumbs = el.shadowRoot!.querySelector("bk-breadcrumbs")!;
    expect(crumbs.nowrap).toBe(true);
    const menu = crumbs.querySelector<BkMenu>("bk-menu.hidden-steps")!;
    const trigger = menu.querySelector<HTMLButtonElement>("[slot=trigger]")!;
    expect(trigger.getAttribute("aria-label")).toBe("Show the folders of the path");
    const items = [...menu.querySelectorAll<BkMenuItem>("bk-menu-item")];
    expect(items.map((i) => i.value)).toEqual(["/home", "/home/alex", "/home/alex/projects", "/home/alex/projects/reports-for-the-quarter-with-a-long-name", "/home/alex/projects/reports-for-the-quarter-with-a-long-name/2026"]);
    expect([...crumbs.children].map((c) => (c === menu ? trigger : c).getAttribute("aria-label") ?? c.textContent!.trim()))
      .toEqual(["Root folder", "Show the folders of the path", "2026", "final"]);
    // All steps are on one row, and the current folder shows its full name.
    const mids = [...crumbs.children].map((c) => { const r = c.getBoundingClientRect(); return Math.round((r.top + r.bottom) / 2); });
    expect(new Set(mids).size).toBe(1);
    const current = crumbs.querySelector("span")!;
    expect(current.scrollWidth).toBeLessThanOrEqual(current.clientWidth);
    // A narrow header hides the parent folder.
    el.style.inlineSize = "320px";
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    await settled(el);
    expect([...crumbs.children].map((c) => (c === menu ? trigger : c).getAttribute("aria-label") ?? c.textContent!.trim()))
      .toEqual(["Root folder", "Show the folders of the path", "final"]);
    items[1].click();
    await settled(el);
    expect(got).toEqual(["/home/alex"]);
  });

  it("shows the full path of each step in a tooltip", async () => {
    const el = await mount((e) => (e.path = "/home/me/projects"));
    const sr = el.shadowRoot!;
    const tips = [...sr.querySelectorAll("bk-tooltip")].map((t) => [t.getAttribute("for"), t.getAttribute("content")]);
    expect(tips).toEqual([["step-0", "/"], ["step-1", "/home"], ["step-2", "/home/me"], ["step-3", "/home/me/projects"]]);
    expect(sr.getElementById("step-3")!.textContent).toBe("projects");
  });

  it("shows a path of up to four steps in full", async () => {
    const el = await mount((e) => (e.path = "/home/me/projects"));
    const crumbs = el.shadowRoot!.querySelector("bk-breadcrumbs")!;
    expect(crumbs.querySelector("bk-menu")).toBeNull();
    expect(crumbs.children.length).toBe(4);
  });

  it("lists the subfolders as a menu and opens one", async () => {
    const el = await mount((e) => {
      e.path = "/home/me";
      e.folders = [{ name: "notes", path: "/home/me/notes" }, { name: "projects", path: "/home/me/projects" }];
    });
    const got = navigations(el);
    const list = el.shadowRoot!.querySelector<BkMenuList>("bk-menu-list")!;
    expect(list.getAttribute("label")).toBe("Folders in me");
    list.querySelectorAll<BkMenuItem>("bk-menu-item:not([data-up])")[1].click();
    await settle();
    expect(got).toEqual(["/home/me/projects"]);
  });

  it("the first row and Alt+↑ (⌘+↑ on a Mac) open the parent folder; the root and a filter have no such row", async () => {
    const el = await mount((e) => {
      e.path = "/home/me";
      e.folders = [{ name: "notes", path: "/home/me/notes" }];
    });
    await settled(el);
    const got = navigations(el);
    const list = el.shadowRoot!.querySelector<BkMenuList>("bk-menu-list")!;
    const up = list.querySelector<BkMenuItem>("bk-menu-item")!;
    expect(up.hasAttribute("data-up")).toBe(true);
    expect(up.text).toBe("Up to “home”");
    expect(up.icon).toBe("arrow-up");
    up.click();
    await settled(el);
    expect(got).toEqual(["/home"]);
    list.focusItem("last");
    await userEvent.keyboard(isApplePlatform() ? "{Meta>}{ArrowUp}{/Meta}" : "{Alt>}{ArrowUp}{/Alt}");
    expect(got).toEqual(["/home", "/home"]);
    el.filter = "no";
    await settled(el);
    expect(el.shadowRoot!.querySelector("bk-menu-item[data-up]")).toBeNull();
    el.filter = "";
    el.path = "/";
    await settled(el);
    expect(el.shadowRoot!.querySelector("bk-menu-item[data-up]")).toBeNull();
  });

  it("an empty folder shows the row of the parent folder and the empty text", async () => {
    const el = await mount((e) => (e.path = "/tmp"));
    expect(el.shadowRoot!.querySelector(".empty")!.textContent!.trim()).toBe("This folder contains no folders.");
    expect([...el.shadowRoot!.querySelectorAll<BkMenuItem>("bk-menu-item")].map((i) => i.text)).toEqual(["Up to “/”"]);
  });

  it("with places, the first step is the Go to menu: the root, then the places, the current one checked", async () => {
    const el = await mount((e) => {
      e.path = "/home/me";
      e.places = [{ path: "/home/me", icon: "home" }, { path: "D:\\", label: "D:", icon: "hard-drive" }];
    });
    await settled(el);
    const got = navigations(el);
    const crumbs = el.shadowRoot!.querySelector("bk-breadcrumbs")!;
    const menu = crumbs.firstElementChild as BkMenu;
    expect(menu.localName).toBe("bk-menu");
    expect(el.shadowRoot!.querySelector(".tools")).toBeNull();
    const trigger = menu.querySelector<HTMLButtonElement>("[slot=trigger]")!;
    expect(trigger.getAttribute("aria-label")).toBe("Go to");
    expect([...trigger.querySelectorAll("bk-icon")].map((i) => i.getAttribute("name"))).toEqual(["hard-drive", "chevron-down"]);
    const [rootItem, home, drive] = [...menu.querySelectorAll<BkMenuItem>("bk-menu-item")];
    expect([rootItem.type, home.type, drive.type]).toEqual(["radio", "radio", "radio"]);
    expect([rootItem.textContent!.trim(), home.textContent!.trim(), drive.textContent!.trim()]).toEqual(["Root folder", "me", "D:"]);
    expect(home.icon).toBe("home");
    expect([rootItem.checked, home.checked, drive.checked]).toEqual([false, true, false]);
    // The root icon stays on the axis of the folder icons.
    const icon = trigger.querySelector("bk-icon")!.getBoundingClientRect();
    expect(Math.round(icon.left)).toBe(Math.round(crumbs.getBoundingClientRect().left));
    const outside: Event[] = [];
    document.body.addEventListener("select", (e) => outside.push(e));
    drive.click();
    await settled(el);
    expect(got).toEqual(["D:\\"]);
    expect(outside).toEqual([]);
    // The app did not change the path: the check stays on the current folder.
    expect([home.checked, drive.checked]).toEqual([true, false]);
    rootItem.click();
    await settled(el);
    expect(got).toEqual(["D:\\", "/"]);
  });

  it("without places, the root is a step that opens the root", async () => {
    const el = await mount((e) => (e.path = "/home"));
    const crumbs = el.shadowRoot!.querySelector("bk-breadcrumbs")!;
    expect(crumbs.querySelector("bk-menu")).toBeNull();
    expect(crumbs.firstElementChild!.matches("button.root")).toBe(true);
  });

  it("a Windows path with places: the drive is the trigger of the Go to menu", async () => {
    const el = await mount((e) => {
      e.path = "C:\\Users\\me";
      e.places = [{ path: "C:\\", label: "C:" }, { path: "D:\\", label: "D:" }];
    });
    await settled(el);
    const menu = el.shadowRoot!.querySelector<BkMenu>("bk-breadcrumbs > bk-menu.places")!;
    expect(menu.querySelector("[slot=trigger]")!.textContent!.trim()).toBe("C:");
    // The drive of the path is not twice in the menu.
    expect([...menu.querySelectorAll("bk-menu-item")].map((i) => i.textContent!.trim())).toEqual(["C:", "D:"]);
  });

  it("the header without places, creatable and pickable has only the trail", async () => {
    const el = await mount((e) => (e.path = "/home"));
    expect(el.shadowRoot!.querySelector(".tools")).toBeNull();
  });

  it("shows the empty slot without subfolders, with a translated default", async () => {
    const el = await mount((e) => (e.path = "/"));
    const empty = el.shadowRoot!.querySelector(".empty")!;
    expect(empty.textContent!.trim()).toBe("This folder contains no folders.");
    expect(el.shadowRoot!.querySelector("bk-menu-list")).toBeNull();
  });
});

const folders = [
  { name: "backoffice", path: "/home/me/projects/backoffice" },
  { name: "storefront", path: "/home/me/projects/storefront" },
  { name: "store-api", path: "/home/me/projects/store-api" },
];
const creates = (el: BkFolderBrowser) => {
  const got: FolderBrowserCreateDetail[] = [];
  el.addEventListener("create", (e) => got.push((e as CustomEvent<FolderBrowserCreateDetail>).detail));
  return got;
};
const picks = (el: BkFolderBrowser, cancel = false) => {
  const got: FolderBrowserPickDetail[] = [];
  el.addEventListener("pick", (e) => {
    got.push((e as CustomEvent<FolderBrowserPickDetail>).detail);
    if (cancel) e.preventDefault();
  });
  return got;
};
const root = (el: BkFolderBrowser) => el.shadowRoot!;
const nameField = (el: BkFolderBrowser) => root(el).querySelector<BkInputText>(".create bk-input-text");
const inputOf = (field: BkInputText) => field.shadowRoot!.querySelector("input")!;
const modEnter = () => (isApplePlatform() ? "{Meta>}{Enter}{/Meta}" : "{Control>}{Enter}{/Control}");

/** Opens the row of a new folder with the button and types `name` into the field. */
async function typeName(el: BkFolderBrowser, name: string) {
  if (!nameField(el)) {
    root(el).querySelector<HTMLElement>(".new")!.click();
    await settled(el);
  }
  const input = inputOf(nameField(el)!);
  input.focus();
  input.select();
  if (name) await userEvent.keyboard(name.replace(/[{[\\]/g, (c) => c + c));
  else await userEvent.keyboard("{Backspace}");
  await settled(el);
}

describe("bk-folder-browser without creatable", () => {
  it("shows no create button, no create row, no create row in the filter result, and never fires create", async () => {
    const el = await mount((e) => {
      e.path = "/home/me/projects";
      e.folders = folders;
      e.filter = "new-app";
    });
    await settled(el);
    const got = creates(el);
    expect(el.creatable).toBe(false);
    expect(root(el).querySelector(".new")).toBeNull();
    expect(root(el).querySelector(".create")).toBeNull();
    expect(root(el).querySelector("[data-create]")).toBeNull();
    // A call of the method does nothing either.
    el.startCreate("x");
    await settled(el);
    expect(root(el).querySelector(".create")).toBeNull();
    // No match: the empty slot with the text for a filter.
    expect(root(el).querySelector("bk-menu-list")).toBeNull();
    expect(root(el).querySelector(".empty")!.textContent!.trim()).toBe("No folder matches “new-app”.");
    expect(got).toEqual([]);
  });
});

describe("bk-folder-browser creatable", () => {
  it("opens a name row from the header button and fires create; done() closes the row", async () => {
    const el = await mount((e) => {
      e.path = "/home/me/projects";
      e.folders = folders;
      e.creatable = true;
    });
    await settled(el);
    const got = creates(el);
    const button = root(el).querySelector<HTMLElement & { label: string; icon: string }>(".header .new")!;
    expect(button.label).toBe("New folder");
    expect(button.icon).toBe("create-new-folder");
    button.click();
    await settled(el);
    const field = nameField(el)!;
    expect(field.getAttribute("aria-label")).toBe("Folder name");
    // The row is above the list, and the field has the focus.
    const row = root(el).querySelector(".create")!;
    expect(row.nextElementSibling!.localName).toBe("bk-menu-list");
    expect(field.matches(":focus-within")).toBe(true);
    await typeName(el, "new-app");
    await userEvent.keyboard("{Enter}");
    await settled(el);
    expect(got.map(({ name, parent, path }) => ({ name, parent, path }))).toEqual([{ name: "new-app", parent: "/home/me/projects", path: "/home/me/projects/new-app" }]);
    expect(row.getAttribute("aria-busy")).toBe("true");
    expect(field.readonly).toBe(true);
    // Enter while busy fires nothing more.
    await userEvent.keyboard("{Enter}");
    expect(got.length).toBe(1);
    got[0].done();
    await settled(el);
    expect(root(el).querySelector(".create")).toBeNull();
    expect(root(el).querySelector(".new")!.matches(":focus-within")).toBe(true);
    // A second call of done() does nothing.
    got[0].done("late");
    await settled(el);
    expect(root(el).querySelector(".create")).toBeNull();
  });

  it("done(message) keeps the row open with the message as the error of the field", async () => {
    const el = await mount((e) => {
      e.path = "C:\\Users\\me";
      e.creatable = true;
    });
    await settled(el);
    const got = creates(el);
    await typeName(el, "Documents");
    await userEvent.keyboard("{Enter}");
    await settled(el);
    expect(got[0].path).toBe("C:\\Users\\me\\Documents");
    got[0].done("A folder with this name exists.");
    await settled(el);
    const field = nameField(el)!;
    expect(field.error).toBe("A folder with this name exists.");
    expect(field.readonly).toBe(false);
    expect(root(el).querySelector(".create")!.getAttribute("aria-busy")).toBe("false");
    expect(field.shadowRoot!.querySelector("[part=error]")!.textContent).toBe("A folder with this name exists.");
    // A new name clears the error and can be confirmed again.
    await typeName(el, "Documents 2");
    expect(field.error).toBe("");
    await userEvent.keyboard("{Enter}");
    await settled(el);
    expect(got.map((d) => d.name)).toEqual(["Documents", "Documents 2"]);
  });

  it("rejects an empty name, . and .., and names with a slash or a backslash, without an event", async () => {
    const el = await mount((e) => {
      e.path = "/srv";
      e.creatable = true;
    });
    await settled(el);
    const got = creates(el);
    const cases: [string, string][] = [
      ["   ", "Enter a name for the folder."],
      [".", "Enter a name other than “.” or “..”."],
      ["..", "Enter a name other than “.” or “..”."],
      ["a/b", "Enter a name without “/” and “\\”."],
      ["a\\b", "Enter a name without “/” and “\\”."],
    ];
    for (const [name, message] of cases) {
      await typeName(el, name);
      await userEvent.keyboard("{Enter}");
      await settled(el);
      expect(nameField(el)!.error).toBe(message);
    }
    expect(got).toEqual([]);
    // The name is trimmed.
    await typeName(el, " www2 ");
    await userEvent.keyboard("{Enter}");
    await settled(el);
    expect(got.map((d) => [d.name, d.path])).toEqual([["www2", "/srv/www2"]]);
  });

  it("Escape closes the row, a blur closes it only while the field is empty", async () => {
    const el = await mount((e) => {
      e.path = "/srv";
      e.creatable = true;
    });
    await settled(el);
    const got = creates(el);
    const outside: Event[] = [];
    document.body.addEventListener("keydown", (e) => { if (e.key === "Escape") outside.push(e); });
    await typeName(el, "draft");
    await userEvent.keyboard("{Escape}");
    await settled(el);
    expect(root(el).querySelector(".create")).toBeNull();
    // A dialog around the element does not see the Escape.
    expect(outside).toEqual([]);
    await typeName(el, "kept");
    nameField(el)!.blur();
    inputOf(nameField(el)!).blur();
    await settled(el);
    expect(nameField(el)).not.toBeNull();
    await typeName(el, "");
    inputOf(nameField(el)!).blur();
    await settled(el);
    expect(root(el).querySelector(".create")).toBeNull();
    expect(got).toEqual([]);
  });

  it("a new path closes the row", async () => {
    const el = await mount((e) => {
      e.path = "/srv";
      e.creatable = true;
    });
    await settled(el);
    el.startCreate("x");
    await settled(el);
    expect(nameField(el)!.value).toBe("x");
    el.path = "/home";
    await settled(el);
    expect(root(el).querySelector(".create")).toBeNull();
  });
});

describe("bk-folder-browser filter", () => {
  it("shows the subfolders that contain the filter, with the match marked", async () => {
    const el = await mount((e) => {
      e.path = "/home/me/projects";
      e.folders = folders;
      e.filter = "STORE";
    });
    await settled(el);
    const items = [...root(el).querySelectorAll<BkMenuItem>("bk-menu-list bk-menu-item")];
    expect(items.map((i) => i.text)).toEqual(["storefront", "store-api"]);
    expect([...items[0].querySelectorAll("mark")].map((m) => m.textContent)).toEqual(["store"]);
    // Typeahead and the name of the row keep the whole name.
    expect(items[0].text).toBe("storefront");
    el.filter = "";
    await settled(el);
    expect(root(el).querySelectorAll("bk-menu-list bk-menu-item:not([data-up])").length).toBe(3);
    expect(root(el).querySelector("mark")).toBeNull();
  });

  it("with creatable, the first row creates a folder with the name of the filter unless one has that name", async () => {
    const el = await mount((e) => {
      e.path = "/home/me/projects";
      e.folders = folders;
      e.creatable = true;
      e.filter = "store";
    });
    await settled(el);
    const got = creates(el);
    const first = () => root(el).querySelector<BkMenuItem>("bk-menu-list bk-menu-item")!;
    expect(first().hasAttribute("data-create")).toBe(true);
    expect(first().text).toBe("Create folder “store”");
    expect(first().icon).toBe("create-new-folder");
    el.filter = "storefront";
    await settled(el);
    expect(first().hasAttribute("data-create")).toBe(false);
    // Nothing matches: the create row is the only row.
    el.filter = "new-app";
    await settled(el);
    expect(root(el).querySelectorAll("bk-menu-list bk-menu-item").length).toBe(1);
    const nav = navigations(el);
    first().click();
    await settled(el);
    expect(got.map((d) => [d.name, d.path])).toEqual([["new-app", "/home/me/projects/new-app"]]);
    expect(nav).toEqual([]);
    // The name row shows the name while the app creates the folder.
    expect(nameField(el)!.value).toBe("new-app");
    expect(root(el).querySelector(".create")!.getAttribute("aria-busy")).toBe("true");
    got[0].done();
    await settled(el);
    expect(root(el).querySelector(".create")).toBeNull();
  });

  it("the create row of an invalid filter shows the error in the name field", async () => {
    const el = await mount((e) => {
      e.path = "/srv";
      e.creatable = true;
      e.filter = "a/b";
    });
    await settled(el);
    const got = creates(el);
    root(el).querySelector<BkMenuItem>("[data-create]")!.click();
    await settled(el);
    expect(nameField(el)!.error).toBe("Enter a name without “/” and “\\”.");
    expect(got).toEqual([]);
  });
});

describe("bk-folder-browser pickable", () => {
  it("without pickable, there is no pick button and Mod+Enter does nothing", async () => {
    const el = await mount((e) => {
      e.path = "/home/me/projects";
      e.folders = folders;
    });
    await settled(el);
    const got = picks(el);
    expect(root(el).querySelector(".use, .pick")).toBeNull();
    root(el).querySelector<BkMenuList>("bk-menu-list")!.focusItem("first");
    await userEvent.keyboard(modEnter());
    expect(got).toEqual([]);
  });

  it("picks a subfolder from its row; the header has no pick button", async () => {
    const el = await mount((e) => {
      e.path = "/home/me/projects";
      e.folders = folders;
      e.pickable = true;
    });
    await settled(el);
    const got = picks(el);
    const nav = navigations(el);
    expect(root(el).querySelector(".header .use, .tools")).toBeNull();
    const item = root(el).querySelectorAll<BkMenuItem>("bk-menu-list bk-menu-item:not([data-up])")[1];
    const pick = item.querySelector<HTMLElement>(".pick")!;
    expect(pick.getAttribute("title")).toBe("Use storefront");
    expect(pick.getAttribute("aria-hidden")).toBe("true");
    pick.click();
    await settled(el);
    expect(got).toEqual([{ path: "/home/me/projects/storefront" }]);
    // The pick does not open the folder.
    expect(nav).toEqual([]);
    // The row names its pick key.
    expect(item.shortcut).toBe("Mod+Enter");
    expect(item.shadowRoot!.querySelector("[part=item]")!.getAttribute("aria-keyshortcuts")).toBe(isApplePlatform() ? "Meta+Enter" : "Control+Enter");
  });

  it("Mod+Enter picks the focused row and Enter opens it", async () => {
    const el = await mount((e) => {
      e.path = "/home/me/projects";
      e.folders = folders;
      e.pickable = true;
    });
    await settled(el);
    const got = picks(el);
    const nav = navigations(el);
    root(el).querySelector<BkMenuList>("bk-menu-list")!.focusItem("first");
    // The first row opens the parent folder; Mod+Enter on it picks nothing.
    await userEvent.keyboard(modEnter());
    expect(got).toEqual([]);
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.keyboard(modEnter());
    await settled(el);
    expect(got).toEqual([{ path: "/home/me/projects/storefront" }]);
    expect(nav).toEqual([]);
    await userEvent.keyboard("{Enter}");
    await settled(el);
    expect(nav).toEqual(["/home/me/projects/storefront"]);
    expect(got.length).toBe(1);
  });

  it("pick is cancelable", async () => {
    const el = await mount((e) => {
      e.path = "/srv";
      e.folders = [{ name: "www", path: "/srv/www" }];
      e.pickable = true;
    });
    await settled(el);
    let event: Event | undefined;
    el.addEventListener("pick", (e) => {
      event = e;
      e.preventDefault();
    });
    root(el).querySelector<HTMLElement>(".pick")!.click();
    expect(event!.cancelable).toBe(true);
    expect(event!.bubbles).toBe(true);
    expect(event!.composed).toBe(true);
    expect(event!.defaultPrevented).toBe(true);
  });
});

describe("bk-folder-browser header", () => {
  it("puts the trail with the Go to menu and New folder on one row", async () => {
    const box = document.createElement("div");
    box.style.width = "520px";
    document.body.append(box);
    const el = document.createElement("bk-folder-browser");
    el.path = "/home/me/projects";
    el.places = [{ path: "/home/me", icon: "home" }, { path: "/srv", icon: "dns" }];
    el.creatable = true;
    el.pickable = true;
    box.append(el);
    await settled(el);
    const header = root(el).querySelector<HTMLElement>("[part=header]")!.getBoundingClientRect();
    const trigger = root(el).querySelector<HTMLElement>(".new")!.getBoundingClientRect();
    const tops = ["bk-breadcrumbs", "bk-menu [slot=trigger]", ".new"].map((s) => {
      const r = root(el).querySelector(s)!.getBoundingClientRect();
      return Math.round((r.top + r.bottom) / 2);
    });
    expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(4);
    // One row: the header is less than two buttons high.
    expect(header.height).toBeLessThan(2 * trigger.height);
  });
});

describe("bk-folder-browser spacing", () => {
  it("the trail and the empty text start on the edge of the folder icons", async () => {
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
    const item = full.shadowRoot!.querySelector("[part=list] bk-menu-item")!;
    const iconEdge = item.shadowRoot!.querySelector("bk-icon")!.getBoundingClientRect().left - left(full);
    const crumbs = full.shadowRoot!.querySelector("bk-breadcrumbs")!.getBoundingClientRect().left - left(full);
    const emptyText = textLeft(empty.shadowRoot!.querySelector(".empty")!) - left(empty);
    expect(Math.abs(crumbs - iconEdge)).toBeLessThan(1);
    expect(Math.abs(emptyText - iconEdge)).toBeLessThan(1);
    host.remove();
  });
});

