import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { solutionFrame } from "./frame.js";
import { solutionPage } from "./pages.js";

const meta = {
  title: "Examples/Solution",
  tags: ["dev"],
  parameters: {
    layout: "fullscreen",
    stage: "full",
    docs: {
      description: {
        component: `The use-case page of a payment platform for logistics that does not exist. The look is quiet and editorial:
light headings, small corners, no shadows and lines instead of surfaces. The page is a flat \`bk-shell-app\` with a sequence of
bands: a hero with a two-tone heading, the problem beside an introduction (\`layout="split"\`), tabs that switch between three
flows (each a row of picture and text), a case story with one large number and a quote, a row of features, resource cards and a
closing call to action. The pictures of the flows are library components in a \`bk-surface\`. The look is a few knobs on the
root of the example (\`src/stories/examples/solution/bk.css\`).`,
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** The whole use-case page, from the hero to the call to action. */
export const Default: Story = { render: () => solutionFrame(solutionPage()) };

/** The use-case page at 390px: the navigation is in the menu, the split sections and the rows stack, the pictures come first. */
export const Phone: Story = { parameters: { stage: "phone" }, render: () => solutionFrame(solutionPage()) };
