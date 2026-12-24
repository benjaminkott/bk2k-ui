// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../icons/set/check-circle.js";
import "../../icons/set/notifications.js";
import "../../icons/set/person.js";
import "../../icons/set/upload.js";
// end of icons
// Sample data for the example apps. Images are generated SVGs so stories need no network.
export const people = ["Ada Lindholm", "Grace Holt", "Alan Tran", "Margaret Hale", "Barbara Lang", "Ken Takeda", "Radia Patel"];

export const projects = [
  { id: "design-review", name: "Design review", desc: "Concept for the shared component library.", status: "published", tone: "success", owner: "Ada Lindholm", updated: "2 hours ago", artifacts: 5, members: 4, hue: 264 },
  { id: "q3-report", name: "Q3 report", desc: "Numbers and narrative for the board meeting.", status: "draft", tone: "neutral", owner: "Grace Holt", updated: "yesterday", artifacts: 12, members: 3, hue: 150 },
  { id: "onboarding", name: "Onboarding guide", desc: "First steps for new team members.", status: "review", tone: "warning", owner: "Alan Tran", updated: "3 days ago", artifacts: 8, members: 6, hue: 30 },
  { id: "brand", name: "Brand refresh", desc: "Logo, colours and type for the relaunch.", status: "published", tone: "success", owner: "Margaret Hale", updated: "last week", artifacts: 21, members: 5, hue: 320 },
  { id: "api-docs", name: "API documentation", desc: "Reference and guides for the public API.", status: "archived", tone: "neutral", owner: "Barbara Lang", updated: "last month", artifacts: 34, members: 2, hue: 200 },
  { id: "research", name: "User research", desc: "Interview notes and synthesis, round 2.", status: "review", tone: "warning", owner: "Radia Patel", updated: "4 days ago", artifacts: 9, members: 3, hue: 80 },
] as const;

export const activity = [
  { who: "Grace Holt", what: "commented on", target: "Q3 report", when: "5 min ago", icon: "notifications" },
  { who: "Ada Lindholm", what: "published", target: "Design review", when: "2 hours ago", icon: "check-circle" },
  { who: "Alan Tran", what: "uploaded 3 files to", target: "Onboarding guide", when: "yesterday", icon: "upload" },
  { who: "Margaret Hale", what: "invited Ken Takeda to", target: "Brand refresh", when: "2 days ago", icon: "person" },
];

/** A soft gradient picture as data URI, seeded by hue. */
export function picture(hue: number, w = 640, h = 400, label = "") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="hsl(${hue} 70% 62%)"/><stop offset="1" stop-color="hsl(${(hue + 50) % 360} 65% 45%)"/></linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <circle cx="${w * 0.72}" cy="${h * 0.35}" r="${h * 0.18}" fill="#fff4"/>
    <path d="M0 ${h * 0.8} Q ${w * 0.3} ${h * 0.55} ${w * 0.55} ${h * 0.75} T ${w} ${h * 0.7} V ${h} H 0 Z" fill="#0003"/>
    ${label ? `<text x="24" y="${h - 24}" font-family="system-ui" font-size="22" fill="#fff">${label}</text>` : ""}
  </svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}
