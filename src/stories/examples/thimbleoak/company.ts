import { html } from "lit";
import { benefits, companyStats, daysAgo, departments, faq, jobs, locations, milestones, picture, team, values } from "./data.js";
import { submit } from "./frame.js";
import { DEMO_CAPTIONS_DE, DEMO_CAPTIONS_EN, DEMO_VIDEO } from "../../media.js";
import "../../../components/bk-accordion.js";
import "../../../components/bk-accordion-item.js";
import "../../../components/bk-avatar.js";
import "../../../components/bk-breadcrumbs.js";
import "../../../components/bk-button.js";
import "../../../components/bk-card.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-chip-group.js";
import "../../../components/bk-facts.js";
import "../../../components/bk-facts-item.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon-tile.js";
import "../../../components/bk-input-text.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-lines.js";
import "../../../components/bk-link.js";
import "../../../components/bk-page-cta.js";
import "../../../components/bk-page-header.js";
import "../../../components/bk-page-hero.js";
import "../../../components/bk-page-section.js";
import "../../../components/bk-picture.js";
import "../../../components/bk-prose.js";
import "../../../components/bk-select.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-stat.js";
import "../../../components/bk-stat-group.js";
import "../../../components/bk-text.js";
import "../../../components/bk-time-relative.js";
import "../../../components/bk-timeline.js";
import "../../../components/bk-timeline-item.js";
import "../../../components/bk-video.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/arrow-forward.js";
import "../../../icons/set/build.js";
import "../../../icons/set/mail.js";
import "../../../icons/set/replay.js";
import "../../../icons/set/schedule.js";
import "../../../icons/set/send.js";
// end of icons

/* The pages about the company: its story, its people, its open positions and how to reach it. */

/** A call to action at the end of a page. */
const callToAction = (heading: string, text: string, primary: string, secondary: string) => html`<bk-page-section>
  <bk-page-cta heading=${heading}>
    ${text}
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#" icon-end="arrow-forward">${primary}</bk-button>
    <bk-button slot="actions" size="lg" href="#">${secondary}</bk-button>
  </bk-page-cta>
</bk-page-section>`;

/* ---------------------------------------------------------------- about */

/** The text of the story as a CMS gives it. */
const story = `<p>In 2009 Mara Lind built a bench for her kitchen from the boards of an old barn. A neighbour asked for a second one, and a friend of the neighbour for a table. Three years later four people worked in her garage, and the garage was too small.</p>
      <p>We moved into a dairy at the edge of Elmbrook. The cold rooms became the drying store for the wood, the milk hall the workshop. We still work there, and you can visit us on any Saturday.</p>
      <p>We make few products and change them rarely. A chair that we drew in 2012 is still in the range, and we still have the parts to repair it.</p>`;

export const aboutPage = () => html`
  <bk-page-hero heading="We make furniture slowly, so it can stay long.">
    Thimbleoak is a workshop of twenty-two people in an old dairy. We design, build and repair every piece under one roof.
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#" icon-end="arrow-forward">Book a tour</bk-button>
    <bk-video slot="media" ratio="16/9" label="A day in the workshop">
      <video src=${DEMO_VIDEO} poster=${picture("workshop", 30, "#c79a63", 960, 540)} preload="metadata">
        <track kind="captions" src=${DEMO_CAPTIONS_EN} srclang="en" label="English">
        <track kind="captions" src=${DEMO_CAPTIONS_DE} srclang="de" label="Deutsch">
      </video>
    </bk-video>
  </bk-page-hero>

  <bk-page-section heading="The story">
    <bk-prose .html=${story}></bk-prose>
  </bk-page-section>

  <bk-page-section layer="raised" heading="What we promise">
    <bk-grid min="sm">
      ${values.map((v) => html`<bk-card heading=${v.name} level="3">
        <bk-icon-tile slot="start" icon=${v.icon}></bk-icon-tile>
        <bk-text muted>${v.text}</bk-text>
      </bk-card>`)}
    </bk-grid>
  </bk-page-section>

  <bk-page-section layer="raised" heading="In numbers">
    <bk-stat-group divided min="sm">
      ${companyStats.map((s) => html`<bk-stat order="value-first" label=${s.label} .value=${s.value} .valueFormat=${s.format as Intl.NumberFormatOptions}></bk-stat>`)}
    </bk-stat-group>
  </bk-page-section>

  <bk-page-section heading="From a garage to a workshop">
    <bk-timeline label="Milestones">
      ${milestones.map((m, i) => html`<bk-timeline-item heading=${m.heading} level="3" ?current=${i === milestones.length - 1}
          tone=${i === milestones.length - 1 ? "accent" : "neutral"}>
        <bk-text slot="end" variant="small" muted tabular>${m.year}</bk-text>
        <bk-text muted>${m.text}</bk-text>
      </bk-timeline-item>`)}
    </bk-timeline>
  </bk-page-section>

  ${callToAction("Come and see the workshop.", "Every Saturday at 11:00 one of us shows you the drying store, the benches and the kiln. The tour takes an hour and is free.", "Book a tour", "Meet the team")}
`;

/* ---------------------------------------------------------------- team */

const person = (p: { name: string; role: string; bio: string }, group: string) => html`<bk-card>
  <bk-text slot="eyebrow" variant="eyebrow">${group}</bk-text>
  <bk-stack>
    <bk-avatar name=${p.name} size="xl" decorative></bk-avatar>
    <bk-lines>
      <bk-text variant="h3" level="3">${p.name}</bk-text>
      <bk-text variant="small" muted>${p.role}</bk-text>
    </bk-lines>
    <bk-text muted>${p.bio}</bk-text>
  </bk-stack>
  <bk-link slot="footer" variant="standalone" href="mailto:${p.name.split(" ")[0].toLowerCase()}@example.com">Write to ${p.name.split(" ")[0]}</bk-link>
</bk-card>`;

export const teamPage = () => html`
  <bk-page-hero heading="The people who make your furniture.">
    Eleven of the twenty-two people at Thimbleoak. Every piece has the name of the person who made it on a small label under the seat.
    <bk-picture slot="media" src=${picture("stool", 28, "#a8794a", 960, 640)} alt="A stool with the name of its maker on a label under the seat" ratio="3/2"></bk-picture>
  </bk-page-hero>

  <bk-page-section layer="raised" heading="Four teams under one roof">
    <bk-grid min="md">${team.flatMap((group) => group.people.map((p) => person(p, group.group)))}</bk-grid>
  </bk-page-section>

  ${callToAction("Join us at the bench.", "We look for a cabinet maker, an upholsterer and an apprentice. No prior job in furniture? Tell us what you made.", "See open positions", "Read about the work")}
`;

/* ---------------------------------------------------------------- careers */

export const careersPage = () => html`
  <bk-page-hero align="start" heading="Make things that last, four days a week.">
    We are twenty-two people, and we grow slowly: one or two new colleagues a year. Each one learns every step, from the tree to the finished chair.
    <bk-button slot="actions" variant="solid" tone="accent" size="lg" href="#positions" icon-end="arrow-forward">See open positions</bk-button>
  </bk-page-hero>

  <bk-page-section layer="raised" heading="Why people stay">
    <bk-grid min="sm">
      ${benefits.map((b) => html`<bk-stack>
        <bk-icon-tile icon=${b.icon} size="lg"></bk-icon-tile>
        <bk-text variant="h3" level="3">${b.name}</bk-text>
        <bk-text muted>${b.text}</bk-text>
      </bk-stack>`)}
    </bk-grid>
  </bk-page-section>

  <bk-page-section id="positions" layer="raised" heading="Open positions" description="${jobs.length} positions. We answer every application within two weeks.">
    <bk-stack>
      <bk-chip-group selection="single" label="Department" value="All">
        ${departments.map((d) => html`<bk-chip value=${d}>${d}</bk-chip>`)}
      </bk-chip-group>
      <bk-item-group label="Open positions" divided>
        ${jobs.map((j) => html`<bk-item href="#">
          ${j.title}
          <span slot="description">${j.department} · ${j.place} · ${j.type}</span>
          <bk-text slot="end" variant="small" muted>Posted <bk-time-relative datetime=${daysAgo(j.days)}></bk-time-relative></bk-text>
        </bk-item>`)}
      </bk-item-group>
    </bk-stack>
  </bk-page-section>

  ${callToAction("No position for you?", "Send us a few lines and a photo of something you made. We keep it and write to you when a place opens.", "Write to us", "Meet the team")}
`;

/** The text of the position as a CMS gives it. */
const role = `<h2>The work</h2>
        <p>You join a bench of four in the workshop. Together you make the Long dining table, the Ledge shelf and the Fold side table, about thirty pieces a month.</p>
        <ul>
          <li>Choose and prepare the boards for each piece.</li>
          <li>Cut the joints by hand and with the machines of the workshop.</li>
          <li>Glue, sand and oil the pieces, and check them before they leave.</li>
          <li>Repair the pieces that come back to us.</li>
        </ul>
        <h2>What you bring</h2>
        <ul>
          <li>A finished training as a joiner or cabinet maker, or the same skill learned another way.</li>
          <li>Care for the details that nobody sees.</li>
          <li>The wish to stay with one piece from the start to the end.</li>
        </ul>
        <h2>What we give</h2>
        <p>A four-day week of 36 hours, a share of the profit, thirty days of holiday and a workshop with daylight on every bench.</p>`;

/** One open position: the text of the role beside the facts and the way to apply. */
export const jobPage = () => html`
  <bk-page-section>
    <bk-breadcrumbs slot="breadcrumbs"><a href="#">Careers</a><a href="#">Workshop</a><span>Cabinet maker</span></bk-breadcrumbs>
    <bk-page-header heading="Cabinet maker" description="Build our tables and shelves from the board to the last coat of oil.">
      <span slot="meta">Workshop · Elmbrook · Full time</span>
      <span slot="meta">Posted <bk-time-relative datetime=${daysAgo(4)}></bk-time-relative></span>
      <bk-button slot="actions" variant="solid" tone="accent" href="#apply">Apply now</bk-button>
    </bk-page-header>
  </bk-page-section>

  <bk-page-section class="apply">
    <bk-grid ratio="2:1" min="lg" align="start">
      <bk-prose .html=${role}></bk-prose>
      <bk-card id="apply" heading="Apply" level="2">
        <bk-stack>
          <bk-facts>
            <bk-facts-item label="Start">As soon as you can</bk-facts-item>
            <bk-facts-item label="Hours">36 a week, Mon to Thu</bk-facts-item>
            <bk-facts-item label="Salary" wide>€ 3,400 to € 3,900 a month</bk-facts-item>
            <bk-facts-item label="Contact" wide>Ines Calder, head of workshop</bk-facts-item>
          </bk-facts>
          <bk-text variant="small" muted>Send a few lines about you and photos of your work. A CV is welcome, a cover letter is not needed.</bk-text>
        </bk-stack>
        <bk-stack slot="footer">
          <bk-button variant="solid" tone="accent" block href="mailto:jobs@example.com" icon="mail">Apply by email</bk-button>
        </bk-stack>
      </bk-card>
    </bk-grid>
  </bk-page-section>
`;

/* ---------------------------------------------------------------- contact */

export const contactPage = () => html`
  <bk-page-hero align="start" heading="Write to us, call us, or come by.">
    A question about a piece, a delivery or a repair: Mina and Lea answer within one working day.
  </bk-page-hero>

  <bk-page-section>
    <bk-grid ratio="3:2" min="lg" align="start">
      <form @submit=${submit("Thank you. We answer within one working day.")}>
        <bk-card heading="Send us a message" level="2">
          <bk-stack>
            <bk-grid min="sm">
              <bk-input-text name="name" label="Name" required autocomplete="name"></bk-input-text>
              <bk-input-text name="email" type="email" label="Email" required autocomplete="email" hint="We answer to this address."></bk-input-text>
            </bk-grid>
            <bk-select name="topic" label="Topic" value="product">
              <option value="product">A question about a piece</option>
              <option value="order">An order or a delivery</option>
              <option value="repair">A repair</option>
              <option value="trade">Trade and projects</option>
              <option value="other">Something else</option>
            </bk-select>
            <bk-input-text name="order" label="Order number" optional placeholder="TO-12345"></bk-input-text>
            <bk-input-text name="message" label="Message" multiline rows="5" maxlength="800" counter required
              placeholder="Which piece, and what can we do for you?"></bk-input-text>
          </bk-stack>
          <bk-button slot="footer" type="reset" variant="ghost">Clear</bk-button>
          <bk-button slot="footer" type="submit" variant="solid" tone="accent" icon="send">Send message</bk-button>
        </bk-card>
      </form>
      <bk-stack>
        <bk-card heading="Reach us directly" level="2">
          <bk-facts>
            <bk-facts-item label="Email" wide><bk-link href="mailto:hello@example.com">hello@example.com</bk-link></bk-facts-item>
            <bk-facts-item label="Phone">+1 555 0142</bk-facts-item>
            <bk-facts-item label="Hours">Mon to Fri, 9:00 to 17:00</bk-facts-item>
            <bk-facts-item label="Repairs" wide><bk-link href="mailto:repairs@example.com">repairs@example.com</bk-link></bk-facts-item>
          </bk-facts>
        </bk-card>
        <bk-card heading="Find the answer yourself" level="2">
          <bk-item-group label="Help pages" divided>
            <bk-item href="#" icon="schedule" description="Where your order is, and when it comes">Delivery</bk-item>
            <bk-item href="#" icon="replay" description="Thirty days, collected for free">Returns</bk-item>
            <bk-item href="#" icon="build" description="Oil, covers, loose joints">Care and repair guides</bk-item>
          </bk-item-group>
        </bk-card>
      </bk-stack>
    </bk-grid>
  </bk-page-section>

  <bk-page-section layer="raised" heading="Visit us">
    <bk-grid>
      ${locations.map((l) => html`<bk-card heading=${l.name} level="3" media-ratio="16/9">
        <img slot="media" src=${picture(l.kind, l.hue, "#c79a63", 960, 540)} alt="" />
        <bk-stack>
          <bk-facts>
            <bk-facts-item label="Address" wide>${l.address}</bk-facts-item>
            <bk-facts-item label="Opening hours" wide>${l.hours}</bk-facts-item>
          </bk-facts>
          <bk-text variant="small" muted>${l.note}</bk-text>
        </bk-stack>
        <bk-link slot="footer" variant="standalone" href="#">Directions</bk-link>
      </bk-card>`)}
    </bk-grid>
  </bk-page-section>

  <bk-page-section layer="raised" heading="Questions we hear often">
    <bk-accordion>
      ${faq.map(([question, answer], i) => html`<bk-accordion-item heading=${question} level="3" ?open=${i === 0}>${answer}</bk-accordion-item>`)}
    </bk-accordion>
  </bk-page-section>
`;
