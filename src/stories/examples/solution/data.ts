import type { ChartBarListRow } from "../../../components/bk-chart-bar-list.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/account-tree.js";
import "../../../icons/set/history.js";
import "../../../icons/set/verified.js";
// end of icons

/*
 * The content of the Solution example: the use-case page of a payment platform for logistics that does not exist.
 * The pictures of the flows are library components in a surface. The example needs no files.
 */

export const navigation = ["Platform", "Solutions", "Customers", "Resources", "Pricing"];

/** The problem: three numbered points beside the introduction. */
export const problems = [
  { name: "Three documents in three places", text: "The order is in the transport system, the proof of delivery in a mailbox and the invoice in accounting." },
  { name: "A check by hand for each invoice", text: "A person compares the weight, the rate and the surcharges of each invoice with the order and the contract." },
  { name: "Carriers wait for their money", text: "Small carriers wait 45 to 60 days for a payment. They charge more for the risk, or they stop to drive for you." },
];

/** The deliveries of today in the picture of the carrier flow. */
export const deliveries = [
  { id: "Shipment 4471", route: "Lyon to Turin", amount: 1840, state: "paid" },
  { id: "Shipment 4468", route: "Antwerp to Cologne", amount: 960, state: "paid" },
  { id: "Shipment 4463", route: "Gdańsk to Poznań", amount: 720, state: "paid" },
  { id: "Shipment 4459", route: "Porto to Madrid", amount: 1310, state: "check" },
] as const;

/** The steps of a three-way match in the picture of the supplier flow. */
export const matchSteps = [
  { state: "done", name: "Purchase order", text: "PO 20-118, 400 pallets" },
  { state: "done", name: "Goods received", text: "400 pallets, signed at the dock" },
  { state: "done", name: "Invoice matched", text: "Quantity and price agree" },
  { state: "pending", name: "Payment scheduled", text: "In the run of Thursday" },
] as const;

/** The payouts to the sellers by currency in the picture of the marketplace flow. */
export const payouts: ChartBarListRow[] = [
  { label: "Euro", description: "1,204 sellers", value: 482000 },
  { label: "Pound sterling", description: "318 sellers", value: 164000 },
  { label: "Polish złoty", description: "226 sellers", value: 91000 },
  { label: "Swedish krona", description: "140 sellers", value: 58000 },
];

/** The flows: one tab each, a picture beside its text. */
export const flows = [
  {
    value: "carriers", tab: "Carriers", name: "Pay on proof of delivery",
    text: "The driver scans the delivery note. Tallyway checks the rate against the contract and pays the carrier on the same day.",
    link: "See carrier payments",
  },
  {
    value: "suppliers", tab: "Suppliers", name: "Match the order, the receipt and the invoice",
    text: "A three-way match runs on each invoice. When the quantities and the prices agree, the payment goes into the next run.",
    link: "See supplier payments",
  },
  {
    value: "marketplaces", tab: "Marketplaces", name: "Pay sellers in their own currency",
    text: "Collect from the buyer, hold the money until the delivery and pay each seller in the local currency.",
    link: "See marketplace payouts",
  },
] as const;

/** The controls for the finance team: a row of three features. */
export const features = [
  { icon: "verified", name: "Rules from each contract", text: "Rates, surcharges and tolerances come from the contract. An invoice outside the rules waits for a person." },
  { icon: "account-tree", name: "Approvals that you define", text: "Name the approvers for each amount and each country. Tallyway asks them in order." },
  { icon: "history", name: "A complete audit trail", text: "Each document, check and approval has a name and a time. Export the trail of a year in one file." },
];

export const resources = [
  { kind: "Guide", name: "Automate the three-way match", text: "The rules, the tolerances and the exceptions that most finance teams start with." },
  { kind: "Report", name: "The cost of late carrier payments", text: "What 200 shippers pay in higher rates when their carriers wait for the money." },
  { kind: "Webinar", name: "From delivery to payment in one day", text: "A freight network shows its flow, from the scan at the dock to the payment." },
];

export const footerLinks = [
  { label: "Platform", links: ["Payments", "Invoice matching", "Payouts", "Approvals", "Integrations"] },
  { label: "Solutions", links: ["Logistics", "Wholesale", "Marketplaces"] },
  { label: "Company", links: ["About", "Customers", "Careers", "Contact"] },
];
