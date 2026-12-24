import { html, nothing, type TemplateResult } from "lit";
import { toast } from "../../../components/bk-toast-group.js";
import type { BkTreeItem } from "../../../components/bk-tree-item.js";
import type { MenuSelectDetail } from "../../../components/bk-menu.js";
import { currentPage, folders, pageTree, site, type Folder, type PageNode } from "./data.js";
import "../../../components/bk-button.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-input-text.js";
import "../../../components/bk-menu.js";
import "../../../components/bk-menu-divider.js";
import "../../../components/bk-menu-item.js";
import "../../../components/bk-menu-label.js";
import "../../../components/bk-panel.js";
import "../../../components/bk-text.js";
import "../../../components/bk-tree.js";
import "../../../components/bk-tree-item.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/add.js";
import "../../../icons/set/arrow-forward.js";
import "../../../icons/set/compress.js";
import "../../../icons/set/description.js";
import "../../../icons/set/external.js";
import "../../../icons/set/folder.js";
import "../../../icons/set/folder-open.js";
import "../../../icons/set/more-vert.js";
import "../../../icons/set/remove.js";
import "../../../icons/set/search.js";
import "../../../icons/set/unfold-more.js";
import "../../../icons/set/visibility-off.js";
// end of icons

/*
 * The navigation panels of the modules: the page tree and the folder tree. The sidebar of the shell contains the modules;
 * the `nav-panel` slot contains the navigation of the current module. A module without one leaves the slot empty.
 */

/** Shows and hides the navigation panel. The shell gives it its icon, its label and `aria-expanded`. */
export const navToggle = () => html`<bk-button slot="breadcrumbs" variant="ghost" size="sm" data-nav-panel-toggle></bk-button>`;

/** Branches that are open: the ones above the current page, and one more to show a hidden page. */
const open = (n: PageNode): boolean => n.id === "plots" || !!n.children?.some((c) => c.id === currentPage.id || open(c));

export const treeItem = (n: PageNode): TemplateResult => html`<bk-tree-item label=${n.title} value=${n.id} icon=${n.icon ?? (n.children ? "folder" : "description")}
    ?expanded=${open(n)} ?current=${n.id === currentPage.id}>
  ${n.hidden ? html`<bk-icon slot="end" name="visibility-off" label="Hidden" muted></bk-icon>` : nothing}
  ${n.children?.map(treeItem)}
</bk-tree-item>`;

/** The app controls the current page: the chosen node becomes it, as a router does. */
export const openPage = (e: CustomEvent<{ item: BkTreeItem }>) => {
  e.preventDefault();
  for (const item of (e.currentTarget as HTMLElement).querySelectorAll("bk-tree-item")) item.current = item === e.detail.item;
};

/** The kinds of page that "New page" adds. */
const pageKinds = [
  { label: "Page", icon: "description", description: "A page with content." },
  { label: "Folder", icon: "folder", description: "Contains records, not on the website." },
  { label: "Shortcut", icon: "arrow-forward", description: "Opens another page of the website." },
  { label: "External link", icon: "external", description: "Opens an address on another website." },
  { label: "Divider", icon: "remove", description: "A line between pages of a menu." },
];

/**
 * The page tree: the navigation panel of the modules that work on one page (page layout, editor, history). The shell
 * shows it beside the sidebar and hides it with the toggle in the page header.
 */
export const pageTreePanel = () => html`<bk-panel slot="nav-panel" heading="Pages" description=${site.domain}>
  <bk-menu slot="actions" placement="bottom-end" @select=${(e: CustomEvent<MenuSelectDetail>) => toast(`${e.detail.value} added under “${currentPage.title}”`, { tone: "success" })}>
    <bk-button slot="trigger" variant="ghost" size="sm" icon="add" label="New page"></bk-button>
    <bk-menu-label>New page under “${currentPage.title}”</bk-menu-label>
    ${pageKinds.map((k) => html`<bk-menu-item value=${k.label} icon=${k.icon} description=${k.description}>${k.label}</bk-menu-item>`)}
  </bk-menu>
  <bk-menu slot="actions" placement="bottom-end">
    <bk-button slot="trigger" variant="ghost" size="sm" icon="more-vert" label="Options of the page tree"></bk-button>
    <bk-menu-item icon="unfold-more">Expand all</bk-menu-item>
    <bk-menu-item icon="compress">Collapse all</bk-menu-item>
    <bk-menu-divider></bk-menu-divider>
    <bk-menu-item type="checkbox" checked>Show hidden pages</bk-menu-item>
    <bk-menu-item type="checkbox">Show page IDs</bk-menu-item>
  </bk-menu>
  <bk-input-text slot="toolbar" size="sm" type="search" icon="search" clearable placeholder="Filter pages" aria-label="Filter pages"></bk-input-text>
  <bk-tree aria-label="Pages" @select=${openPage}>${pageTree.map(treeItem)}</bk-tree>
</bk-panel>`;


/* ---------------------------------------------------------------- folder tree */

const folderItem = (f: Folder): TemplateResult => html`<bk-tree-item label=${f.name} value=${f.id} icon=${f.current ? "folder-open" : "folder"}
    ?expanded=${!!f.children?.some((c) => c.current || c.children)} ?current=${!!f.current}>
  <bk-text slot="end" variant="caption" muted>${f.files}</bk-text>
  ${f.children?.map(folderItem)}
</bk-tree-item>`;

/** The folder tree: the navigation panel of the media library. */
export const folderTreePanel = () => html`<bk-panel slot="nav-panel" heading="Folders" description="148 MB of 2 GB">
  <bk-button slot="actions" variant="ghost" size="sm" icon="add" label="New folder"></bk-button>
  <bk-tree aria-label="Folders" @select=${openPage}>${folders.map(folderItem)}</bk-tree>
</bk-panel>`;
