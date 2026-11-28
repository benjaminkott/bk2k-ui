import { html } from "lit";
import "../components/bk-button.js";
import "../components/bk-cluster.js";
import "../components/bk-input-date.js";
import "../components/bk-icon.js";
import "../components/bk-input-text.js";
import "../components/bk-menu.js";
import "../components/bk-menu-item.js";
import "../components/bk-segmented.js";
import "../components/bk-segmented-item.js";
import "../components/bk-select.js";

export const SIZES = ["sm", "md", "lg"] as const;

/** One row of every control at one size, composed as an app would: toolbar fields, then actions. */
export const controlRow = (size: (typeof SIZES)[number]) => html`<bk-cluster data-size=${size}>
  <bk-input-text size=${size} type="search" aria-label="Search" placeholder="Search"><bk-icon slot="start" name="search"></bk-icon></bk-input-text>
  <bk-select size=${size} aria-label="Status" value="all"><option value="all">All</option><option value="draft">Draft</option></bk-select>
  <bk-input-date size=${size} aria-label="Date" value="2026-11-03"></bk-input-date>
  <bk-segmented size=${size} aria-label="View" value="grid"><bk-segmented-item value="grid">Grid</bk-segmented-item><bk-segmented-item value="list">List</bk-segmented-item></bk-segmented>
  <bk-button size=${size} icon="link">Share</bk-button>
  <bk-button size=${size} variant="solid" tone="accent" icon="add">New</bk-button>
  <bk-button size=${size} variant="outline" icon="filter" label="Filter"></bk-button>
  <bk-menu>
    <bk-button slot="trigger" size=${size} variant="outline" icon="more-vert" label="More actions"></bk-button>
    <bk-menu-item>Rename</bk-menu-item>
  </bk-menu>
</bk-cluster>`;
