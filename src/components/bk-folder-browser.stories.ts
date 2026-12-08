import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-folder-browser.js";
import "./bk-surface.js";
import type { BkFolderBrowser, FolderBrowserFolder, FolderBrowserNavigateDetail, FolderBrowserPlace } from "./bk-folder-browser.js";

type Args = { path: string };

/** A small tree for the demo; the story loads a folder as an app would. */
const tree: Record<string, string[]> = {
  "/": ["home", "srv"],
  "/home": ["me"],
  "/home/me": ["notes", "projects"],
  "/home/me/projects": ["backoffice", "bk2k-ui", "storefront"],
  "/home/me/notes": [],
  "/srv": ["www"],
};
const foldersOf = (path: string): FolderBrowserFolder[] =>
  (tree[path] ?? []).map((name) => ({ name, path: `${path === "/" ? "" : path}/${name}` }));
const places: FolderBrowserPlace[] = [{ path: "/home/me", icon: "home" }, { path: "/srv", icon: "dns" }];

function navigate(e: CustomEvent<FolderBrowserNavigateDetail>) {
  const el = e.currentTarget as BkFolderBrowser;
  el.path = e.detail.path;
  el.folders = foldersOf(e.detail.path);
}

const meta = {
  title: "Navigation/Folder Browser",
  component: "bk-folder-browser",
  args: { path: "/home/me/projects" },
  argTypes: { path: { control: "select", options: Object.keys(tree) } },
  parameters: { width: "md" },
  render: (a) => html`<bk-surface layer="sunken" bordered padding="sm">
    <bk-folder-browser path=${a.path} .folders=${foldersOf(a.path)} .places=${places} @navigate=${navigate}></bk-folder-browser>
  </bk-surface>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Click a step of the trail, a place or a folder: the story loads it, as an app does in its `navigate` handler. */
export const Playground: Story = {};

/** A Windows path: the trail starts at the drive. */
export const WindowsPath: Story = {
  name: "Windows path",
  render: () => html`<bk-surface layer="sunken" bordered padding="sm">
    <bk-folder-browser path="C:\\Users\\me" .folders=${[{ name: "Documents", path: "C:\\Users\\me\\Documents" }, { name: "projects", path: "C:\\Users\\me\\projects" }]}
      .places=${[{ path: "C:\\Users\\me", icon: "home" }, { path: "C:\\", label: "C:", icon: "hard-drive" }, { path: "D:\\", label: "D:", icon: "hard-drive" }]}></bk-folder-browser>
  </bk-surface>`,
};

/** No subfolders: the `empty` slot says what happens next. */
export const Empty: Story = {
  render: () => html`<bk-surface layer="sunken" bordered padding="sm">
    <bk-folder-browser path="/home/me/notes" .places=${places}><span slot="empty">This folder contains no folders. Next uses notes.</span></bk-folder-browser>
  </bk-surface>`,
};
