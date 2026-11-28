import type { Preview } from "@storybook/web-components-vite";
import { html } from "lit";
import { setCustomElementsManifest } from "@storybook/web-components";
import customElements from "../custom-elements.json";
import { adoptTokens } from "../src/tokens.js";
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
import { applyComponentArgs, componentArgTypes } from "./component-args.js";
import { applyStates } from "./states.js";
import { stage, type Screen } from "../src/stories/stage.js";

// Controls, args tables and docs (attributes, slots, events, CSS parts, --bk-* tokens) come from
// the Custom Elements Manifest, which `npm run storybook` regenerates from the JSDoc.
setCustomElementsManifest(customElements);

adoptTokens();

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
  },
  initialGlobals: { theme: "system" },
  decorators: [
    (story, ctx) => {
      const theme = ctx.globals.theme;
      if (theme === "system") document.documentElement.removeAttribute("data-theme");
      else document.documentElement.setAttribute("data-theme", theme);
      return story();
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
    docs: { toc: true },
    options: {
      // The groups follow the roles of the composition model (AGENTS.md): arrangement, surfaces, the frame of a page,
      // then content and controls by what they do, then behaviour. Inside a group, related components stand together:
      // the most used first, then its relatives, helpers last. A name that is not in a list sorts by the alphabet at the end.
      storySort: {
        method: "alphabetical",
        order: [
          "Foundations", ["Tokens", "Theming", "Presets", "Theme Builder", "Elevation & Surfaces", "Chart Colours", "Translations", "Consistency"],
          "Layout", ["Overview", "Stack", "Lines", "Cluster", "Bar", "Grid", "Tiles", "Columns", "Split", "Pane", "Divider"],
          "Containers", ["Surface", "Card", "Panel"],
          "Page", ["App", "App Shell", "Centered Shell", "Section", "Page Header", "Hero", "CTA"],
          "Navigation", ["Nav", "Tabs", "Breadcrumbs", "Link", "Pagination", "Steps", "Tree", "Folder Browser", "Brand"],
          "Actions", ["Button", "Icon Button", "Copy Button", "Toolbar", "Menu List", "Command Menu"],
          "Forms", [
            "Input", "Number Field", "Time Field", "Inline Edit",
            "Select", "Combobox", "Listbox",
            "Checkbox", "Checkbox Group", "Radio Group", "Switch", "Segmented",
            "Slider", "Range Slider",
            "Calendar", "Date Picker", "Date Range Picker",
            "Color Picker", "Color Panel", "Swatches",
            "File Drop", "Fieldset", "Error Summary",
          ],
          "Display", [
            "Text", "Prose", "Code", "Kbd", "Shortcuts", "Diff",
            "Icon", "Icon Tile", "Avatar", "Avatar Group", "Logo", "Badged", "Chip", "Status Dot", "Swatch", "Relative Time",
            "Item", "Fact", "Facts", "Stat", "Stat Group", "Table", "Timeline",
            "Accordion", "Disclosure",
            "Preview", "Image Viewer", "Palette Preview",
            "Visually Hidden",
          ],
          "Conversation", ["Message List", "Message", "Composer", "Attachment"],
          "Feedback", ["Alert", "Toast", "Toaster", "Empty State", "Progress", "Meter", "Spinner", "Skeleton"],
          "Overlays", ["Dialog", "Drawer", "Popover", "Tooltip", "Menu", "Context Menu", "Command Palette", "Lightbox"],
          "Drag & Drop", ["Sortable", "Drop Target"],
          "Charts", ["Line", "Bar", "Stacked Bar", "Bar List", "Histogram", "Sparkline", "Legend"],
          "Patterns",
          "Examples", ["Studio", "Workbench", "Metrics", "Pages", "Acme"],
        ],
      },
    },
  },
};

export default preview;
