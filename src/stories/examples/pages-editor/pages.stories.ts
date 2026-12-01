import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { editorPage, editorStatus } from "./editor.js";
import { pagesFrame } from "./frame.js";
import { blockFormPage, historyPage, mediaPage, newElementPage, saveFailedBanner } from "./pages.js";

const meta = {
  title: "Examples/Pages",
  tags: ["dev"],
  parameters: {
    layout: "fullscreen",
    stage: "full",
    docs: {
      description: {
        component: `The editing backend of a website, composed only from library parts: a workspace shell with a page tree, the blocks
of a page and the form of one block in three panels of a split, a picker of content elements, a media library, and the history of
a page with its review. The look is \`sharp\` with the colours of the palette \`sunset\`, set on the root of the app. The source is in \`src/stories/examples/pages-editor/\`.`,
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

const editor = (o?: Parameters<typeof editorPage>[0]) => pagesFrame("editor", editorPage(o), { statusbar: editorStatus() });

/** Three panels in a split: drag a divider, move a block by its handle, edit the block in the inspector. */
export const Editor: Story = { render: () => editor() };

/** The page tree and the inspector as strips: the blocks get the width. A click on a strip opens it again. */
export const EditorCollapsed: Story = { name: "Editor, columns collapsed", render: () => editor({ treeCollapsed: true, inspectorCollapsed: true }) };

/** The picker as a page. In the editor the button "Add block" shows the same content in a dialog. */
export const NewElement: Story = { name: "New content element", render: () => pagesFrame("editor", newElementPage()) };

/** The form of a block after a save that failed: the summary lists the fields, each field shows its message. */
export const FormErrors: Story = { name: "Form with errors", render: () => pagesFrame("editor", blockFormPage(), { banner: saveFailedBanner() }) };

export const Media: Story = { name: "Media library", render: () => pagesFrame("media", mediaPage()) };

export const MediaList: Story = { name: "Media library, list", render: () => pagesFrame("media", mediaPage("list")) };

export const History: Story = { name: "History and workflow", render: () => pagesFrame("history", historyPage()) };

/** 820px wide: the page tree gives way to its strip by itself (the minimum sizes of the three panels do not fit), the modules move to the menu. */
export const Tablet: Story = { parameters: { stage: "tablet" }, render: () => editor() };

/** 390px wide: the panels stack, the page tree and the inspector show only their header until they are opened. */
export const Mobile: Story = { parameters: { stage: "phone" }, render: () => editor({ treeCollapsed: true, inspectorCollapsed: true }) };
