// Sample data of the Workbench example. All names are invented.
import { lineDiff, type CodeDiffFile } from "../../../components/bk-code-diff.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/account-tree.js";
import "../../../icons/set/build.js";
import "../../../icons/set/check-circle.js";
import "../../../icons/set/edit-note.js";
import "../../../icons/set/folder.js";
import "../../../icons/set/front-hand.js";
import "../../../icons/set/storefront.js";
import "../../../icons/set/sync.js";
// end of icons

export type TaskStatus = "attention" | "running" | "done";

export interface Task {
  id: string;
  title: string;
  project: "storefront" | "backoffice" | "docs-site";
  branch: string;
  status: TaskStatus;
  /** Second line in the navigation. */
  note: string;
  /** The last reply, shown on the card. */
  last: string;
  /** Minutes since the last reply. */
  ago: number;
  /** Steps of the plan: done and all. */
  done: number;
  steps: number;
  model: string;
  owner: string;
}

export const user = "Alex Rivera";

export const tasks: Task[] = [
  {
    id: "rounding", title: "Order total rounding", project: "storefront", branch: "fix/total-rounding", status: "attention",
    note: "storefront · 1 question", last: "One decision is open before I finish: does the discount apply to each line or to the sum?",
    ago: 2, done: 3, steps: 5, model: "Balanced", owner: "Alex Rivera",
  },
  {
    id: "price-import", title: "Import of the price list", project: "backoffice", branch: "feature/price-import", status: "attention",
    note: "backoffice · needs approval", last: "The import is ready. I need your approval to write 1,248 prices to the staging database.",
    ago: 14, done: 4, steps: 6, model: "Thorough", owner: "Mina Okafor",
  },
  {
    id: "search-index", title: "Search index rebuild", project: "storefront", branch: "chore/search-index", status: "running",
    note: "storefront · step 3 of 5", last: "The new index holds 61 % of the products. I check the facets while the rest loads.",
    ago: 1, done: 2, steps: 5, model: "Fast", owner: "Alex Rivera",
  },
  {
    id: "release-notes", title: "Release notes 4.2", project: "docs-site", branch: "docs/release-4-2", status: "running",
    note: "docs-site · writing", last: "I read 38 merged changes and group them by area. The draft follows in a few minutes.",
    ago: 4, done: 1, steps: 4, model: "Balanced", owner: "Jonas Lindqvist",
  },
  {
    id: "sign-in-test", title: "Flaky sign-in test", project: "backoffice", branch: "fix/sign-in-test", status: "done",
    note: "backoffice · 3 files changed", last: "The test waited for a fixed time. It now waits for the session request. 50 runs in a row pass.",
    ago: 95, done: 4, steps: 4, model: "Balanced", owner: "Alex Rivera",
  },
  {
    id: "invoice-pdf", title: "Invoice layout", project: "backoffice", branch: "feature/invoice-layout", status: "done",
    note: "backoffice · ready for review", last: "The address block keeps its place on page two. I added a sample invoice with 40 lines to the tests.",
    ago: 60 * 22, done: 6, steps: 6, model: "Thorough", owner: "Mina Okafor",
  },
  {
    id: "dependencies", title: "Dependency updates", project: "storefront", branch: "chore/dependencies", status: "done",
    note: "storefront · 14 packages", last: "All 14 packages are on their latest version. One of them needed a change in the build script.",
    ago: 60 * 50, done: 3, steps: 3, model: "Fast", owner: "Jonas Lindqvist",
  },
];

export const statusText: Record<TaskStatus, string> = { attention: "Needs you", running: "Running", done: "Done" };
export const statusTone: Record<TaskStatus, "attention" | "info" | "success"> = { attention: "attention", running: "info", done: "success" };
export const statusIcon: Record<TaskStatus, string> = { attention: "front-hand", running: "sync", done: "check-circle" };

export const models = [
  { value: "fast", label: "Fast", hint: "Short answers and small changes" },
  { value: "balanced", label: "Balanced", hint: "The default for daily work" },
  { value: "thorough", label: "Thorough", hint: "Long tasks with many steps" },
];

/** Today at the given time, so a message shows only the time. */
export const today = (h: number, m: number) => {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};

/** A time some minutes before now, for `bk-time-relative`. */
export const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

/* The change of the conversation. */
const before = `export function orderTotal(lines: Line[], discount = 0): number {
  let total = 0;
  for (const line of lines) {
    total += line.price * line.quantity;
  }
  return Math.round(total * (1 - discount) * 100) / 100;
}
`;
const after = `export function orderTotal(lines: Line[], discount = 0): number {
  let cents = 0;
  for (const line of lines) {
    cents += Math.round(line.price * 100) * line.quantity;
  }
  return Math.round(cents * (1 - discount)) / 100;
}
`;
const testAfter = `it("rounds a discount on whole cents", () => {
  const lines = [{ price: 33.35, quantity: 1 }];
  expect(orderTotal(lines, 0.1)).toBe(30.02);
});
`;

export const changes: CodeDiffFile[] = [
  { path: "src/cart/total.ts", kind: "update", lines: lineDiff(before, after) },
  { path: "src/cart/total.test.ts", kind: "add", lines: lineDiff("", testAfter) },
];

export const unitTests = `$ make test SUITE=cart
 ✓ src/cart/total.test.ts (9 tests) 41 ms
 ✓ src/cart/lines.test.ts (14 tests) 63 ms

 Test Files  2 passed (2)
      Tests  23 passed (23)`;

export const e2eOutput = `$ make e2e SUITE=checkout
 ✓ adds a product to the cart (1.8 s)
 ✓ changes the quantity (2.1 s)
 · applies a discount code`;

export const filesRead = `src/cart/total.ts
src/cart/lines.ts
src/checkout/summary.ts`;

/* Replies of the assistant, as an app gets them from Markdown. The app made this HTML itself. */
export const replyCause = `<p>I found the cause. <code>orderTotal()</code> multiplies floating point prices with the discount and rounds at the end.
For some carts the result lies a fraction below the half cent, so it rounds down:</p>
<table>
  <thead><tr><th>Cart</th><th>Code</th><th>Shown</th><th>Expected</th></tr></thead>
  <tbody>
    <tr><td>1 × 33.35</td><td>SAVE10</td><td>30.01</td><td>30.02</td></tr>
    <tr><td>3 × 4.45</td><td>SAVE10</td><td>12.01</td><td>12.02</td></tr>
  </tbody>
</table>
<p>The fix: count in cents. Each price becomes a whole number first, then the discount applies.</p>`;

export const replyFixed = `<p>Done. The total now counts in cents, and a new test covers the cart from your export.
All <strong>23 unit tests</strong> pass.</p>`;

export const replyDiscount = `<p>The checkout tests run now. One decision is open before I finish:
a discount can apply to each line or to the sum. For 4 of the 1,248 orders in your export the two ways differ by one cent.</p>`;

export const plan = [
  { state: "done", heading: "Find the cause", end: "2 min" },
  { state: "done", heading: "Count the total in cents", end: "1 min" },
  { state: "done", heading: "Cover the carts from the export", end: "1 min" },
  { state: "current", heading: "Run the checkout tests", description: "2 of 6 passed" },
  { state: "pending", heading: "Round the discount", description: "Waits for your answer" },
] as const;

export const activity = [
  { heading: "Asked how to round a discount", tone: "attention", ago: 2, current: true },
  { heading: "Started the checkout tests", tone: "info", ago: 3 },
  { heading: "Ran 23 unit tests", tone: "success", ago: 6 },
  { heading: "Changed 2 files", tone: "neutral", ago: 7 },
  { heading: "Read 3 files", tone: "neutral", ago: 11 },
] as const;

/* Usage page. */
export const usageByDay = [
  ["Fri", 264_000, 96_000], ["Sat", 48_000, 12_000], ["Sun", 73_000, 21_000], ["Mon", 182_000, 61_000],
  ["Tue", 240_000, 84_000], ["Wed", 205_000, 70_000], ["Thu", 298_000, 112_000],
].map(([day, input, output]) => ({ day, input, output }));

export const costByProject = [
  { label: "storefront", description: "8 tasks", value: 36.2, icon: "folder" },
  { label: "backoffice", description: "5 tasks", value: 24.95, icon: "folder" },
  { label: "docs-site", description: "3 tasks", value: 8.12, icon: "folder" },
  { label: "mobile-app", description: "2 tasks", value: 6.1, icon: "folder" },
  { label: "infrastructure", description: "1 task", value: 4.3, icon: "folder" },
];

/** What a first task can be: the suggestions of the first run. */
export const suggestions = [
  { icon: "build", heading: "Fix a failing test", text: "Name the test. The Assistant finds the cause, changes the code and runs the test again." },
  { icon: "account-tree", heading: "Explain a part of the code", text: "Ask how a feature works. You get the files, the flow of the data and the open questions." },
  { icon: "edit-note", heading: "Write the release notes", text: "The Assistant reads the merged changes and groups them by area, ready for your review." },
];

export const usageRows = [
  { task: "Order total rounding", project: "storefront", model: "Balanced", turns: 6, tokens: 184_200, cost: 0.84, status: "attention" },
  { task: "Import of the price list", project: "backoffice", model: "Thorough", turns: 11, tokens: 612_900, cost: 6.42, status: "attention" },
  { task: "Search index rebuild", project: "storefront", model: "Fast", turns: 4, tokens: 96_400, cost: 0.21, status: "running" },
  { task: "Release notes 4.2", project: "docs-site", model: "Balanced", turns: 3, tokens: 228_700, cost: 1.06, status: "running" },
  { task: "Flaky sign-in test", project: "backoffice", model: "Balanced", turns: 9, tokens: 301_500, cost: 1.38, status: "done" },
  { task: "Invoice layout", project: "backoffice", model: "Thorough", turns: 17, tokens: 1_204_000, cost: 12.9, status: "done" },
  { task: "Dependency updates", project: "storefront", model: "Fast", turns: 5, tokens: 143_800, cost: 0.33, status: "done" },
] as const;
