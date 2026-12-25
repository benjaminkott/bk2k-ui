// Demo models for stories and tests: small binary STL files, made from boxes and prisms, as data URLs.
// Sizes in millimetres, like the parts of a 3D printer. Two models carry colours of their own: a 3MF
// file with two materials and an OBJ file with vertex colours.
import { strToU8, zipSync } from "three/addons/libs/fflate.module.js";

type Vec = [number, number, number];
type Triangle = [Vec, Vec, Vec];

/** The six faces of a box, each wound counter-clockwise from outside. */
function box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Triangle[] {
  const quad = (a: Vec, b: Vec, c: Vec, d: Vec): Triangle[] => [[a, b, c], [a, c, d]];
  return [
    ...quad([x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]),
    ...quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]),
    ...quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]),
    ...quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]),
    ...quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]),
    ...quad([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]),
  ];
}

/** A prism with `n` sides around (cx, cy): a cylinder with many sides, a nut with six. */
function prism(n: number, r: number, z0: number, z1: number, cx = 0, cy = 0): Triangle[] {
  const out: Triangle[] = [];
  const at = (i: number): [number, number] => [cx + r * Math.cos((2 * Math.PI * i) / n), cy + r * Math.sin((2 * Math.PI * i) / n)];
  for (let i = 0; i < n; i++) {
    const [ax, ay] = at(i), [bx, by] = at(i + 1);
    out.push([[ax, ay, z0], [bx, by, z0], [bx, by, z1]], [[ax, ay, z0], [bx, by, z1], [ax, ay, z1]]);
    out.push([[cx, cy, z1], [ax, ay, z1], [bx, by, z1]], [[cx, cy, z0], [bx, by, z0], [ax, ay, z0]]);
  }
  return out;
}

/** A binary STL file of the triangles, as a data URL. */
function stl(triangles: Triangle[]): string {
  const view = new DataView(new ArrayBuffer(84 + 50 * triangles.length));
  view.setUint32(80, triangles.length, true);
  triangles.forEach(([a, b, c], t) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const len = Math.hypot(...n) || 1;
    [...n.map((x) => x / len), ...a, ...b, ...c].forEach((x, i) => view.setFloat32(84 + 50 * t + 4 * i, x, true));
  });
  let text = "";
  new Uint8Array(view.buffer).forEach((byte) => (text += String.fromCharCode(byte)));
  return `data:model/stl;base64,${btoa(text)}`;
}

/** An angle bracket: a base plate, an upright and a rib between them. */
export const DEMO_BRACKET = stl([...box(0, 0, 0, 40, 24, 4), ...box(0, 0, 0, 4, 24, 32), ...box(4, 10, 4, 22, 14, 14), ...box(4, 10, 14, 12, 14, 22)]);

/** A knob: a ribbed grip on a shaft. */
export const DEMO_KNOB = stl([...prism(18, 14, 0, 8), ...prism(24, 5, 8, 22)]);

/** A stand: three steps. */
export const DEMO_STAND = stl([...box(0, 0, 0, 36, 36, 6), ...box(6, 6, 6, 30, 30, 12), ...box(12, 12, 12, 24, 24, 18)]);

/** A hex nut without its hole. */
export const DEMO_NUT = stl(prism(6, 12, 0, 9));

/** The demo models with their names. */
export const DEMO_MODELS = [
  { src: DEMO_BRACKET, label: "Angle bracket" },
  { src: DEMO_KNOB, label: "Knob" },
  { src: DEMO_STAND, label: "Stand" },
  { src: DEMO_NUT, label: "Hex nut" },
];

/** The vertices and the triangles of a list of triangles, without shared vertices. */
function mesh(triangles: Triangle[]) {
  return { vertices: triangles.flat(), faces: triangles.map((_, t) => [3 * t, 3 * t + 1, 3 * t + 2]) };
}

/** A 3MF file of parts, each with its own display colour (a base material), as a data URL. */
function threeMf(parts: { triangles: Triangle[]; color: string }[]): string {
  const bases = parts.map((p, i) => `<base name="Material ${i + 1}" displaycolor="${p.color}"/>`).join("");
  const objects = parts.map((p, i) => {
    const { vertices, faces } = mesh(p.triangles);
    const v = vertices.map(([x, y, z]) => `<vertex x="${x}" y="${y}" z="${z}"/>`).join("");
    const t = faces.map(([a, b, c]) => `<triangle v1="${a}" v2="${b}" v3="${c}"/>`).join("");
    return `<object id="${i + 2}" type="model" pid="1" pindex="${i}"><mesh><vertices>${v}</vertices><triangles>${t}</triangles></mesh></object>`;
  }).join("");
  const items = parts.map((_, i) => `<item objectid="${i + 2}"/>`).join("");
  const model = `<?xml version="1.0" encoding="UTF-8"?><model unit="millimeter" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><resources><basematerials id="1">${bases}</basematerials>${objects}</resources><build>${items}</build></model>`;
  const rels = `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>`;
  const types = `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>`;
  const zip = zipSync({ "[Content_Types].xml": strToU8(types), "_rels/.rels": strToU8(rels), "3D/3dmodel.model": strToU8(model) });
  let text = "";
  zip.forEach((byte) => (text += String.fromCharCode(byte)));
  return `data:model/3mf;base64,${btoa(text)}`;
}

/** An OBJ file with a colour for each part (vertex colours), as a data URL. */
function obj(parts: { triangles: Triangle[]; rgb: Vec }[]): string {
  const lines: string[] = [];
  let n = 0;
  for (const { triangles, rgb } of parts) {
    const { vertices, faces } = mesh(triangles);
    for (const v of vertices) lines.push(`v ${v.join(" ")} ${rgb.join(" ")}`);
    for (const f of faces) lines.push(`f ${f.map((i) => i + n + 1).join(" ")}`);
    n += vertices.length;
  }
  return `data:model/obj;base64,${btoa(lines.join("\n"))}`;
}

/** A two-colour stand as a 3MF file: a blue base and an orange top. */
export const DEMO_STAND_3MF = threeMf([
  { triangles: [...box(0, 0, 0, 36, 36, 6), ...box(6, 6, 6, 30, 30, 12)], color: "#3060C0" },
  { triangles: box(12, 12, 12, 24, 24, 18), color: "#E07020" },
]);

/** A two-colour knob as an OBJ file with vertex colours: a green grip and a light shaft. */
export const DEMO_KNOB_OBJ = obj([
  { triangles: prism(18, 14, 0, 8), rgb: [0.2, 0.6, 0.35] },
  { triangles: prism(24, 5, 8, 22), rgb: [0.9, 0.88, 0.8] },
]);

/** An open box with ribs on its walls: recesses, rims and narrow faces. */
export const DEMO_CRATE = stl([
  ...box(0, 0, 0, 48, 32, 3),
  ...box(0, 0, 3, 48, 2, 22), ...box(0, 30, 3, 48, 32, 22), ...box(0, 2, 3, 2, 30, 22), ...box(46, 2, 3, 48, 30, 22),
  ...box(23, 2, 3, 25, 30, 14),
  ...[6, 12, 18].flatMap((z) => [...box(4, -1.5, z, 44, 0, z + 2), ...box(48, 4, z, 49.5, 28, z + 2)]),
]);

/** A grille: a frame with slats. */
export const DEMO_GRILLE = stl([
  ...box(0, 0, 0, 48, 4, 6), ...box(0, 32, 0, 48, 36, 6), ...box(0, 4, 0, 4, 32, 6), ...box(44, 4, 0, 48, 32, 6),
  ...[9, 17, 25, 33].flatMap((x) => box(x, 4, 0, x + 4, 32, 4)),
]);

/** A label strip as a 3MF file: a white plate with black blocks on it. */
export const DEMO_STRIP_3MF = threeMf([
  { triangles: box(0, 0, 0, 56, 16, 4), color: "#FFFFFF" },
  { triangles: [6, 16, 26, 36, 46].flatMap((x) => box(x, 4, 4, x + 4, 12, 6)), color: "#000000" },
]);
