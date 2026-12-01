import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { onShortcut, registerShortcuts, type Shortcut } from "../shortcuts.js";
import type { BkDialog } from "./bk-dialog.js";
import "./bk-dialog.js";
import "./bk-kbd-shortcuts.js";
import "./bk-button.js";
import "./bk-kbd.js";
import "./bk-stack.js";

const demo: Shortcut[] = [
  { id: "help", group: "General", label: "Show keyboard shortcuts", keys: "Mod+/", global: true },
  { id: "search", group: "General", label: "Search", keys: "Mod+K", global: true },
  { id: "settings", group: "General", label: "Settings", keys: "Mod+," },
  { id: "new", group: "Editing", label: "New document", keys: "Mod+Alt+N" },
  { id: "save", group: "Editing", label: "Save", keys: "Mod+S", global: true },
  { id: "rename", group: "Editing", label: "Rename", keys: "F2" },
  { id: "next", group: "Navigation", label: "Next item", keys: "Alt+Down" },
  { id: "previous", group: "Navigation", label: "Previous item", keys: "Alt+Up" },
];
registerShortcuts(demo);

const meta = {
  title: "Display/Kbd Shortcuts",
  component: "bk-kbd-shortcuts",
  parameters: { width: "md" },
  render: () => html`<bk-kbd-shortcuts></bk-kbd-shortcuts>`,
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** Inline, for example on a settings page. Lists the registry live. */
export const Playground: Story = {};

/** An explicit list instead of the registry, in German. */
export const CustomList: Story = {
  name: "Custom list",
  render: () => html`<div lang="de"><bk-kbd-shortcuts .shortcuts=${[
    { id: "a", label: "Fett", keys: "Mod+B" },
    { id: "b", label: "Kursiv", keys: "Mod+I" },
    { id: "c", label: "Link einfügen", keys: "Mod+Shift+K" },
  ]}></bk-kbd-shortcuts></div>`,
};

/**
 * In a dialog: the usual target of a "Show keyboard shortcuts" command. `<bk-kbd-shortcuts>` is inline
 * content; `<bk-dialog>` adds the modality. Press the keys or the button.
 */
export const InADialog: Story = {
  name: "Open as dialog",
  render: () => {
    const open = () => (document.querySelector("#keys") as BkDialog | null)?.show();
    // Stories re-render; keep one handler per mount.
    queueMicrotask(() => {
      const el = document.querySelector("#keys") as (BkDialog & { _stop?: () => void }) | null;
      if (el && !el._stop) el._stop = onShortcut("help", () => el.show());
    });
    return html`<bk-stack align="start">
      <bk-button @click=${open}>Keyboard shortcuts <bk-kbd slot="end" keys="Mod+/" size="sm"></bk-kbd></bk-button>
      <bk-dialog id="keys" heading="Keyboard shortcuts"><bk-kbd-shortcuts></bk-kbd-shortcuts></bk-dialog>
    </bk-stack>`;
  },
};
