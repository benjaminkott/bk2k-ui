// Demo models for stories and tests: small binary STL files, made from boxes and prisms, as data URLs.
// Sizes in millimetres, like the parts of a 3D printer.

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
