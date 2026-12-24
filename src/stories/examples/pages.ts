import { html, nothing } from "lit";
import { themeSegmented } from "./theme-control.js";
import { toast } from "../../components/bk-toast-group.js";
import { confirmDialog } from "../../components/confirm.js";
import { activity, people, picture, projects } from "./data.js";
import "../../components/bk-alert.js";
import "../../components/bk-avatar.js";
import "../../components/bk-avatar-group.js";
import "../../components/bk-bar.js";
import "../../components/bk-brand.js";
import "../../components/bk-breadcrumbs.js";
import "../../components/bk-button.js";
import "../../components/bk-card.js";
import "../../components/bk-chart-bar.js";
import "../../components/bk-checkbox.js";
import "../../components/bk-chip.js";
import "../../components/bk-cluster.js";
import "../../components/bk-empty-state.js";
import "../../components/bk-fieldset.js";
import "../../components/bk-grid.js";
import "../../components/bk-icon.js";
import "../../components/bk-input-date.js";
import "../../components/bk-input-text.js";
import "../../components/bk-item.js";
import "../../components/bk-item-group.js";
import "../../components/bk-lightbox.js";
import "../../components/bk-link.js";
import "../../components/bk-menu.js";
import "../../components/bk-menu-divider.js";
import "../../components/bk-menu-item.js";
import "../../components/bk-meter.js";
import "../../components/bk-page-header.js";
import "../../components/bk-segmented.js";
import "../../components/bk-segmented-item.js";
import "../../components/bk-select.js";
import "../../components/bk-shell-centered.js";
import "../../components/bk-stack.js";
import "../../components/bk-stat.js";
import "../../components/bk-stat-group.js";
import "../../components/bk-switch.js";
import "../../components/bk-tabs.js";
import "../../components/bk-tabs-item.js";
import "../../components/bk-tabs-panel.js";
import "../../components/bk-text.js";
import "../../components/bk-timeline.js";
import "../../components/bk-timeline-item.js";
import "../../components/bk-tooltip.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../icons/set/add.js";
import "../../icons/set/archive.js";
import "../../icons/set/arrow-forward.js";
import "../../icons/set/contrast.js";
import "../../icons/set/copy.js";
import "../../icons/set/dashboard.js";
import "../../icons/set/delete.js";
import "../../icons/set/description.js";
import "../../icons/set/download.js";
import "../../icons/set/edit.js";
import "../../icons/set/folder.js";
import "../../icons/set/grid.js";
import "../../icons/set/group.js";
import "../../icons/set/image.js";
import "../../icons/set/info.js";
import "../../icons/set/language.js";
import "../../icons/set/link.js";
import "../../icons/set/lock.js";
import "../../icons/set/mail.js";
import "../../icons/set/menu.js";
import "../../icons/set/more-vert.js";
import "../../icons/set/notifications.js";
import "../../icons/set/person.js";
import "../../icons/set/schedule.js";
import "../../icons/set/search.js";
import "../../icons/set/upload.js";
import "../../icons/set/warning.js";
// end of icons

/* ---------------------------------------------------------------- dashboard */

const kpis = [
  { label: "Active projects", value: 24, delta: 3, note: "vs. last month" },
  { label: "Views this week", value: 8412, delta: 0.12, deltaFormat: '{"style":"percent"}', note: "vs. last week" },
  { label: "Open comments", value: 37, delta: -8, inverted: true, note: "vs. last week" },
  { label: "Storage used", value: 6.2, unit: "GB", note: "of 10 GB", meter: 62 },
] as { label: string; value: number; unit?: string; delta?: number; deltaFormat?: string; inverted?: boolean; note: string; meter?: number }[];

/** A KPI: bk-stat (content). The group divides the stats, one card (container) holds them all. */
const stat = (k: (typeof kpis)[number]) => html`<bk-stat label=${k.label} .value=${k.value} unit=${k.unit ?? nothing} .delta=${k.delta} variant="chip"
  delta-format=${k.deltaFormat ?? nothing} ?inverted=${!!k.inverted} delta-label=${k.delta !== undefined ? k.note : nothing}>
  ${k.meter !== undefined ? html`<bk-meter slot="chart" tone="accent" size="sm" value=${k.meter} max="100" aria-label=${k.label}>${k.note}</bk-meter>` : nothing}
</bk-stat>`;

const views = [["Mon", 980], ["Tue", 1240], ["Wed", 1130], ["Thu", 1420], ["Fri", 1610], ["Sat", 720], ["Sun", 1312]] as const;

/** Single-series bar chart from the library: tooltips, keyboard, table view included. */
const barChart = () => html`<bk-card>
  <bk-chart-bar heading="Views per day" description="This week" level="2" x="day"
    .data=${views.map(([day, v]) => ({ day, views: v }))} .series=${[{ key: "views", label: "Views" }]}></bk-chart-bar>
</bk-card>`;

const activityList = () => html`<bk-card heading="Recent activity" level="2">
  <bk-timeline label="Recent activity">
    ${activity.map((a) => html`<bk-timeline-item>
      <bk-avatar slot="marker" name=${a.who} size="xs" decorative></bk-avatar>
      <span slot="heading">${a.who} <bk-text variant="inherit" muted>${a.what}</bk-text> ${a.target}</span>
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
  <bk-card><bk-stat-group divided min="2xs">${kpis.map(stat)}</bk-stat-group></bk-card>
  <bk-grid ratio="3:2" min="lg">${barChart()}${activityList()}</bk-grid>
</bk-stack>`;

/* ---------------------------------------------------------------- projects list */

export const projectCard = (p: (typeof projects)[number]) => html`<bk-card href="#" padding="md" heading=${p.name} level="2" media-ratio="16/7">
  <img slot="media" src=${picture(p.hue, 640, 280)} alt="" />
  <bk-chip slot="actions" size="sm" tone=${p.tone} dot>${p.status}</bk-chip>
  <bk-text muted>${p.desc}</bk-text>
  <bk-bar slot="footer">
    <bk-avatar-group max="3">${people.slice(0, p.members).map((n) => html`<bk-avatar name=${n} size="sm"></bk-avatar>`)}</bk-avatar-group>
    <bk-text slot="end" variant="small" muted>${p.artifacts} artifacts · ${p.updated}</bk-text>
  </bk-bar>
</bk-card>`;

export const projectsPage = (empty = false) => html`<bk-stack>
  <bk-page-header heading="Projects" description="Everything your team is working on.">
    <bk-chip slot="badges" tone="neutral">${projects.length}</bk-chip>
    <bk-button slot="actions" variant="solid" tone="accent" icon="add" @click=${() => toast("Project created", { tone: "success" })}>New project</bk-button>
  </bk-page-header>
  <bk-bar>
    <bk-cluster>
      <bk-input-text type="search" clearable placeholder="Search projects…" aria-label="Search projects" class="studio-search"></bk-input-text>
      <bk-select aria-label="Status" value="all" class="studio-filter">
        <option value="all">All statuses</option><option value="published">Published</option><option value="draft">Draft</option><option value="review">In review</option>
      </bk-select>
    </bk-cluster>
    <bk-segmented slot="end" value="grid" aria-label="Layout" size="sm">
      <bk-segmented-item value="grid" icon="dashboard" label="Grid"></bk-segmented-item>
      <bk-segmented-item value="list" icon="menu" label="List"></bk-segmented-item>
    </bk-segmented>
  </bk-bar>
  ${empty
    ? html`<bk-empty-state icon="folder" heading="No projects yet" variant="dashed">Projects group your artifacts and decide who can see them.
        <bk-button slot="actions" variant="solid" tone="accent" icon="add">Create your first project</bk-button></bk-empty-state>`
    : html`<bk-grid min="md">${projects.map(projectCard)}</bk-grid>`}
</bk-stack>`;

/* ---------------------------------------------------------------- project detail */

const files = ["index.html", "concept.pdf", "moodboard.png", "tokens.css", "notes.md"];

export const projectDetailPage = (tab: "files" | "people" | "activity" = "files") => {
  const p = projects[0];
  return html`<bk-stack>
    <bk-breadcrumbs><a href="#">Projects</a><span>${p.name}</span></bk-breadcrumbs>
    <bk-page-header heading=${p.name} description=${p.desc}>
      <bk-chip slot="badges" tone="success" dot>Published</bk-chip>
      <bk-chip slot="badges" icon="lock">Private</bk-chip>
      <bk-cluster slot="meta" nowrap><bk-avatar name=${p.owner} size="xs" decorative></bk-avatar><bk-text variant="inherit" overflow="ellipsis">${p.owner}</bk-text></bk-cluster>
      <span slot="meta">Updated ${p.updated}</span>
      <bk-button slot="actions" icon="link" @click=${() => toast("Link copied")}>Share</bk-button>
      <bk-button slot="actions" variant="solid" tone="accent" icon="upload">Upload</bk-button>
      <bk-menu slot="actions">
        <bk-button slot="trigger" variant="outline" icon="more-vert" label="More actions"></bk-button>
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
    <bk-tabs value=${tab}>
      <bk-tabs-item value="files" icon="description" count=${files.length}>Files</bk-tabs-item>
      <bk-tabs-item value="people" icon="group" count=${p.members}>People</bk-tabs-item>
      <bk-tabs-item value="activity" icon="schedule">Activity</bk-tabs-item>
      <bk-tabs-panel value="files">
        <bk-item-group surface divided label="Files">
          ${files.map((f, i) => html`<bk-item icon=${f.endsWith(".png") ? "image" : "description"}>${f}
            <bk-text slot="end" variant="small" muted tabular>${(i + 1) * 37} KB</bk-text>
            <bk-tooltip slot="end" content="Download"><bk-button variant="ghost" icon="download" label="Download ${f}" size="sm"></bk-button></bk-tooltip>
            <bk-menu slot="end" placement="bottom-end">
              <bk-button slot="trigger" variant="ghost" icon="more-vert" label="More actions for ${f}" size="sm"></bk-button>
              <bk-menu-item icon="edit">Rename</bk-menu-item>
              <bk-menu-item icon="upload">Replace</bk-menu-item>
              <bk-menu-divider></bk-menu-divider>
              <bk-menu-item icon="delete" tone="danger" @click=${() => toast(`${f} deleted`, { tone: "danger" })}>Delete</bk-menu-item>
            </bk-menu>
          </bk-item>`)}
        </bk-item-group>
      </bk-tabs-panel>
      <bk-tabs-panel value="people">
        <bk-item-group surface divided label="People">
          ${people.slice(0, p.members).map((n, i) => html`<bk-item description="${n.split(" ")[0].toLowerCase()}@example.com">
            <bk-avatar slot="start" name=${n} status=${i === 0 ? "online" : nothing}></bk-avatar>${n}
            <bk-select slot="end" size="sm" value=${i === 0 ? "owner" : "viewer"} aria-label="Role of ${n}" class="studio-role" ?disabled=${i === 0}>
              <option value="owner">Owner</option><option value="commenter">Commenter</option><option value="viewer">Viewer</option>
            </bk-select>
          </bk-item>`)}
        </bk-item-group>
      </bk-tabs-panel>
      <bk-tabs-panel value="activity">${activityList()}</bk-tabs-panel>
    </bk-tabs>
  </bk-stack>`;
};

/* ---------------------------------------------------------------- settings */

export const settingsPage = () => html`<bk-stack>
  <bk-page-header heading="Settings" description="Your profile, appearance and notifications."></bk-page-header>
  <bk-tabs value="profile" orientation="auto" variant="pills">
    <bk-tabs-item value="profile" icon="person">Profile</bk-tabs-item>
    <bk-tabs-item value="appearance" icon="contrast">Appearance</bk-tabs-item>
    <bk-tabs-item value="notifications" icon="notifications">Notifications</bk-tabs-item>
    <bk-tabs-item value="danger" icon="warning">Danger zone</bk-tabs-item>
    <bk-tabs-panel value="profile">
      <form @submit=${(e: SubmitEvent) => { e.preventDefault(); toast("Profile saved", { tone: "success" }); }}>
        <bk-card heading="Profile" level="2" description="Your name and picture show on your comments and in projects.">
          <bk-stack>
            <bk-item description="JPG or PNG, at least 256 × 256 pixels.">
              <bk-avatar slot="start" name="Alex Rivera" size="lg" decorative></bk-avatar>Picture
              <bk-button slot="end" size="sm" icon="upload">Change picture</bk-button>
            </bk-item>
            <bk-grid>
              <bk-input-text name="first" label="First name" value="Alex" required></bk-input-text>
              <bk-input-text name="last" label="Last name" value="Rivera" required></bk-input-text>
            </bk-grid>
            <bk-input-text name="email" type="email" label="Email" value="alex@example.com" required hint="Used for sign-in and notifications."></bk-input-text>
            <bk-input-text name="bio" label="Bio" multiline placeholder="A few words about you"></bk-input-text>
            <bk-input-date class="studio-date" name="birthday" label="Birthday" hint="Optional"></bk-input-date>
          </bk-stack>
          <bk-button slot="footer" type="reset" variant="ghost">Reset</bk-button><bk-button slot="footer" type="submit" variant="solid" tone="accent">Save</bk-button>
        </bk-card>
      </form>
    </bk-tabs-panel>
    <bk-tabs-panel value="appearance">
      <bk-card heading="Appearance" level="2" description="The look of the app on this device.">
        <bk-stack>
          <bk-fieldset legend="Theme" hint="System follows your operating system.">${themeSegmented({ labels: true })}</bk-fieldset>
          <bk-select label="Language" value="en" class="studio-language" @change=${(e: Event) => (document.documentElement.lang = (e.target as HTMLSelectElement).value)}>
            <option value="en" data-icon="language">English</option><option value="de" data-icon="language">Deutsch</option>
          </bk-select>
          <bk-switch checked description="Fewer animations and transitions.">Reduce motion</bk-switch>
          <bk-switch description="Smaller paddings in lists and tables.">Compact mode</bk-switch>
        </bk-stack>
      </bk-card>
    </bk-tabs-panel>
    <bk-tabs-panel value="notifications">
      <bk-card heading="Notifications" level="2" description="Choose the messages that you get, and where you get them.">
        <bk-stack>
          <bk-checkbox checked description="When someone comments on your artifacts.">Comments</bk-checkbox>
          <bk-checkbox checked description="When you are added to a project.">Invitations</bk-checkbox>
          <bk-checkbox description="A summary every Monday.">Weekly digest</bk-checkbox>
          <bk-segmented label="Delivery" value="email"><bk-segmented-item value="email" icon="mail">Email</bk-segmented-item><bk-segmented-item value="app" icon="notifications">In app</bk-segmented-item><bk-segmented-item value="both">Both</bk-segmented-item></bk-segmented>
        </bk-stack>
      </bk-card>
    </bk-tabs-panel>
    <bk-tabs-panel value="danger">
      <bk-alert tone="danger" heading="Delete account">This removes your account and all projects you own. It cannot be undone.
        <bk-button slot="actions" variant="solid" tone="danger" size="sm" @click=${() => confirmDialog({ heading: "Delete your account?", message: "Type-free confirmation for the demo.", confirmLabel: "Delete account", danger: true })}>Delete account</bk-button>
      </bk-alert>
    </bk-tabs-panel>
  </bk-tabs>
</bk-stack>`;

/* ---------------------------------------------------------------- gallery */

export const galleryPage = () => html`<bk-stack>
  <bk-page-header heading="Gallery" description="Renders and moodboards from all projects.">
    <bk-button slot="actions" icon="upload" variant="solid" tone="accent">Upload</bk-button>
  </bk-page-header>
  <bk-lightbox filmstrip class="gallery-lightbox">
    ${Array.from({ length: 12 }, (_, i) => html`<img src=${picture((i * 37) % 360, 480, 360)} data-full=${picture((i * 37) % 360, 1600, 1200, `Render ${i + 1}`)}
      alt="Render ${i + 1}" data-caption="Render ${i + 1} · ${projects[i % projects.length].name}" />`)}
  </bk-lightbox>
</bk-stack>`;

/* ---------------------------------------------------------------- sign in */

export const signInPage = () => html`<bk-shell-centered class="studio">
  <bk-brand slot="header" href="#"><bk-icon slot="start" name="demo-studio-accent"></bk-icon>Studio</bk-brand>
  <bk-card variant="elevated" heading="Sign in" level="1" description="You get a link by email. You need no password." class="studio-sign-in">
    <form @submit=${(e: SubmitEvent) => { e.preventDefault(); toast("Magic link sent. Check your inbox.", { tone: "success" }); }}>
      <bk-stack>
        <bk-input-text name="email" type="email" label="Email" icon="mail" required autocomplete="email" placeholder="you@example.com"></bk-input-text>
        <bk-checkbox name="remember" checked>Keep me signed in</bk-checkbox>
        <bk-button type="submit" variant="solid" tone="accent" block size="lg">Send magic link</bk-button>
      </bk-stack>
    </form>
  </bk-card>
  <span slot="footer">No account? <bk-link href="#">Ask your admin for an invite</bk-link></span>
</bk-shell-centered>`;
