import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { aboutPage, careersPage, contactPage, jobPage, teamPage } from "./company.js";
import { siteFrame } from "./frame.js";
import { articlePage, journalPage } from "./journal.js";
import { homePage, productPage, productsPage } from "./shop.js";

const meta = {
  title: "Examples/Thimbleoak",
  tags: ["dev"],
  parameters: {
    layout: "fullscreen",
    stage: "full",
    docs: {
      description: {
        component: `The site of a furniture workshop that does not exist: a home page, the shop with a catalogue and a product page,
the story of the company, the team, open positions, a journal and a contact page. Every page is a flat \`bk-shell-app\` with a top
navigation ("Shop" is a mega menu) and a sequence of \`bk-page-hero\` and \`bk-page-section\` bands; the footer is a \`bk-page-footer\`.
The look is a few knobs on the root of the example (\`look\` in \`src/stories/examples/thimbleoak/frame.ts\`): warm paper, a clay
accent, serif headings, near-square corners, flat surfaces and more space.`,
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** The home page: hero, new products, the story and the promises on one layer, and a customer's words. */
export const Home: Story = { render: () => siteFrame("home", homePage()) };

/** The catalogue: categories as filter chips, a sort, the active filters, the products and the pages. */
export const Products: Story = { render: () => siteFrame("products", productsPage()) };

/** One product: the pictures, the price, the cover colour, the size, the quantity, the details and related products. */
export const ProductDetail: Story = { name: "Product detail", render: () => siteFrame("products", productPage()) };

/** The story of the company, its promises, numbers and milestones. */
export const About: Story = { render: () => siteFrame("about", aboutPage()) };

/** The people in one grid, each with the part of the company, and a call to join. */
export const Team: Story = { render: () => siteFrame("team", teamPage()) };

/** Why people stay, and the open positions with a filter by department. */
export const Careers: Story = { render: () => siteFrame("careers", careersPage()) };

/** One open position: the role beside the facts and the way to apply. */
export const Job: Story = { name: "Job detail", render: () => siteFrame("careers", jobPage()) };

/** The journal: the newest story large, the others as cards. */
export const Journal: Story = { render: () => siteFrame("journal", journalPage()) };

/** One story: head, picture, the text with its parts beside it, and more stories. */
export const Article: Story = { render: () => siteFrame("journal", articlePage()) };

/** A form beside the direct ways, the two places to visit, and questions. */
export const Contact: Story = { render: () => siteFrame("contact", contactPage()) };

/** The home page at 820px: the navigation is in the menu, the cart stays. */
export const Tablet: Story = { parameters: { stage: "tablet" }, render: () => siteFrame("home", homePage()) };

/** The home page at 390px: the navigation is in the menu, the products stand two in a row, the other bands stack. */
export const Mobile: Story = { parameters: { stage: "phone" }, render: () => siteFrame("home", homePage()) };
