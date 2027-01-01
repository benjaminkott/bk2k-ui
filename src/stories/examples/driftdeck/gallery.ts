import { html, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { imageLevels } from "../../../components/bk-chart-levels.js";
import { noImageEdits, type BkImageEditor, type ImageEdits } from "../../../components/bk-image-editor.js";
import type { BkDialog } from "../../../components/bk-dialog.js";
import type { BkImageAreas, ImageArea } from "../../../components/bk-image-areas.js";
import type { BkImageCrops, ImageCropItem } from "../../../components/bk-image-crops.js";
import type { BkImageStrip, ImageStripItem } from "../../../components/bk-image-strip.js";
import type { BkImageTile } from "../../../components/bk-image-tile.js";
import type { BkInputSlider } from "../../../components/bk-input-slider.js";
import type { BkImageCompare } from "../../../components/bk-image-compare.js";
import type { BkImageViewer } from "../../../components/bk-image-viewer.js";
import type { BkSegmented } from "../../../components/bk-segmented.js";
import { confirmDialog } from "../../../components/confirm.js";
import { toast } from "../../../components/bk-toast-group.js";
import { renderImageEdits } from "../../../image-edits.js";
import { colourCard } from "../../colour-card.js";
import { sessions, type Picture, type Session } from "./sessions.js";
import "../../../components/bk-action-bar.js";
import "../../../components/bk-menu-context.js";
import "../../../components/bk-bar.js";
import "../../../components/bk-button.js";
import "../../../components/bk-button-value.js";
import "../../../components/bk-chart-levels.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-dialog.js";
import "../../../components/bk-facts-item.js";
import "../../../components/bk-facts.js";
import "../../../components/bk-empty-state.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-image-areas.js";
import "../../../components/bk-image-compare.js";
import "../../../components/bk-image-crops.js";
import "../../../components/bk-image-editor.js";
import "../../../components/bk-image-strip.js";
import "../../../components/bk-image-tile.js";
import "../../../components/bk-image-viewer.js";
import "../../../components/bk-menu.js";
import "../../../components/bk-menu-divider.js";
import "../../../components/bk-menu-item.js";
import "../../../components/bk-nav.js";
import "../../../components/bk-nav-divider.js";
import "../../../components/bk-nav-item.js";
import "../../../components/bk-input-slider.js";
import "../../../components/bk-pane.js";
import "../../../components/bk-panel.js";
import "../../../components/bk-picture.js";
import "../../../components/bk-segmented.js";
import "../../../components/bk-segmented-item.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-stage.js";
import "../../../components/bk-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/add.js";
import "../../../icons/set/block.js";
import "../../../icons/set/check.js";
import "../../../icons/set/compare.js";
import "../../../icons/set/copy.js";
import "../../../icons/set/crop.js";
import "../../../icons/set/delete.js";
import "../../../icons/set/done-all.js";
import "../../../icons/set/download.js";
import "../../../icons/set/edit.js";
import "../../../icons/set/fit-screen.js";
import "../../../icons/set/grid.js";
import "../../../icons/set/image.js";
import "../../../icons/set/more-vert.js";
import "../../../icons/set/palette.js";
import "../../../icons/set/photo-camera.js";
import "../../../icons/set/photo-library.js";
import "../../../icons/set/star.js";
import "../../../icons/set/star-fill.js";
import "../../../icons/set/swap-horiz.js";
import "../../../icons/set/tune.js";
import "../../../icons/set/undo.js";
import "../../../icons/set/warning.js";
import "../../../icons/set/zoom-in.js";
// end of icons

/** One thing to do with pictures. `off`: not with these. */
interface Deed { icon: string; label: string; run(): void; off?: boolean; danger?: boolean }
type Filter = "all" | "pick" | "check" | "video";
/** How the library shows the pictures: all of them, one, or two beside each other. */
export type Mode = "grid" | "view" | "compare";
/** What the gallery needs from the app. */
interface App { paint(): void; /** The window is higher than wide: what is beside each other goes one above the other. */ tall(): boolean; open(page: "camera" | "library" | "develop"): void; use(picture: Picture): void }

const TRASH = "trash";
const FILTERS: [Filter, string][] = [["all", "All"], ["pick", "Picks"], ["check", "To check"], ["video", "Videos"]];
/** The light is too far from the reference, and the user did not correct it yet. */
const off = (p: Picture) => Math.abs(p.light ?? 0) > 0.5 && !p.edits && p.flag !== "reject";
const fits: Record<Filter, (p: Picture) => boolean> = { all: () => true, pick: (p) => p.flag === "pick", check: off, video: (p) => !!p.length };
const far = (p: Picture) => `${Math.abs(p.light!).toFixed(1)} EV ${p.light! < 0 ? "dark" : "bright"}`;
const count = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;
const load = async (src: string) => { const image = Object.assign(new Image(), { src }); await image.decode(); return image; };
const address = async (canvas: HTMLCanvasElement) => URL.createObjectURL((await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.9)))!);

/** The formats that one picture goes out in. Without a place each one is as large as the picture lets it. */
const FORMATS: ImageCropItem[] = [{ id: "page", label: "4:3", ratio: "4/3" }, { id: "post", label: "4:5", ratio: "4/5" }, { id: "detail", label: "Detail", x: 0.3, y: 0.45, width: 0.42, height: 0.42 }];
/** The four corners of the colour card, as a first guess. */
const CARD: ImageArea[] = [{ id: "card", label: "", points: [{ x: 0.25, y: 0.22, label: "Top left" }, { x: 0.78, y: 0.24, label: "Top right" }, { x: 0.76, y: 0.8, label: "Bottom right" }, { x: 0.24, y: 0.72, label: "Bottom left" }] }];
const openDialog = (e: Event, name: string) => (e.currentTarget as Element).closest("bk-pane")!.querySelector<BkDialog>(`bk-dialog[data-dialog="${name}"]`)!.show();
const closeDialog = (e: Event) => (e.currentTarget as Element).closest<BkDialog>("bk-dialog")!.close();

/** The pictures of the app: the library of the sessions, and the view that goes through them, compares and develops them. */
export class Gallery {
  private sessions: Session[] = sessions();
  /** The session that shows, or the trash. */
  private place = this.sessions[0].id;
  private filter: Filter = "all";
  /** The number of pictures beside each other in a wide window. */
  private columns = 4;
  private selected = new Set<string>();
  /** The picture in Develop, and the one that it is compared with. */
  private current = "";
  private pinned = "";
  private mode: Mode = "grid";
  /** The user looks at a detail of the picture. */
  private zoomed = false;
  /** Copied settings. */
  private copied: ImageEdits | undefined;
  /** The crops of each picture that the user changed. */
  private formats = new Map<string, ImageCropItem[]>();
  private card = CARD;

  constructor(private app: App, mode?: Mode) {
    this.show(this.sessions[0].pictures[2].id);
    if (mode) this.go(mode);
  }

  // The pictures -----------------------------------------------------------------------------------------------------

  private get session(): Session {
    const trash = { id: TRASH, name: "Deleted pictures", when: "", pictures: this.sessions.flatMap((s) => s.pictures).filter((p) => p.trash) };
    return this.sessions.find((s) => s.id === this.place) ?? trash;
  }
  private get inPlace() { return this.session.pictures.filter((p) => !!p.trash === (this.place === TRASH)); }
  private get visible() { return this.inPlace.filter(fits[this.filter]); }
  private find(id: string) { return this.sessions.flatMap((s) => s.pictures).find((p) => p.id === id); }

  /** The camera took a picture: it is the newest one of the session of today. */
  add(subject: string, src: string, values: Picture["settings"], light?: number) {
    const today = this.sessions[0].pictures, id = String(Number(today.at(-1)!.id) + 1).padStart(4, "0");
    const time = new Date().toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit", hour12: false });
    today.push({ id, subject, alt: subject, photo: src, time, settings: values, light });
  }

  private asked = new Set<string>();
  /** Makes the small picture of a shot that the demo draws from a photo. An app has these files from its camera. */
  private async small(p: Picture) {
    if (!p.take || p.small || this.asked.has(p.id)) return;
    this.asked.add(p.id);
    p.small = await address(renderImageEdits(await load(p.photo), p.take, { width: 480 }));
    this.app.paint();
  }

  /** Makes the large picture, the one with the edits, and its levels. */
  private async large(p: Picture) {
    const edits = p.edits;
    p.full ??= p.take ? await address(renderImageEdits(await load(p.photo), p.take)) : p.photo;
    const image = await load(p.full), small = renderImageEdits(image, edits ?? {}, { width: 480 });
    p.levels = imageLevels(small.getContext("2d")!.getImageData(0, 0, small.width, small.height));
    const [shown, tile] = edits ? [await address(renderImageEdits(image, edits)), await address(small)] : [p.full, p.small];
    // The user changed the picture again in the meantime: the next result counts.
    if (p.edits !== edits) return;
    Object.assign(p, { shown, small: tile });
    this.app.paint();
  }

  private edit(p: Picture, edits: ImageEdits | undefined) {
    p.edits = edits;
    if (!edits) this.asked.delete(p.id);
    if (!edits) p.small = undefined;
    void this.large(p);
    this.app.paint();
  }

  // What the user does -----------------------------------------------------------------------------------------------

  private visit(place: string) {
    this.place = place;
    this.filter = "all";
    this.mode = "grid";
    this.selected.clear();
    this.app.open("library");
  }

  private show(id: string) {
    this.current = id;
    if (this.mode !== "compare") this.zoomed = false;
    const p = this.find(id);
    if (p && !p.shown) void this.large(p);
  }

  /** The pictures that Develop can correct: it has no tools for a video. */
  private get photos() { return this.visible.filter((p) => !p.length); }

  /** Opens Develop with the picture that showed last. */
  enter() {
    if (this.place === TRASH) this.place = this.sessions[0].id;
    if (!this.photos.length) this.filter = "all";
    const list = this.photos, p = list.find((v) => v.id === this.current) ?? list[0];
    if (p) this.show(p.id);
    this.pinned = "";
    if (this.mode === "compare") this.mode = "view";
  }

  private go(mode: Mode) {
    const list = this.visible;
    if (mode !== "grid" && !list.some((p) => p.id === this.current) && list.length) this.show(list[0].id);
    this.mode = mode;
    this.zoomed = false;
    this.selected.clear();
    if (mode === "compare") {
      // The picture that shows stays; the next one comes beside it.
      const now = list.findIndex((p) => p.id === this.current);
      this.pinned = this.current;
      const next = list[now + 1] ?? list[now - 1];
      if (next) this.show(next.id);
    } else this.pinned = "";
    this.app.paint();
  }

  private compare(a: string, b: string) {
    this.selected.clear();
    this.mode = "compare";
    this.pinned = a;
    void this.large(this.find(a)!);
    this.show(b);
    this.app.paint();
  }

  private step(by: number, list = this.visible) {
    const now = list.findIndex((p) => p.id === this.current);
    this.show(list[Math.min(list.length - 1, Math.max(0, now + by))].id);
  }

  /** A key of the library or of Develop, from any place of the page. */
  key(key: "next" | "previous" | "pick" | "reject" | "compare", develop = false) {
    const chosen = this.inPlace.filter((p) => this.selected.has(p.id)), p = this.find(this.current);
    if (!develop && this.mode === "grid") {
      if (key === "compare" && chosen.length === 2) this.compare(chosen[0].id, chosen[1].id);
      else if ((key === "pick" || key === "reject") && chosen.length) this.flag(chosen, key);
      else return false;
      return true;
    }
    if (!p || (develop && key === "compare")) return false;
    if (key === "compare") this.go(this.mode === "compare" ? "view" : "compare");
    else if (key === "pick" || key === "reject") { if (chosen.length) this.flag(chosen, key); else this.decide(p, key, develop); }
    else this.step(key === "next" ? 1 : -1, develop ? this.photos : undefined);
    this.app.paint();
    return true;
  }

  private flag(list: Picture[], flag: Picture["flag"]) {
    const has = list.every((p) => p.flag === flag);
    for (const p of list) p.flag = has ? undefined : flag;
    this.app.paint();
  }

  /** The user decides about the large picture: the next one comes. In a comparison both stay. */
  private decide(p: Picture, flag: Picture["flag"], stay = false) {
    this.flag([p], flag);
    if (p.flag && !stay && this.mode === "view") this.step(1);
    this.app.paint();
  }

  private trash(list: Picture[], trash: boolean) {
    // The large picture goes too: the nearest one that stays comes in its place.
    const row = this.mode === "grid" ? this.photos : this.visible, at = row.findIndex((p) => p.id === this.current), stays = (p: Picture) => !list.includes(p);
    const next = row.slice(at).find(stays) ?? row.slice(0, Math.max(0, at)).findLast(stays);
    if (at >= 0 && !stays(row[at]) && next) this.show(next.id);
    for (const p of list) p.trash = trash;
    this.selected.clear();
    this.app.paint();
    if (trash) toast(`${count(list.length, "picture")} deleted`, { action: { label: "Undo", onClick: () => this.trash(list, false) } });
  }

  private async remove(list: Picture[]) {
    if (!(await confirmDialog({ heading: `Delete ${count(list.length, "picture")} for good?`, message: "You cannot undo this.", confirmLabel: "Delete", danger: true }))) return;
    for (const s of this.sessions) s.pictures = s.pictures.filter((p) => !list.includes(p));
    this.selected.clear();
    this.app.paint();
  }

  // The library ------------------------------------------------------------------------------------------------------

  /** All pictures of the session show: the sessions are beside them. */
  get all() { return this.mode === "grid"; }

  /** The sessions stand in the panel beside the page; on a phone they are in a drawer. */
  panel(): TemplateResult {
    /** The first pick of a session stands for it. */
    const cover = (s: Session) => {
      const own = s.pictures.filter((p) => !p.trash), p = own.find((v) => v.flag === "pick") ?? own[0];
      if (p) void this.small(p);
      return html`<bk-picture slot="start" class="cover" ratio="1" src=${p ? p.small ?? p.photo : nothing} alt=""></bk-picture>`;
    };
    const go = (id: string) => (e: Event) => { e.preventDefault(); this.visit(id); }, lost = this.sessions.flatMap((s) => s.pictures).filter((p) => p.trash).length;
    return html`<bk-panel slot="nav-panel" heading="Sessions"><bk-button slot="actions" variant="ghost" size="sm" icon="add" label="New session" @click=${() => this.app.open("camera")}></bk-button>
      <bk-nav label="Sessions">
        ${this.sessions.map((s) => html`<bk-nav-item href="#" description=${s.when} count=${s.pictures.filter((p) => !p.trash).length} ?current=${this.place === s.id} @click=${go(s.id)}>${cover(s)}${s.name}</bk-nav-item>`)}
        ${lost || this.place === TRASH ? html`<bk-nav-divider></bk-nav-divider>
          <bk-nav-item href="#" icon="delete" count=${lost || nothing} ?current=${this.place === TRASH} @click=${go(TRASH)}>Deleted pictures</bk-nav-item>` : nothing}
      </bk-nav></bk-panel>`;
  }

  private tile(p: Picture) {
    void this.small(p);
    return html`<bk-image-tile ratio="3/2" clickable selectable label=${`${p.subject} ${p.id}`} class=${p.flag === "reject" ? "rejected" : ""} src=${p.small ?? p.photo} alt=${p.alt}
      ?selecting=${this.selected.size > 0} .selected=${this.selected.has(p.id)}
      @change=${(e: Event) => { if ((e.target as BkImageTile).selected) this.selected.add(p.id); else this.selected.delete(p.id); this.app.paint(); }}
      @open=${() => { this.show(p.id); this.go("view"); }}>
      ${p.flag ? html`<bk-icon slot="end" name=${p.flag === "pick" ? "star-fill" : "block"} label=${p.flag === "pick" ? "Pick" : "Rejected"}></bk-icon>` : nothing}
      ${off(p) ? html`<bk-chip slot="bottom-start" variant="media" size="sm" dot tone="warning">${far(p)}</bk-chip>` : nothing}
      ${p.length ? html`<span slot="bottom-end">${p.length}</span>` : p.edits ? html`<bk-icon slot="bottom-end" name="tune" label="Edited"></bk-icon>` : nothing}
      <bk-bar slot="caption"><bk-text variant="small">${p.subject}</bk-text><bk-text slot="end" variant="small" muted>${p.id}</bk-text></bk-bar>
    </bk-image-tile>`;
  }

  /** What the user can do with one or more pictures: the same in the bar of the grid, the bar of the strip and the menu of the strip. */
  private deeds(list: Picture[], from?: Picture): Deed[] {
    if (this.place === TRASH) return [{ icon: "undo", label: "Restore", run: () => this.trash(list, false) }, { icon: "delete", label: "Delete for good", run: () => void this.remove(list), danger: true }];
    const others = list.filter((p) => p !== from && !p.length);
    return [
      ...(from ? [{ icon: "tune", label: `Use settings of ${from.id}`, off: !from.edits || !others.length, run: () => this.match(from, others) }] : []),
      { icon: "star", label: "Pick", run: () => this.flag(list, "pick") }, { icon: "block", label: "Reject", run: () => this.flag(list, "reject") },
      { icon: "compare", label: "Compare", off: list.length !== 2, run: () => { this.app.open("library"); this.compare(list[0].id, list[1].id); } },
      { icon: "download", label: "Download", run: () => { this.selected.clear(); this.app.paint(); toast(`${count(list.length, "picture")} saved`, { tone: "success" }); } },
      { icon: "delete", label: "Delete", run: () => this.trash(list, true), danger: true },
    ];
  }
  /** The light and the colour of one picture for others. */
  private match(from: Picture, list: Picture[]) {
    this.copied = from.edits;
    for (const p of list) this.edit(p, this.taken(p));
    toast(`${count(list.length, "picture")} changed`, { tone: "success" });
  }
  private bar(list: Picture[], sticky: boolean, from?: Picture) {
    return html`<bk-action-bar ?sticky=${sticky} count=${list.length} @close=${() => { this.selected.clear(); this.app.paint(); }}>
      ${this.deeds(list, from).map((d) => html`<bk-button size="sm" variant="ghost" collapse icon=${d.icon} ?disabled=${d.off ?? false} @click=${d.run}>${d.label}</bk-button>`)}</bk-action-bar>`;
  }

  /** One row over the pictures, the same for the grid, one picture and the comparison. */
  private head(list: Picture[]) {
    const { session, mode } = this, trash = this.place === TRASH, p = this.find(this.current), all = this.inPlace;
    const zoom = (e: Event) => {
      const page = (e.currentTarget as Element).closest(".develop")!, viewer = page.querySelector<BkImageViewer>("bk-image-viewer"), pair = page.querySelector<BkImageCompare>("bk-image-compare");
      this.zoomed = !this.zoomed;
      if (viewer) { if (this.zoomed) viewer.view = { zoom: 3, x: 0.5, y: 0.5 }; else viewer.resetZoom(); }
      if (pair) { if (this.zoomed) pair.view = { zoom: 3, x: 0.5, y: 0.5 }; else pair.resetZoom(); }
      this.app.paint();
    };
    return html`<div class="head">
      <div class="name">${mode === "grid"
        ? html`<bk-button variant="ghost" size="sm" data-nav-panel-toggle></bk-button><bk-text variant="h4" level="1">${session.name}</bk-text>`
        : html`<bk-text variant="h4" level="1">${mode === "compare" ? "Compare" : p?.subject}</bk-text> <bk-text variant="small" muted>${mode === "compare" ? p?.subject : `${p?.id} · ${list.indexOf(p!) + 1} of ${list.length}`}</bk-text>`}</div>
      ${mode === "grid" && !trash ? html`<bk-segmented class="filter" aria-label="Show" size="sm" .value=${this.filter} @change=${(e: Event) => { this.filter = (e.target as BkSegmented).value as Filter; this.selected.clear(); this.app.paint(); }}>
        ${FILTERS.map(([key, label]) => html`<bk-segmented-item value=${key} count=${key === "all" ? nothing : all.filter(fits[key]).length}>${label}</bk-segmented-item>`)}</bk-segmented>` : nothing}
      <div class="tools">${mode === "grid"
          ? html`<bk-input-slider class="size" size="sm" aria-label="Size of the pictures" min="3" max="8" step="1" .value=${11 - this.columns} @input=${(e: Event) => { this.columns = 11 - (e.target as BkInputSlider).value; this.app.paint(); }}></bk-input-slider>`
          : html`<bk-button variant="ghost" size="sm" icon=${this.zoomed ? "fit-screen" : "zoom-in"} label=${this.zoomed ? "Whole picture" : "See the details"} @click=${zoom}></bk-button>`}
        ${trash ? nothing : html`<bk-segmented aria-label="View" size="sm" .value=${mode} @change=${(e: Event) => this.go((e.target as BkSegmented).value as Mode)}>
          <bk-segmented-item value="grid" icon="grid" label="All pictures"></bk-segmented-item><bk-segmented-item value="view" icon="image" label="One picture" ?disabled=${!list.length}></bk-segmented-item><bk-segmented-item value="compare" icon="compare" label="Two pictures" ?disabled=${list.length < 2}></bk-segmented-item></bk-segmented>`}</div>
    </div>`;
  }

  libraryPage(): TemplateResult {
    const list = this.visible, p = this.find(this.current), trash = this.place === TRASH;
    if (this.mode !== "grid" && p) return html`<bk-pane class="camera-page" label="Library"><div class="develop" data-bk-scope>
      ${this.head(list)}<div class="picture ${this.mode}">${this.mode === "view" ? this.one(p, list) : this.two(p)}</div>${this.strip(list)}</div></bk-pane>`;
    return html`<bk-pane class="camera-page" label="Library"><div class="develop" data-bk-scope>${this.head(list)}
      <div class="sheet">${list.length ? html`<bk-grid cols=${this.columns}>${repeat(list, (v) => v.id, (v) => this.tile(v))}</bk-grid>${this.bar(this.inPlace.filter((p) => this.selected.has(p.id)), true)}`
        : html`<bk-empty-state icon=${trash ? "delete" : "photo-library"} heading=${trash ? "No deleted pictures" : "No pictures here"}>${trash ? "You restored or removed all of them." : "No picture of this session fits the filter."}
          ${trash ? nothing : html`<bk-button slot="actions" @click=${() => { this.filter = "all"; this.app.paint(); }}>Show all</bk-button>`}</bk-empty-state>`}</div></div></bk-pane>`;
  }

  private flags(p: Picture, named = false) {
    const button = (key: "pick" | "reject", icon: string, label: string) => html`<bk-button variant="ghost" icon=${icon} label=${named ? nothing : `${label} ${p.id}`} .pressed=${p.flag === key} @click=${() => this.decide(p, key)}>${named ? label : nothing}</bk-button>`;
    return html`${button("reject", "block", "Reject")}${button("pick", p.flag === "pick" ? "star-fill" : "star", "Pick")}`;
  }
  private line(p: Picture, other?: Picture) {
    const { shutter, aperture, iso } = p.settings, from = other?.settings;
    const part = (text: string, same: boolean) => html`<span class=${same ? "" : "differs"}>${text}</span>`;
    return html`<bk-text variant="small" muted class="line">${part(shutter, !from || from.shutter === shutter)} · ${part(aperture, !from || from.aperture === aperture)} · ${part(`ISO ${iso}`, !from || from.iso === iso)}</bk-text>`;
  }
  private light(p: Picture) {
    return p.light === undefined ? nothing : html`<bk-chip size="sm" dot tone=${off(p) ? "warning" : "success"}>${off(p) ? far(p) : "Matches the reference"}</bk-chip>`;
  }

  /** One picture, its decision under it, and beside it what the camera did and what the check says. */
  private one(p: Picture, list: Picture[]) {
    const src = p.shown ?? p.small ?? p.photo, at = list.indexOf(p), value = (label: string, text: string) => html`<bk-button-value readonly label=${label} value=${text}></bk-button-value>`;
    return html`<bk-image-viewer immersive pageable ?first=${!at} ?last=${at === list.length - 1} .items=${[{ src: p.small ?? p.photo, full: src, alt: p.alt }]}
        @viewchange=${(e: CustomEvent<{ zoom: number }>) => { const zoomed = e.detail.zoom > 1.01; if (zoomed !== this.zoomed) { this.zoomed = zoomed; this.app.paint(); } }}
        @page=${(e: CustomEvent<{ direction: string }>) => this.key(e.detail.direction === "next" ? "next" : "previous")}></bk-image-viewer>
      <aside class="details"><bk-chart-levels .levels=${p.levels}></bk-chart-levels>
        <div class="three">${value("Shutter", p.settings.shutter)}${value("Aperture", p.settings.aperture)}${value("ISO", p.settings.iso)}</div>
        <bk-facts min="2xs"><bk-facts-item label="Taken">${this.session.when}, ${p.time}</bk-facts-item><bk-facts-item label="Lens">50 mm</bk-facts-item><bk-facts-item label="White balance">5200 K</bk-facts-item><bk-facts-item label="File">${p.length ? "MP4, 4K 25" : "RAW, 1,536 × 1,024"}</bk-facts-item></bk-facts>
        <div>${this.light(p)}</div>
        <bk-button full icon="photo-camera" @click=${() => this.app.use(p)}>Use these settings</bk-button></aside>
      <div class="decide"><span class="side">${this.line(p)}</span>${this.flags(p, true)}<span class="side"><bk-button variant="ghost" icon="tune" ?disabled=${!!p.length} @click=${() => this.app.open("develop")}>Develop</bk-button></span></div>`;
  }

  /** Two pictures with one zoom. The first one stays; the strip and the arrow keys change the second one. */
  private two(p: Picture) {
    const src = (v: Picture) => v.shown ?? v.small ?? v.photo, best = this.find(this.pinned) ?? p;
    const about = (v: Picture, role: string, other: Picture) => html`<div class="about"><span class="who"><bk-text strong>${role}</bk-text> <bk-text variant="small" muted>${v.id}</bk-text></span>${this.line(v, other)}
      <span class="flags">${v === p && p !== best ? html`<bk-button class="swap" variant="ghost" size="sm" icon="swap-horiz" label="Make it the best one" @click=${() => { this.pinned = p.id; this.show(best.id); this.app.paint(); }}></bk-button>` : nothing}${this.flags(v)}</span></div>`;
    return html`<div class="pair"><bk-image-compare variant=${this.app.tall() ? "stacked" : "side"} shaped zoomable immersive label="Two pictures" before-src=${src(best)} before-alt=${best.alt} before-label="Best"
        after-src=${src(p)} after-alt=${p.alt} after-label="Candidate" @viewchange=${(e: CustomEvent<{ zoom: number }>) => { const zoomed = e.detail.zoom > 1.01; if (zoomed !== this.zoomed) { this.zoomed = zoomed; this.app.paint(); } }}></bk-image-compare></div>
      <div class="abouts">${about(best, "Best", p)}${about(p, "Candidate", best)}</div>`;
  }

  // Develop ----------------------------------------------------------------------------------------------------------

  private strip(list: Picture[]) {
    for (const p of list) void this.small(p);
    const items = list.map((p): ImageStripItem => ({
      value: p.id, src: p.small ?? p.photo, alt: `${p.subject} ${p.id}`, muted: p.flag === "reject",
      marks: [...(p.length ? [{ text: p.length, label: `Video ${p.length}` }] : []), ...(off(p) ? [{ icon: "warning", label: far(p) }] : []), ...(p.edits ? [{ icon: "tune", label: "Edited" }] : []),
        ...(p.flag ? [{ icon: p.flag === "pick" ? "star-fill" : "block", label: p.flag === "pick" ? "Pick" : "Rejected" }] : [])],
    }));
    const chosen = list.filter((p) => this.selected.has(p.id)), now = this.find(this.current), target = chosen.length ? chosen : now ? [now] : [];
    return html`<div class="strip"><bk-menu-context label="Pictures"><bk-image-strip slot="target" selectable label="Pictures of the session" .items=${items} .value=${this.current} .pinned=${this.pinned} .selected=${chosen.map((p) => p.id)} @change=${(e: Event) => {
        const { value, selected } = e.target as BkImageStrip;
        this.selected = new Set(selected);
        if (value !== this.current) this.show(value);
        this.app.paint();
      }}></bk-image-strip>
      ${chosen.length ? nothing : html`<bk-menu-item icon="done-all" @click=${() => { if (now) this.selected.add(now.id); this.app.paint(); }}>Select</bk-menu-item><bk-menu-divider></bk-menu-divider>`}
      ${this.deeds(target, chosen.length ? now : undefined).map((d) => html`<bk-menu-item icon=${d.icon} tone=${d.danger ? "danger" : "neutral"} ?disabled=${d.off ?? false} @click=${d.run}>${d.label}</bk-menu-item>`)}</bk-menu-context>
      ${this.bar(chosen, false, now)}</div>`;
  }

  private editor(p: Picture) {
    return html`<bk-image-editor levels tools="adjust crop filters" tool="adjust" label=${`Edit ${p.subject} ${p.id}`} src=${p.full ?? nothing} .edits=${p.edits ?? noImageEdits}
      @change=${(e: CustomEvent<ImageEdits>) => { if (e.target === e.currentTarget) this.edit(p, { ...(e.currentTarget as BkImageEditor).edits }); }}>
      <span slot="start" class="name"><bk-text strong>${p.subject}</bk-text> <bk-text variant="small" muted>${p.id}</bk-text></span>
      <bk-menu slot="actions" label="Settings" placement="bottom-end"><bk-button slot="trigger" variant="ghost" icon="more-vert" label="Settings of the picture"></bk-button>
        <bk-menu-item icon="copy" ?disabled=${!p.edits} @click=${() => { this.copied = p.edits; this.app.paint(); }}>Copy settings</bk-menu-item>
        <bk-menu-item icon="edit" ?disabled=${!this.copied} @click=${() => this.edit(p, this.taken(p))}>Paste settings</bk-menu-item>
        <bk-menu-item icon="photo-library" ?disabled=${!p.edits} @click=${() => { const own = this.visible.filter((v) => v !== p && v.subject === p.subject && !v.length); this.copied = p.edits; for (const v of own) this.edit(v, this.taken(v)); this.app.paint(); }}>Use for all of ${p.subject}</bk-menu-item>
        <bk-menu-divider></bk-menu-divider>
        <bk-menu-item icon="crop" @click=${(e: Event) => openDialog(e, "formats")}>Export formats…</bk-menu-item>
        <bk-menu-item icon="palette" @click=${(e: Event) => openDialog(e, "card")}>Read a colour card…</bk-menu-item></bk-menu>
    </bk-image-editor>`;
  }
  /** The copied light and colour; the picture keeps its own crop. */
  private taken(p: Picture): ImageEdits {
    const { crop, ratio, rotate, flipX, flipY, angle, focus, viewports } = p.edits ?? noImageEdits;
    return { ...this.copied!, crop, ratio, rotate, flipX, flipY, angle, focus, viewports };
  }

  /** Several crops of one picture, and the corners of a colour card: each one is a layer over its picture. */
  private dialogs(p: Picture) {
    const crops = this.formats.get(p.id) ?? FORMATS;
    return html`<bk-dialog data-dialog="formats" size="lg" heading="Export formats" description="Press a name to choose a crop. Drag it, or drag a corner.">
        <bk-stage ratio="3/2"><img src=${p.full ?? p.photo} alt=${p.alt}><bk-image-crops slot="overlay" .crops=${crops} value="page"
          @change=${(e: Event) => { this.formats.set(p.id, (e.target as BkImageCrops).crops); }}></bk-image-crops></bk-stage>
        <bk-button slot="footer" variant="ghost" @click=${(e: Event) => { const el = (e.currentTarget as Element).closest("bk-dialog")!.querySelector("bk-image-crops")!; this.formats.delete(p.id); el.crops = FORMATS; }}>Reset</bk-button>
        <bk-button slot="footer" variant="solid" @click=${(e: Event) => { closeDialog(e); toast(`${count(crops.length, "picture")} exported`, { tone: "success" }); }}>Export ${count(crops.length, "picture")}</bk-button>
      </bk-dialog>
      <bk-dialog data-dialog="card" size="lg" heading="Read a colour card" description="Put the points on the corners of the card. The arrow keys move a point in small steps.">
        <bk-stage ratio="3/2"><img src=${colourCard} alt="A colour card on a grey table"><bk-image-areas slot="overlay" fixed value="card" label="Corners of the colour card" .areas=${this.card}
          @change=${(e: Event) => { this.card = (e.target as BkImageAreas).areas; }}></bk-image-areas></bk-stage>
        <bk-button slot="footer" variant="ghost" @click=${closeDialog}>Cancel</bk-button>
        <bk-button slot="footer" variant="solid" @click=${(e: Event) => { closeDialog(e); toast("The colours of the session follow the card", { tone: "success" }); }}>Use these colours</bk-button>
      </bk-dialog>`;
  }

  developPage(): TemplateResult {
    const list = this.photos, p = this.find(this.current);
    if (!p || !list.length) return html`<bk-pane label="Develop"><bk-empty-state icon="photo-library" heading="No pictures yet">Take a picture first.<bk-button slot="actions" variant="solid" @click=${() => this.app.open("camera")}>Shoot</bk-button></bk-empty-state></bk-pane>`;
    return html`<bk-pane class="camera-page" label="Develop"><div class="develop edit" data-bk-scope>${this.editor(p)}${this.strip(list)}</div>${this.dialogs(p)}</bk-pane>`;
  }
}
