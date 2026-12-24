import { html, nothing } from "lit";
import { toast } from "../../../components/bk-toast-group.js";
import type { BkButton } from "../../../components/bk-button.js";
import type { BkDialog } from "../../../components/bk-dialog.js";
import type { MenuSelectDetail } from "../../../components/bk-menu.js";
import { blockType, currentPage, layoutAreas, pageFacts, type LayoutElement } from "./data.js";
import { navToggle } from "./navigation.js";
import { elementPicker } from "./pages.js";
import "../../../components/bk-alert.js";
import "../../../components/bk-breadcrumbs.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-dialog.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-input-inline.js";
import "../../../components/bk-lines.js";
import "../../../components/bk-menu.js";
import "../../../components/bk-menu-divider.js";
import "../../../components/bk-menu-item.js";
import "../../../components/bk-overflow.js";
import "../../../components/bk-page-header.js";
import "../../../components/bk-pane.js";
import "../../../components/bk-segmented.js";
import "../../../components/bk-segmented-item.js";
import "../../../components/bk-select.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/add.js";
import "../../../icons/set/bolt.js";
import "../../../icons/set/copy.js";
import "../../../icons/set/delete.js";
import "../../../icons/set/edit.js";
import "../../../icons/set/edit-note.js";
import "../../../icons/set/external.js";
import "../../../icons/set/history.js";
import "../../../icons/set/info.js";
import "../../../icons/set/language.js";
import "../../../icons/set/link.js";
import "../../../icons/set/menu.js";
import "../../../icons/set/more-vert.js";
import "../../../icons/set/refresh.js";
import "../../../icons/set/swap-horiz.js";
import "../../../icons/set/tune.js";
import "../../../icons/set/view-column.js";
import "../../../icons/set/visibility.js";
import "../../../icons/set/visibility-off.js";
import "../../../icons/set/warning.js";
// end of icons

/*
 * The page layout: the areas of the page template, with the content elements of
 * one language in each area. A button before and after each element adds an element at that place.
 * The language of the translation has elements without a source in the default language: an alert
 * names the problem, and each such element has the warning tone.
 */

const elements = layoutAreas.flatMap((a) => a.elements);
const orphans = elements.filter((e) => e.orphan).length;

/** The dialogs of the screen are in the page. */
const dialog = (from: Element, name: string) => from.closest("[data-layout-page]")!.querySelector<BkDialog>(`bk-dialog[data-dialog="${name}"]`)!;

/* ---------------------------------------------------------------- page header */

const languages: Record<string, string> = { en: "English", de: "German", fr: "French" };

const layoutHeader = () => html`<bk-page-header slot="header" class="editor-header" divider>
  ${navToggle()}
  <bk-breadcrumbs slot="breadcrumbs">${currentPage.path.map((p) => html`<a href="#">${p}</a>`)}<span>${currentPage.title}</span></bk-breadcrumbs>
  <h1 slot="heading"><bk-input-inline label="Page title" value=${currentPage.title} required
    @save=${(e: CustomEvent<{ value: string }>) => toast(`Page renamed to “${e.detail.value}”`, { tone: "success" })}></bk-input-inline></h1>
  <bk-text slot="meta" variant="small" muted>${pageFacts.type} · ${elements.length} elements in ${layoutAreas.length} areas</bk-text>
  <bk-chip slot="meta" size="sm" copy copy-text=${String(pageFacts.id)} copy-label="Copy the page ID">ID ${pageFacts.id}</bk-chip>
  <bk-overflow slot="actions" variant="outline" more-label="More page actions"
      @select=${(e: CustomEvent<MenuSelectDetail>) => toast(e.detail.value === "cache" ? "Page cache cleared" : `${e.detail.value}`, { tone: "success" })}>
    <bk-select class="toolbar-field" aria-label="Language" value="de" data-overflow-priority="3"
        @change=${(e: Event) => toast(`Language: ${languages[(e.currentTarget as HTMLElement & { value: string }).value]}`)}>
      <bk-icon slot="start" name="language"></bk-icon>
      <option value="en" data-description="Default language">English</option>
      <option value="de">German</option>
      <option value="fr">French</option>
    </bk-select>
    <bk-segmented aria-label="View" value="columns" data-overflow-priority="3"
        @change=${(e: Event) => toast(`View: ${(e.currentTarget as HTMLElement & { value: string }).value === "columns" ? "Columns" : "Languages side by side"}`)}>
      <bk-segmented-item value="columns" icon="view-column" label="Columns"></bk-segmented-item>
      <bk-segmented-item value="languages" icon="language" label="Languages side by side"></bk-segmented-item>
    </bk-segmented>
    <bk-button icon="external" href="#" target="_blank">View page</bk-button>
    <bk-button icon="tune">Page properties</bk-button>
    <bk-menu-item slot="menu" value="cache" icon="bolt">Clear the cache of the page</bk-menu-item>
    <bk-menu-item slot="menu" value="Link copied" icon="link">Copy link</bk-menu-item>
    <bk-menu-item slot="menu" value="Note added" icon="edit-note">Add a note</bk-menu-item>
    <bk-menu-item slot="menu" value="Page reloaded" icon="refresh">Reload</bk-menu-item>
    <bk-menu-divider slot="menu"></bk-menu-divider>
    <bk-menu-item slot="menu" value="Page hidden" icon="visibility-off">Hide page</bk-menu-item>
  </bk-overflow>
</bk-page-header>`;

/* ---------------------------------------------------------------- content elements */

/** Hide and show: the button is a toggle, and the chip "Hidden" follows it. */
function toggleHidden(e: Event, el: LayoutElement) {
  const button = e.currentTarget as BkButton;
  button.pressed = !button.pressed;
  button.icon = button.pressed ? "visibility-off" : "visibility";
  button.closest("bk-card")!.querySelector<HTMLElement>("[data-hidden-chip]")!.hidden = !button.pressed;
  toast(button.pressed ? `“${el.title}” is hidden` : `“${el.title}” is visible`);
}

function elementAction(e: CustomEvent<MenuSelectDetail>, el: LayoutElement) {
  toast(`${e.detail.value}: “${el.title}”`);
}

function confirmDelete(e: Event, el: LayoutElement) {
  const confirm = dialog(e.currentTarget as Element, "delete");
  confirm.heading = `Delete “${el.title}”?`;
  confirm.show();
}

/** What the element shows: its heading, its text and its link. */
const elementPreview = (el: LayoutElement) => html`<bk-lines>
  ${el.heading ? html`<bk-text strong>${el.heading}</bk-text>` : nothing}
  ${el.text ? html`<bk-text variant="small" muted overflow="lines" lines="3">${el.text}</bk-text>` : nothing}
  ${el.link ? html`<bk-cluster nowrap><bk-icon name="link" size="sm" muted></bk-icon><bk-text variant="small" overflow="ellipsis">${el.link}</bk-text></bk-cluster>` : nothing}
</bk-lines>`;

/**
 * A content element: the icon and the type, the title, the preview. Edit, hide and delete are direct
 * actions. The rest is in the menu. An element without a source in the default language has the warning tone.
 */
const elementCard = (el: LayoutElement) => {
  const type = blockType(el.type);
  return html`<bk-card padding="sm" heading=${el.title} level="3" tone=${el.orphan ? "warning" : nothing}>
    <bk-icon slot="start" name=${type.icon}></bk-icon>
    <bk-text slot="eyebrow" variant="eyebrow">${type.label}</bk-text>
    <bk-chip slot="actions" size="sm" icon="visibility-off" data-hidden-chip ?hidden=${!el.hidden}>Hidden</bk-chip>
    <bk-button slot="actions" size="sm" variant="ghost" icon="edit" label=${`Edit “${el.title}”`}></bk-button>
    <bk-button slot="actions" size="sm" variant="ghost" icon=${el.hidden ? "visibility-off" : "visibility"} label=${`Hide “${el.title}”`}
      .pressed=${!!el.hidden} @click=${(e: Event) => toggleHidden(e, el)}></bk-button>
    <bk-button slot="actions" size="sm" variant="ghost" icon="delete" label=${`Delete “${el.title}”`} @click=${(e: Event) => confirmDelete(e, el)}></bk-button>
    <bk-menu slot="actions" placement="bottom-end" @select=${(e: CustomEvent<MenuSelectDetail>) => elementAction(e, el)}>
      <bk-button slot="trigger" size="sm" variant="ghost" icon="more-vert" label=${`More actions for “${el.title}”`}></bk-button>
      <bk-menu-item value="Copied" icon="copy">Copy</bk-menu-item>
      <bk-menu-item value="Moved" icon="swap-horiz">Move to another page</bk-menu-item>
      <bk-menu-item value="History" icon="history">History</bk-menu-item>
      <bk-menu-item value="Info" icon="info">Information</bk-menu-item>
      ${el.orphan ? html`<bk-menu-divider></bk-menu-divider>
        <bk-menu-item value="Linked to its source" icon="link">Link to an element in English</bk-menu-item>` : nothing}
    </bk-menu>
    ${elementPreview(el)}
    ${el.orphan ? html`<bk-chip slot="footer" size="sm" tone="warning" icon="warning">No source in English</bk-chip>` : nothing}
  </bk-card>`;
};

/** Adds an element at one place of an area: the dialog shows the picker of the editor. */
const addButton = (area: string, after?: LayoutElement) => html`<bk-button size="sm" variant="ghost" icon="add"
    label=${after ? `Add content after “${after.title}”` : `Add content at the start of “${area}”`}
    @click=${(e: Event) => dialog(e.currentTarget as Element, "add").show()}>Add content</bk-button>`;

/** An area of the page template: a flat card with the elements in their order. */
const areaCard = (a: (typeof layoutAreas)[number]) => html`<bk-card variant="flat" heading=${a.name} level="2">
  <bk-chip slot="actions" size="sm">${a.elements.length === 1 ? "1 element" : `${a.elements.length} elements`}</bk-chip>
  <bk-button slot="actions" size="sm" variant="ghost" icon="tune" label=${`Settings of “${a.name}”`}></bk-button>
  <bk-stack>
    ${addButton(a.name)}
    ${a.elements.map((el) => html`${elementCard(el)}${addButton(a.name, el)}`)}
  </bk-stack>
</bk-card>`;

const [hero, main, aside] = layoutAreas;

/** The areas of the page: the hero across the width, the main content and the sidebar of the page template beside each other. */
const layoutAreasView = () => html`
  <bk-alert tone="warning" heading="Inconsistent content in German">
    ${orphans} elements of the German page have no source in English. Check that this is correct.
  </bk-alert>
  ${areaCard(hero)}
  <bk-grid ratio="2:1" min="lg" align="start">${areaCard(main)}${areaCard(aside)}</bk-grid>`;

/* ---------------------------------------------------------------- the screen */

/**
 * Only the content frame beside the page tree scrolls. The page header is in its scroll area and stays at its top
 * (the default of `bk-pane`): a swipe on the header scrolls the page too, also on a phone.
 */
export const layoutPage = () => html`<bk-pane label="Page layout" data-layout-page>
  ${layoutHeader()}
  <bk-stack>${layoutAreasView()}</bk-stack>
  <bk-dialog data-dialog="add" size="lg" heading="New content element" description="It goes to the place of the button.">
    ${elementPicker(3)}
  </bk-dialog>
  <bk-dialog data-dialog="delete" size="sm" heading="Delete the element?">
    The element goes to the trash. You can restore it from there for 30 days.
    <bk-button slot="footer" data-close value="cancel">Cancel</bk-button>
    <bk-button slot="footer" data-close value="delete" variant="solid" tone="danger">Delete</bk-button>
  </bk-dialog>
</bk-pane>`;
