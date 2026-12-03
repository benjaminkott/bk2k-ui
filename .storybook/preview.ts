import type { Preview } from "@storybook/web-components-vite";
import { html } from "lit";
import { setCustomElementsManifest } from "@storybook/web-components";
import customElements from "../custom-elements.json";
import { adoptTokens, defaultBaseColors } from "../src/tokens.js";
import { applyPalette, palettes, type PaletteName } from "../src/palettes.js";
import { applyLook, looks, type LookName } from "../src/looks.js";
// Fonts: the library default (Inter, JetBrains Mono) and the fonts of the example apps. An app
// loads its own fonts; Storybook loads them here, so the stories look as they do in the apps.
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource-variable/source-serif-4";
import "./preview.css";
import { applyComponentArgs, componentArgTypes, extractArgTypes } from "./component-args.js";
import { DocsPage, isUsageStory } from "./docs-page.js";
import { applyStates } from "./states.js";
import { stage, type Screen } from "../src/stories/stage.js";

// Controls, args tables and docs (attributes, slots, events, CSS parts, --bk-* tokens) come from
// the Custom Elements Manifest, which `npm run storybook` regenerates from the JSDoc.
setCustomElementsManifest(customElements);

adoptTokens();

// The tokens that a palette or a look sets: the base colours, the knobs of colour, the category colours, the knobs of form.
const PALETTE_NAMES = [
  ...[...Object.keys(defaultBaseColors), "accent-2", "accent-3", "attention", "canvas", "ink"].map((n) => `--bk-${n}`),
  ...["accent-light", "bg-light", "bg-dark", "ink-lightness", "tint", "current-tint", "gradient", "glow-strength"].map((n) => `--bk-${n}`),
  ...Array.from({ length: 8 }, (_, i) => [`--bk-hue-${i + 1}`, `--bk-chart-${i + 1}`]).flat(),
];
const LOOK_NAMES = [...new Set(Object.values(looks).flatMap((l) => Object.keys(l.tokens)))];
const setOnExample = new WeakMap<HTMLElement, string[]>();

/**
 * Copies the tokens of the toolbar palette and look from `<html>` to the root of each example. A token
 * that `<html>` does not declare becomes `initial`, so the components use their fallback, as on a page without it.
 */
function toolbarOnExamples({ look = "default", palette = "default" }: { look?: string; palette?: string }) {
  const names = [...(palette !== "default" ? PALETTE_NAMES : []), ...(look !== "default" ? LOOK_NAMES : [])];
  const page = getComputedStyle(document.documentElement);
  for (const el of document.querySelectorAll<HTMLElement>("#storybook-root [data-bk-scope], .docs-story [data-bk-scope]")) {
    if (el.parentElement?.closest("[data-bk-scope]")) continue;
    for (const name of setOnExample.get(el) ?? []) el.style.removeProperty(name);
    for (const name of names) el.style.setProperty(name, page.getPropertyValue(name).trim() || "initial");
    setOnExample.set(el, names);
  }
}

const preview: Preview = {
  // Components are read on their docs page: every story shows there, the sidebar lists only "Docs".
  // Full-screen examples opt back in with `tags: ["dev"]`.
  tags: ["autodocs", "!dev"],
  globalTypes: {
    theme: {
      description: "Colour scheme",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "system", title: "System" },
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
    // Writing direction of the stories: components with arrow keys and start/end placement are checked in RTL too
    // (scripts/states.mjs runs the stories in RTL_STORIES with `globals=dir:rtl`).
    dir: {
      description: "Writing direction",
      toolbar: {
        title: "Direction",
        icon: "transfer",
        items: [
          { value: "ltr", title: "Left to right" },
          { value: "rtl", title: "Right to left" },
        ],
        dynamicTitle: true,
      },
    },
    // A look (knobs of form) and a palette (colours) for the whole preview. The checks run with the defaults.
    look: {
      description: "Look: the form (looks.ts)",
      toolbar: {
        title: "Look",
        icon: "component",
        items: Object.entries(looks).map(([value, p]) => ({ value, title: p.label })),
        dynamicTitle: true,
      },
    },
    palette: {
      description: "Palette: the colours (palettes.ts)",
      toolbar: {
        title: "Palette",
        icon: "paintbrush",
        items: [{ value: "default", title: "Default" }, ...Object.entries(palettes).map(([value, p]) => ({ value, title: p.label }))],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "system", dir: "ltr", look: "default", palette: "default" },
  decorators: [
    (story, ctx) => {
      const theme = ctx.globals.theme;
      if (theme === "system") document.documentElement.removeAttribute("data-theme");
      else document.documentElement.setAttribute("data-theme", theme);
      return story();
    },
    // The look sets the form, the palette the colours. "default" clears what an earlier choice set on <html>.
    (story, ctx) => {
      const root = document.documentElement;
      const { look, palette } = ctx.globals as { look?: string; palette?: string };
      applyPalette({}, root);
      applyLook((look ?? "default") as LookName, root);
      if (palette && palette !== "default") applyPalette(palette as PaletteName, root);
      return story();
    },
    // An example sets its own colours and knobs on its root (a scope). A palette or a look from the toolbar
    // replaces them there too; "default" shows the example with its own look.
    (story, ctx) => {
      const result = story();
      if (ctx.title.startsWith("Examples/")) setTimeout(() => toolbarOnExamples(ctx.globals as { look?: string; palette?: string }));
      return result;
    },
    // `parameters: { width: "xs|sm|md|lg|xl|2xl" }` (story or meta) caps the story's width, so
    // stories need no inline `max-width` wrapper (classes in preview.css).
    (story, ctx) => {
      const width = ctx.parameters.width as string | undefined;
      return width ? html`<div class="demo-w-${width}">${story()}</div>` : story();
    },
    // `parameters: { stage: "full" | "tablet" | "phone" }` limits the space of a demo (src/stories/stage.ts).
    (story, ctx) => {
      const screen = ctx.parameters.stage as Screen | undefined;
      return screen ? stage(story(), screen) : story();
    },
    // The `dir` global sets the direction on a wrapper without a box of its own (`display: contents`), so the
    // layout of the story does not change.
    (story, ctx) => (ctx.globals.dir === "rtl" ? html`<div dir="rtl" class="demo-dir">${story()}</div>` : story()),
    // Cells with `data-state` show their interaction state as it really happens (states.ts).
    // `bk-states=rest` in the URL shows them at rest (scripts/states.mjs compares the two).
    (story, ctx) => {
      const result = story();
      const root = ctx.viewMode === "docs" ? document.getElementById(`story--${ctx.id}`) : document.getElementById("storybook-root");
      // The checks wait for `__bkStatesApplied` before a screenshot (scripts/storybook.mjs openStory).
      const rest = new URLSearchParams(location.search).get("bk-states") === "rest";
      Object.assign(window, {
        __bkStatesApplied: rest ? Promise.resolve() : new Promise<void>((done) => setTimeout(() => void applyStates(root ?? document).then(done))),
      });
      return result;
    },
    applyComponentArgs,
  ],
  argTypesEnhancers: [componentArgTypes],
  parameters: {
    layout: "padded",
    // "none": the table keeps the order of componentArgTypes (content, look, state, the rest, links and form, read-only).
    controls: { expanded: true, sort: "none" },
    backgrounds: { disable: true },
    docs: { toc: true, extractArgTypes, page: DocsPage, stories: { filter: (story: { id: string }) => !isUsageStory(story.id) } },
    options: {
      // The groups follow the roles of the composition model (AGENTS.md): arrangement, surfaces, the frame of a page,
      // then content and controls by what they do, then behaviour. Inside a group, related components stand together:
      // the most used first, then its relatives, helpers last. A name that is not in a list sorts by the alphabet at the end.
      storySort: {
        method: "alphabetical",
        order: [
          "Foundations", ["Tokens", "Theming", "Presets", "Theme Builder", "Elevation & Surfaces", "Chart Colours", "Translations", "Content Guidelines", "Consistency"],
          "Layout", ["Stack", "Lines", "Cluster", "Bar", "Grid", "Columns", "Split", "Split Grid", "Pane", "Scroll", "Divider"],
          "Containers", ["Surface", "Card", "Panel"],
          "Page", ["App State", "Shell App", "Shell Centered", "Section", "Page Header", "Hero", "CTA"],
          "Navigation", ["Nav", "Table Of Contents", "Tabs", "Breadcrumbs", "Link", "Pagination", "Steps", "Tree", "Folder Browser", "Brand"],
          "Actions", ["Button", "Button Group", "Button Copy", "Button Share", "Button Top", "Toolbar", "Zoom", "Menu Bar", "Overflow", "Action Bar", "Menu List", "Command Menu"],
          "Forms", [
            // Fields that take a value (bk-input-*), together.
            "Input Text", "Input Search", "Input Number", "Input Time", "Input Time Zone", "Input Date", "Input Color", "Input Slider", "Input Rating", "Input Code", "Input File", "Input Inline", "Input Group", "Image Crop",
            // Choices.
            "Select", "Select Tree", "Select Cascade", "Combobox", "Listbox", "Listbox Search", "Listbox Transfer", "Checkbox", "Radio", "Switch", "Segmented", "Swatch Group",
            // The structure of a form.
            "Fieldset", "Form Steps", "Form Guard", "Error Summary",
          ],
          "Display", [
            "Text", "Prose", "Code", "Code Diff", "Code Stack", "Kbd", "Kbd Shortcuts",
            "Icon", "Icon Tile", "Avatar", "Logo", "Badge", "Chip", "Chip Group", "Filter Bar", "Status Dot", "Swatch", "Time Relative", "Time Countdown", "QR Code", "Presence Cursor",
            "Item", "Facts", "Stat", "Table", "Timeline", "Tasks", "Calendar Week",
            "Accordion", "Disclosure",
            "Preview", "Image Viewer", "Carousel", "Swatch Palette",
            "Visually Hidden",
          ],
          "Conversation", ["Message List", "Composer", "Attachment", "Message Tool", "Message Approval", "Message Reasoning", "Message Source", "Message Citation", "Message Feedback", "Message Branches"],
          "Feedback", ["Alert", "Alert Offline", "Toast", "Empty State", "Progress", "Meter", "Spinner", "Skeleton"],
          "Overlays", ["Dialog", "Drawer", "Popover", "Popover Help", "Tooltip", "Menu", "Menu Context", "Command Palette", "Lightbox"],
          "Drag & Drop", ["Sortable", "Drop Target"],
          "Charts", ["Line", "Area", "Bar", "Stacked Bar", "Bar List", "Histogram", "Scatter", "Heatmap", "Calendar", "Tracker", "Waterfall", "Mark", "Sparkline", "Legend"],
          "Patterns", ["Composition", "Loading", "Validation Timing", "Empty States", "Notification Center", "Steps", "Saved Views", "List And Detail", "Dashboard", "Mobile Header", "Conversation", "Reading Progress", "Media", "Deep Links", "Jobs", "Search Results"],
          "Examples", ["Studio", "Workbench", "Metrics", "Pages", "Acme", "Thimbleoak"],
        ],
      },
    },
  },
};

export default preview;
