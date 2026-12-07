import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { editorPage, editorStatus } from "./editor.js";
import { pagesFrame } from "./frame.js";
import { layoutPage } from "./layout.js";
import { folderTreePanel, pageTreePanel } from "./navigation.js";
import { blockFormPage, historyPage, mediaPage, newElementPage, saveFailedBanner } from "./pages.js";

const meta = {
  title: "Examples/Pages",
  tags: ["dev"],
  parameters: {
    layout: "fullscreen",
    stage: "full",
    docs: {
      description: {
        component: `The editing backend of a website, composed only from library parts. The modules are in groups in the sidebar,
and the header has the search, the caches, the notifications and the bookmarks. The screens: the page layout with the areas of a
page and their content elements, the editor with a page tree, the blocks of a page and the form of one block in three panels of a
split, a picker of content elements, a media library, and the history of a page with its review. The live workspace shows a notice
above the header. The look is a violet accent on cool greys with corners between the looks \`soft\` and \`calm\`, with the work area raised over the frame (\`bk.css\`). The source is in
\`src/stories/examples/pages-editor/\`.`,
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

const pages = { navPanel: pageTreePanel() };
const editor = (o: Parameters<typeof editorPage>[0] & { treeCollapsed?: boolean } = {}) =>
  pagesFrame("editor", editorPage(o), { ...pages, navPanelCollapsed: o.treeCollapsed, statusbar: editorStatus() });

/**
 * The areas of the page with the content elements of the German translation, in the live workspace. Two elements have no
 * source in English: the alert names the problem, and the elements have the warning tone. Each "Add content" button opens
 * the picker at its place. The sidebar contains the modules in groups and the workspace menu in its footer. The page tree
 * beside it is the navigation panel of the module: the button before the breadcrumbs hides and shows it.
 */
export const PageLayout: Story = { name: "Page layout", render: () => pagesFrame("layout", layoutPage(), { ...pages, workspace: "live" }) };

/** The page layout without the page tree: the button before the breadcrumbs shows it again. */
export const PageLayoutCollapsed: Story = {
  name: "Page layout, page tree hidden",
  render: () => pagesFrame("layout", layoutPage(), { ...pages, workspace: "live", navPanelCollapsed: true }),
};

/** Two panels in a split beside the page tree: drag the divider, move a block by its handle, edit the block in the inspector. */
export const Editor: Story = { render: () => editor() };

/** The page tree hidden and the inspector as a strip: the blocks get the width. A click on the strip opens it again. */
export const EditorCollapsed: Story = { name: "Editor, columns collapsed", render: () => editor({ treeCollapsed: true, inspectorCollapsed: true }) };

/** The picker as a page. In the editor the button "Add block" shows the same content in a dialog. */
export const NewElement: Story = { name: "New content element", render: () => pagesFrame("editor", newElementPage(), pages) };

/** The form of a block after a save that failed: the summary lists the fields, each field shows its message. */
export const FormErrors: Story = { name: "Form with errors", render: () => pagesFrame("editor", blockFormPage(), { ...pages, banner: saveFailedBanner() }) };

/** The folder tree is the navigation panel of the media library. */
export const Media: Story = { name: "Media library", render: () => pagesFrame("media", mediaPage(), { navPanel: folderTreePanel() }) };

export const MediaList: Story = { name: "Media library, list", render: () => pagesFrame("media", mediaPage("list"), { navPanel: folderTreePanel() }) };

export const History: Story = { name: "History and workflow", render: () => pagesFrame("history", historyPage(), pages) };

/** 820px wide: the modules and the page tree are drawers. The menu button opens the modules, the button before the breadcrumbs the page tree. */
export const Tablet: Story = { parameters: { stage: "tablet" }, render: () => editor() };

/** 390px wide: the panels stack, and the inspector shows only its header until it is opened. The page tree and the tools of the header are in drawers. */
export const Mobile: Story = { parameters: { stage: "phone" }, render: () => editor({ inspectorCollapsed: true }) };
