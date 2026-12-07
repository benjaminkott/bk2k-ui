import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import { keyed } from "lit/directives/keyed.js";
import { toast } from "../../components/bk-toast-group.js";
import "../../components/bk-bar.js";
import "../../components/bk-button.js";
import "../../components/bk-calendar.js";
import "../../components/bk-card.js";
import "../../components/bk-cluster.js";
import "../../components/bk-grid.js";
import "../../components/bk-input-duration.js";
import "../../components/bk-input-time.js";
import "../../components/bk-radio-group.js";
import "../../components/bk-stack.js";
import "../../components/bk-switch.js";
import "../../components/bk-text.js";

const meta = {
  title: "Patterns/Scheduling",
  parameters: {
    docs: {
      description: {
        component: `Times and lengths of time, composed from the form fields:

- **Appointment.** A calendar for the day and a radio group of time slots (\`variant="card"\`, \`orientation="horizontal"\`).
  A taken slot is \`disabled\`: the arrow keys skip it. A \`bk-input-duration\` sets the length.
- **Opening hours.** One row for each weekday: a \`bk-switch\` (open or closed) and one or more ranges of two \`bk-input-time\`s.
  The \`min\` of the closing time is the opening time, so the field rejects a range that ends before it starts.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const SLOTS = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"];
const weekend = (iso: string) => [0, 6].includes(new Date(`${iso}T00:00:00Z`).getUTCDay());
/** Story data: a day takes the slots whose index and day of the month fit, so each day has other free slots. */
const taken = (iso: string, i: number) => (Number(iso.slice(8)) + i) % 3 === 0;
const longDate = (iso: string) => new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

/**
 * An appointment: the user selects a day in the calendar, then a free time, then the length of the visit. The slots
 * are one radio group: Tab enters it at the selected slot, the arrow keys move through the free slots.
 */
export const Appointment: StoryObj = {
  parameters: { width: "2xl" },
  render: () => {
    const root = document.createElement("div");
    let day = "2027-01-12";
    const draw = () => render(html`<form @submit=${(e: SubmitEvent) => {
        e.preventDefault();
        const data = new FormData(e.target as HTMLFormElement);
        toast(`Booked: ${day} ${data.get("slot")}, ${data.get("length")}`, { tone: "success" });
      }}>
      <bk-card heading="Book a visit">
        <bk-grid ratio="2:3" min="17rem" align="start">
          <bk-calendar aria-label="Day" value=${day} min="2027-01-04" max="2027-03-31" locale="en-GB" .isDateDisabled=${weekend}
            @change=${(e: Event) => { day = (e.target as HTMLInputElement).value; draw(); }}></bk-calendar>
          <bk-stack>
            ${keyed(day, html`<bk-radio-group name="slot" label="Time" hint=${`${longDate(day)}. Taken times are not available.`}
                variant="card" orientation="horizontal" size="sm" required>
              ${SLOTS.map((t, i) => html`<bk-radio value=${t} ?disabled=${taken(day, i)}>${t}</bk-radio>`)}
            </bk-radio-group>`)}
            <bk-input-duration name="length" label="Length of the visit" locale="en-GB" value="PT30M" step="PT15M" min="PT15M" max="PT2H"
              hint="From 15 minutes to 2 hours."></bk-input-duration>
          </bk-stack>
        </bk-grid>
        <bk-button slot="footer" type="submit" variant="solid" tone="accent">Book</bk-button>
      </bk-card>
    </form>`, root);
    draw();
    return root;
  },
};

type Range = { from: string; to: string };
type Day = { name: string; key: string; open: boolean; ranges: Range[] };

/**
 * Opening hours: each weekday is open or closed and has one or more ranges. "Copy to all days" gives every day the
 * hours of that day. The closing time cannot be before the opening time (`min`).
 */
export const OpeningHours: StoryObj = {
  name: "Opening hours",
  parameters: { width: "2xl" },
  render: () => {
    const root = document.createElement("div");
    const week = (["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const);
    const days: Day[] = week.map((name, i) => ({
      name, key: name.slice(0, 3).toLowerCase(), open: i < 6,
      ranges: i < 5 ? [{ from: "09:00", to: "12:30" }, { from: "13:30", to: "18:00" }] : i === 5 ? [{ from: "10:00", to: "14:00" }] : [],
    }));
    const copy = (src: Day) => {
      for (const d of days) {
        d.open = src.open;
        d.ranges = src.ranges.map((r) => ({ ...r }));
      }
      draw();
      toast(`The hours of ${src.name} apply to every day.`);
    };
    const toggle = (d: Day, open: boolean) => {
      d.open = open;
      if (open && !d.ranges.length) d.ranges = [{ from: "09:00", to: "17:00" }];
      draw();
    };
    const range = (d: Day, r: Range, i: number) => html`<bk-cluster>
      <bk-input-time name=${`${d.key}-from-${i}`} aria-label=${`${d.name}, opens at`} locale="en-GB" step="900" size="sm" required
        .value=${r.from} @change=${(e: Event) => { r.from = (e.target as HTMLInputElement).value; draw(); }}></bk-input-time>
      <span aria-hidden="true">–</span>
      <bk-input-time name=${`${d.key}-to-${i}`} aria-label=${`${d.name}, closes at`} locale="en-GB" step="900" size="sm" required
        min=${r.from} .value=${r.to} @change=${(e: Event) => { r.to = (e.target as HTMLInputElement).value; draw(); }}></bk-input-time>
      <bk-button variant="ghost" size="sm" icon="delete" label=${`Remove these hours of ${d.name}`} ?disabled=${d.ranges.length < 2}
        @click=${() => { d.ranges = d.ranges.filter((x) => x !== r); draw(); }}></bk-button>
    </bk-cluster>`;
    const row = (d: Day) => html`<bk-grid ratio="1:3" min="9rem" align="start">
      <bk-switch name=${`${d.key}-open`} .checked=${d.open} @change=${(e: Event) => toggle(d, (e.target as HTMLInputElement).checked)}>${d.name}</bk-switch>
      <bk-bar>
        ${d.open ? html`<bk-stack>
          ${d.ranges.map((r, i) => range(d, r, i))}
          <bk-cluster><bk-button variant="ghost" size="sm" icon="add" @click=${() => { d.ranges = [...d.ranges, { from: d.ranges.at(-1)?.to ?? "09:00", to: "18:00" }]; draw(); }}>Add hours</bk-button></bk-cluster>
        </bk-stack>` : html`<bk-text muted>Closed</bk-text>`}
        <bk-button slot="end" variant="ghost" size="sm" icon="copy" label=${`Copy the hours of ${d.name} to all days`} @click=${() => copy(d)}></bk-button>
      </bk-bar>
    </bk-grid>`;
    const draw = () => render(html`<form @submit=${(e: SubmitEvent) => {
        e.preventDefault();
        toast(days.map((d) => `${d.name.slice(0, 3)} ${d.open ? d.ranges.map((r) => `${r.from}–${r.to}`).join(", ") : "closed"}`).join(" · "), { tone: "success" });
      }}>
      <bk-card heading="Opening hours">
        <bk-stack>${days.map(row)}</bk-stack>
        <bk-button slot="footer" type="submit" variant="solid" tone="accent">Save</bk-button>
      </bk-card>
    </form>`, root);
    draw();
    return root;
  },
};
