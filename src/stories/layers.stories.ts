import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import type { BkDialog } from "../components/bk-dialog.js";
import "../index.js";

/** The token and the level of a layer, under its name (a card shows its name in its heading). */
const level = (name: string, token: string, step: string) =>
  html`<div class="demo-layers-label">${name ? html`<strong>${name}</strong>` : ""}<span class="demo-caption"><code>${token}</code> · ${step}</span></div>`;

/** The scene root of the button: the dialog is in the same scene. */
const openDialog = (e: Event) =>
  (e.currentTarget as HTMLElement).closest<HTMLElement>(".demo-layers")!.querySelector<BkDialog>("bk-dialog")!.show();

/** The content of the dialog: the same in the static panel and in the real dialog. */
const dialogContent = (who: string) => html`
  <bk-card heading="Card in the dialog" level="3">${level("", "--bk-layer-raised-bg", "raised, level 1")}</bk-card>
  <bk-item-group label="Sessions (${who})" surface divided>
    <bk-item icon="desktop-windows" description="Item group with a surface, level 1">Laptop</bk-item>
    <bk-item icon="devices" description="Started yesterday">Phone</bk-item>
  </bk-item-group>`;

const meta = {
  title: "Foundations/Layers",
  parameters: { layout: "padded", width: "2xl" },
} satisfies Meta;
export default meta;
type Story = StoryObj;

/**
 * The layering model in one view. Each surface shows its layer token and its level. A level is a step of
 * `--bk-surface-lift` above the page.
 *
 * - **Base (level 0)** is the page.
 * - **Sunken** is a well or a track in the surface that contains it. It is not a step above the page.
 * - **Raised (level 1)** is a card or a panel on the page.
 * - **Overlay (level 2)** is a menu, a popover or a floating window. It has no backdrop, so it is one step lighter
 *   than the raised layer.
 * - **Modal (level 0)** is a dialog, a drawer or the command palette. The backdrop (`--bk-scrim`) hides the page, so
 *   the modal starts at the base again: it has the colour of the page, and its content has the levels of content on
 *   the page. A card in a dialog has the colour of a card on the page.
 *
 * The content of a container steps up from the colour of the container. A card in `bk-surface layered` is at level 2.
 * In the dark theme it is one step lighter than its container. In the light theme every surface above the page is
 * white, and the lines and the shadows separate the layers.
 *
 * The modal panel here is a static `bk-surface layer="modal"` on a demo backdrop. The button opens a real
 * `bk-dialog` with the same content.
 */
export const Layers: Story = {
  render: () => html`<bk-stack class="demo-layers">
    ${level("Base", "--bk-layer-base-bg", "level 0, the page")}
    <bk-grid cols="3" min="12rem" align="start">
      <bk-surface layer="sunken" padding="4" radius="lg">${level("Sunken", "--bk-layer-sunken-bg", "a well, no step")}</bk-surface>
      <bk-card heading="Card" level="3">${level("", "--bk-layer-raised-bg", "raised, level 1")}</bk-card>
      <bk-surface layer="overlay" padding="4" radius="md">
        <bk-stack>
          ${level("Overlay", "--bk-layer-overlay-bg", "level 2, no backdrop")}
          <bk-popover label="Popover">
            <bk-button slot="trigger" size="sm">Open the popover</bk-button>
            <p class="demo-flush">The content of the popover is at level 2.</p>
          </bk-popover>
        </bk-stack>
      </bk-surface>
    </bk-grid>
    <bk-grid cols="2" min="16rem" align="start">
      <bk-surface layered padding="4">
        <bk-stack>
          ${level("Layered surface", "bk-surface layered", "level 1, its content steps up")}
          <bk-card heading="Card in the surface" level="3">${level("", "--bk-layer-raised-bg", "raised, level 2")}</bk-card>
        </bk-stack>
      </bk-surface>
      <div class="demo-layers-backdrop">
        <bk-surface layer="modal" padding="5" radius="xl">
          <bk-stack>
            ${level("Modal", "--bk-layer-modal-bg", "level 0 again, on the backdrop --bk-scrim")}
            ${dialogContent("panel")}
            <bk-bar><bk-button slot="end" size="sm" @click=${openDialog}>Open the dialog</bk-button></bk-bar>
          </bk-stack>
        </bk-surface>
      </div>
    </bk-grid>
    <bk-dialog heading="Modal" description="The colour of the page base, on a backdrop. The content has the levels of content on the page.">
      <bk-stack>${dialogContent("dialog")}</bk-stack>
      <bk-button slot="footer" data-close value="cancel">Close</bk-button>
    </bk-dialog>
  </bk-stack>`,
};
