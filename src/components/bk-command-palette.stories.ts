import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-command-palette.js";
import "./bk-kbd.js";
import type { BkCommandPalette, CommandItem, CommandSelectDetail } from "./bk-command-palette.js";

type Args = { shortcut: string; recentKey?: string; placeholder?: string; debounce?: number };

const items: CommandItem[] = [
  { id: "new-project", label: "New project", group: "Actions", icon: "add", shortcut: "Mod+Shift+N", keywords: ["create"] },
  { id: "new-page", label: "New page", group: "Actions", icon: "description", shortcut: "Mod+N", keywords: ["create", "document"] },
  { id: "upload", label: "Upload files", group: "Actions", icon: "upload", description: "Images, PDFs, folders" },
  { id: "theme", label: "Toggle dark mode", group: "Actions", icon: "dark-mode", shortcut: "Mod+Shift+L", keywords: ["theme", "light"] },
  { id: "dashboard", label: "Dashboard", group: "Go to", icon: "dashboard", href: "#dashboard" },
  { id: "projects", label: "Projects", group: "Go to", icon: "folder", href: "#projects", description: "12 projects" },
  { id: "inbox", label: "Inbox", group: "Go to", icon: "inbox", href: "#inbox", description: "3 unread" },
  { id: "settings", label: "Settings", group: "Go to", icon: "settings", href: "#settings", shortcut: "Mod+," },
  { id: "account", label: "Account and billing", group: "Go to", icon: "person", href: "#account", keywords: ["invoice", "plan"] },
  { id: "help", label: "Keyboard shortcuts", group: "Help", icon: "help", shortcut: "Shift+/" },
  { id: "docs", label: "Documentation", group: "Help", icon: "external", href: "#docs" },
];

const people = ["Anna Becker", "Ben Krause", "Clara Hoffmann", "David Wolf", "Eva Schulz", "Felix Braun", "Greta Neumann"];
const models = ["Harbour at dawn", "Forest cabin", "City at night", "Desert road", "Mountain lake", "Old library"];

/** A fake server: matches people and renders after a short delay. */
const search = (query: string, signal: AbortSignal) => new Promise<CommandItem[]>((resolve, reject) => {
  const id = setTimeout(() => {
    const q = query.toLowerCase();
    resolve([
      ...people.filter((p) => p.toLowerCase().includes(q)).map((p) => ({ id: `p-${p}`, label: p, group: "People", icon: "person", description: "Member" })),
      ...models.filter((m) => m.toLowerCase().includes(q)).map((m) => ({ id: `m-${m}`, label: m, group: "Renders", icon: "image", description: "Render" })),
    ]);
  }, 450);
  signal.addEventListener("abort", () => {
    clearTimeout(id);
    reject(new DOMException("aborted", "AbortError"));
  });
});

const log = (e: CustomEvent<CommandSelectDetail>) => {
  e.preventDefault(); // stories stay on the page instead of following href
  const out = (e.currentTarget as HTMLElement).parentElement!.querySelector("output");
  if (out) out.textContent = `Selected: ${e.detail.item.label}`;
  (e.currentTarget as BkCommandPalette).close();
};

const trigger = html`<bk-cluster>
  <bk-button icon="search" @click=${(e: Event) => (e.currentTarget as HTMLElement).parentElement!.parentElement!.querySelector("bk-command-palette")!.show()}>Search…</bk-button>
  <span class="demo-note">or press <bk-kbd keys="Mod+K"></bk-kbd></span>
  <output class="demo-note"></output>
</bk-cluster>`;

/**
 * The palette is a <bk-command-menu> (see "Command Menu" for its states, inline) in a bare modal
 * <bk-dialog>, opened by the button or ⌘K / Ctrl+K.
 */
const meta = {
  title: "Overlays/Command Palette",
  component: "bk-command-palette",
  args: { shortcut: "Mod+K" },
  argTypes: {
    debounce: { control: false },
    shortcut: { control: "text" },
    recentKey: { control: "text" },
    placeholder: { control: "text" },
  },
  render: (a) => html`<div>${trigger}
    <bk-command-palette shortcut=${a.shortcut} recent-key=${ifDefined(a.recentKey || undefined)}
      placeholder=${ifDefined(a.placeholder || undefined)} .items=${items} @select=${log}></bk-command-palette>
  </div>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A button opens the palette; the shortcut opens it too. */
export const Playground: Story = {};

/** The palette with a search that answers from a server. */
export const AsyncSearch: Story = {
  name: "Async search",
  parameters: { docs: { description: { story: "Open it and type “an” or “harbour”: `search` runs debounced, with a spinner." } } },
  render: () => html`<div>${trigger}
    <bk-command-palette shortcut="" .items=${items} .search=${search} @select=${log}></bk-command-palette>
  </div>`,
};
