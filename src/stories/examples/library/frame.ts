import { html, render } from "lit";
import { ref } from "lit/directives/ref.js";
import { collectionPage, type Selection } from "./pages.js";
import { groups, views } from "./data.js";
import type { BkInputText } from "../../../components/bk-input-text.js";
import type { BkNavItem } from "../../../components/bk-nav-item.js";
// The look: base colours and knobs in one stylesheet, as an app keeps them in its bridge file.
import "./bk.css";
import "../../../components/bk-avatar.js";
import "../../../components/bk-brand.js";
import "../../../components/bk-button.js";
import "../../../components/bk-empty-state.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-input-text.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-kbd.js";
import "../../../components/bk-nav.js";
import "../../../components/bk-nav-group.js";
import "../../../components/bk-nav-item.js";
import "../../../components/bk-popover.js";
import "../../../components/bk-shell-app.js";
import "../../../components/bk-stack.js";
import "../../demo-logos/library.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/delete.js";
import "../../../icons/set/notifications.js";
import "../../../icons/set/search.js";
import "../../../icons/set/search-off.js";
import "../../../icons/set/settings.js";
// end of icons

interface FrameOptions {
  /** The sidebar starts as a rail. */
  collapsed?: boolean;
}

/**
 * The search filters the navigation while the user types. An item whose name does not contain the text
 * hides, a group without a visible item hides, and the empty state shows when no item is left.
 */
function filterNavigation(e: Event) {
  const field = e.currentTarget as BkInputText;
  const shell = field.closest("bk-shell-app")!;
  const query = field.value.trim().toLocaleLowerCase();
  const nav = shell.querySelector<HTMLElement>(".library-collections")!;
  const items = [...nav.querySelectorAll<BkNavItem>("bk-nav-item")];
  for (const item of items) item.hidden = !(item.textContent ?? "").toLocaleLowerCase().includes(query);
  for (const group of nav.querySelectorAll<HTMLElement>("bk-nav-group")) {
    group.hidden = ![...group.querySelectorAll<BkNavItem>("bk-nav-item")].some((item) => !item.hidden);
  }
  const found = items.some((item) => !item.hidden);
  nav.hidden = !found;
  const empty = shell.querySelector<HTMLElement>(".library-no-match")!;
  empty.hidden = found;
  empty.querySelector(".library-query")!.textContent = field.value.trim();
}

/** "Clear search" in the empty state: the field is empty again, and the focus goes back to it. */
function clearSearch(e: Event) {
  const field = (e.currentTarget as HTMLElement).closest("bk-shell-app")!.querySelector<BkInputText>("[data-header-search]")!;
  field.value = "";
  field.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  field.focus();
}

/** A click on a collection shows its page. The link still closes the drawer of a narrow screen. */
function choose(e: MouseEvent) {
  const item = (e.target as HTMLElement).closest<BkNavItem>("bk-nav-item[data-id]");
  if (!item) return;
  e.preventDefault();
  const shell = item.closest("bk-shell-app")!;
  for (const other of shell.querySelectorAll<BkNavItem>(".library-collections bk-nav-item")) other.current = other === item;
  const page = shell.querySelector<HTMLElement>(".library-page")!;
  render(collectionPage(item.dataset.id as Selection), page);
  window.scrollTo({ top: 0 });
}

/**
 * The frame of the Library: the brand, the search and the notifications at the top of the sidebar
 * (`header-placement="sidebar"`), no header row. The navigation lists the views and the collections; the
 * search filters it. Trash and Settings stay in the footer of the sidebar, so the rail shows them too.
 */
export function libraryFrame(current: Selection, opts: FrameOptions = {}) {
  const item = (id: string, name: string, icon: string, total?: number) =>
    html`<bk-nav-item href="#" data-id=${id} icon=${icon} total=${total ?? ""} ?current=${current === id}>${name}</bk-nav-item>`;
  return html`<bk-shell-app class="library" data-bk-scope header-placement="sidebar" ?sidebar-collapsed=${opts.collapsed}>
    <bk-brand slot="header" href="#"><bk-icon slot="start" name="demo-library-accent"></bk-icon>Library</bk-brand>
    <bk-input-text slot="header" data-header-search type="search" clearable placeholder="Find a collection" aria-label="Find a collection"
        @input=${filterNavigation}>
      <bk-icon slot="start" name="search"></bk-icon>
      <bk-kbd slot="end" size="sm" shortcut="header-search"></bk-kbd>
    </bk-input-text>
    <bk-popover slot="header-end" label="Notifications" placement="bottom-end">
      <bk-button slot="trigger" variant="ghost" icon="notifications" label="Notifications"></bk-button>
      <bk-item-group label="Notifications" divided>
        <bk-item description="Research papers · 2 hours ago"><bk-avatar slot="start" name="Radia Patel" size="sm" decorative></bk-avatar>Radia Patel added 2 entries</bk-item>
        <bk-item description="Design references · yesterday"><bk-avatar slot="start" name="Ada Lindholm" size="sm" decorative></bk-avatar>Ada Lindholm shared a collection with you</bk-item>
      </bk-item-group>
    </bk-popover>
    <bk-nav slot="sidebar" class="library-collections" label="Collections" @click=${choose}>
      ${views.map((v) => item(v.id, v.name, v.icon))}
      ${groups.map((g) => html`<bk-nav-group label=${g.label}>
        ${g.collections.map((c) => item(c.id, c.name, c.icon, c.entries.length))}
      </bk-nav-group>`)}
    </bk-nav>
    <bk-empty-state slot="sidebar" class="library-no-match" size="sm" icon="search-off" heading="No collection found" hidden>
      No collection name contains “<span class="library-query"></span>”.
      <bk-button slot="actions" size="sm" @click=${clearSearch}>Clear search</bk-button>
    </bk-empty-state>
    <bk-nav slot="sidebar-footer" label="Library">
      <bk-nav-item href="#" icon="delete">Trash</bk-nav-item>
      <bk-nav-item href="#" icon="settings">Settings</bk-nav-item>
    </bk-nav>
    <bk-stack class="library-page" ${ref((el) => el && render(collectionPage(current), el as HTMLElement))}></bk-stack>
  </bk-shell-app>`;
}
