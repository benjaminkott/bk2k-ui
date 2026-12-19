import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import { transition } from "../../transition.js";
import "../../components/bk-brand.js";
import "../../components/bk-button.js";
import "../../components/bk-chip.js";
import "../../components/bk-chip-group.js";
import "../../components/bk-icon.js";
import "../../components/bk-input-text.js";
import "../../components/bk-nav.js";
import "../../components/bk-page-header.js";
import "../../components/bk-page-section.js";
import "../../components/bk-shell-app.js";
import "../../components/bk-stack.js";
import "../../components/bk-text.js";
import "../demo-logos.js";

const meta = {
  title: "Patterns/Mobile Header",
  parameters: {
    stage: "phone",
    docs: {
      description: {
        component: `How the header of \`bk-shell-app\` behaves on a phone:

- **Search.** A field with \`data-header-search\` in the \`header\` slot becomes an icon below the breakpoint. A click opens the field across the whole header row, with a Cancel button. Chips in the \`search-scopes\` slot narrow the search.
- **Large title.** A \`<bk-page-header snap>\` shows its heading in the header when it scrolls away.
- **Page transitions.** \`transitions\` names the content region. \`transition()\` cross-fades it while the shell stands still. Without the View Transitions API or with reduced motion the change is immediate.
- **Safe areas.** The regions pad themselves with \`--bk-safe-*\` (set \`viewport-fit=cover\` in the viewport meta tag).`,
      },
    },
  },
} satisfies Meta;
export default meta;

const brand = html`<bk-brand slot="header" href="#"><bk-icon slot="start" name="demo-backoffice-accent"></bk-icon>Backoffice</bk-brand>`;
const rows = Array.from({ length: 30 }, (_, i) => html`<bk-text>Order ${1000 + i}: Alex Rivera, shipped</bk-text>`);

/** Below the breakpoint the field is an icon. The icon opens it across the header; Cancel or Esc closes it. */
export const SearchInTheHeader: StoryObj = {
  name: "Search in the header",
  render: () => html`<bk-shell-app breakpoint="lg">
    ${brand}
    <bk-input-text slot="header" data-header-search type="search" size="sm" aria-label="Search orders" placeholder="Search orders"><bk-icon slot="start" name="search"></bk-icon></bk-input-text>
    <bk-chip-group slot="search-scopes" label="Scope" selection="single">
      <bk-chip value="all" selected>All</bk-chip><bk-chip value="mine">Mine</bk-chip><bk-chip value="archived">Archived</bk-chip>
    </bk-chip-group>
    <bk-page-section><bk-stack>${rows.slice(0, 5)}</bk-stack></bk-page-section>
  </bk-shell-app>`,
};

/** Scroll the page: the large heading leaves, and the header shows "Orders" with a fade. */
export const CollapsingTitle: StoryObj = {
  name: "Collapsing title",
  render: () => html`<bk-shell-app>
    ${brand}
    <bk-page-section><bk-stack>
      <bk-page-header heading="Orders" description="42 open" snap></bk-page-header>
      ${rows}
    </bk-stack></bk-page-section>
  </bk-shell-app>`,
};

/** `transitions` names the content; the button changes it inside `transition()`. */
export const PageTransitions: StoryObj = {
  name: "Page transitions",
  render: () => {
    let page = 0;
    const titles = ["Orders", "Customers"];
    const root = document.createElement("div");
    const draw = async () => { render(html`<bk-shell-app transitions>
      ${brand}
      <bk-page-section><bk-stack>
        <bk-page-header heading=${titles[page]}>
          <bk-button slot="actions" variant="outline" @click=${() => transition(() => { page = (page + 1) % 2; return draw(); })}>Next page</bk-button>
        </bk-page-header>
        ${rows.slice(0, 4)}
      </bk-stack></bk-page-section>
    </bk-shell-app>`, root); };
    draw();
    return root;
  },
};
