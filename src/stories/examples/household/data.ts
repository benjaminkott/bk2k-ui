// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/bolt.js";
import "../../../icons/set/devices.js";
import "../../../icons/set/home.js";
// end of icons
/*
 * The content of the Household example: the landing page of a household app that does not exist.
 * The app sorts the paperwork of a home: bills, contracts and the yearly tax return.
 */

export const navigation = ["How it works", "Pricing", "Stories", "Help"];

/** The first proof point under the actions of the hero: the average of the reviews, as stars and as text. */
export const rating = { value: 4.8, text: "4.8 from 9,400 reviews" };

/** The other proof points under the actions of the hero. */
export const proof = [
  ["check", "Free to start"],
  ["lock", "Your files stay private"],
] as const;

/** The rows of the small app screen in the hero. */
export const upcoming = [
  { icon: "bolt", name: "Electricity bill", due: "Due in 3 days", amount: "€64.20" },
  { icon: "home", name: "Home insurance", due: "Renews on 1 April", amount: "€18.50" },
  { icon: "devices", name: "Phone contract", due: "Cancel from May", amount: "€29.99" },
];

/** How it works: three numbered steps. */
export const steps = [
  { name: "Snap or forward", text: "Take a photo of a letter, or forward a bill from your mail. The app reads the sender, the amount and the date." },
  { name: "Let it sort", text: "Each paper goes into the right folder: bills, contracts, insurance or taxes. You can move it with one tap." },
  { name: "Get a reminder", text: "The app reminds you before a bill is due, before a contract renews and when the tax return opens." },
];

/** The outcomes: three large numbers on the colour band. */
export const outcomes = [
  { value: 0.38, format: { style: "percent" }, label: "less time on paperwork each month, after three months with the app." },
  { value: 6, format: {}, label: "hours saved on the tax return, on average, because the receipts are already sorted." },
  { value: 0.97, format: { style: "percent" }, label: "of the bills go out on time, because each due date has a reminder." },
] as const;

export const testimonials = [
  { name: "Alex Rivera", byline: "Lives with two flatmates", quote: "We split the bills fairly now. Each of us sees what is due and who paid it." },
  { name: "Sam Okafor", byline: "Parent of three", quote: "The tax return took one evening this year. All the receipts were already in one folder." },
  { name: "Jordan Lee", byline: "Retired teacher", quote: "I am not good with computers, but this app is easy. My daughter set it up in ten minutes." },
];

/** The plans: a price, one sentence and what the plan includes. */
export const plans = [
  { name: "Free", price: "€0", unit: "for ever", text: "For one person who wants to start.", action: "Start for free",
    includes: ["Up to 50 documents", "Reminders for bills", "The app on one phone"] },
  { name: "Plus", price: "€3", unit: "per month", text: "For a person with many contracts and a tax return.", action: "Try Plus for free", recommended: true,
    includes: ["Unlimited documents", "Reminders for contracts", "A folder for the tax return", "The app on all your devices"] },
  { name: "Family", price: "€5", unit: "per month", text: "For a household of up to six people.", action: "Try Family for free",
    includes: ["Everything in Plus", "Shared folders and bills", "Up to six people", "Personal support"] },
];

export const faq: [string, string][] = [
  ["Do I need to be good with computers?", "No. You take a photo or forward a mail. The app does the rest and asks you only when it is not sure."],
  ["Who can see my documents?", "Only you and the people that you invite. The app encrypts each document on your phone and on the server."],
  ["Can I bring the papers that I already have?", "Yes. Scan a stack of letters with the camera, or upload a folder of files. The app sorts them in the background."],
  ["Does the app do my tax return?", "No. The app collects and sorts the receipts for the tax return. You or your tax adviser send the return."],
  ["What happens when I cancel?", "You keep access until the end of the month. Then you can download all your documents as one archive."],
];

export const footerLinks = [
  { label: "Product", links: ["How it works", "Pricing", "Security", "The app"] },
  { label: "Help", links: ["Help centre", "Guides", "Contact"] },
  { label: "Company", links: ["About", "Careers", "Press"] },
];
