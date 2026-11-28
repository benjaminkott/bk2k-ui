import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { notFound, signUpForm, signUpMedia } from "./account.js";
import { docsPage, docsSidebar } from "./docs.js";
import { centeredFrame, siteFrame } from "./frame.js";
import { changelogPage, contactPage, homePage, pricingPage } from "./pages.js";

const meta = {
  title: "Examples/Acme",
  tags: ["dev"],
  parameters: {
    layout: "fullscreen",
    stage: "full",
    docs: {
      description: {
        component: `The public site of a product that does not exist: a home page, pricing, documentation, a changelog, a contact
form, sign-up and an error page. Every page is a flat \`bk-shell-app\` with a top navigation and a sequence of \`bk-page-hero\` and
\`bk-page-section\` bands; the footer is sections too. The look is a few knobs on the root of the example (\`look\` in
\`src/stories/examples/site/frame.ts\`): two accents, the gradient, round corners, bold headings.`,
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** The home page: hero with a small product made of library parts, customers, features, numbers, steps, quotes and a call to action. */
export const Home: Story = { render: () => siteFrame("home", homePage()) };

/** Monthly or yearly prices, three plans, the comparison, questions. The choice of the period sets the prices. */
export const Pricing: Story = { render: () => siteFrame("pricing", pricingPage()) };

/** A page of the documentation: the chapters are the sidebar of the shell, the article is prose between library parts. */
export const Docs: Story = { render: () => siteFrame("docs", docsPage(), { sidebar: docsSidebar() }) };

/** The releases on a timeline, a card for each. */
export const Changelog: Story = { render: () => siteFrame("changelog", changelogPage()) };

/** A form beside the facts of the company. */
export const Contact: Story = { render: () => siteFrame("contact", contactPage()) };

/** The centred shell: the form in a card, the reasons beside it on wide screens. */
export const SignUp: Story = { name: "Sign up", render: () => centeredFrame(signUpForm(), signUpMedia()) };

/** The error page stands on the page background. */
export const NotFound: Story = { name: "Not found", render: () => centeredFrame(notFound()) };

/** The home page at 820px, below the breakpoint of the shell: the navigation is in the menu, the account buttons stay. */
export const Tablet: Story = { parameters: { stage: "tablet" }, render: () => siteFrame("home", homePage()) };

/** The home page at 390px: "Sign in" gives way and shows in the menu, the bands stack, the steps stand below each other. */
export const Mobile: Story = { parameters: { stage: "phone" }, render: () => siteFrame("home", homePage({ steps: "vertical" })) };