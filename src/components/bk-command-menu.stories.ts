import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-command-menu.js";
import "./bk-stack.js";
import type { CommandItem, CommandSelectDetail } from "./bk-command-menu.js";

type Args = { recentKey?: string; placeholder?: string; query: string; debounce?: number };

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

/** A small landscape in two tones. */
const scene = (hue: number) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="hsl(${hue} 45% 80%)"/><circle cx="28" cy="13" r="5" fill="#fff6d8"/><path d="M0 28 Q 12 16 24 27 T 40 24 V 40 H 0 Z" fill="hsl(${hue} 35% 40%)"/></svg>`);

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
  const out = (e.currentTarget as HTMLElement).closest("bk-stack")!.querySelector("output");
  if (out) out.textContent = `Selected: ${e.detail.item.label}`;
};

/** The menu straight on the canvas, with a line that shows the chosen item. */
const frame = (content: unknown) => html`<bk-stack class="demo-w-lg">
  ${content}
  <output class="demo-note"></output></bk-stack>`;

const meta = {
  title: "Actions/Command Menu",
  component: "bk-command-menu",
  args: { query: "" },
  argTypes: { debounce: { control: false }, recentKey: { control: "text" }, placeholder: { control: "text" }, query: { control: "text" } },
  render: (a) => frame(html`<bk-command-menu recent-key=${ifDefined(a.recentKey || undefined)} placeholder=${ifDefined(a.placeholder || undefined)}
    query=${a.query} .items=${items} @select=${log}></bk-command-menu>`),
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Inline: the search and list of the command palette, usable on a page or in a panel. */
export const Playground: Story = {};

/** A search that answers from a server after a short delay; the menu shows a loading state. */
export const AsyncSearch: Story = {
  name: "Async search",
  parameters: { docs: { description: { story: "`search` is called (debounced) with the query and an AbortSignal; a spinner shows while it runs. Try “an” or “harbour”." } } },
  render: () => frame(html`<bk-command-menu .items=${items} .search=${search} query="an" @select=${log}></bk-command-menu>`),
};

/** Chosen commands come back as a recent list when the query is empty. */
export const Recent: Story = {
  name: "Recent items",
  parameters: { docs: { description: { story: "With `recent-key` the last chosen items are listed first while the query is empty (localStorage)." } } },
  render: () => {
    try {
      localStorage.setItem("bk-command-palette:story", JSON.stringify([items[5], items[1]].map(({ id, label, icon, group, href, description }) => ({ id, label, icon, group, href, description }))));
    } catch { /* storage blocked */ }
    return frame(html`<bk-command-menu recent-key="story" .items=${items} @select=${log}></bk-command-menu>`);
  },
};

/** A picture in the place of the icon (`image` of an item): a list of things that people know by their look. */
export const Images: Story = {
  render: () => frame(html`<bk-command-menu placeholder="Find a place…" @select=${log} .items=${models.map((label, i) => ({ id: label, label, image: scene(i * 55), description: i ? undefined : "Open now" }))}></bk-command-menu>`),
};

/** Each word of the query must match. */
export const Filtered: Story = {
  name: "Multi-word filter",
  render: () => frame(html`<bk-command-menu query="new p" .items=${items} @select=${log}></bk-command-menu>`),
};

/** A query without a match shows the empty state. */
export const Empty: Story = {
  name: "No results",
  render: () => frame(html`<bk-command-menu query="xylophone" .items=${items} @select=${log}></bk-command-menu>`),
};

/** Option states: the highlighted option (keyboard) looks like a hovered one; pressed is darker. The frame shows focus-within. */
export const States: Story = {
  render: () => frame(html`<bk-command-menu data-state="focus" data-state-still .items=${items.slice(0, 6)} @select=${log}
    style="--bk-command-menu-max-height:none"></bk-command-menu>`),
};
