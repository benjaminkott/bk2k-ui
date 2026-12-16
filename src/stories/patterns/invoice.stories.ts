import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import { repeat } from "lit/directives/repeat.js";
import "../../components/bk-bar.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-chip.js";
import "../../components/bk-facts.js";
import "../../components/bk-facts-item.js";
import "../../components/bk-form-guard.js";
import "../../components/bk-grid.js";
import "../../components/bk-input-date.js";
import "../../components/bk-input-number.js";
import "../../components/bk-input-text.js";
import "../../components/bk-lines.js";
import "../../components/bk-menu.js";
import "../../components/bk-menu-item.js";
import "../../components/bk-number.js";
import "../../components/bk-page-header.js";
import "../../components/bk-select.js";
import "../../components/bk-stack.js";
import "../../components/bk-table.js";
import "../../components/bk-text.js";
import "../../components/bk-time.js";
import "../../components/bk-visually-hidden.js";

const meta = {
  title: "Patterns/Invoice",
  parameters: {
    stage: "full",
    docs: {
      description: {
        component: `An invoice, to read and to write (BUILDING.md, "Invoice").

- **Detail**: the page header names the invoice, shows the status as a chip and has the main action. The parties are two cards in a \`bk-grid\`, the facts are a \`bk-facts\`, the positions are a \`bk-table\` with the totals in its \`tfoot\`.
- **Form**: the positions are rows of a \`bk-table\` with a field in each cell. "Add position" adds a row, the remove button of a row removes it. The total updates on every \`input\`.
- Write money with \`bk-number\` and the \`currency\` of the invoice. Numbers in a column are right-aligned (\`data-type="number"\`).
- The status chip uses the tone of the meaning: success for paid, warning for open, danger for overdue.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const CURRENCY = "EUR";
const money = (value: number) => html`<bk-number value=${value} currency=${CURRENCY}></bk-number>`;

interface Position { id: number; description: string; quantity: string; price: string }
const number = (text: string) => Number.parseFloat(text.replace(",", ".")) || 0;
const lineTotal = (p: Position) => number(p.quantity) * number(p.price);

const SAMPLE: Position[] = [
  { id: 1, description: "Design workshop, two days", quantity: "2", price: "1200" },
  { id: 2, description: "Prototype of the price table", quantity: "1", price: "2400" },
  { id: 3, description: "Hosting, December", quantity: "1", price: "49.5" },
];

/** The detail page of one invoice. */
export const Detail: StoryObj = {
  render: () => {
    const net = SAMPLE.reduce((sum, p) => sum + lineTotal(p), 0);
    const tax = net * 0.19;
    return html`<bk-stack>
      <bk-page-header heading="Invoice 2026-0142" description="Issued on December 1, 2026. Due on December 15, 2026.">
        <bk-chip slot="badges" size="sm" tone="warning" dot>Open</bk-chip>
        <bk-button slot="actions" icon="download">Download PDF</bk-button>
        <bk-button slot="actions" variant="solid" tone="accent" icon="send">Send reminder</bk-button>
        <bk-menu slot="actions" placement="bottom-end">
          <bk-button slot="trigger" variant="ghost" icon="more-vert" label="More for invoice 2026-0142"></bk-button>
          <bk-menu-item value="paid" icon="check-circle">Mark as paid</bk-menu-item>
          <bk-menu-item value="duplicate" icon="copy">Duplicate</bk-menu-item>
          <bk-menu-item value="void" icon="block" tone="danger">Void invoice</bk-menu-item>
        </bk-menu>
      </bk-page-header>
      <bk-grid align="start">
        <bk-card heading="From" level="2">
          <bk-lines>
            <bk-text strong>Lemon Row Studio</bk-text>
            <bk-text muted>12 Harbour Street<br>20457 Hamburg<br>VAT ID DE123456789</bk-text>
          </bk-lines>
        </bk-card>
        <bk-card heading="Bill to" level="2">
          <bk-lines>
            <bk-text strong>Northwind Trading</bk-text>
            <bk-text muted>Attn. Alex Rivera<br>8 Mill Road<br>50667 Cologne</bk-text>
          </bk-lines>
        </bk-card>
        <bk-card heading="Details" level="2">
          <bk-facts layout="rows">
            <bk-facts-item label="Invoice date"><bk-time datetime="2026-12-01"></bk-time></bk-facts-item>
            <bk-facts-item label="Due date"><bk-time datetime="2026-12-15"></bk-time></bk-facts-item>
            <bk-facts-item label="Terms">14 days net</bk-facts-item>
            <bk-facts-item label="Reference">PO-88121</bk-facts-item>
          </bk-facts>
        </bk-card>
      </bk-grid>
      <bk-table surface label="Positions">
        <table>
          <thead><tr>
            <th scope="col">Description</th>
            <th scope="col" data-type="number">Quantity</th>
            <th scope="col" data-type="number">Unit price</th>
            <th scope="col" data-type="number">Amount</th>
          </tr></thead>
          <tbody>${SAMPLE.map((p) => html`<tr>
            <th scope="row">${p.description}</th>
            <td data-type="number">${p.quantity}</td>
            <td data-type="number">${money(number(p.price))}</td>
            <td data-type="number">${money(lineTotal(p))}</td>
          </tr>`)}</tbody>
          <tfoot>
            <tr><th scope="row" colspan="3">Subtotal</th><td data-type="number">${money(net)}</td></tr>
            <tr><th scope="row" colspan="3">VAT 19%</th><td data-type="number">${money(tax)}</td></tr>
            <tr><th scope="row" colspan="3">Total</th><td data-type="number"><bk-text strong tabular>${money(net + tax)}</bk-text></td></tr>
          </tfoot>
        </table>
      </bk-table>
    </bk-stack>`;
  },
};

/** The form: add and remove positions, and read the total while you type. */
export const NewInvoice: StoryObj = {
  name: "New invoice",
  render: () => {
    const root = document.createElement("div");
    let positions: Position[] = [{ id: 1, description: "", quantity: "1", price: "" }];
    let nextId = 2;
    let taxRate = "19";
    const change = (id: number, key: "description" | "quantity" | "price", value: string) => {
      positions = positions.map((p) => (p.id === id ? { ...p, [key]: value } : p));
      draw();
    };
    const row = (p: Position) => html`<tr>
      <td><bk-input-text aria-label="Description" placeholder="What did you deliver?" .value=${p.description}
        @input=${(e: Event) => change(p.id, "description", (e.target as HTMLInputElement).value)}></bk-input-text></td>
      <td data-type="number"><bk-input-number aria-label="Quantity" min="0" .value=${p.quantity}
        @input=${(e: Event) => change(p.id, "quantity", (e.target as HTMLInputElement).value)}></bk-input-number></td>
      <td data-type="number"><bk-input-number aria-label="Unit price" min="0" step="0.01" suffix=${CURRENCY} .value=${p.price}
        @input=${(e: Event) => change(p.id, "price", (e.target as HTMLInputElement).value)}></bk-input-number></td>
      <td data-type="number"><bk-text tabular>${money(lineTotal(p))}</bk-text></td>
      <td><bk-button variant="ghost" icon="delete" label=${`Remove position ${p.description || p.id}`} ?disabled=${positions.length === 1}
        @click=${() => { positions = positions.filter((x) => x.id !== p.id); draw(); }}></bk-button></td>
    </tr>`;
    const draw = () => {
      const net = positions.reduce((sum, p) => sum + lineTotal(p), 0);
      const tax = net * (number(taxRate) / 100);
      render(html`<bk-form-guard><form @submit=${(e: Event) => e.preventDefault()}>
        <bk-stack>
          <bk-page-header heading="New invoice" description="The number is set when you send the invoice.">
            <bk-button slot="actions" type="reset">Discard</bk-button>
            <bk-button slot="actions" variant="solid" tone="accent" type="submit">Save draft</bk-button>
          </bk-page-header>
          <bk-card heading="Customer and dates" level="2">
            <bk-grid min="md">
              <bk-select name="customer" label="Customer" value="northwind" required>
                <option value="northwind">Northwind Trading</option>
                <option value="harbor">Harbor Cafe</option>
                <option value="fieldwork">Fieldwork GmbH</option>
              </bk-select>
              <bk-input-date name="issued" label="Invoice date" value="2026-12-07" required></bk-input-date>
              <bk-input-date name="due" label="Due date" value="2026-12-21" required></bk-input-date>
            </bk-grid>
          </bk-card>
          <bk-table surface label="Positions">
            <table>
              <thead><tr>
                <th scope="col">Description</th>
                <th scope="col" data-type="number">Quantity</th>
                <th scope="col" data-type="number">Unit price</th>
                <th scope="col" data-type="number">Amount</th>
                <th scope="col"><bk-visually-hidden>Actions</bk-visually-hidden></th>
              </tr></thead>
              <tbody>${repeat(positions, (p) => p.id, row)}</tbody>
              <tfoot>
                <tr><th scope="row" colspan="3">Subtotal</th><td data-type="number">${money(net)}</td><td></td></tr>
                <tr><th scope="row" colspan="3">VAT ${taxRate}%</th><td data-type="number">${money(tax)}</td><td></td></tr>
                <tr><th scope="row" colspan="3">Total</th><td data-type="number"><bk-text strong tabular>${money(net + tax)}</bk-text></td><td></td></tr>
              </tfoot>
            </table>
          </bk-table>
          <bk-bar>
            <bk-button icon="add" @click=${() => { positions = [...positions, { id: nextId++, description: "", quantity: "1", price: "" }]; draw(); }}>Add position</bk-button>
            <bk-select slot="end" label="VAT rate" label-position="start" .value=${taxRate} @change=${(e: Event) => { taxRate = (e.target as HTMLInputElement).value; draw(); }}>
              <option value="0">0%</option>
              <option value="7">7%</option>
              <option value="19">19%</option>
            </bk-select>
          </bk-bar>
          <bk-text variant="lead" strong>Total to pay: ${money(net + tax)}</bk-text>
        </bk-stack>
      </form></bk-form-guard>`, root);
    };
    draw();
    return root;
  },
};
