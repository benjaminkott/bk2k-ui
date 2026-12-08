import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-folder-browser.js";
import "./bk-input-search.js";
import "./bk-stack.js";
import "./bk-surface.js";
import type { BkFolderBrowser, FolderBrowserCreateDetail, FolderBrowserFolder, FolderBrowserNavigateDetail, FolderBrowserPlace } from "./bk-folder-browser.js";
import type { BkInputSearch } from "./bk-input-search.js";

type Args = { path: string; filter: string; creatable: boolean; pickable: boolean };

/** A small tree for the demo; the story loads a folder as an app would. */
const tree: Record<string, string[]> = {
  "/": ["home", "srv"],
  "/home": ["me"],
  "/home/me": ["notes", "projects"],
  "/home/me/projects": ["backoffice", "dashboard", "storefront", "store-api", "website"],
  "/home/me/notes": [],
  "/srv": ["www"],
  "/home/me/projects/website/assets/images/spring-campaign-hero-banners-and-thumbnails": ["drafts", "final"],
};
const foldersOf = (path: string): FolderBrowserFolder[] =>
  (tree[path] ?? []).map((name) => ({ name, path: `${path === "/" ? "" : path}/${name}` }));
const places: FolderBrowserPlace[] = [{ path: "/home/me", icon: "home" }, { path: "/srv", icon: "dns" }];

function navigate(e: CustomEvent<FolderBrowserNavigateDetail>) {
  const el = e.currentTarget as BkFolderBrowser;
  el.path = e.detail.path;
  el.folders = foldersOf(e.detail.path);
}

/** The story creates the folder after a short wait, as an app that calls a server. A name that exists fails. */
function create(e: CustomEvent<FolderBrowserCreateDetail>) {
  const el = e.currentTarget as BkFolderBrowser;
  const { name, parent, path, done } = e.detail;
  setTimeout(() => {
    const names = (tree[parent] ??= []);
    if (names.includes(name)) {
      done("A folder with this name exists.");
      return;
    }
    names.push(name);
    names.sort();
    tree[path] = [];
    done();
    el.filter = "";
    el.folders = foldersOf(parent);
  }, 800);
}

/** The search field sets the `filter` of the folder browser in the same story. */
function search(e: Event) {
  const field = e.currentTarget as BkInputSearch;
  const browser = field.closest("bk-stack")!.querySelector("bk-folder-browser")!;
  browser.filter = field.value;
}

const fixed = { path: { control: false }, filter: { control: false }, creatable: { control: false }, pickable: { control: false } } as const;

const meta = {
  title: "Navigation/Folder Browser",
  component: "bk-folder-browser",
  args: { path: "/home/me/projects", filter: "", creatable: false, pickable: false },
  argTypes: { path: { control: "select", options: Object.keys(tree) } },
  parameters: { width: "md" },
  render: (a) => html`<bk-surface layer="sunken" bordered padding="sm">
    <bk-folder-browser path=${a.path} filter=${a.filter} ?creatable=${a.creatable} ?pickable=${a.pickable}
      .folders=${foldersOf(a.path)} .places=${places} @navigate=${navigate} @create=${create}></bk-folder-browser>
  </bk-surface>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Click a step of the trail, a place in "Go to" or a folder: the story loads it, as an app does in its `navigate` handler. */
export const Playground: Story = {};

/** A Windows path: the trail starts at the drive. */
export const WindowsPath: Story = {
  name: "Windows path",
  argTypes: fixed,
  render: () => html`<bk-surface layer="sunken" bordered padding="sm">
    <bk-folder-browser path="C:\\Users\\me" .folders=${[{ name: "Documents", path: "C:\\Users\\me\\Documents" }, { name: "projects", path: "C:\\Users\\me\\projects" }]}
      .places=${[{ path: "C:\\Users\\me", icon: "home" }, { path: "C:\\", label: "C:", icon: "hard-drive" }, { path: "D:\\", label: "D:", icon: "hard-drive" }]}></bk-folder-browser>
  </bk-surface>`,
};

/**
 * A deep path stays on one row. A menu contains the steps between the root and the last two steps, and a long name of
 * a step ends with an ellipsis.
 */
export const DeepPath: Story = {
  name: "Deep path",
  args: { path: "/home/me/projects/website/assets/images/spring-campaign-hero-banners-and-thumbnails" },
  argTypes: { filter: { control: false } },
};

/**
 * `filter` shows the subfolders whose name contains the text and marks the match. The app sets it, here from a search
 * field. With `creatable`, the first row creates a folder with the typed name when no folder has that name.
 */
export const Filter: Story = {
  args: { creatable: true },
  argTypes: { path: { control: false }, filter: { control: false } },
  render: (a) => html`<bk-stack>
    <bk-input-search label="Folder" value="store" @input=${search}></bk-input-search>
    <bk-surface layer="sunken" bordered padding="sm">
      <bk-folder-browser path=${a.path} filter="store" ?creatable=${a.creatable} ?pickable=${a.pickable}
        .folders=${foldersOf(a.path)} .places=${places} @navigate=${navigate} @create=${create}></bk-folder-browser>
    </bk-surface>
  </bk-stack>`,
};

/**
 * `creatable`: "New folder" opens a row with a name field above the list. Enter confirms, Escape closes the row. The
 * story creates the folder after a short wait and calls `done()`. For the name `backoffice`, the story calls `done(message)`.
 */
export const Creatable: Story = {
  args: { creatable: true },
  argTypes: { creatable: { control: false } },
};

/**
 * `pickable`: the check at the end of a row picks that subfolder (Ctrl+Enter, ⌘+Enter on a Mac). The element fires
 * `pick`, and the app uses the folder. A button of the app (in the footer of a dialog) uses the current folder from `path`.
 */
export const Pickable: Story = {
  args: { pickable: true },
  argTypes: { pickable: { control: false } },
};

/** No subfolders: the `empty` slot says what happens next. */
export const Empty: Story = {
  argTypes: fixed,
  render: () => html`<bk-surface layer="sunken" bordered padding="sm">
    <bk-folder-browser path="/home/me/notes" .places=${places}><span slot="empty">This folder contains no folders. Next uses notes.</span></bk-folder-browser>
  </bk-surface>`,
};
