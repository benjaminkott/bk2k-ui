// A made-up server for the stories: it renders a film of scenes. As a real one, it answers only now and then, and not always with news.
import { trackProgress, type ProgressTracker } from "../progress.js";
import { photos } from "./photos.js";

export type DemoScene = { id: string; name: string; size: number; picture: string };

export const scenes: DemoScene[] = [
  { id: "harbour", name: "Harbour", size: 48, picture: photos.boats.src },
  { id: "tide", name: "Tidal pool", size: 90, picture: photos.pool.src },
  { id: "house", name: "House on the cliff", size: 150, picture: photos.coast.src },
  { id: "table", name: "Terrace table", size: 60, picture: photos.dining.src },
  { id: "dunes", name: "Dunes", size: 120, picture: photos.walk.src },
  { id: "cups", name: "Cups", size: 36, picture: photos.ceramics.src },
];

/** Runs the job while `host` is on the page. `tick` is the time between two answers, ms. */
export function renderFilm(host: Element, { fail = "", tick = 2000, start = {} as Record<string, number> } = {}): ProgressTracker {
  const film = trackProgress(scenes.map(({ id, size }) => ({ id, size })));
  film.report(start);
  let turn = 0, broken = false, shown = false;
  const timer = setInterval(() => {
    // The story puts the host on the page after this call. When it leaves the page, the job ends.
    if (!host.isConnected) { if (shown) clearInterval(timer); return; }
    shown = true;
    turn++;
    const next = film.parts.find((p) => p.state === "running") ?? film.parts.find((p) => p.state === "waiting");
    if (!next) return;
    // A scene starts without a number, and each fourth answer brings no news.
    if (next.state === "waiting") return film.setState(next.id, "running");
    if (turn % 4 === 0) return;
    if (next.id === fail && !broken && next.value > next.size / 3) { broken = true; return film.setState(next.id, "failed"); }
    film.report({ [next.id]: next.value + 7 + (turn % 3) * 5 });
  }, tick);
  return film;
}
