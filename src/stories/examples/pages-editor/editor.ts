import { html, nothing, type TemplateResult } from "lit";
import { toast } from "../../../components/bk-toast-group.js";
import type { BkDialog } from "../../../components/bk-dialog.js";
import type { BkTreeItem } from "../../../components/bk-tree-item.js";
import type { MenuSelectDetail } from "../../../components/bk-menu.js";
import type { SortableReorderDetail } from "../../../components/bk-sortable.js";
import { picture } from "../data.js";
import { blockType, blocks, currentPage, pageTree, selectedBlock, site, type Block, type PageNode } from "./data.js";
import { accessFields, appearanceFields, imageFields, textFields } from "./form.js";
import { elementPicker } from "./pages.js";
import "../../../index.js";

/*
 * The main screen: the page tree, the blocks of the page and the form of one block, as three
 * panels in a split. The pane around them is the page of the workspace shell: its header stays in
 * view, the split fills the rest, and each panel scrolls on its own.
 */

export interface EditorOptions {
  /** The page tree is collapsed to a strip. */
  treeCollapsed?: boolean;
  /** The inspector is collapsed to a strip. */
  inspectorCollapsed?: boolean;
}

/* ---------------------------------------------------------------- header and status bar */

const editorHeader = () => html`<bk-page-header slot="header" style="--bk-page-header-heading-size: var(--bk-type-h3)">
  <bk-breadcrumbs slot="breadcrumbs">
    ${currentPage.path.map((p) => html`<a href="#">${p}</a>`)}<span>${currentPage.title}</span>
  </bk-breadcrumbs>
  <h1 slot="heading"><bk-input-inline label="Page title" value=${currentPage.title} required
    @save=${(e: CustomEvent<{ value: string }>) => toast(`Page renamed to “${e.detail.value}”`, { tone: "success" })}></bk-input-inline></h1>
  <bk-chip slot="badges" size="sm" tone="info" dot>In review</bk-chip>
  <bk-segmented slot="actions" aria-label="Language" value="en">
    <bk-segmented-item value="en">EN</bk-segmented-item><bk-segmented-item value="de">DE</bk-segmented-item><bk-segmented-item value="fr">FR</bk-segmented-item>
  </bk-segmented>
  <bk-button slot="actions" icon="visibility" collapse>Preview</bk-button>
  <bk-button slot="actions" icon="check" collapse @click=${() => toast("Saved as version 8", { tone: "success" })}>Save</bk-button>
  <bk-button slot="actions" variant="solid" tone="accent" icon="send" collapse @click=${() => toast("Sent to Mina Okafor for review")}>Publish</bk-button>
  <bk-menu slot="actions" placement="bottom-end">
    <bk-button slot="trigger" variant="outline" icon="more-vert" label="More page actions"></bk-button>
    <bk-menu-item icon="history">History</bk-menu-item>
    <bk-menu-item icon="tune">Page settings</bk-menu-item>
    <bk-menu-item icon="copy">Duplicate page</bk-menu-item>
    <bk-menu-divider></bk-menu-divider>
    <bk-menu-item icon="visibility-off">Hide page</bk-menu-item>
    <bk-menu-item icon="delete" tone="danger">Delete page</bk-menu-item>
  </bk-menu>
</bk-page-header>`;

/** The save state and facts about the page. What is extra gives way first when the bar is narrow. */
export const editorStatus = () => html`<bk-bar slot="statusbar">
  <bk-cluster nowrap><bk-status-dot tone="success"></bk-status-dot><span>All changes saved at 09:42</span></bk-cluster>
  <span data-bar-priority="2">Version 7 · in review</span>
  <span slot="end" data-bar-priority="1">${blocks.length} blocks · 3 languages</span>
  <span slot="end" data-bar-priority="3">${site.domain}${currentPage.url}</span>
</bk-bar>`;

/* ---------------------------------------------------------------- page tree */

/** Branches that are open: the ones above the current page, and one more to show a hidden page. */
const open = (n: PageNode): boolean => n.id === "plots" || !!n.children?.some((c) => c.id === currentPage.id || open(c));

const treeItem = (n: PageNode): TemplateResult => html`<bk-tree-item label=${n.title} value=${n.id} icon=${n.icon ?? (n.children ? "folder" : "description")}
    ?expanded=${open(n)} ?current=${n.id === currentPage.id}>
  ${n.hidden ? html`<bk-icon slot="end" name="visibility-off" label="Hidden" muted></bk-icon>` : nothing}
  ${n.children?.map(treeItem)}
</bk-tree-item>`;

/** The app owns the current page: the chosen node becomes it, as a router does. */
const openPage = (e: CustomEvent<{ item: BkTreeItem }>) => {
  e.preventDefault();
  for (const item of (e.currentTarget as HTMLElement).querySelectorAll("bk-tree-item")) item.current = item === e.detail.item;
};

const treePanel = (collapsed: boolean) => html`<bk-panel heading="Pages" description=${site.domain} collapsible ?collapsed=${collapsed} density="compact" data-min="220">
  <bk-button variant="ghost" slot="actions" size="sm" icon="add" label="New page"></bk-button>
  <bk-input-text slot="toolbar" class="demo-grow" size="sm" type="search" icon="search" clearable placeholder="Filter pages" aria-label="Filter pages"></bk-input-text>
  <bk-tree aria-label="Pages" density="compact" @select=${openPage}>${pageTree.map(treeItem)}</bk-tree>
</bk-panel>`;

/* ---------------------------------------------------------------- blocks */

const stateChip = (b: Block) => b.state === "hidden"
  ? html`<bk-chip slot="actions" size="sm" icon="visibility-off">Hidden</bk-chip>`
  : b.state === "draft" ? html`<bk-chip slot="actions" size="sm" tone="warning">Draft</bk-chip>` : nothing;

/** What the block shows: its text, with one image beside it or several images under it. */
const blockPreview = (b: Block) => {
  const text = html`<bk-text variant="small" muted overflow="lines" lines="2">${b.preview}</bk-text>`;
  const images = b.images?.map((hue) => html`<img class="demo-pg-thumb" src=${picture(hue, 160, 120)} alt="" />`);
  if (!images) return text;
  return images.length === 1 ? html`<bk-cluster nowrap>${images}${text}</bk-cluster>` : html`<bk-stack>${text}<div class="demo-pg-thumbs">${images}</div></bk-stack>`;
};

const blockCard = (b: Block) => {
  const type = blockType(b.type);
  const selected = b === selectedBlock;
  return html`<bk-card padding="sm" ?selected=${selected} aria-current=${selected ? "true" : nothing} data-sortable-label=${b.title}>
    <bk-cluster slot="start" nowrap>
      <bk-button data-sortable-handle size="sm" variant="ghost" icon="drag-indicator" label=${`Move ${b.title}`}></bk-button>
      <bk-icon-tile icon=${type.icon} tone=${type.tone}></bk-icon-tile>
    </bk-cluster>
    <bk-lines slot="header">
      <bk-text variant="eyebrow">${type.label}</bk-text>
      <bk-text strong level="3">${b.title}</bk-text>
    </bk-lines>
    ${stateChip(b)}
    <bk-menu slot="actions" placement="bottom-end" @select=${(e: CustomEvent<MenuSelectDetail>) => blockAction(e, b)}>
      <bk-button slot="trigger" size="sm" variant="ghost" icon="more-vert" label=${`Actions for ${b.title}`}></bk-button>
      <bk-menu-item value="Edit" icon="edit">Edit</bk-menu-item>
      <bk-menu-item value="Duplicate" icon="copy">Duplicate</bk-menu-item>
      <bk-menu-item value=${b.state === "hidden" ? "Show" : "Hide"} icon=${b.state === "hidden" ? "visibility" : "visibility-off"}>${b.state === "hidden" ? "Show" : "Hide"}</bk-menu-item>
      <bk-menu-item value="Move to another page" icon="swap-horiz">Move to another page</bk-menu-item>
      <bk-menu-divider></bk-menu-divider>
      <bk-menu-item value="delete" icon="delete" tone="danger">Delete</bk-menu-item>
    </bk-menu>
    ${blockPreview(b)}
  </bk-card>`;
};

/** The dialogs of the editor stand beside the panels, in the pane. */
const dialog = (from: Element, name: string) => from.closest("bk-pane")!.querySelector<BkDialog>(`bk-dialog[data-dialog="${name}"]`)!;

function blockAction(e: CustomEvent<MenuSelectDetail>, b: Block) {
  if (e.detail.value !== "delete") return toast(`${e.detail.value}: “${b.title}”`);
  const confirm = dialog(e.currentTarget as Element, "delete");
  confirm.heading = `Delete “${b.title}”?`;
  confirm.show();
}

const contentPanel = () => html`<bk-panel heading="Content" description=${`${blocks.length} blocks · English`} density="compact" data-min="340">
  <bk-button slot="actions" size="sm" icon="add" @click=${(e: Event) => dialog(e.currentTarget as Element, "add").show()}>Add block</bk-button>
  <bk-sortable uncontrolled label="Blocks of the page"
    @reorder=${(e: CustomEvent<SortableReorderDetail>) => toast(`Block moved to place ${e.detail.to + 1}`)}>${blocks.map(blockCard)}</bk-sortable>
</bk-panel>`;

/* ---------------------------------------------------------------- inspector */

const inspectorPanel = (collapsed: boolean) => {
  const type = blockType(selectedBlock.type);
  return html`<bk-panel heading=${type.label} description=${`Block ${blocks.indexOf(selectedBlock) + 1} of ${blocks.length} · ${selectedBlock.title}`}
      collapsible ?collapsed=${collapsed} side="end" density="compact" data-min="320">
    <bk-button variant="ghost" slot="actions" size="sm" icon="open-in-full" label="Edit on a page of its own"></bk-button>
    <form @submit=${(e: SubmitEvent) => { e.preventDefault(); toast("Block applied to the draft", { tone: "success" }); }}>
      <bk-tabs value="content" label="Settings of the block">
        <bk-tabs-item value="content">Content</bk-tabs-item>
        <bk-tabs-item value="appearance">Appearance</bk-tabs-item>
        <bk-tabs-item value="access">Access</bk-tabs-item>
        <bk-tabs-panel value="content"><bk-stack>${textFields()}${imageFields()}</bk-stack></bk-tabs-panel>
        <bk-tabs-panel value="appearance"><bk-stack>${appearanceFields()}</bk-stack></bk-tabs-panel>
        <bk-tabs-panel value="access"><bk-stack>${accessFields()}</bk-stack></bk-tabs-panel>
      </bk-tabs>
    </form>
    <bk-bar slot="footer">
      <bk-button size="sm" variant="ghost" tone="danger" icon="delete" @click=${(e: Event) => dialog(e.currentTarget as Element, "delete").show()}>Delete</bk-button>
      <bk-button slot="end" size="sm" @click=${(e: Event) => (e.currentTarget as HTMLElement).closest("bk-panel")!.querySelector("form")!.reset()}>Reset</bk-button>
      <bk-button slot="end" size="sm" variant="solid" @click=${(e: Event) => (e.currentTarget as HTMLElement).closest("bk-panel")!.querySelector("form")!.requestSubmit()}>Apply</bk-button>
    </bk-bar>
  </bk-panel>`;
};

/* ---------------------------------------------------------------- the screen */

/**
 * The pane has no page padding and no page width: the panels run to the edges of the workspace.
 * Its header takes the padding of the shell regions and the line between them.
 */
export const editorPage = (o: EditorOptions = {}) => html`<bk-pane
    style="--bk-pane-padding: 0; --bk-pane-gap: 0; --bk-pane-header-padding: var(--bk-space-3) var(--bk-app-region-padding); --bk-pane-header-divider: var(--bk-border-width) solid var(--bk-app-header-border)">
  ${editorHeader()}
  <bk-split sizes="22 44 34" stack-below="800">
    ${treePanel(!!o.treeCollapsed)}
    ${contentPanel()}
    ${inspectorPanel(!!o.inspectorCollapsed)}
  </bk-split>
  <bk-dialog data-dialog="add" size="lg" heading="New content element" description=${`It comes after the block “${selectedBlock.title}”.`}>
    ${elementPicker(3)}
  </bk-dialog>
  <bk-dialog data-dialog="delete" size="sm" heading=${`Delete “${selectedBlock.title}”?`}>
    The block goes to the trash of the page. You can restore it from there for 30 days.
    <bk-button slot="footer" data-close value="cancel">Cancel</bk-button>
    <bk-button slot="footer" data-close value="delete" variant="solid" tone="danger">Delete</bk-button>
  </bk-dialog>
</bk-pane>`;
