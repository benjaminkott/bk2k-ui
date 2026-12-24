import { html, nothing, type TemplateResult } from "lit";
import { logo, stage } from "./stage.js";
import { photos } from "../../photos.js";
import type { BkInputText } from "../../../components/bk-input-text.js";
import type { BkSegmented } from "../../../components/bk-segmented.js";
import "../../../components/bk-bar.js";
import "../../../components/bk-breadcrumbs.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-chart-sparkline.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-empty-state.js";
import "../../../components/bk-facts.js";
import "../../../components/bk-facts-item.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-input-text.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-lines.js";
import "../../../components/bk-meter.js";
import "../../../components/bk-page-header.js";
import "../../../components/bk-picture.js";
import "../../../components/bk-rating.js";
import "../../../components/bk-segmented.js";
import "../../../components/bk-segmented-item.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-stat.js";
import "../../../components/bk-stat-group.js";
import "../../../components/bk-switch.js";
import "../../../components/bk-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/calendar.js";
import "../../../icons/set/check.js";
import "../../../icons/set/check-circle.js";
import "../../../icons/set/devices.js";
import "../../../icons/set/download.js";
import "../../../icons/set/folder.js";
import "../../../icons/set/home.js";
import "../../../icons/set/light-mode.js";
import "../../../icons/set/notifications.js";
import "../../../icons/set/radio-button-unchecked.js";
import "../../../icons/set/search.js";
import "../../../icons/set/search-off.js";
import "../../../icons/set/update.js";
import "../../../icons/set/wifi.js";
// end of icons

/*
 * The store of an app: a search, one app in the foreground, the updates, and a card with a preview for each app. Each app
 * has a page of its own. The preview is the tile that the app shows on the screen, built from the same elements.
 */

type Category = "work" | "home" | "screen";
export interface Offer {
  id: string; name: string; icon: string; category: Category; about: string; long: string; size: string; version: string; rating: number; installs: number;
  access: [icon: string, name: string, why: string][]; preview: (large: boolean) => TemplateResult;
}
/** What the page shows now. The app keeps it, so the search stays while the user looks at one app. */
export interface StoreView { query: string; category: "all" | Category; updated: boolean }

const CATEGORIES = [["all", "All"], ["work", "Work"], ["home", "Home"], ["screen", "Screen"]] as const;
const LABEL = Object.fromEntries(CATEGORIES) as Record<StoreView["category"], string>;

export const OFFERS: Offer[] = [
  { id: "fernbracket", name: "Fernbracket", icon: "demo-fernbracket", category: "home", size: "110 kB", version: "2.3", rating: 4.8, installs: 12400, about: "Tells you when the plants need water.",
    long: "Put a sensor into the soil. The screen shows how wet it is, and a plant that needs water comes first.",
    access: [["devices", "Bluetooth", "It reads the sensors in the soil."], ["notifications", "Notifications", "It tells you when a plant is dry."]],
    preview: (large) => html`<bk-stack>${[["Basil", 38], ["Fern", 64], ["Olive tree", 72], ["Mint", 81]].slice(0, large ? 4 : 3).map(([plant, wet]) =>
      html`<bk-meter label=${plant} max="100" value=${wet} low="30" high="50" optimum="100" show-value></bk-meter>`)}</bk-stack>` },
  { id: "quillmarrow", name: "Quillmarrow", icon: "demo-quillmarrow", category: "work", size: "80 kB", version: "1.6", rating: 4.5, installs: 8600, about: "Notes that every screen shows at once.",
    long: "Write a note on one screen, and all the others show it. A note with a date disappears when the day is over.",
    access: [["wifi", "Network", "It sends the notes to your other screens."]],
    preview: () => html`<bk-item-group label="Notes" divided>
      <bk-item icon="check-circle" description="Until Friday">Order the new badges</bk-item>
      <bk-item icon="radio-button-unchecked" description="Today">Water for the meeting</bk-item>
    </bk-item-group>` },
  { id: "copperlune", name: "Copperlune", icon: "demo-copperlune", category: "screen", size: "30 kB", version: "1.1", rating: 4.2, installs: 3100, about: "Dims the screen when the room gets dark.",
    long: "The screen follows the light in the room. At night it is so dark that it does not disturb you.",
    access: [["light-mode", "Light sensor", "It measures the light in the room."]],
    preview: () => html`<bk-stat label="Brightness" value="40" unit="%" note="Dark from 21:30">
      <bk-chart-sparkline slot="chart" decorative .values=${[92, 95, 96, 94, 90, 84, 73, 60, 48, 42, 40, 40]}></bk-chart-sparkline></bk-stat>` },
  { id: "tidewhistle", name: "Tidewhistle", icon: "demo-tidewhistle", category: "work", size: "60 kB", version: "3.0", rating: 4.6, installs: 21800, about: "Collects the messages of all apps.",
    long: "All apps send their messages to one list. You choose which of them may wake the screen.",
    access: [["notifications", "Notifications", "It reads the messages of the other apps."]],
    preview: () => html`<bk-item-group label="Messages" divided>
      <bk-item icon="demo-paylark" description="Paylark">The pay run is ready</bk-item>
      <bk-item icon="demo-noonpetal" description="Noonpetal">The meeting starts at 14:00</bk-item>
    </bk-item-group>` },
  { id: "marblefinch", name: "Marblefinch", icon: "demo-marblefinch", category: "screen", size: "240 kB", version: "1.9", rating: 4.9, installs: 17300, about: "Shows a new picture every morning.",
    long: "The screen shows one picture from the SD card each day. It never shows the same picture twice in a month.",
    access: [["folder", "Files", "It reads a folder on the SD card."]],
    preview: () => html`<bk-picture src=${photos.coast.src} alt="" ratio="21/9" loading="eager"></bk-picture>` },
  { id: "lanternquay", name: "Lanternquay", icon: "demo-lanternquay", category: "home", size: "100 kB", version: "2.0", rating: 4.4, installs: 9700, about: "Switches the lamps of a room.",
    long: "Each lamp gets a switch on the screen. One button switches all of them off when you leave.",
    access: [["wifi", "Network", "It sends the commands to the lamps."]],
    preview: () => html`<bk-stack>
      <bk-switch label="Desk lamp" label-position="start" checked></bk-switch>
      <bk-switch label="Shelf" label-position="start"></bk-switch>
      <bk-switch label="Window" label-position="start" checked></bk-switch>
    </bk-stack>` },
  { id: "cinderplum", name: "Cinderplum", icon: "demo-cinderplum", category: "home", size: "50 kB", version: "1.4", rating: 4.3, installs: 2900, about: "Counts down to the days that matter.",
    long: "Choose a day, and the screen counts down to it. The next day moves up when one is over.",
    access: [["calendar", "Calendar", "It reads the days that you mark."]],
    preview: () => html`<bk-stat label="Summer party" value="24" unit="days" note="Saturday, 6 June">
      <bk-meter slot="chart" aria-label="Time that is over" tone="accent" max="100" value="62"></bk-meter></bk-stat>` },
];

const compact = new Intl.NumberFormat("en", { notation: "compact" });
const REVIEWS = [
  { by: "Alex Rivera", stars: 5, date: "2 May 2026", text: "It took two minutes to set up. Now I look at the screen and know what to do." },
  { by: "Sam Keller", stars: 5, date: "28 April 2026", text: "Small, quiet and always right. I do not want to miss it." },
  { by: "Robin Vale", stars: 4, date: "21 April 2026", text: "It works well. I want to choose the order of the rows." },
  { by: "Jo Lindqvist", stars: 5, date: "9 April 2026", text: "The large size is easy to read from the other side of the room." },
];
/** The share of each number of stars, so that the average is the rating (3.95 to 4.92). */
const shares = (rating: number) => {
  const five = Math.round(rating * 100) - 395;
  return [["5 stars", five], ["4 stars", 97 - five], ["3 stars", 2], ["2 stars", 0], ["1 star", 1]] as const;
};

const action = (o: Offer, installed: boolean, install: (o: Offer) => void, slot: string, main = false) => installed
  ? html`<bk-button slot=${slot} size=${main ? "md" : "sm"} href=${`#/apps/${o.id}`} aria-label=${`Open ${o.name}`}>Open</bk-button>`
  : html`<bk-button slot=${slot} size=${main ? "md" : "sm"} variant=${main ? "solid" : "soft"} tone="accent" icon="download"
      aria-label=${`Install ${o.name}`} @click=${() => install(o)}>Install</bk-button>`;

const figures = (o: Offer) => html`<bk-cluster><bk-rating size="sm" value=${o.rating}></bk-rating><bk-text variant="small" muted>${o.rating}, ${compact.format(o.installs)} installs</bk-text></bk-cluster>`;

interface StoreOptions { installed: (id: string) => boolean; install: (o: Offer) => void; view: StoreView; change: (view: Partial<StoreView>) => void }

const cards = (list: Offer[], level: 2 | 3, { installed, install }: StoreOptions) => html`<bk-grid cols="3" min="lg">${list.map((o) => html`<bk-card
  heading=${o.name} description=${`${LABEL[o.category]}, ${o.size}`} level=${level} media-ratio="16/9">
  ${stage(o.preview(false), "media")}
  ${logo(o.id)}
  <bk-stack>${o.about}${figures(o)}</bk-stack>
  <bk-button slot="footer" size="sm" variant="ghost" href=${`#/store/${o.id}`} aria-label=${`More about ${o.name}`}>More</bk-button>
  ${action(o, installed(o.id), install, "footer")}
</bk-card>`)}</bk-grid>`;

/** The most installed apps, as a list with ranks. A row opens the page of the app. */
const ranking = ({ installed, install }: StoreOptions) => {
  const ranked = [...OFFERS].sort((a, b) => b.installs - a.installs).map((o, i) => ({ o, rank: i + 1 }));
  return html`<bk-grid cols="2">${[ranked.slice(0, 3), ranked.slice(3, 6)].map((half) => html`<bk-item-group label=${`Places ${half[0].rank} to ${half[2].rank}`} surface divided>
    ${half.map(({ o, rank }) => html`<bk-item href=${`#/store/${o.id}`} description=${`${o.rating} stars, ${compact.format(o.installs)} installs`}>
      ${logo(o.id)}${rank}. ${o.name}${action(o, installed(o.id), install, "end")}
    </bk-item>`)}
  </bk-item-group>`)}</bk-grid>`;
};

const region = (heading: string, content: unknown) => html`<bk-stack><bk-text variant="h3" level="2">${heading}</bk-text>${content}</bk-stack>`;

/** The start of the store. With a search or a category it shows only the apps that match. */
export const storePage = (options: StoreOptions) => {
  const { installed, install, view, change } = options;
  const query = view.query.trim().toLowerCase();
  const first = OFFERS[0];
  const found = OFFERS.filter((o) => (view.category === "all" || o.category === view.category) && `${o.name} ${o.about}`.toLowerCase().includes(query));
  return html`<bk-stack>
    <bk-page-header heading="Store" description="Apps for your screen. Each app says what it uses before you install it."></bk-page-header>
    <bk-input-text type="search" size="lg" icon="search" clearable placeholder="Search for apps" aria-label="Search for apps" .value=${view.query}
      @input=${(e: Event) => change({ query: (e.currentTarget as BkInputText).value })}></bk-input-text>
    <bk-segmented aria-label="Category" .value=${view.category} @change=${(e: Event) => change({ category: (e.currentTarget as BkSegmented).value as StoreView["category"] })}>
      ${CATEGORIES.map(([value, label]) => html`<bk-segmented-item value=${value}>${label}</bk-segmented-item>`)}
    </bk-segmented>
    ${query || view.category !== "all" ? found.length ? region(found.length === 1 ? "1 app" : `${found.length} apps`, cards(found, 3, options))
      : html`<bk-empty-state icon="search-off" heading="No app found">Use another word, or look in all categories.
          <bk-button slot="actions" @click=${() => change({ query: "", category: "all" })}>Show all apps</bk-button></bk-empty-state>`
      : html`<bk-grid ratio="1:1">
        ${stage(first.preview(true))}
        <bk-card heading=${first.name} description=${first.about} level="2" padding="lg">
          <bk-chip slot="eyebrow" size="sm" tone="accent">App of the week</bk-chip>
          ${logo(first.id, "lg")}
          <bk-stack>${first.long}${figures(first)}</bk-stack>
          <bk-button slot="footer" variant="ghost" href=${`#/store/${first.id}`} aria-label=${`More about ${first.name}`}>More</bk-button>
          ${action(first, installed(first.id), install, "footer", true)}
        </bk-card>
      </bk-grid>
      ${view.updated ? nothing : region("Updates", html`<bk-item-group label="Updates" surface>
        <bk-item description="Version 1.2 shows the late invoices first. 120 kB">
          ${logo("tallyway")}Tallyway
          <bk-button slot="end" size="sm" icon="update" aria-label="Update Tallyway" @click=${() => change({ updated: true })}>Update</bk-button>
        </bk-item>
      </bk-item-group>`)}
      ${region("Most popular", ranking(options))}
      ${region("More apps", cards(OFFERS.slice(1), 3, options))}`}
  </bk-stack>`;
};

/** The page of one app: what it shows, what it does, what it uses, what others say. */
export const offerPage = (o: Offer, options: StoreOptions) => {
  const { installed, install } = options;
  return html`<bk-stack>
    <bk-page-header heading=${o.name} description=${o.about}>
      <bk-breadcrumbs slot="breadcrumbs" nowrap><a href="#/store">Store</a><span>${o.name}</span></bk-breadcrumbs>
      ${logo(o.id, "lg")}
      ${installed(o.id) ? html`<bk-chip slot="badges" dot tone="success">Installed</bk-chip>` : nothing}
      ${action(o, installed(o.id), install, "actions", true)}
    </bk-page-header>
    <bk-card><bk-stat-group divided>
      <bk-stat label="Rating" value=${o.rating} note="of 5 stars"></bk-stat>
      <bk-stat label="Installs" value=${compact.format(o.installs)} note="on all screens"></bk-stat>
      <bk-stat label="Size" value=${o.size.split(" ")[0]} unit=${o.size.split(" ")[1]} note=${`Version ${o.version}`}></bk-stat>
      <bk-stat label="Category" value=${LABEL[o.category]} note="English, German"></bk-stat>
    </bk-stat-group></bk-card>
    <bk-grid ratio="1:1">
      ${stage(o.preview(true))}
      <bk-card heading="About the app" level="2"><bk-stack>
        ${o.long}
        <bk-facts min="2xs">
          <bk-facts-item label="Updated">4 May 2026</bk-facts-item>
          <bk-facts-item label="Price">Free</bk-facts-item>
          <bk-facts-item label="Made by">Tilewick</bk-facts-item>
          <bk-facts-item label="Needs">Tilewick 4.0</bk-facts-item>
          <bk-facts-item label="New values">Every minute</bk-facts-item>
          <bk-facts-item label="Sizes">Small, large</bk-facts-item>
        </bk-facts>
      </bk-stack></bk-card>
    </bk-grid>
    <bk-grid cols="2">
      <bk-card heading="What the app uses" description="It asks again before it uses something new" level="2">
        <bk-item-group label="What the app uses" divided>${o.access.map(([icon, name, why]) => html`<bk-item icon=${icon} description=${why}>${name}</bk-item>`)}</bk-item-group>
      </bk-card>
      <bk-card heading="What is new" description=${`Version ${o.version}`} level="2">
        <bk-item-group label="What is new" divided>
          <bk-item icon="check" description="The tile opens without a wait.">Faster start</bk-item>
          <bk-item icon="check" description="You can choose how much the tile shows.">Two sizes</bk-item>
        </bk-item-group>
      </bk-card>
    </bk-grid>
    <bk-card heading="Reviews" level="2"><bk-grid cols="2">
      <bk-stack>
        <bk-bar><bk-stat label="Average" value=${o.rating} note=${`${compact.format(Math.round(o.installs / 20))} reviews`}></bk-stat><bk-rating slot="end" size="lg" value=${o.rating}></bk-rating></bk-bar>
        ${shares(o.rating).map(([label, percent]) => html`<bk-meter tone="accent" label=${label} max="100" value=${percent} show-value></bk-meter>`)}
      </bk-stack>
      <bk-stack>${REVIEWS.map((v) => html`<bk-lines>
        <bk-bar><bk-text strong>${v.by}</bk-text><bk-text slot="end" variant="small" muted>${v.date}</bk-text></bk-bar>
        <bk-rating size="sm" value=${v.stars}></bk-rating>
        ${v.text}
      </bk-lines>`)}</bk-stack>
    </bk-grid></bk-card>
    ${region("More apps", cards(OFFERS.filter((x) => x.id !== o.id).sort((a, b) => Number(b.category === o.category) - Number(a.category === o.category)).slice(0, 6), 3, options))}
  </bk-stack>`;
};
