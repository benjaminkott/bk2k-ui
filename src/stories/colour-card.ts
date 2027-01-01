/** A picture of a colour card that lies at an angle. */
export const colourCard = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"><rect width="900" height="600" fill="#8d867c"/><g transform="matrix(0.96 0.12 -0.16 0.9 250 110)"><rect width="480" height="330" fill="#1b1b1b"/>${
  ["#735244", "#c29682", "#627a9d", "#576c43", "#8580b1", "#67bdaa", "#d67e2c", "#505ba6", "#c15a63", "#5e3c6c", "#9dbc40", "#e0a32e", "#383d96", "#469449", "#af363c", "#e7c71f", "#bb5695", "#0885a1", "#f3f3f2", "#c8c8c8", "#a0a0a0", "#7a7a79", "#555555", "#343434"]
    .map((c, i) => `<rect x="${15 + (i % 6) * 76}" y="${15 + Math.floor(i / 6) * 76}" width="70" height="70" fill="${c}"/>`).join("")}</g></svg>`);
