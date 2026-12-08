import { html, nothing } from "lit";
import { formatDateTime } from "../../../format.js";
import { collections, kinds, views, type Collection, type Entry } from "./data.js";
import "../../../index.js";

/** A collection, or a view across all collections. */
export type Selection = (typeof views)[number]["id"] | Collection["id"];

/** An entry together with the collection that contains it. */
type Row = Entry & { collection: Collection };

const everything: Row[] = collections.flatMap((c) => c.entries.map((e) => ({ ...e, collection: c })));
const newestFirst = (a: Row, b: Row) => b.added.localeCompare(a.added);

/** The heading, the description, the icon and the rows of a selection. A view also names the collection of each entry. */
function contents(id: Selection) {
  if (id === "all") {
    return { heading: "All entries", icon: "inventory", description: `${everything.length} entries in ${collections.length} collections.`, rows: everything, view: true };
  }
  if (id === "recent") {
    return { heading: "Recently added", icon: "history", description: "The entries of the last two weeks, newest first.", rows: everything.filter((e) => e.added >= "2026-11-22").sort(newestFirst), view: true };
  }
  if (id === "favourites") {
    const rows = everything.filter((e) => e.favourite);
    return { heading: "Favourites", icon: "star", description: `${rows.length} entries that you marked with a star.`, rows, view: true };
  }
  const c = collections.find((x) => x.id === id)!;
  return { heading: c.name, icon: c.icon, description: `${c.entries.length} entries. ${c.description}`, rows: c.entries.map((e) => ({ ...e, collection: c })), view: false };
}

const day = (iso: string) => formatDateTime(iso, { locale: "en-GB", dateStyle: "medium" });

/** The actions of an entry: one menu at the end of its row. */
const entryMenu = (e: Row) => html`<bk-menu placement="bottom-end">
  <bk-button slot="trigger" size="sm" variant="ghost" icon="more-horiz" label=${`Actions for ${e.title}`}></bk-button>
  <bk-menu-item icon="visibility">Open</bk-menu-item>
  <bk-menu-item icon=${e.favourite ? "star-shine" : "star"}>${e.favourite ? "Remove from favourites" : "Add to favourites"}</bk-menu-item>
  <bk-menu-item icon="folder-open">Move to another collection</bk-menu-item>
  <bk-menu-divider></bk-menu-divider>
  <bk-menu-item icon="delete" tone="danger">Delete</bk-menu-item>
</bk-menu>`;

const entryRow = (e: Row, view: boolean) => html`<tr>
  <th scope="row"><bk-cluster nowrap><bk-icon name=${kinds[e.kind].icon} label=${kinds[e.kind].label}></bk-icon><bk-link variant="title" href="#">${e.title}</bk-link></bk-cluster></th>
  ${view ? html`<td>${e.collection.name}</td>` : nothing}
  <td><bk-cluster>${e.tags.map((t) => html`<bk-chip size="sm">${t}</bk-chip>`)}</bk-cluster></td>
  <td><bk-cluster nowrap><bk-avatar name=${e.by} size="xs" decorative></bk-avatar><bk-text variant="inherit" overflow="ellipsis">${e.by}</bk-text></bk-cluster></td>
  <td><time datetime=${e.added}>${day(e.added)}</time></td>
  <td>${entryMenu(e)}</td>
</tr>`;

/** The page of a collection or a view: the page header with the main action, and the entries as a table. */
export const collectionPage = (id: Selection) => {
  const c = contents(id);
  return html`<bk-page-header heading=${c.heading} description=${c.description}>
      <bk-icon-tile slot="start" icon=${c.icon} tone="accent"></bk-icon-tile>
      <bk-button slot="actions" variant="solid" tone="accent" icon="add">New entry</bk-button>
      ${c.view ? nothing : html`<bk-menu slot="actions" placement="bottom-end">
        <bk-button slot="trigger" variant="ghost" icon="more-horiz" label="Actions for this collection"></bk-button>
        <bk-menu-item icon="edit">Rename</bk-menu-item>
        <bk-menu-item icon="group">Share</bk-menu-item>
        <bk-menu-item icon="download">Export</bk-menu-item>
        <bk-menu-divider></bk-menu-divider>
        <bk-menu-item icon="delete" tone="danger">Delete collection</bk-menu-item>
      </bk-menu>`}
    </bk-page-header>
    <bk-table surface hover-rows responsive="cards" label=${c.heading}>
      <table>
        <thead><tr>
          <th scope="col">Title</th>
          ${c.view ? html`<th scope="col">Collection</th>` : nothing}
          <th scope="col">Tags</th>
          <th scope="col">Added by</th>
          <th scope="col">Added</th>
          <th scope="col" data-card="meta"><bk-visually-hidden>Actions</bk-visually-hidden></th>
        </tr></thead>
        <tbody>${c.rows.map((e) => entryRow(e, c.view))}</tbody>
      </table>
    </bk-table>`;
};
