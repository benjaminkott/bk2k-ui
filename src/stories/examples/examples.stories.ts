import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { appFrame } from "./frame.js";
import { dashboardPage, galleryPage, projectDetailPage, projectsPage, settingsPage, signInPage } from "./pages.js";

const meta = {
  title: "Examples/Studio",
  tags: ["dev"],
  parameters: {
    layout: "fullscreen",
    stage: "full",
    docs: {
      description: {
        component: `Complete app screens composed only from library parts: app shell, navigation, page headers, cards, forms, tabs,
menus, dialogs, toasts, lightbox, theme switcher. Use them as the starting point for a new app; the source is in
\`src/stories/examples/\`. Switch the theme in the header (or the toolbar) and the language in Settings → Appearance.`,
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

export const Dashboard: Story = { render: () => appFrame("dashboard", dashboardPage()) };
export const Projects: Story = { render: () => appFrame("projects", projectsPage()) };
export const ProjectsEmpty: Story = { name: "Projects (first run)", render: () => appFrame("projects", projectsPage(true)) };
export const ProjectDetail: Story = { name: "Project detail", render: () => appFrame("projects", projectDetailPage()) };
/** Access roles remain usable in the same project frame, including on a phone. */
export const ProjectAccess: Story = { name: "Project access", render: () => appFrame("projects", projectDetailPage("people")) };
export const Gallery: Story = { render: () => appFrame("gallery", galleryPage()) };
export const Settings: Story = { render: () => appFrame("settings", settingsPage()) };
export const CollapsedSidebar: Story = { name: "Collapsed sidebar", render: () => appFrame("dashboard", dashboardPage(), { collapsed: true }) };
export const Mobile: Story = {
  parameters: { stage: "phone" },
  render: () => appFrame("dashboard", dashboardPage()),
};
export const SignIn: Story = { name: "Sign in", render: () => signInPage() };
