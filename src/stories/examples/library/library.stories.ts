import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { SCREENS, stage, type Screen } from "../../stage.js";
import { libraryFrame } from "./frame.js";

type Args = { screen: Screen; collapsed: boolean };

const meta = {
  title: "Examples/Library",
  tags: ["dev"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: `A library app that keeps entries in collections. The app has only a brand and a search, so the header is in
the sidebar (\`header-placement="sidebar"\`): the brand, the notifications and the search are at the top of the sidebar, and
there is no header row. The search filters the collections while you type. Choose a collection to see its entries. In the
rail the search is an icon. On a phone the search icon opens the drawer with the field at its top. Mod+K (⌘K on a Mac)
moves the focus into the field on each screen. The look is a few knobs on the root of the example
(\`src/stories/examples/library/bk.css\`): a deep green accent, warm greys and serif headings.`,
      },
    },
  },
  args: { screen: "full", collapsed: false },
  argTypes: {
    screen: { control: "inline-radio", options: SCREENS, description: "Space the app runs in: the whole preview, a tablet's (820×1180) or a phone's (390×844) size." },
    collapsed: { control: "boolean", description: "The sidebar is a rail (`sidebar-collapsed`)." },
  },
  render: (a) => stage(libraryFrame("field-notes", { collapsed: a.collapsed }), a.screen),
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A collection: its page header and its entries. Type in the search at the top of the sidebar to filter the collections. */
export const Collection: Story = {};

/** A view across all collections: the table names the collection of each entry. */
export const AllEntries: Story = { name: "All entries", render: (a) => stage(libraryFrame("all", { collapsed: a.collapsed }), a.screen) };

/** The rail: the brand collapses, and the search is an icon. The icon or Mod+K expands the sidebar and moves the focus into the field. */
export const Rail: Story = { args: { collapsed: true } };

/** 390px wide: the brand, the search icon and the notifications form the header. The search icon or Mod+K opens the drawer with the field at its top. */
export const Mobile: Story = { args: { screen: "phone" } };
