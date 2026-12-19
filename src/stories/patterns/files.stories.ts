import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import type { FolderBrowserNavigateDetail } from "../../components/bk-folder-browser.js";
import type { TreeSelectDetail } from "../../components/bk-tree.js";
import "../../components/bk-bar.js";
import "../../components/bk-breadcrumbs.js";
import "../../components/bk-brand.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-dialog.js";
import "../../components/bk-drop-target.js";
import "../../components/bk-empty-state.js";
import "../../components/bk-folder-browser.js";
import "../../components/bk-grid.js";
import "../../components/bk-icon-tile.js";
import "../../components/bk-input-text.js";
import "../../components/bk-lines.js";
import "../../components/bk-meter.js";
import "../../components/bk-nav.js";
import "../../components/bk-panel.js";
import "../../components/bk-segmented.js";
import "../../components/bk-segmented-item.js";
import "../../components/bk-shell-app.js";
import "../../components/bk-split.js";
import "../../components/bk-stack.js";
import "../../components/bk-table.js";
import "../../components/bk-text.js";
import "../../components/bk-tree.js";
import "../../components/bk-tree-item.js";
import "../demo-logos.js";

const meta = {
  title: "Patterns/Files",
  parameters: {
    docs: {
      description: {
        component: `A drive: the user browses folders, sees the files as a list or as tiles, and uploads files (BUILDING.md, "Files").

- The folders are a \`bk-tree\` in the first pane of a \`bk-split\`. The \`select\` of the tree opens the folder. On a phone the split shows one pane (\`show\`).
- The path above the files is \`bk-breadcrumbs\`. The folders of the open folder show first in the content.
- The view is a \`bk-segmented\`: a \`bk-table\` (list) or a \`bk-grid\` of \`bk-card\`s (tiles). The choice does not change the data.
- \`bk-drop-target accept="Files"\` wraps the content, so the user drops files anywhere in it. The \`Upload\` button (\`bk-button type="file"\`) does the same without a drag.
- \`Move\` opens a \`bk-dialog\` with a \`bk-folder-browser\`. The dialog shows the content that it needs inline first: the folder browser also works on a page.
- A \`bk-meter\` in the footer of the tree shows the quota.`,
      },
    },
  },
} satisfies Meta;
export default meta;

interface FileEntry { name: string; size: string; icon: string; modified: string }
interface Folder { name: string; folders: Folder[]; files: FileEntry[] }

const file = (name: string, size: string, icon: string, modified: string): FileEntry => ({ name, size, icon, modified });
const ROOT: Folder = { name: "My drive", folders: [
  { name: "Documents", files: [file("Contract.pdf", "420 kB", "description", "Nov 20"), file("Notes.txt", "4 kB", "subject", "Dec 2")], folders: [
    { name: "Reports", files: [file("Q3 report.pdf", "1.8 MB", "description", "Oct 14"), file("Q4 plan.pdf", "960 kB", "description", "Dec 1")], folders: [] },
  ] },
  { name: "Photos", files: [file("Offsite 01.jpg", "3.1 MB", "image", "Nov 8"), file("Offsite 02.jpg", "2.8 MB", "image", "Nov 8"), file("Team.png", "1.2 MB", "image", "Oct 2")], folders: [] },
  { name: "Projects", files: [], folders: [] },
], files: [file("Welcome.pdf", "210 kB", "description", "Sep 1")] };

const find = (path: string): Folder => path.split("/").filter(Boolean).reduce((f, name) => f.folders.find((x) => x.name === name) ?? f, ROOT);
const join = (path: string, name: string) => `${path === "/" ? "" : path}/${name}`;

const treeItems = (folder: Folder, path: string, current: string): unknown => folder.folders.map((f) => {
  const p = join(path, f.name);
  return html`<bk-tree-item label=${f.name} icon="folder" value=${p} ?selected=${p === current} ?expanded=${current.startsWith(`${p}/`) || p === current}>${treeItems(f, p, current)}</bk-tree-item>`;
});

const drive = () => {
  const root = document.createElement("div");
  let path = "/Documents";
  let view = "list";
  let query = "";
  let show: "list" | "detail" = "list";
  let moveOpen = false;
  let movePath = "/";
  const uploaded: Record<string, FileEntry[]> = {};
  const add = (files: readonly File[]) => {
    uploaded[path] = [...(uploaded[path] ?? []), ...files.map((f) => file(f.name, `${Math.max(1, Math.round(f.size / 1000))} kB`, "description", "Now"))];
    draw();
  };
  const draw = () => {
    const folder = find(path);
    const files = [...folder.files, ...(uploaded[path] ?? [])].filter((f) => f.name.toLowerCase().includes(query));
    const folders = folder.folders.filter((f) => f.name.toLowerCase().includes(query));
    const steps = path.split("/").filter(Boolean);
    const empty = !files.length && !folders.length;
    const list = html`<bk-table surface hover-rows label="Files">
      <table>
        <thead><tr><th scope="col">Name</th><th scope="col" data-type="number">Size</th><th scope="col">Modified</th></tr></thead>
        <tbody>
          ${folders.map((f) => html`<tr><th scope="row"><bk-text><a href="#" @click=${(e: Event) => { e.preventDefault(); path = join(path, f.name); draw(); }}>${f.name}</a></bk-text></th><td data-type="number">${f.files.length + f.folders.length} items</td><td>Dec 1</td></tr>`)}
          ${files.map((f) => html`<tr><th scope="row">${f.name}</th><td data-type="number">${f.size}</td><td>${f.modified}</td></tr>`)}
        </tbody>
      </table>
    </bk-table>`;
    const tiles = html`<bk-grid min="xs">
      ${folders.map((f) => html`<bk-card padding="sm" href="#" label=${f.name} @navigate=${(e: Event) => { e.preventDefault(); path = join(path, f.name); draw(); }}>
        <bk-icon-tile slot="start" icon="folder" tone="accent"></bk-icon-tile>
        <bk-lines><bk-text strong>${f.name}</bk-text><bk-text variant="small" muted>${f.files.length + f.folders.length} items</bk-text></bk-lines>
      </bk-card>`)}
      ${files.map((f) => html`<bk-card padding="sm" label=${f.name}>
        <bk-icon-tile slot="start" icon=${f.icon}></bk-icon-tile>
        <bk-lines><bk-text strong overflow="ellipsis">${f.name}</bk-text><bk-text variant="small" muted>${f.size} · ${f.modified}</bk-text></bk-lines>
      </bk-card>`)}
    </bk-grid>`;
    render(html`<bk-shell-app>
      <bk-brand slot="header" href="#"><bk-icon slot="start" name="demo-cloudbox-accent"></bk-icon>Cloudbox</bk-brand>
      <bk-split stack-below="md" sizes="26 74" .show=${show}
        @change=${(e: CustomEvent<{ show?: "list" | "detail" }>) => { if (e.detail.show) { show = e.detail.show; draw(); } }}>
        <bk-panel heading="Folders" level="1" data-min="sm" data-keep-size>
          <bk-tree label="Folders" @select=${(e: CustomEvent<TreeSelectDetail>) => { path = e.detail.item.value ?? "/"; show = "detail"; draw(); }}>
            <bk-tree-item label="My drive" icon="hard-drive" value="/" ?selected=${path === "/"} expanded>${treeItems(ROOT, "/", path)}</bk-tree-item>
          </bk-tree>
          <bk-meter slot="footer" label="Storage" value="6.4" max="15" show-value value-text="6.4 of 15 GB used"></bk-meter>
        </bk-panel>
        <bk-panel heading=${steps.at(-1) ?? "My drive"} description=${`${files.length + folders.length} items`} level="2" data-min="lg">
          <bk-button slot="actions" type="file" multiple variant="solid" tone="accent" icon="upload" @change=${(e: Event) => add((e.currentTarget as unknown as { files: File[] }).files)}>Upload</bk-button>
          <bk-button slot="actions" icon="folder-open" @click=${() => { movePath = path; moveOpen = true; draw(); }}>Move</bk-button>
          <bk-stack slot="toolbar">
            <bk-breadcrumbs label="Path">
              <a href="#" @click=${(e: Event) => { e.preventDefault(); path = "/"; draw(); }}>My drive</a>
              ${steps.map((s, i) => i === steps.length - 1 ? html`<span>${s}</span>` : html`<a href="#" @click=${(e: Event) => { e.preventDefault(); path = `/${steps.slice(0, i + 1).join("/")}`; draw(); }}>${s}</a>`)}
            </bk-breadcrumbs>
            <bk-bar>
              <bk-input-text type="search" aria-label="Search in this folder" placeholder="Search in this folder" clearable
                @input=${(e: Event) => { query = (e.target as HTMLInputElement).value.trim().toLowerCase(); draw(); }}></bk-input-text>
              <bk-segmented slot="end" label="View" .value=${view} @change=${(e: Event) => { view = (e.target as HTMLInputElement).value; draw(); }}>
                <bk-segmented-item value="list" icon="view-agenda" label="List"></bk-segmented-item>
                <bk-segmented-item value="grid" icon="apps" label="Tiles"></bk-segmented-item>
              </bk-segmented>
            </bk-bar>
          </bk-stack>
          <bk-drop-target accept="Files" @drop=${(e: DragEvent) => add(Array.from(e.dataTransfer?.files ?? []))}>
            ${empty ? html`<bk-empty-state variant="dashed" icon="upload" heading="${query ? "No matching files" : "This folder is empty"}">${query ? "Check the spelling or clear the search." : "Drop files here or use Upload."}</bk-empty-state>` : view === "list" ? list : tiles}
          </bk-drop-target>
        </bk-panel>
      </bk-split>
      <bk-dialog heading="Move to" description=${`Choose the folder for the items in ${steps.at(-1) ?? "My drive"}.`} size="sm" .open=${moveOpen} @close=${() => { moveOpen = false; draw(); }}>
        <bk-folder-browser path=${movePath} .folders=${find(movePath).folders.map((f) => ({ name: f.name, path: join(movePath, f.name) }))}
          .places=${[{ path: "/", label: "My drive", icon: "hard-drive" }]}
          @navigate=${(e: CustomEvent<FolderBrowserNavigateDetail>) => { movePath = e.detail.path; draw(); }}></bk-folder-browser>
        <bk-button slot="footer" variant="ghost" @click=${() => { moveOpen = false; draw(); }}>Cancel</bk-button>
        <bk-button slot="footer" variant="solid" tone="accent" @click=${() => { moveOpen = false; draw(); }}>Move here</bk-button>
      </bk-dialog>
    </bk-shell-app>`, root);
  };
  draw();
  return root;
};

/** Wide: the folders beside the files. Switch the view, search, upload with the button or drop files into the content. */
export const Drive: StoryObj = {
  parameters: { stage: "full" },
  render: drive,
};

/** On a phone the split shows one pane. A tap on a folder of the tree shows its files; Back shows the tree. */
export const Phone: StoryObj = {
  parameters: { stage: "phone" },
  render: drive,
};
