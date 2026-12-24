import { html, nothing } from "lit";
import { toast } from "../../../components/bk-toast-group.js";
import { lineDiff } from "../../../components/bk-code-diff.js";
import type { MenuSelectDetail } from "../../../components/bk-menu.js";
import { picture } from "../data.js";
import { blockTypes, compare, currentPage, media, selectedBlock, selectedMedia, site, versions, type BlockType } from "./data.js";
import { accessFields, appearanceFields, failedSave, imageFields, textFields } from "./form.js";
import { navToggle } from "./navigation.js";
import "../../../components/bk-alert.js";
import "../../../components/bk-avatar.js";
import "../../../components/bk-bar.js";
import "../../../components/bk-breadcrumbs.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-checkbox.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-divider.js";
import "../../../components/bk-drop-target.js";
import "../../../components/bk-empty-state.js";
import "../../../components/bk-error-summary.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon-tile.js";
import "../../../components/bk-input-text.js";
import "../../../components/bk-lines.js";
import "../../../components/bk-menu.js";
import "../../../components/bk-menu-divider.js";
import "../../../components/bk-menu-item.js";
import "../../../components/bk-page-header.js";
import "../../../components/bk-pagination.js";
import "../../../components/bk-pane.js";
import "../../../components/bk-picture.js";
import "../../../components/bk-segmented.js";
import "../../../components/bk-segmented-item.js";
import "../../../components/bk-select.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-steps.js";
import "../../../components/bk-steps-item.js";
import "../../../components/bk-table.js";
import "../../../components/bk-text.js";
import "../../../components/bk-time.js";
import "../../../components/bk-timeline.js";
import "../../../components/bk-timeline-item.js";
import "../../../components/bk-toolbar.js";
import "../../../components/bk-visually-hidden.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/apps.js";
import "../../../icons/set/arrow-back.js";
import "../../../icons/set/check.js";
import "../../../icons/set/compare.js";
import "../../../icons/set/delete.js";
import "../../../icons/set/download.js";
import "../../../icons/set/edit.js";
import "../../../icons/set/folder-open.js";
import "../../../icons/set/grid.js";
import "../../../icons/set/history.js";
import "../../../icons/set/image.js";
import "../../../icons/set/more-vert.js";
import "../../../icons/set/search.js";
import "../../../icons/set/search-off.js";
import "../../../icons/set/swap-horiz.js";
import "../../../icons/set/upload.js";
import "../../../icons/set/view-agenda.js";
// end of icons

/** The toggle of the page tree and the trail to the page that the editor shows; `last` adds the view of that page. */
const pageTrail = (last?: string) => html`${navToggle()}
<bk-breadcrumbs slot="breadcrumbs">
  ${currentPage.path.map((p) => html`<a href="#">${p}</a>`)}
  ${last ? html`<a href="#">${currentPage.title}</a><span>${last}</span>` : html`<span>${currentPage.title}</span>`}
</bk-breadcrumbs>`;

/* ---------------------------------------------------------------- new content element */

const groups = [...new Set(blockTypes.map((t) => t.group))];

/** Shows the cards that match every word of the search, and hides the groups without a match. */
const filterPicker = (e: Event) => {
  const input = e.currentTarget as HTMLInputElement;
  const picker = input.closest<HTMLElement>("[data-picker]")!;
  const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const group of picker.querySelectorAll<HTMLElement>("[data-group]")) {
    let any = false;
    for (const card of group.querySelectorAll<HTMLElement>("bk-card")) {
      const hit = words.every((w) => card.dataset.search!.includes(w));
      card.hidden = !hit;
      any ||= hit;
      if (hit) shown++;
    }
    group.hidden = !any;
  }
  picker.querySelector<HTMLElement>("bk-empty-state")!.hidden = shown > 0;
};

/** A card is a link that covers it. In a dialog `data-close` also closes the dialog. */
const choice = (t: BlockType, level: number) => html`<bk-card href="#" heading=${t.label} level=${level} data-close value=${t.id}
    data-search=${`${t.label} ${t.description} ${t.group}`.toLowerCase()}
    @click=${(e: Event) => { e.preventDefault(); toast(`“${t.label}” added after “${selectedBlock.title}”`, { tone: "success" }); }}>
  <bk-icon-tile slot="start" icon=${t.icon}></bk-icon-tile>
  <bk-text variant="small" muted>${t.description}</bk-text>
</bk-card>`;

/**
 * The picker of a new content element: a search and the elements as cards in groups. The groups
 * stand apart like the parts of a page (a one-column grid). It is inline content: the page
 * "New content element" shows it, and the editor shows the same in a dialog. `level` is the
 * heading level of the groups.
 */
export const elementPicker = (level = 2) => html`<bk-grid cols="1" data-picker>
  <bk-input-text type="search" clearable icon="search" placeholder="Search the content elements…" aria-label="Search the content elements" @input=${filterPicker}></bk-input-text>
  ${groups.map((g) => html`<bk-stack data-group>
    <bk-text variant="eyebrow" level=${level}>${g}</bk-text>
    <bk-grid min="sm">${blockTypes.filter((t) => t.group === g).map((t) => choice(t, level + 1))}</bk-grid>
  </bk-stack>`)}
  <bk-empty-state hidden icon="search-off" heading="No content element matches">Search for a name or for what the element does.</bk-empty-state>
</bk-grid>`;

export const newElementPage = () => html`<bk-pane label="New content element">
  <bk-page-header slot="header" class="editor-header" divider heading="New content element" description=${`Choose what comes after the block “${selectedBlock.title}”. You can move it later.`}>
    ${pageTrail("New content element")}
    <bk-button slot="actions" icon="arrow-back">Back to the editor</bk-button>
  </bk-page-header>
  ${elementPicker()}
</bk-pane>`;

/* ---------------------------------------------------------------- form with errors */

/** Saves the form beside the button: the button stands in the page header, outside the form. */
const save = (e: Event) => (e.currentTarget as HTMLElement).closest("bk-pane")!.querySelector("form")!.requestSubmit();

/** A message of the server holds until the user changes the field. */
const clearServerError = (e: Event) => (e.target as HTMLElement & { setCustomValidity?: (message: string) => void }).setCustomValidity?.("");

/** The form of one block on a page of its own, after a save that failed. */
export const blockFormPage = () => html`<bk-pane label="Edit block">
  <bk-page-header slot="header" class="editor-header" divider eyebrow="Edit block" heading="Text and image" description=${`Block 3 of 8 on the page “${currentPage.title}”.`}>
    ${pageTrail("Edit block")}
    <bk-chip slot="badges" tone="danger" dot>Not saved</bk-chip>
    <bk-button slot="actions">Discard</bk-button>
    <bk-button slot="actions" variant="solid" tone="accent" icon="check" @click=${save}>Save</bk-button>
  </bk-page-header>
  <form ${failedSave} @change=${clearServerError} @submit=${(e: SubmitEvent) => { e.preventDefault(); toast("Block saved", { tone: "success" }); }}>
    <bk-stack>
      <bk-error-summary heading="The block was not saved"></bk-error-summary>
      <bk-grid ratio="3:2" min="lg" align="start">
        <bk-grid cols="1">
          <bk-card heading="Content" level="2"><bk-stack>${textFields(true)}</bk-stack></bk-card>
          <bk-card heading="Appearance" level="2"><bk-stack>${appearanceFields()}</bk-stack></bk-card>
        </bk-grid>
        <bk-grid cols="1">
          <bk-card heading="Image" level="2"><bk-stack>${imageFields(true)}</bk-stack></bk-card>
          <bk-card heading="Access" level="2"><bk-stack>${accessFields(true)}</bk-stack></bk-card>
        </bk-grid>
      </bk-grid>
    </bk-stack>
  </form>
</bk-pane>`;

/** The notice above the header of that screen. */
export const saveFailedBanner = () => html`<bk-alert slot="banner" banner tone="danger">
  The last save failed. Your changes stay in this browser until you save again.
</bk-alert>`;

/* ---------------------------------------------------------------- media library */

type MediaFile = (typeof media)[number];
type View = "grid" | "list";

const kind = (f: MediaFile) => (f.name.endsWith(".png") ? "PNG" : "JPEG");

/** Shows the chosen view. Both views are in the page; they share the selection. */
const switchView = (e: Event) => {
  const control = e.currentTarget as HTMLElement & { value: View };
  for (const view of control.closest("bk-stack")!.querySelectorAll<HTMLElement>("[data-view]")) view.hidden = view.dataset.view !== control.value;
};

/** A checkbox selects its file in both views, and the count follows. */
const selectFile = (e: Event) => {
  const box = e.target as HTMLElement & { checked: boolean };
  const file = box.dataset.file;
  if (!file) return;
  const page = (e.currentTarget as HTMLElement).closest("bk-stack")!;
  for (const el of page.querySelectorAll<HTMLElement & { checked: boolean; selected: boolean }>(`[data-file="${file}"]`)) {
    if (el.localName === "bk-checkbox") el.checked = box.checked;
    else if (el.localName === "bk-card") el.selected = box.checked;
    else if (box.checked) el.setAttribute("data-selected", "");
    else el.removeAttribute("data-selected");
  }
  // The property: the attribute follows only with the next render of the card.
  const count = [...page.querySelectorAll("bk-card")].filter((card) => card.selected).length;
  page.querySelector("[data-count]")!.textContent = `${count} of 96 selected`;
};

const fileMenu = (f: MediaFile, slot?: string) => html`<bk-menu slot=${slot ?? nothing} placement="bottom-end">
  <bk-button slot="trigger" size="sm" variant="ghost" icon="more-vert" label=${`Actions for ${f.name}`}></bk-button>
  <bk-menu-item icon="edit">Rename</bk-menu-item>
  <bk-menu-item icon="swap-horiz">Replace</bk-menu-item>
  <bk-menu-item icon="download">Download</bk-menu-item>
  <bk-menu-divider></bk-menu-divider>
  <bk-menu-item icon="delete" tone="danger" ?disabled=${f.used > 0}>Delete</bk-menu-item>
</bk-menu>`;

const usage = (f: MediaFile) => (f.used ? `On ${f.used} ${f.used === 1 ? "page" : "pages"}` : "Not in use");

const fileCard = (f: MediaFile) => html`<bk-card padding="sm" media-ratio="4/3" data-file=${f.name} ?selected=${selectedMedia.has(f.name)}>
  <img slot="media" src=${picture(f.hue, 480, 360)} alt="" />
  <bk-checkbox slot="media-start" data-file=${f.name} aria-label=${`Select ${f.name}`} ?checked=${selectedMedia.has(f.name)}></bk-checkbox>
  <bk-text slot="header" strong overflow="ellipsis">${f.name}</bk-text>
  ${fileMenu(f, "actions")}
  <bk-lines>
    <bk-text variant="caption">${f.pixels} · ${f.size}</bk-text>
    <bk-text variant="caption">${usage(f)}</bk-text>
  </bk-lines>
</bk-card>`;

const fileRow = (f: MediaFile) => html`<tr data-file=${f.name} data-selected=${selectedMedia.has(f.name) ? "" : nothing}>
  <td><bk-checkbox data-file=${f.name} aria-label=${`Select ${f.name}`} ?checked=${selectedMedia.has(f.name)}></bk-checkbox></td>
  <th scope="row"><bk-cluster nowrap><bk-picture class="thumb" src=${picture(f.hue, 160, 120)} alt="" ratio="4:3"></bk-picture>${f.name}</bk-cluster></th>
  <td>${kind(f)}</td>
  <td>${f.pixels}</td>
  <td data-type="number">${f.size}</td>
  <td>${usage(f)}</td>
  <td><bk-time datetime=${f.changed} date-style="medium"></bk-time></td>
  <td>${f.by}</td>
  <td>${fileMenu(f)}</td>
</tr>`;

/** Files that the user drops on the grid or the list go to the upload. */
const uploaded = (count: number) => toast(`${count} ${count === 1 ? "file" : "files"} added to the upload`, { tone: "success" });

export const mediaPage = (view: View = "grid") => html`<bk-pane label="Media">
  <bk-page-header slot="header" class="editor-header" divider heading="Media" description=${`The images and files of ${site.domain}: 96 files, 148 MB of 2 GB.`}>
    ${navToggle()}
    <bk-breadcrumbs slot="breadcrumbs" label="Folder"><button type="button">Media</button><button type="button">Events</button><span>Spring 2026</span></bk-breadcrumbs>
  </bk-page-header>
  <bk-stack @change=${selectFile}>
    <bk-bar>
      <bk-toolbar label="View, sort and upload">
        <bk-segmented aria-label="View" value=${view} @change=${switchView}>
          <bk-segmented-item value="grid" icon="apps" label="Grid"></bk-segmented-item>
          <bk-segmented-item value="list" icon="view-agenda" label="List"></bk-segmented-item>
        </bk-segmented>
        <bk-select aria-label="Sort" value="changed" class="toolbar-field">
          <option value="changed">Newest first</option><option value="name">Name</option><option value="size">Largest first</option><option value="used">Most used</option>
        </bk-select>
        <bk-select aria-label="Type" value="all" class="toolbar-field">
          <option value="all">All types</option><option value="image">Images</option><option value="document">Documents</option>
        </bk-select>
        <bk-divider></bk-divider>
        <bk-button variant="solid" tone="accent" icon="upload">Upload</bk-button>
      </bk-toolbar>
      <bk-text slot="end" variant="small" muted data-count>${selectedMedia.size} of 96 selected</bk-text>
      <bk-button slot="end" icon="download">Download</bk-button>
      <bk-button slot="end" icon="folder-open">Move</bk-button>
    </bk-bar>
    <bk-drop-target accept="Files" @drop=${(e: DragEvent) => uploaded(e.dataTransfer?.files.length ?? 0)}>
      <bk-grid min="md" data-view="grid" ?hidden=${view !== "grid"}>${media.map(fileCard)}</bk-grid>
      <bk-table surface hover-rows label="Files" data-view="list" ?hidden=${view !== "list"}>
        <table>
          <thead><tr>
            <th scope="col"><bk-visually-hidden>Select</bk-visually-hidden></th>
            <th scope="col">File</th><th scope="col">Type</th><th scope="col">Pixels</th><th scope="col" data-type="number">Size</th>
            <th scope="col">In use</th><th scope="col">Changed</th><th scope="col">By</th>
            <th scope="col"><bk-visually-hidden>Actions</bk-visually-hidden></th>
          </tr></thead>
          <tbody>${media.map(fileRow)}</tbody>
        </table>
      </bk-table>
    </bk-drop-target>
    <bk-pagination page="1" total="96" page-size="12" show-summary></bk-pagination>
  </bk-stack>
</bk-pane>`;

/* ---------------------------------------------------------------- history and workflow */

/** A version: who saved it and what changed. Its actions are in a menu at the end of its row. */
const versionItem = (v: (typeof versions)[number]) => html`<bk-timeline-item tone=${v.tone} ?current=${"current" in v}>
  <bk-avatar slot="marker" name=${v.by} size="xs" decorative></bk-avatar>
  <bk-cluster slot="heading" nowrap>Version ${v.n}<bk-chip size="sm" tone=${v.tone}>${v.state}</bk-chip></bk-cluster>
  <span slot="description">${v.by} · ${v.what}</span>
  <bk-time slot="end" datetime=${v.time}></bk-time>
  <bk-menu slot="end" placement="bottom-end"
      @select=${(e: CustomEvent<MenuSelectDetail>) => e.detail.value === "restore" && toast(`Version ${v.n} is the new draft`, { tone: "success" })}>
    <bk-button slot="trigger" size="sm" variant="ghost" icon="more-vert" label=${`Actions for version ${v.n}`}></bk-button>
    ${"current" in v
      ? html`<bk-menu-item value="compare" icon="swap-horiz">Compare with version ${v.n - 1}</bk-menu-item>
        <bk-menu-item value="edit" icon="edit">Open in the editor</bk-menu-item>`
      : html`<bk-menu-item value="compare" icon="swap-horiz">Compare with version 7</bk-menu-item>
        <bk-menu-item value="restore" icon="history">Restore</bk-menu-item>`}
  </bk-menu>
</bk-timeline-item>`;

const versionOptions = () => versions.map((v) => html`<option value=${v.n} data-description=${v.state}>Version ${v.n}</option>`);

export const historyPage = () => html`<bk-pane label="History">
  <bk-page-header slot="header" class="editor-header" divider heading="History" description="Every save is a version. A version goes to the website after a review.">
    ${pageTrail("History")}
    <bk-chip slot="badges" tone="info" dot>In review</bk-chip>
    <bk-button slot="actions" icon="arrow-back">Back to the editor</bk-button>
  </bk-page-header>
  <bk-stack>
    <bk-card heading="Review of version 7" level="2">
      <bk-chip slot="actions" size="sm">Step 3 of 4</bk-chip>
      <bk-steps orientation="horizontal" label="Review of version 7">
        <bk-steps-item state="done" heading="Draft" description="Alex Rivera · 14 April, 09:42"></bk-steps-item>
        <bk-steps-item state="done" heading="Checks" description="Links, images and texts are complete"></bk-steps-item>
        <bk-steps-item state="current" heading="Review" description="Waits for Mina Okafor"></bk-steps-item>
        <bk-steps-item heading="Published" description="Planned for 15 April, 08:00"></bk-steps-item>
      </bk-steps>
      <bk-bar slot="footer">
        <bk-text variant="small" muted>Mina Okafor got a message on 14 April at 09:43.</bk-text>
        <bk-button slot="end">Request changes</bk-button>
        <bk-button slot="end" variant="solid" tone="accent" icon="check" @click=${() => toast("Version 7 is published", { tone: "success" })}>Approve and publish</bk-button>
      </bk-bar>
    </bk-card>
    <bk-grid ratio="2:3" min="lg" align="start">
      <bk-card heading="Versions" level="2">
        <bk-chip slot="actions" size="sm">${versions.length}</bk-chip>
        <bk-timeline label="Versions of the page">${versions.map(versionItem)}</bk-timeline>
      </bk-card>
      <bk-card heading="Changes" level="2">
        <bk-stack>
          <bk-grid cols="2" min="xs">
            <bk-select label="From" value="5">${versionOptions()}</bk-select>
            <bk-select label="To" value="7">${versionOptions()}</bk-select>
          </bk-grid>
          <bk-code-diff .files=${compare.map((c) => ({ path: c.path, lines: lineDiff(c.before, c.after) }))}></bk-code-diff>
        </bk-stack>
      </bk-card>
    </bk-grid>
  </bk-stack>
</bk-pane>`;
