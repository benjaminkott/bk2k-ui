import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { householdFrame } from "./frame.js";
import { homePage } from "./pages.js";

const meta = {
  title: "Examples/Household",
  tags: ["dev"],
  parameters: {
    layout: "fullscreen",
    stage: "full",
    docs: {
      description: {
        component: `The landing page of a household app that does not exist: it sorts bills, contracts and the receipts of
the tax return. The look is friendly and bold, for people who are not experts: heavy headings, a warm accent with a second
accent, large round tiles and body text a step larger. The page is a flat \`bk-shell-app\` with a sequence of bands: a hero
with a small screen of the app on a colour tile, three numbered steps, three large numbers on the one colour band of the
site, quotes of users, the plans as tiles, questions and a closing call to action. The look is a few knobs on the root of
the example (\`src/stories/examples/household/bk.css\`).`,
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** The whole landing page, from the hero to the call to action. */
export const Default: Story = { render: () => householdFrame(homePage()) };

/** The landing page at 390px: the navigation is in the menu, the tiles and the split section stack. */
export const Phone: Story = { parameters: { stage: "phone" }, render: () => householdFrame(homePage()) };
