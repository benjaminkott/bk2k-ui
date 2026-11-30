import { html } from "lit";
import "../components/bk-chip.js";
import "../components/bk-logo.js";
import "../components/bk-menu-divider.js";
import "../components/bk-menu-item.js";
import "../components/bk-menu-label.js";
import "../components/bk-menu-list.js";
import "../components/bk-status-dot.js";

/**
 * Every part a menu item can hold, in one menu: the menu and the context menu show the same items, so both stories
 * render this list.
 */
export const anatomyItems = () => html`
  <bk-menu-label>Parts of an item</bk-menu-label>
  <bk-menu-item value="plain">Label only</bk-menu-item>
  <bk-menu-item value="icon" icon="edit">With an icon</bk-menu-item>
  <bk-menu-item value="shortcut" icon="copy" shortcut="Mod+D">With a shortcut</bk-menu-item>
  <bk-menu-item value="dot"><bk-status-dot slot="start" tone="success" label="Online"></bk-status-dot>A status dot at the start</bk-menu-item>
  <bk-menu-item value="logo"><bk-logo slot="start" size="sm" decorative name="Acme"></bk-logo>A logo at the start</bk-menu-item>
  <bk-menu-item value="chip" icon="folder">A chip at the end<bk-chip slot="end" size="sm">4</bk-chip></bk-menu-item>
  <bk-menu-item value="description" icon="description" description="A second, quieter line under the label">With a description</bk-menu-item>
  <bk-menu-item value="link" icon="external" href="#">A link</bk-menu-item>
  <bk-menu-item value="current" icon="home" current>The current entry</bk-menu-item>
  <bk-menu-item icon="send">A submenu
    <bk-menu-list slot="submenu" label="Send">
      <bk-menu-item value="mail" icon="mail">By mail</bk-menu-item>
      <bk-menu-item value="copy-link" icon="link">Copy the link</bk-menu-item>
    </bk-menu-list>
  </bk-menu-item>
  <bk-menu-divider></bk-menu-divider>
  <bk-menu-label>Choices</bk-menu-label>
  <bk-menu-item value="wrap" type="checkbox" checked>A checkbox, checked</bk-menu-item>
  <bk-menu-item value="list" type="radio" name="view" icon="description" checked>A radio item, checked</bk-menu-item>
  <bk-menu-item value="grid" type="radio" name="view" icon="folder">A radio item</bk-menu-item>
  <bk-menu-divider></bk-menu-divider>
  <bk-menu-label>States</bk-menu-label>
  <bk-menu-item value="disabled" icon="lock" disabled>Disabled</bk-menu-item>
  <bk-menu-item value="delete" icon="delete" tone="danger" shortcut="Delete">Danger</bk-menu-item>`;
