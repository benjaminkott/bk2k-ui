import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { metricsFrame } from "./frame.js";
import { alertsPage, funnelsPage, overviewLoadingPage, overviewPage } from "./pages.js";
import { reportPage } from "./report.js";

const meta = {
  title: "Examples/Metrics",
  tags: ["dev"],
  parameters: {
    layout: "fullscreen",
    stage: "full",
    docs: {
      description: {
        component: `An analytics app for a web product, composed only from library parts: a top navigation, a KPI strip, charts in cards, a
report with filters, a sortable table and a details drawer, funnels in tabs, and thresholds with their alerts. The look is
\`soft\` with its own colours, set on the app shell. The source is in \`src/stories/examples/metrics/\`.`,
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** The numbers of the period at a glance. The interval control changes the visitors chart. */
export const Overview: Story = { render: () => metricsFrame("overview", overviewPage()) };

/** The overview while the data loads: skeletons in the shapes of the real content. */
export const Loading: Story = { render: () => metricsFrame("overview", overviewLoadingPage()) };

/** Filters, chips that remove a filter, a sortable table with row selection, pages, and a details drawer behind the button of a row. */
export const Report: Story = { render: () => metricsFrame("pages", reportPage()) };

/** A report whose filters match no page: the empty state offers the way out. */
export const Empty: Story = { render: () => metricsFrame("pages", reportPage(true)) };

export const Funnel: Story = { render: () => metricsFrame("funnels", funnelsPage("funnel")) };
export const Segments: Story = { render: () => metricsFrame("funnels", funnelsPage("segments")) };
export const Retention: Story = { render: () => metricsFrame("funnels", funnelsPage("retention")) };

/** Thresholds with their limits, and the alert of the one that fired. */
export const Alerts: Story = { name: "Alerts and goals", render: () => metricsFrame("alerts", alertsPage()) };

/** The overview at the width of a tablet: the cards stack where two do not fit. */
export const Tablet: Story = { parameters: { stage: "tablet" }, render: () => metricsFrame("overview", overviewPage()) };

/** The overview on a phone: the navigation is behind the menu button, each card takes the width, the visitors chart starts with weeks. */
export const Mobile: Story = { parameters: { stage: "phone" }, render: () => metricsFrame("overview", overviewPage("week")) };
