import { html } from "lit";
import "../components/bk-button.js";
import "../components/bk-cluster.js";
import "../components/bk-date-picker.js";
import "../components/bk-icon.js";
import "../components/bk-icon-button.js";
import "../components/bk-input.js";
import "../components/bk-menu.js";
import "../components/bk-menu-item.js";
import "../components/bk-segmented.js";
import "../components/bk-segment.js";
import "../components/bk-select.js";

export const SIZES = ["sm", "md", "lg"] as const;

/** One row of every control at one size, composed as an app would: toolbar fields, then actions. */
export const controlRow = (size: (typeof SIZES)[number]) => html`<bk-cluster data-size=${size}>
  <bk-input size=${size} type="search" aria-label="Search" placeholder="Search"><bk-icon slot="start" name="search"></bk-icon></bk-input>
  <bk-select size=${size} aria-label="Status" value="all"><option value="all">All</option><option value="draft">Draft</option></bk-select>
  <bk-date-picker size=${size} aria-label="Date" value="2026-11-03"></bk-date-picker>
  <bk-segmented size=${size} aria-label="View" value="grid"><bk-segment value="grid">Grid</bk-segment><bk-segment value="list">List</bk-segment></bk-segmented>
  <bk-button size=${size} icon="link">Share</bk-button>
  <bk-button size=${size} variant="solid" tone="accent" icon="add">New</bk-button>
  <bk-icon-button size=${size} variant="outline" icon="filter" label="Filter"></bk-icon-button>
  <bk-menu>
    <bk-icon-button slot="trigger" size=${size} variant="outline" icon="more-vert" label="More actions"></bk-icon-button>
    <bk-menu-item>Rename</bk-menu-item>
  </bk-menu>
</bk-cluster>`;
