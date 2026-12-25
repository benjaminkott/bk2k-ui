import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { ThreeMFLoader } from "three/addons/loaders/3MFLoader.js";
import { parseThreeMF } from "./three-mf.js";

// The tests build small 3MF packages here and compare the result with ThreeMFLoader of three.

const encoder = new TextEncoder();

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(data: Uint8Array) {
  let c = 0xffffffff;
  for (const byte of data) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

async function deflate(data: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([data as Uint8Array<ArrayBuffer>]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

interface ZipOptions {
  /** Deflate the entries (default true). */
  deflate?: boolean;
  /** Write the sizes in a data descriptor after the data, not in the local header. */
  descriptor?: boolean;
}

/** A small zip writer: stored or deflated entries, with or without data descriptors. */
async function zip(files: Record<string, string | Uint8Array>, options: ZipOptions = {}): Promise<ArrayBuffer> {
  const local: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  for (const [name, content] of Object.entries(files)) {
    const data = typeof content === "string" ? encoder.encode(content) : content;
    const packed = options.deflate === false ? data : await deflate(data);
    const method = options.deflate === false ? 0 : 8;
    const crc = crc32(data);
    const nameBytes = encoder.encode(name);
    const flags = options.descriptor ? 8 : 0;
    const header = new DataView(new ArrayBuffer(30));
    header.setUint32(0, 0x04034b50, true);
    header.setUint16(4, 20, true);
    header.setUint16(6, flags, true);
    header.setUint16(8, method, true);
    if (!options.descriptor) {
      header.setUint32(14, crc, true);
      header.setUint32(18, packed.length, true);
      header.setUint32(22, data.length, true);
    }
    header.setUint16(26, nameBytes.length, true);
    const parts = [new Uint8Array(header.buffer), nameBytes, packed];
    if (options.descriptor) {
      const d = new DataView(new ArrayBuffer(16));
      d.setUint32(0, 0x08074b50, true);
      d.setUint32(4, crc, true);
      d.setUint32(8, packed.length, true);
      d.setUint32(12, data.length, true);
      parts.push(new Uint8Array(d.buffer));
    }
    const entry = new DataView(new ArrayBuffer(46));
    entry.setUint32(0, 0x02014b50, true);
    entry.setUint16(4, 20, true);
    entry.setUint16(6, 20, true);
    entry.setUint16(8, flags, true);
    entry.setUint16(10, method, true);
    entry.setUint32(16, crc, true);
    entry.setUint32(20, packed.length, true);
    entry.setUint32(24, data.length, true);
    entry.setUint16(28, nameBytes.length, true);
    entry.setUint32(42, offset, true);
    central.push(new Uint8Array(entry.buffer), nameBytes);
    for (const p of parts) { local.push(p); offset += p.length; }
  }
  const size = central.reduce((n, p) => n + p.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, Object.keys(files).length, true);
  end.setUint16(10, Object.keys(files).length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, offset, true);
  return new Blob([...local, ...central, new Uint8Array(end.buffer)] as Uint8Array<ArrayBuffer>[]).arrayBuffer();
}

const RELS = `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>`;
const TYPES = `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>`;
const NS = `xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:m="http://schemas.microsoft.com/3dmanufacturing/material/2015/02" xmlns:p="http://schemas.microsoft.com/3dmanufacturing/production/2015/06"`;

/** A model part with the given resources and build. */
const model = (resources: string, build: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" ${NS}>\n<!-- a comment <vertex x="9"/> -->\n<metadata name="Title">A &amp; B</metadata>\n<resources>${resources}</resources><build>${build}</build></model>`;

/** A box mesh from (x0, y0, z0) to (x1, y1, z1): 8 vertices, 12 triangles. Extra attributes go on each triangle. */
function boxMesh([x0, y0, z0]: number[], [x1, y1, z1]: number[], triangle: (t: number) => string = () => "") {
  const v = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
  const f = [[0, 2, 1], [0, 3, 2], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]];
  return `<mesh><vertices>${v.map(([x, y, z]) => `<vertex x="${x}" y="${y}" z="${z}"/>`).join("\n")}</vertices><triangles>${f.map(([a, b, c], t) => `<triangle v1="${a}" v2="${b}" v3="${c}"${triangle(t)}/>`).join("\n")}</triangles></mesh>`;
}

/** A package with the start part and other parts. */
const pack = (start: string, others: Record<string, string> = {}, options?: ZipOptions) =>
  zip({ "[Content_Types].xml": TYPES, "_rels/.rels": RELS, "3D/3dmodel.model": start, ...others }, options);

/** The result of ThreeMFLoader for the same bytes. */
const reference = (data: ArrayBuffer) => new ThreeMFLoader().parse(data);

function meshesOf(object: THREE.Object3D) {
  const out: THREE.Mesh[] = [];
  object.updateMatrixWorld(true);
  object.traverse((child) => { if ((child as THREE.Mesh).isMesh) out.push(child as THREE.Mesh); });
  return out;
}

/** The exact box of the vertices with all transforms. */
const box = (object: THREE.Object3D) => {
  object.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(object, true);
  return [...b.min.toArray(), ...b.max.toArray()].map((n) => Math.round(n * 1e4) / 1e4);
};

/** The number of drawn vertices of all meshes. */
const drawn = (object: THREE.Object3D) =>
  meshesOf(object).reduce((n, m) => n + (m.geometry.index ? m.geometry.index.count : m.geometry.getAttribute("position").count), 0);

/** The name and the colour of each material, sorted. */
const looks = (object: THREE.Object3D) =>
  meshesOf(object).map((m) => {
    const material = m.material as THREE.MeshPhongMaterial;
    return `${material.name}|${material.color.getHexString()}|${material.vertexColors}|${material.opacity}`;
  }).sort();

async function same(data: ArrayBuffer) {
  const ours = await parseThreeMF(THREE, data);
  const theirs = reference(data);
  expect(box(ours)).toEqual(box(theirs));
  expect(drawn(ours)).toBe(drawn(theirs));
  expect(looks(ours)).toEqual(looks(theirs));
  return ours;
}

describe("parseThreeMF", () => {
  it("reads one mesh like ThreeMFLoader: an indexed geometry with the default material", async () => {
    const data = await pack(model(`<object id="1" type="model">${boxMesh([0, 0, 0], [10, 20, 30])}</object>`, `<item objectid="1"/>`));
    const ours = await same(data);
    const [mesh] = meshesOf(ours);
    const [ref] = meshesOf(reference(data));
    expect(meshesOf(ours)).toHaveLength(1);
    expect(Array.from(mesh.geometry.getAttribute("position").array)).toEqual(Array.from(ref.geometry.getAttribute("position").array));
    expect(Array.from(mesh.geometry.index!.array)).toEqual(Array.from(ref.geometry.index!.array));
    expect((mesh.material as THREE.Material).name).toBe(THREE.Loader.DEFAULT_MATERIAL_NAME);
    expect(mesh.geometry.getAttribute("normal")).toBeUndefined();
  });

  it("reads attributes in any order, with single quotes, and ignores comments and unknown attributes", async () => {
    const mesh = `<mesh><vertices><vertex z='3' y="2.5" x='-1.25'/><vertex  x = "4" y='0' z="0" /><vertex y="1e1" x="0" z="0"></vertex></vertices>
      <!-- <triangle v1="9" v2="9" v3="9"/> --><triangles><triangle face_property="3" v3='2' v1="0" v2='1'/></triangles></mesh>`;
    const data = await pack(model(`<object type="model" id='7'>${mesh}</object>`, `<item objectid='7'/>`));
    const ours = await same(data);
    expect(Array.from(meshesOf(ours)[0].geometry.getAttribute("position").array)).toEqual([-1.25, 2.5, 3, 4, 0, 0, 0, 10, 0]);
  });

  it("applies the transform of a build item", async () => {
    const data = await pack(model(
      `<object id="1" type="model">${boxMesh([0, 0, 0], [10, 20, 30])}</object>`,
      `<item objectid="1" transform="0 1 0 -1 0 0 0 0 2 100 50 5"/><item objectid="1" transform="1 0 0 0 1 0 0 0 1 -40 0 0"/>`,
    ));
    const ours = await same(data);
    expect(box(ours)).toEqual([-40, 0, 0, 100, 60, 65]);
    expect(meshesOf(ours)).toHaveLength(2);
    // The two instances share the geometry, as the clones of ThreeMFLoader do.
    expect(meshesOf(ours)[0].geometry).toBe(meshesOf(ours)[1].geometry);
  });

  it("applies the transforms of nested components", async () => {
    const data = await pack(model(
      `<object id="1" type="model">${boxMesh([0, 0, 0], [1, 1, 1])}</object>
       <object id="2" type="model"><components><component objectid="1" transform="2 0 0 0 2 0 0 0 2 10 0 0"/><component objectid="1"/></components></object>
       <object id="3" type="model"><components><component objectid="2" transform="1 0 0 0 1 0 0 0 1 0 0 5"/></components></object>`,
      `<item objectid="3" transform="1 0 0 0 1 0 0 0 1 0 7 0"/>`,
    ));
    const ours = await same(data);
    expect(box(ours)).toEqual([0, 7, 5, 12, 9, 7]);
    expect(meshesOf(ours)).toHaveLength(2);
  });

  it("reads a component in another model part (p:path), with the ids of that part", async () => {
    const part = model(`<object id="1" type="model">${boxMesh([0, 0, 0], [3, 4, 5])}</object>`, "");
    const start = model(
      `<object id="2" type="model"><components><component p:path="/3D/Objects/object_1.model" objectid="1" transform="1 0 0 0 1 0 0 0 1 10 0 0"/></components></object>`,
      `<item objectid="2" transform="1 0 0 0 -1 0 0 0 -1 0 0 20"/>`,
    );
    const data = await pack(start, { "3D/Objects/object_1.model": part });
    const ours = await same(data);
    expect(box(ours)).toEqual([10, -4, 15, 13, 0, 20]);

    // The same id in both parts: the path selects the object of the other part.
    const clash = await pack(
      model(`<object id="1" type="model">${boxMesh([0, 0, 0], [1, 1, 1])}</object><object id="2" type="model"><components><component p:path="/3D/Objects/object_1.model" objectid="1"/></components></object>`, `<item objectid="2"/>`),
      { "3D/Objects/object_1.model": part },
    );
    expect(box(await parseThreeMF(THREE, clash))).toEqual([0, 0, 0, 3, 4, 5]);
  });

  it("gives an object the colour and the name of its base material", async () => {
    const data = await pack(model(
      `<basematerials id="1"><base name="Blue PLA" displaycolor="#3060C0"/><base name="Orange" displaycolor="#E07020FF"/></basematerials>
       <object id="2" type="model" pid="1" pindex="0">${boxMesh([0, 0, 0], [1, 1, 1])}</object>
       <object id="3" type="model" pid="1" pindex="1">${boxMesh([0, 0, 1], [1, 1, 2])}</object>`,
      `<item objectid="2"/><item objectid="3"/>`,
    ));
    const ours = await same(data);
    const names = meshesOf(ours).map((m) => (m.material as THREE.Material).name);
    expect(names).toEqual(["Blue PLA", "Orange"]);
    expect((meshesOf(ours)[0].material as THREE.MeshPhongMaterial).color.getHexString()).toBe("3060c0");
  });

  it("splits a mesh by the base material of each triangle", async () => {
    const data = await pack(model(
      `<basematerials id="1"><base name="A" displaycolor="#ff0000"/><base name="B" displaycolor="#00ff00"/></basematerials>
       <object id="2" type="model" pid="1" pindex="0">${boxMesh([0, 0, 0], [1, 1, 1], (t) => (t < 4 ? ` pid="1" p1="1"` : ""))}</object>`,
      `<item objectid="2"/>`,
    ));
    const ours = await same(data);
    expect(meshesOf(ours).map((m) => m.geometry.getAttribute("position").count).sort()).toEqual([12, 24]);
  });

  it("gives per-triangle colours of a colour group as vertex colours", async () => {
    const data = await pack(model(
      `<m:colorgroup id="5"><m:color color="#FF0000"/><m:color color="#00FF0080"/><m:color color="#0000FF"/></m:colorgroup>
       <object id="2" type="model">${boxMesh([0, 0, 0], [1, 1, 1], (t) => ` pid="5" p1="${t % 3}"${t % 2 ? ` p2="2" p3="1"` : ""}`)}</object>`,
      `<item objectid="2"/>`,
    ));
    const ours = await same(data);
    const [mesh] = meshesOf(ours);
    const [ref] = meshesOf(reference(data));
    expect((mesh.material as THREE.MeshPhongMaterial).vertexColors).toBe(true);
    expect(mesh.geometry.index).toBeNull();
    expect(Array.from(mesh.geometry.getAttribute("color").array)).toEqual(Array.from(ref.geometry.getAttribute("color").array));
    expect(Array.from(mesh.geometry.getAttribute("position").array)).toEqual(Array.from(ref.geometry.getAttribute("position").array));
  });

  it("reads stored entries and entries with data descriptors", async () => {
    const start = model(`<object id="1" type="model">${boxMesh([0, 0, 0], [2, 2, 2])}</object>`, `<item objectid="1"/>`);
    for (const options of [{ deflate: false }, { descriptor: true }, { deflate: false, descriptor: true }]) {
      const ours = await parseThreeMF(THREE, await pack(start, {}, options));
      expect(box(ours)).toEqual([0, 0, 0, 2, 2, 2]);
    }
  });

  it("rejects a broken zip and a package without a model with an Error", async () => {
    await expect(parseThreeMF(THREE, encoder.encode("not a zip at all").buffer as ArrayBuffer)).rejects.toThrow(Error);
    const good = new Uint8Array(await pack(model(`<object id="1" type="model">${boxMesh([0, 0, 0], [1, 1, 1])}</object>`, `<item objectid="1"/>`)));
    const cut = good.slice(0, good.length - 30);
    await expect(parseThreeMF(THREE, cut.buffer)).rejects.toThrow(Error);
    const damaged = good.slice();
    // The deflated data of the model part starts after its local header and its name.
    const name = encoder.encode("3D/3dmodel.model");
    let at = 0;
    while (!name.every((byte, k) => good[at + k] === byte)) at++;
    damaged.fill(0x55, at + name.length + 4, at + name.length + 64);
    await expect(parseThreeMF(THREE, damaged.buffer)).rejects.toThrow(Error);
    await expect(parseThreeMF(THREE, await zip({ "readme.txt": "hello" }))).rejects.toThrow(/no 3D model/);
  });

  it("stops when the signal aborts", async () => {
    const data = await pack(model(`<object id="1" type="model">${boxMesh([0, 0, 0], [1, 1, 1])}</object>`, `<item objectid="1"/>`));
    const abort = new AbortController();
    abort.abort();
    await expect(parseThreeMF(THREE, data, { signal: abort.signal })).rejects.toMatchObject({ name: "AbortError" });
    const later = new AbortController();
    // Each slice is over at its start: with 0, a small model can be ready before the clock of the browser moves.
    const run = parseThreeMF(THREE, data, { signal: later.signal, budget: -1 });
    later.abort();
    await expect(run).rejects.toMatchObject({ name: "AbortError" });
  });

  it("parses a model of 400 000 triangles in slices: no task of the main thread takes more than 60 ms", async () => {
    // A grid of n × n squares: (n + 1)² vertices and 2n² triangles.
    const n = 450;
    const lines: string[] = [];
    for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) lines.push(`<vertex x="${(x * 0.31).toFixed(6)}" y="${(y * 0.29).toFixed(6)}" z="${(Math.sin(x / 7) * Math.cos(y / 5)).toFixed(7)}"/>`);
    const vertices = lines.join("\n");
    lines.length = 0;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const a = y * (n + 1) + x, b = a + 1, c = a + n + 1, d = c + 1;
      lines.push(`<triangle v1="${a}" v2="${b}" v3="${d}"/>`, `<triangle v1="${a}" v2="${d}" v3="${c}"/>`);
    }
    const data = await pack(model(`<object id="1" type="model"><mesh><vertices>${vertices}</vertices><triangles>${lines.join("\n")}</triangles></mesh></object>`, `<item objectid="1"/>`));
    // A probe that runs between the slices records the longest gap.
    let longest = 0, last = performance.now(), running = true, ticks = 0;
    const channel = new MessageChannel();
    channel.port1.onmessage = () => {
      const now = performance.now();
      longest = Math.max(longest, now - last);
      last = now;
      ticks++;
      if (running) channel.port2.postMessage(0);
    };
    channel.port2.postMessage(0);
    const ours = await parseThreeMF(THREE, data);
    running = false;
    const geometry = meshesOf(ours)[0].geometry;
    expect(geometry.index!.count).toBe(2 * n * n * 3);
    expect(geometry.getAttribute("position").count).toBe((n + 1) ** 2);
    // The probe runs between the slices.
    expect(ticks).toBeGreaterThan(3);
    expect(longest).toBeLessThan(60);
  });
});
