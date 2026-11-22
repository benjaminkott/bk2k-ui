import { html, nothing } from "lit";
import { themeMenu, themeSegmented } from "./theme-control.js";
import { toast } from "../../components/bk-toaster.js";
import { confirmDialog } from "../../components/confirm.js";
import { activity, people, picture, projects } from "./data.js";
import "../../index.js";

/* ---------------------------------------------------------------- dashboard */

const kpis = [
  { label: "Active projects", value: 24, delta: 3, note: "vs. last month" },
  { label: "Views this week", value: 8412, delta: 0.12, deltaFormat: '{"style":"percent"}', note: "vs. last week" },
  { label: "Open comments", value: 37, delta: -8, inverted: true, note: "vs. last week" },
  { label: "Storage used", value: 6.2, unit: "GB", note: "of 10 GB", meter: 62 },
] as { label: string; value: number; unit?: string; delta?: number; deltaFormat?: string; inverted?: boolean; note: string; meter?: number }[];

/** KPI tiles: bk-stat (content) in a card (container). */
const statTile = (k: (typeof kpis)[number]) => html`<bk-card>
  <bk-stat label=${k.label} .value=${k.value} unit=${k.unit ?? nothing} .delta=${k.delta} variant="chip"
    delta-format=${k.deltaFormat ?? nothing} ?inverted=${!!k.inverted} delta-label=${k.delta !== undefined ? k.note : nothing}
    note=${k.delta === undefined ? k.note : nothing}>
    ${k.meter !== undefined ? html`<bk-meter slot="chart" tone="accent" size="sm" value=${k.meter} max="100" aria-label="Storage used"></bk-meter>` : nothing}
  </bk-stat>
</bk-card>`;

const views = [["Mon", 980], ["Tue", 1240], ["Wed", 1130], ["Thu", 1420], ["Fri", 1610], ["Sat", 720], ["Sun", 1312]] as const;

/** Single-series bar chart from the library: tooltips, keyboard, table view included. */
const barChart = () => html`<bk-card>
  <bk-bar-chart heading="Views per day" description="This week" level="2" x="day"
    .data=${views.map(([day, v]) => ({ day, views: v }))} .series=${[{ key: "views", label: "Views" }]}></bk-bar-chart>
</bk-card>`;

const activityList = () => html`<bk-card>
  <strong slot="header">Recent activity</strong>
  <bk-timeline label="Recent activity">
    ${activity.map((a) => html`<bk-timeline-item>
      <bk-avatar slot="marker" name=${a.who} size="xs" decorative></bk-avatar>
      <span slot="heading">${a.who} <span class="demo-muted">${a.what}</span> ${a.target}</span>
      <span slot="description">${a.when}</span>
    </bk-timeline-item>`)}
  </bk-timeline>
  <bk-button slot="footer" variant="ghost" size="sm" icon-end="arrow-forward">All activity</bk-button>
</bk-card>`;

export const dashboardPage = () => html`<bk-stack>
  <bk-page-header heading="Good morning, Alex" description="Here is what happened in your workspace.">
    <bk-button slot="actions" icon="download">Export</bk-button>
    <bk-button slot="actions" variant="solid" tone="accent" icon="add">New project</bk-button>
  </bk-page-header>
  <bk-alert tone="info" dismissible heading="New: shared component library">All apps now use the same buttons, dialogs and forms.
    <bk-button slot="actions" size="sm">Read the changelog</bk-button></bk-alert>
  <bk-grid min="200px">${kpis.map(statTile)}</bk-grid>
  <div class="demo-ex-halves">
    ${barChart()}${activityList()}
  </div>
</bk-stack>`;

/* ---------------------------------------------------------------- projects list */

export const projectCard = (p: (typeof projects)[number]) => html`<bk-card href="#" padding="md">
  <img slot="media" src=${picture(p.hue, 640, 280)} alt="" class="demo-ex-cover" />
  <strong slot="header" class="demo-truncate">${p.name}</strong>
  <bk-chip slot="actions" size="sm" tone=${p.tone} dot>${p.status}</bk-chip>
  <span class="demo-muted">${p.desc}</span>
  <bk-bar slot="footer">
    <bk-avatar-group max="3">${people.slice(0, p.members).map((n) => html`<bk-avatar name=${n} size="sm"></bk-avatar>`)}</bk-avatar-group>
    <span slot="end" class="demo-caption">${p.artifacts} artifacts · ${p.updated}</span>
  </bk-bar>
</bk-card>`;

export const projectsPage = (empty = false) => html`<bk-stack>
  <bk-page-header heading="Projects" description="Everything your team is working on.">
    <bk-chip slot="badges" tone="neutral">${projects.length}</bk-chip>
    <bk-button slot="actions" variant="solid" tone="accent" icon="add" @click=${() => toast("Project created", { tone: "success" })}>New project</bk-button>
  </bk-page-header>
  <bk-bar>
    <bk-cluster>
      <bk-input type="search" clearable placeholder="Search projects…" aria-label="Search projects" class="demo-fw-xs"></bk-input>
      <bk-select aria-label="Status" value="all" class="demo-fw-3xs">
        <option value="all">All statuses</option><option value="published">Published</option><option value="draft">Draft</option><option value="review">In review</option>
      </bk-select>
    </bk-cluster>
    <bk-segmented slot="end" value="grid" aria-label="Layout" size="sm">
      <bk-segment value="grid" icon="dashboard" label="Grid"></bk-segment>
      <bk-segment value="list" icon="menu" label="List"></bk-segment>
    </bk-segmented>
  </bk-bar>
  ${empty
    ? html`<bk-empty-state icon="folder" heading="No projects yet" variant="dashed">Projects group your artifacts and decide who can see them.
        <bk-button slot="actions" variant="solid" tone="accent" icon="add">Create your first project</bk-button></bk-empty-state>`
    : html`<bk-grid min="280px">${projects.map(projectCard)}</bk-grid>`}
</bk-stack>`;

/* ---------------------------------------------------------------- project detail */

const files = ["index.html", "concept.pdf", "moodboard.png", "tokens.css", "notes.md"];

export const projectDetailPage = () => {
  const p = projects[0];
  return html`<bk-stack>
    <bk-breadcrumbs><a href="#">Projects</a><span>${p.name}</span></bk-breadcrumbs>
    <bk-page-header heading=${p.name} description=${p.desc} divider>
      <bk-chip slot="badges" tone="success" dot>Published</bk-chip>
      <bk-chip slot="badges" icon="lock">Private</bk-chip>
      <span slot="meta" class="demo-ex-inline"><bk-avatar name=${p.owner} size="xs" decorative></bk-avatar>${p.owner}</span>
      <span slot="meta">Updated ${p.updated}</span>
      <bk-button slot="actions" icon="link" @click=${() => toast("Link copied")}>Share</bk-button>
      <bk-button slot="actions" variant="solid" tone="accent" icon="upload">Upload</bk-button>
      <bk-menu slot="actions">
        <bk-icon-button slot="trigger" variant="outline" icon="more-vert" label="More actions"></bk-icon-button>
        <bk-menu-item icon="edit">Rename</bk-menu-item>
        <bk-menu-item icon="copy">Duplicate</bk-menu-item>
        <bk-menu-item icon="archive">Archive</bk-menu-item>
        <bk-menu-divider></bk-menu-divider>
        <bk-menu-item icon="delete" tone="danger" @click=${async () => {
          if (await confirmDialog({ heading: `Delete “${p.name}”?`, message: "All artifacts and comments are removed. This cannot be undone.", confirmLabel: "Delete", danger: true }))
            toast("Project deleted", { tone: "danger", action: { label: "Undo", onClick: () => toast("Restored", { tone: "success" }) } });
        }}>Delete</bk-menu-item>
      </bk-menu>
    </bk-page-header>
    <bk-tabs value="files">
      <bk-tab value="files" icon="description" count="5">Files</bk-tab>
      <bk-tab value="people" icon="group" count="4">People</bk-tab>
      <bk-tab value="activity" icon="schedule">Activity</bk-tab>
      <bk-tab-panel value="files">
        <bk-card padding="sm"><bk-item-group divided label="Files">
          ${files.map((f, i) => html`<bk-item icon=${f.endsWith(".png") ? "image" : "description"}>${f}
            <span slot="end" class="demo-caption">${(i + 1) * 37} KB</span>
            <bk-tooltip slot="end" content="Download"><bk-icon-button icon="download" label="Download ${f}" size="sm"></bk-icon-button></bk-tooltip>
            <bk-tooltip slot="end" content="Delete"><bk-icon-button icon="delete" label="Delete ${f}" size="sm" variant="ghost" tone="danger"></bk-icon-button></bk-tooltip>
          </bk-item>`)}
        </bk-item-group></bk-card>
      </bk-tab-panel>
      <bk-tab-panel value="people">
        <bk-card padding="sm"><bk-item-group divided label="People">
          ${people.slice(0, 4).map((n, i) => html`<bk-item description="${n.split(" ")[0].toLowerCase()}@example.com">
            <bk-avatar slot="start" name=${n} status=${i === 0 ? "online" : nothing}></bk-avatar>${n}
            <bk-select slot="end" size="sm" value=${i === 0 ? "owner" : "viewer"} aria-label="Role of ${n}" class="demo-fw-3xs" ?disabled=${i === 0}>
              <option value="owner">Owner</option><option value="commenter">Commenter</option><option value="viewer">Viewer</option>
            </bk-select>
          </bk-item>`)}
        </bk-item-group></bk-card>
      </bk-tab-panel>
      <bk-tab-panel value="activity">${activityList()}</bk-tab-panel>
    </bk-tabs>
  </bk-stack>`;
};

/* ---------------------------------------------------------------- settings */

export const settingsPage = () => html`<bk-stack class="demo-w-2xl">
  <bk-page-header heading="Settings" description="Your profile, appearance and notifications."></bk-page-header>
  <bk-tabs value="profile" orientation="vertical" variant="pills">
    <bk-tab value="profile" icon="person">Profile</bk-tab>
    <bk-tab value="appearance" icon="contrast">Appearance</bk-tab>
    <bk-tab value="notifications" icon="notifications">Notifications</bk-tab>
    <bk-tab value="danger" icon="warning">Danger zone</bk-tab>
    <bk-tab-panel value="profile">
      <form @submit=${(e: SubmitEvent) => { e.preventDefault(); toast("Profile saved", { tone: "success" }); }}>
        <bk-card>
          <bk-cluster slot="header"><bk-avatar name="Alex Rivera" size="xl"></bk-avatar>
            <bk-stack><strong>Alex Rivera</strong><bk-button size="sm" icon="upload">Change picture</bk-button></bk-stack></bk-cluster>
          <bk-stack>
            <bk-grid min="220px">
              <bk-input name="first" label="First name" value="Alex" required></bk-input>
              <bk-input name="last" label="Last name" value="Kott" required></bk-input>
            </bk-grid>
            <bk-input name="email" type="email" label="Email" value="alex@example.com" required hint="Used for sign-in and notifications."></bk-input>
            <bk-input name="bio" label="Bio" multiline placeholder="A few words about you"></bk-input>
            <bk-date-picker name="birthday" label="Birthday" hint="Optional"></bk-date-picker>
          </bk-stack>
          <bk-cluster slot="footer"><bk-button type="reset" variant="ghost">Reset</bk-button><bk-button type="submit" variant="solid" tone="accent">Save</bk-button></bk-cluster>
        </bk-card>
      </form>
    </bk-tab-panel>
    <bk-tab-panel value="appearance">
      <bk-card>
        <bk-stack>
          <bk-stack><strong>Theme</strong><span class="demo-note">System follows your operating system.</span>
            ${themeSegmented({ labels: true })}</bk-stack>
          <bk-select label="Language" value="en" class="demo-w-xs" @change=${(e: Event) => (document.documentElement.lang = (e.target as HTMLSelectElement).value)}>
            <option value="en" data-icon="language">English</option><option value="de" data-icon="language">Deutsch</option>
          </bk-select>
          <bk-switch checked hint="Fewer animations and transitions.">Reduce motion</bk-switch>
          <bk-switch hint="Smaller paddings in lists and tables.">Compact mode</bk-switch>
        </bk-stack>
      </bk-card>
    </bk-tab-panel>
    <bk-tab-panel value="notifications">
      <bk-card>
        <bk-stack>
          <bk-checkbox checked hint="When someone comments on your artifacts.">Comments</bk-checkbox>
          <bk-checkbox checked hint="When you are added to a project.">Invitations</bk-checkbox>
          <bk-checkbox hint="A summary every Monday.">Weekly digest</bk-checkbox>
          <bk-segmented label="Delivery" value="email"><bk-segment value="email" icon="mail">Email</bk-segment><bk-segment value="app" icon="notifications">In app</bk-segment><bk-segment value="both">Both</bk-segment></bk-segmented>
        </bk-stack>
      </bk-card>
    </bk-tab-panel>
    <bk-tab-panel value="danger">
      <bk-alert tone="danger" heading="Delete account">This removes your account and all projects you own. It cannot be undone.
        <bk-button slot="actions" variant="solid" tone="danger" size="sm" @click=${() => confirmDialog({ heading: "Delete your account?", message: "Type-free confirmation for the demo.", confirmLabel: "Delete account", danger: true })}>Delete account</bk-button>
      </bk-alert>
    </bk-tab-panel>
  </bk-tabs>
</bk-stack>`;

/* ---------------------------------------------------------------- gallery */

export const galleryPage = () => html`<bk-stack>
  <bk-page-header heading="Gallery" description="Renders and moodboards from all projects.">
    <bk-button slot="actions" icon="upload" variant="solid" tone="accent">Upload</bk-button>
  </bk-page-header>
  <bk-lightbox filmstrip style="--bk-lightbox-thumb-size:200px">
    ${Array.from({ length: 12 }, (_, i) => html`<img src=${picture((i * 37) % 360, 480, 360)} data-full=${picture((i * 37) % 360, 1600, 1200, `Render ${i + 1}`)}
      alt="Render ${i + 1}" data-caption="Render ${i + 1} · ${projects[i % projects.length].name}" />`)}
  </bk-lightbox>
</bk-stack>`;

/* ---------------------------------------------------------------- sign in */

export const signInPage = () => html`<div class="demo-ex-signin">
  <bk-stack class="demo-fw-md">
    <bk-bar>
      <bk-cluster><span class="demo-ex-logo">b</span>
        <strong class="demo-large">bk2k</strong></bk-cluster>
      ${themeMenu({ slot: "end" })}
    </bk-bar>
    <bk-card variant="elevated" padding="lg">
      <form @submit=${(e: SubmitEvent) => { e.preventDefault(); toast("Magic link sent – check your inbox", { tone: "success" }); }}>
        <bk-stack>
          <bk-stack><strong class="demo-xlarge">Sign in</strong>
            <span class="demo-muted">We email you a link, no password needed.</span></bk-stack>
          <bk-input name="email" type="email" label="Email" icon="mail" required autocomplete="email" placeholder="you@example.com"></bk-input>
          <bk-checkbox name="remember" checked>Keep me signed in</bk-checkbox>
          <bk-button type="submit" variant="solid" tone="accent" block size="lg">Send magic link</bk-button>
        </bk-stack>
      </form>
    </bk-card>
    <span class="demo-note demo-center">No account? <a href="#" class="demo-link">Ask your admin for an invite</a></span>
  </bk-stack>
</div>`;
