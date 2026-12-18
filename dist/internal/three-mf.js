class Pacer {
  signal;
  budget;
  deadline;
  constructor(signal, budget) {
    this.signal = signal;
    this.budget = budget;
    signal?.throwIfAborted();
    this.deadline = performance.now() + budget;
  }
  /** The end of the current slice, for a loop that checks the time itself. */
  get until() {
    return this.deadline;
  }
  /** True when the signal has aborted. */
  get aborted() {
    return !!this.signal?.aborted;
  }
  /**
   * Yields to the event loop and starts the next slice. Throws when the signal has aborted.
   * A message of a channel queues the next slice behind the tasks that wait: input, rendering, the
   * timers of the app. `scheduler.yield()` puts the slice before the timers, and `setTimeout`
   * waits at least 4 ms after a few nested calls.
   */
  async pause() {
    await new Promise((resolve) => {
      const channel = new MessageChannel();
      channel.port1.onmessage = () => {
        channel.port1.close();
        resolve();
      };
      channel.port2.postMessage(null);
    });
    this.signal?.throwIfAborted();
    this.deadline = performance.now() + this.budget;
  }
  /** Yields when the current slice is over. */
  async tick() {
    if (performance.now() > this.deadline)
      await this.pause();
  }
}
const CHUNK = 32768;
async function chunks(n, pacer, body) {
  for (let from = 0; from < n; from += CHUNK) {
    body(from, Math.min(n, from + CHUNK));
    await pacer.tick();
  }
}
const utf8 = new TextDecoder();
function readZip(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const length = bytes.length;
  let eocd = -1;
  for (let i = length - 22, stop = Math.max(0, length - 22 - 65535); i >= stop; i--) {
    if (view.getUint32(i, true) === 101010256) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0)
    throw new Error("3MF: the file is not a zip archive.");
  const count = view.getUint16(eocd + 10, true);
  const size = view.getUint32(eocd + 12, true);
  const start = view.getUint32(eocd + 16, true);
  if (count === 65535 || size === 4294967295 || start === 4294967295)
    throw new Error("3MF: ZIP64 archives are not supported.");
  if (start + size > eocd)
    throw new Error("3MF: the zip directory is broken.");
  const entries = /* @__PURE__ */ new Map();
  let p = start;
  for (let n = 0; n < count; n++) {
    if (p + 46 > eocd || view.getUint32(p, true) !== 33639248)
      throw new Error("3MF: the zip directory is broken.");
    const nameLength = view.getUint16(p + 28, true);
    const entry = {
      name: utf8.decode(bytes.subarray(p + 46, p + 46 + nameLength)),
      flags: view.getUint16(p + 8, true),
      method: view.getUint16(p + 10, true),
      packed: view.getUint32(p + 20, true),
      size: view.getUint32(p + 24, true),
      offset: view.getUint32(p + 42, true)
    };
    if (entry.packed === 4294967295 || entry.size === 4294967295 || entry.offset === 4294967295)
      throw new Error("3MF: ZIP64 archives are not supported.");
    entries.set(entry.name, entry);
    p += 46 + nameLength + view.getUint16(p + 30, true) + view.getUint16(p + 32, true);
  }
  return entries;
}
async function unpack(bytes, entry, pacer) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const at = entry.offset;
  if (at + 30 > bytes.length || view.getUint32(at, true) !== 67324752)
    throw new Error(`3MF: the zip entry ${entry.name} is broken.`);
  if (entry.flags & 1)
    throw new Error(`3MF: the zip entry ${entry.name} is encrypted.`);
  const start = at + 30 + view.getUint16(at + 26, true) + view.getUint16(at + 28, true);
  if (start + entry.packed > bytes.length)
    throw new Error(`3MF: the zip entry ${entry.name} is broken.`);
  const data = bytes.subarray(start, start + entry.packed);
  if (entry.method === 0)
    return data;
  if (entry.method !== 8)
    throw new Error(`3MF: the zip entry ${entry.name} uses an unknown compression.`);
  let next = 0;
  const source = new ReadableStream({
    pull(controller) {
      if (next >= data.length)
        controller.close();
      else
        controller.enqueue(data.subarray(next, next += INFLATE_PIECE));
    }
  }, { highWaterMark: 0 });
  const out = new Uint8Array(entry.size);
  let filled = 0;
  try {
    const reader = source.pipeThrough(new DecompressionStream("deflate-raw")).getReader();
    for (; ; ) {
      const { done, value } = await reader.read();
      if (done)
        break;
      if (filled + value.length > out.length)
        throw new Error("too long");
      out.set(value, filled);
      filled += value.length;
      if (pacer && performance.now() > pacer.until)
        await pacer.pause();
    }
  } catch (error) {
    if (pacer?.aborted)
      throw error;
    throw new Error(`3MF: cannot inflate the zip entry ${entry.name}.`);
  }
  if (filled !== entry.size)
    throw new Error(`3MF: the zip entry ${entry.name} is broken.`);
  return out;
}
const INFLATE_PIECE = 64 * 1024;
function entryOf(entries, part) {
  let name = part.replace(/^\/+/, "");
  try {
    name = decodeURIComponent(name);
  } catch {
  }
  const exact = entries.get(name);
  if (exact)
    return exact;
  const lower = name.toLowerCase();
  for (const [key, entry] of entries)
    if (key.toLowerCase() === lower)
      return entry;
  return void 0;
}
const LT = 60, GT = 62, SLASH = 47, QUESTION = 63, BANG = 33, EQUALS = 61, DQUOTE = 34, SQUOTE = 39, COLON = 58, DASH = 45, BRACKET = 91;
const isSpace = (c) => c === 32 || c === 10 || c === 13 || c === 9;
const word = (s) => new TextEncoder().encode(s);
function seek(b, seq, from) {
  for (let i = b.indexOf(seq[0], from); i >= 0; i = b.indexOf(seq[0], i + 1)) {
    let k = 1;
    while (k < seq.length && b[i + k] === seq[k])
      k++;
    if (k === seq.length)
      return i;
  }
  return -1;
}
const END_PI = word("?>"), END_COMMENT = word("-->"), END_CDATA = word("]]>");
const POW10 = Array.from({ length: 23 }, (_, i) => 10 ** i);
const latin1 = (b, s, e) => String.fromCharCode(...b.subarray(s, e));
function float(b, s, e) {
  let p = s, negative = false;
  if (b[p] === DASH) {
    negative = true;
    p++;
  } else if (b[p] === 43)
    p++;
  let m = 0, digits = 0, fraction = 0;
  for (; p < e; p++) {
    const d = b[p] - 48;
    if (d < 0 || d > 9)
      break;
    m = m * 10 + d;
    digits++;
  }
  if (p < e && b[p] === 46) {
    for (p++; p < e; p++) {
      const d = b[p] - 48;
      if (d < 0 || d > 9)
        break;
      m = m * 10 + d;
      digits++;
      fraction++;
    }
  }
  if (p !== e || digits === 0 || digits > 15)
    return parseFloat(latin1(b, s, e));
  const v = fraction ? m / POW10[fraction] : m;
  return negative ? -v : v;
}
function int(b, s, e) {
  let v = 0, p = s;
  for (; p < e; p++) {
    const d = b[p] - 48;
    if (d < 0 || d > 9)
      break;
    v = v * 10 + d;
  }
  return p === e && e > s ? v : parseInt(latin1(b, s, e), 10);
}
const ENTITY = /&(?:#x([0-9a-f]+)|#([0-9]+)|(amp|lt|gt|quot|apos));/gi;
const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
function text(b, s, e) {
  const raw = utf8.decode(b.subarray(s, e));
  return raw.includes("&") ? raw.replace(ENTITY, (_, hexCode, decimal, name) => name ? NAMED[name.toLowerCase()] : String.fromCodePoint(parseInt(hexCode ?? decimal, hexCode ? 16 : 10))) : raw;
}
class Tags {
  b;
  pos = 0;
  /** True for an end tag. */
  end = false;
  /** True for an empty-element tag (`<x/>`). */
  empty = false;
  /** The start of the qualified name, the start of the local name and the end of the name. */
  nameStart = 0;
  localStart = 0;
  nameEnd = 0;
  /** The attributes: 4 numbers for each (name start, name end, value start, value end). */
  attrs = new Int32Array(64);
  count = 0;
  constructor(b) {
    this.b = b;
  }
  /** Reads the next start or end tag. False at the end of the document. */
  next() {
    const b = this.b, length = b.length;
    for (; ; ) {
      const lt = b.indexOf(LT, this.pos);
      if (lt < 0) {
        this.pos = length;
        return false;
      }
      let p = lt + 1;
      const c = b[p];
      if (c === QUESTION) {
        const e = seek(b, END_PI, p);
        this.pos = e < 0 ? length : e + 2;
        continue;
      }
      if (c === BANG) {
        const e = b[p + 1] === DASH ? seek(b, END_COMMENT, p) : b[p + 1] === BRACKET ? seek(b, END_CDATA, p) : b.indexOf(GT, p);
        this.pos = e < 0 ? length : e + 1;
        continue;
      }
      this.end = c === SLASH;
      if (this.end)
        p++;
      this.nameStart = this.localStart = p;
      for (; p < length; p++) {
        const d = b[p];
        if (d === GT || d === SLASH || isSpace(d))
          break;
        if (d === COLON)
          this.localStart = p + 1;
      }
      this.nameEnd = p;
      this.empty = false;
      let n = 0;
      for (; ; ) {
        while (p < length && isSpace(b[p]))
          p++;
        if (p >= length)
          throw new Error("3MF: the XML of a model ends inside a tag.");
        const d = b[p];
        if (d === GT) {
          p++;
          break;
        }
        if (d === SLASH) {
          this.empty = true;
          p++;
          continue;
        }
        const nameStart = p;
        while (p < length && b[p] !== EQUALS && b[p] !== GT && b[p] !== SLASH && !isSpace(b[p]))
          p++;
        const nameEnd = p;
        while (p < length && isSpace(b[p]))
          p++;
        if (b[p] !== EQUALS)
          throw new Error("3MF: the XML of a model has an attribute without a value.");
        p++;
        while (p < length && isSpace(b[p]))
          p++;
        const quote = b[p];
        if (quote !== DQUOTE && quote !== SQUOTE)
          throw new Error("3MF: the XML of a model has a value without quotes.");
        const valueEnd = b.indexOf(quote, p + 1);
        if (valueEnd < 0)
          throw new Error("3MF: the XML of a model ends inside a value.");
        if (n * 4 + 4 > this.attrs.length) {
          const grown = new Int32Array(this.attrs.length * 2);
          grown.set(this.attrs);
          this.attrs = grown;
        }
        const a = this.attrs, i = n * 4;
        a[i] = nameStart;
        a[i + 1] = nameEnd;
        a[i + 2] = p + 1;
        a[i + 3] = valueEnd;
        n++;
        p = valueEnd + 1;
      }
      this.count = n;
      this.pos = p;
      return true;
    }
  }
  /** True when the local name of the tag is `name`. */
  is(name) {
    const s = this.localStart;
    if (this.nameEnd - s !== name.length)
      return false;
    for (let i = 0; i < name.length; i++)
      if (this.b[s + i] !== name[i])
        return false;
    return true;
  }
  /** The prefix of the tag name, or "" without one. */
  prefix() {
    return this.localStart === this.nameStart ? "" : latin1(this.b, this.nameStart, this.localStart - 1);
  }
  /** The index of the attribute with the local name `name` (any prefix), or -1. */
  find(name) {
    const a = this.attrs, b = this.b;
    outer: for (let i = 0; i < this.count; i++) {
      const s = a[i * 4], e = a[i * 4 + 1];
      let local = s;
      for (let k = s; k < e; k++)
        if (b[k] === COLON)
          local = k + 1;
      if (e - local !== name.length)
        continue;
      for (let k = 0; k < name.length; k++)
        if (b[local + k] !== name[k])
          continue outer;
      return i;
    }
    return -1;
  }
  /** The text of the attribute with the local name `name`, or undefined. */
  get(name) {
    const i = this.find(name);
    return i < 0 ? void 0 : text(this.b, this.attrs[i * 4 + 2], this.attrs[i * 4 + 3]);
  }
  /** The integer of the attribute with the local name `name`, or -1. */
  id(name) {
    const i = this.find(name);
    if (i < 0)
      return -1;
    const v = int(this.b, this.attrs[i * 4 + 2], this.attrs[i * 4 + 3]);
    return Number.isFinite(v) ? v : -1;
  }
}
const CORE = "http://schemas.microsoft.com/3dmanufacturing/core/2015/02";
const W = {
  model: word("model"),
  object: word("object"),
  mesh: word("mesh"),
  vertex: word("vertex"),
  triangle: word("triangle"),
  component: word("component"),
  basematerials: word("basematerials"),
  base: word("base"),
  build: word("build"),
  item: word("item"),
  colorgroup: word("colorgroup"),
  color: word("color"),
  texture2d: word("texture2d"),
  texture2dgroup: word("texture2dgroup"),
  tex2coord: word("tex2coord"),
  pbmetallicdisplayproperties: word("pbmetallicdisplayproperties"),
  pbmetallic: word("pbmetallic"),
  id: word("id"),
  name: word("name"),
  type: word("type"),
  pid: word("pid"),
  pindex: word("pindex"),
  objectid: word("objectid"),
  transform: word("transform"),
  path: word("path"),
  displaycolor: word("displaycolor"),
  displaypropertiesid: word("displaypropertiesid"),
  texid: word("texid"),
  contenttype: word("contenttype"),
  tilestyleu: word("tilestyleu"),
  tilestylev: word("tilestylev"),
  filter: word("filter"),
  u: word("u"),
  v: word("v"),
  metallicness: word("metallicness"),
  roughness: word("roughness")
};
class ModelReader {
  tags;
  corePrefix = "";
  object;
  inMesh = false;
  positions = new Float32Array(3 * 1024);
  vertexCount = 0;
  triangles = new Uint32Array(3 * 1024);
  triangleCount = 0;
  props;
  group;
  part;
  constructor(bytes, path) {
    this.tags = new Tags(bytes);
    this.part = { path, objects: /* @__PURE__ */ new Map(), bases: /* @__PURE__ */ new Map(), colours: /* @__PURE__ */ new Map(), textures: /* @__PURE__ */ new Map(), texgroups: /* @__PURE__ */ new Map(), metallic: /* @__PURE__ */ new Map(), items: [], materials: /* @__PURE__ */ new Map() };
  }
  /** True when the tag is an element of the core namespace: no prefix, or the prefix of the core namespace. */
  core() {
    const t = this.tags;
    return t.localStart === t.nameStart || !!this.corePrefix && t.prefix() === this.corePrefix;
  }
  /** Reads tags until the end of the part (true) or the end of the slice (false). */
  run(until) {
    const t = this.tags, b = t.b;
    let n = 0;
    for (; ; ) {
      if ((++n & 1023) === 0 && performance.now() > until)
        return false;
      if (!t.next())
        break;
      const s = t.localStart, length = t.nameEnd - s;
      if (this.inMesh && !t.end) {
        if (length === 6 && b[s] === 118 && t.is(W.vertex)) {
          this.vertex();
          continue;
        }
        if (length === 8 && b[s] === 116 && t.is(W.triangle)) {
          this.triangle();
          continue;
        }
      }
      if (t.end)
        this.close();
      else
        this.open();
    }
    if (this.object)
      this.closeObject();
    return true;
  }
  vertex() {
    const t = this.tags, b = t.b, a = t.attrs;
    let x = NaN, y = NaN, z = NaN;
    for (let i2 = 0; i2 < t.count; i2++) {
      const s = a[i2 * 4];
      if (a[i2 * 4 + 1] - s !== 1)
        continue;
      const c = b[s];
      if (c === 120)
        x = float(b, a[i2 * 4 + 2], a[i2 * 4 + 3]);
      else if (c === 121)
        y = float(b, a[i2 * 4 + 2], a[i2 * 4 + 3]);
      else if (c === 122)
        z = float(b, a[i2 * 4 + 2], a[i2 * 4 + 3]);
    }
    let p = this.positions;
    const i = this.vertexCount * 3;
    if (i + 3 > p.length) {
      p = new Float32Array(p.length * 2);
      p.set(this.positions);
      this.positions = p;
    }
    p[i] = x;
    p[i + 1] = y;
    p[i + 2] = z;
    this.vertexCount++;
  }
  triangle() {
    const t = this.tags, b = t.b, a = t.attrs;
    let v1 = 0, v2 = 0, v3 = 0, pid = -1, p1 = -1, p2 = -1, p3 = -1, any = false;
    for (let i = 0; i < t.count; i++) {
      const s = a[i * 4], length = a[i * 4 + 1] - s;
      if (length === 2) {
        const c = b[s], k = b[s + 1];
        if (c === 118) {
          const v = int(b, a[i * 4 + 2], a[i * 4 + 3]);
          if (k === 49)
            v1 = v;
          else if (k === 50)
            v2 = v;
          else if (k === 51)
            v3 = v;
        } else if (c === 112 && k >= 49 && k <= 51) {
          const v = int(b, a[i * 4 + 2], a[i * 4 + 3]);
          if (k === 49)
            p1 = v;
          else if (k === 50)
            p2 = v;
          else
            p3 = v;
          any = true;
        }
      } else if (length === 3 && b[s] === 112 && b[s + 1] === 105 && b[s + 2] === 100) {
        pid = int(b, a[i * 4 + 2], a[i * 4 + 3]);
        any = true;
      }
    }
    const n = this.triangleCount;
    let tri = this.triangles;
    if (n * 3 + 3 > tri.length) {
      tri = new Uint32Array(tri.length * 2);
      tri.set(this.triangles);
      this.triangles = tri;
      if (this.props)
        this.props = grow(this.props, tri.length / 3 * 4);
    }
    tri[n * 3] = v1;
    tri[n * 3 + 1] = v2;
    tri[n * 3 + 2] = v3;
    if (any && !this.props)
      this.props = new Int32Array(tri.length / 3 * 4).fill(-1);
    const props = this.props;
    if (props) {
      props[n * 4] = pid;
      props[n * 4 + 1] = p1;
      props[n * 4 + 2] = p2;
      props[n * 4 + 3] = p3;
    }
    this.triangleCount = n + 1;
  }
  open() {
    const t = this.tags, part = this.part;
    if (t.is(W.model)) {
      for (let i = 0; i < t.count; i++) {
        const name = latin1(t.b, t.attrs[i * 4], t.attrs[i * 4 + 1]);
        if (name.startsWith("xmlns:") && text(t.b, t.attrs[i * 4 + 2], t.attrs[i * 4 + 3]) === CORE)
          this.corePrefix = name.slice(6);
      }
    } else if (t.is(W.object) && this.core()) {
      if (this.object)
        this.closeObject();
      this.object = { id: t.id(W.id), name: t.get(W.name), type: t.get(W.type), pid: t.id(W.pid), pindex: t.id(W.pindex), components: [] };
      if (t.empty)
        this.closeObject();
    } else if (t.is(W.mesh) && this.core() && this.object) {
      this.inMesh = !t.empty;
      this.vertexCount = this.triangleCount = 0;
      this.props = void 0;
      if (t.empty)
        this.closeMesh();
    } else if (t.is(W.component) && this.core() && this.object) {
      this.object.components.push(this.ref());
    } else if (t.is(W.item) && this.core()) {
      part.items.push(this.ref());
    } else if (t.is(W.basematerials) && this.core()) {
      this.openGroup("bases", part.bases, []);
    } else if (t.is(W.base) && this.core() && this.group?.kind === "bases") {
      const list = part.bases.get(this.group.id);
      list.push({ name: t.get(W.name) ?? "", displaycolor: t.get(W.displaycolor) ?? "#ffffff", displaypropertiesid: t.id(W.displaypropertiesid), index: list.length });
    } else if (t.is(W.colorgroup)) {
      this.openGroup("colours", part.colours, []);
    } else if (t.is(W.color) && this.group?.kind === "colours") {
      part.colours.get(this.group.id).push(t.get(W.color) ?? "#ffffff");
    } else if (t.is(W.texture2dgroup)) {
      this.openGroup("texgroup", part.texgroups, { texid: t.id(W.texid), uvs: [] });
    } else if (t.is(W.tex2coord) && this.group?.kind === "texgroup") {
      part.texgroups.get(this.group.id).uvs.push(parseFloat(t.get(W.u) ?? ""), parseFloat(t.get(W.v) ?? ""));
    } else if (t.is(W.texture2d)) {
      part.textures.set(t.id(W.id), {
        path: t.get(W.path) ?? "",
        contenttype: t.get(W.contenttype) ?? "",
        tilestyleu: t.get(W.tilestyleu),
        tilestylev: t.get(W.tilestylev),
        filter: t.get(W.filter)
      });
    } else if (t.is(W.pbmetallicdisplayproperties)) {
      this.openGroup("metallic", part.metallic, []);
    } else if (t.is(W.pbmetallic) && this.group?.kind === "metallic") {
      part.metallic.get(this.group.id).push({ metallicness: parseFloat(t.get(W.metallicness) ?? ""), roughness: parseFloat(t.get(W.roughness) ?? "") });
    }
  }
  close() {
    const t = this.tags;
    if (this.inMesh && t.is(W.mesh))
      this.closeMesh();
    else if (this.object && t.is(W.object))
      this.closeObject();
    else if (this.group && (t.is(W.basematerials) || t.is(W.colorgroup) || t.is(W.texture2dgroup) || t.is(W.pbmetallicdisplayproperties)))
      this.group = void 0;
  }
  openGroup(kind, map, value) {
    const id = this.tags.id(W.id);
    map.set(id, value);
    this.group = this.tags.empty ? void 0 : { kind, id };
  }
  ref() {
    const t = this.tags;
    return { objectid: t.id(W.objectid), path: t.get(W.path), transform: t.get(W.transform) };
  }
  closeMesh() {
    this.inMesh = false;
    if (!this.object)
      return;
    const n = this.triangleCount;
    this.object.mesh = {
      positions: this.positions.slice(0, this.vertexCount * 3),
      vertexCount: this.vertexCount,
      triangles: this.triangles.slice(0, n * 3),
      triangleCount: n,
      props: this.props?.slice(0, n * 4)
    };
    this.positions = new Float32Array(3 * 1024);
    this.triangles = new Uint32Array(3 * 1024);
    this.props = void 0;
  }
  closeObject() {
    if (this.inMesh)
      this.closeMesh();
    const object = this.object;
    this.object = void 0;
    this.part.objects.set(object.id, object);
  }
}
function grow(a, length) {
  const out = new Int32Array(length).fill(-1);
  out.set(a);
  return out;
}
function matrixOf(THREE, transform) {
  const m = new THREE.Matrix4();
  const t = transform?.trim().split(/\s+/).map(Number) ?? [];
  if (t.length === 12 && t.every(Number.isFinite))
    m.set(t[0], t[3], t[6], t[9], t[1], t[4], t[7], t[10], t[2], t[5], t[8], t[11], 0, 0, 0, 1);
  return m;
}
class Builder {
  THREE;
  bytes;
  entries;
  pacer;
  parts = /* @__PURE__ */ new Map();
  all = false;
  constructor(THREE, bytes, entries, pacer) {
    this.THREE = THREE;
    this.bytes = bytes;
    this.entries = entries;
    this.pacer = pacer;
  }
  /** The model part of a part name, read once. */
  part(path) {
    const entry = entryOf(this.entries, path);
    if (!entry)
      return Promise.reject(new Error(`3MF: the package has no part ${path}.`));
    let part = this.parts.get(entry.name);
    if (!part) {
      part = (async () => {
        const data = await unpack(this.bytes, entry, this.pacer);
        const reader = new ModelReader(data, entry.name);
        while (!reader.run(this.pacer.until))
          await this.pacer.pause();
        return reader.part;
      })();
      this.parts.set(entry.name, part);
    }
    return part;
  }
  /**
   * The object of an id. A reference without a path that its part does not have looks in the other
   * model parts of the package, as ThreeMFLoader does (it keeps the objects of all parts in one map).
   */
  async object(part, id) {
    const own = part.objects.get(id);
    if (own)
      return [part, own];
    if (!this.all) {
      this.all = true;
      for (const name of this.entries.keys())
        if (/^3D\/.*\.model$/i.test(name))
          await this.part(name).catch(() => void 0);
    }
    for (const other of this.parts.values()) {
      const found = (await other.catch(() => void 0))?.objects.get(id);
      if (found)
        return [await other, found];
    }
    return void 0;
  }
  /** Adds the meshes of the object `ref` to `group`, with the transform `outer` and that of the reference. */
  async place(part, ref, outer, group, depth = 0) {
    if (depth > 32)
      return;
    const target = ref.path ? await this.part(ref.path) : part;
    const found = await this.object(target, ref.objectid);
    if (!found)
      return;
    const [home, object] = found;
    const matrix = outer.clone().multiply(matrixOf(this.THREE, ref.transform));
    if (object.mesh) {
      object.built ??= this.meshes(home, object);
      for (const { geometry, material } of await object.built) {
        const mesh = new this.THREE.Mesh(geometry, material);
        mesh.name = object.name ?? "";
        mesh.matrixAutoUpdate = false;
        mesh.matrix.copy(matrix);
        matrix.decompose(mesh.position, mesh.quaternion, mesh.scale);
        group.add(mesh);
      }
    } else {
      for (const component of object.components)
        await this.place(home, component, matrix, group, depth + 1);
    }
  }
  /**
   * The geometries and materials of a mesh object. As ThreeMFLoader: the triangles of each property
   * group (`pid` of the triangle, else of the object) form one mesh. Base materials split further by
   * the index. A colour group gives vertex colours, a texture group a texture. Triangles without
   * properties keep the indexed geometry and the default material.
   */
  async meshes(part, object) {
    const THREE = this.THREE;
    const mesh = object.mesh;
    const { positions, triangles, triangleCount: count, props } = mesh;
    const out = [];
    const indexed = (index) => {
      const geometry = new THREE.BufferGeometry();
      geometry.setIndex(new THREE.BufferAttribute(index, 1));
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const material = new THREE.MeshPhongMaterial({ name: THREE.Loader.DEFAULT_MATERIAL_NAME, color: 16777215, flatShading: true });
      out.push({ geometry, material });
    };
    if (!props && object.pid < 0) {
      indexed(triangles);
      return out;
    }
    const groupOf = new Int32Array(count);
    const sizes = /* @__PURE__ */ new Map();
    await chunks(count, this.pacer, (from, to) => {
      for (let t = from; t < to; t++) {
        const pid = props && props[t * 4] >= 0 ? props[t * 4] : object.pid;
        groupOf[t] = pid;
        sizes.set(pid, (sizes.get(pid) ?? 0) + 1);
      }
    });
    const lists = /* @__PURE__ */ new Map();
    const fill = /* @__PURE__ */ new Map();
    for (const [pid, size] of sizes) {
      lists.set(pid, new Uint32Array(size));
      fill.set(pid, 0);
    }
    await chunks(count, this.pacer, (from, to) => {
      for (let t = from; t < to; t++) {
        const pid = groupOf[t], i = fill.get(pid);
        lists.get(pid)[i] = t;
        fill.set(pid, i + 1);
      }
    });
    const p1 = (t) => props && props[t * 4 + 1] >= 0 ? props[t * 4 + 1] : Math.max(0, object.pindex);
    const flat = async (list) => {
      const data = new Float32Array(list.length * 9);
      await chunks(list.length, this.pacer, (from, to) => {
        for (let i = from; i < to; i++) {
          const t = list[i];
          for (let k = 0; k < 3; k++) {
            const v = triangles[t * 3 + k] * 3, o = i * 9 + k * 3;
            data[o] = positions[v];
            data[o + 1] = positions[v + 1];
            data[o + 2] = positions[v + 2];
          }
        }
      });
      return data;
    };
    for (const [pid, list] of lists) {
      const bases = part.bases.get(pid), colours = part.colours.get(pid), texgroup = part.texgroups.get(pid);
      if (texgroup) {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.BufferAttribute(await flat(list), 3));
        const uv = new Float32Array(list.length * 6), uvs = texgroup.uvs;
        for (let i = 0; i < list.length; i++) {
          const t = list[i], a = p1(t);
          const b = props && props[t * 4 + 2] >= 0 ? props[t * 4 + 2] : a, c = props && props[t * 4 + 3] >= 0 ? props[t * 4 + 3] : a;
          uv[i * 6] = uvs[a * 2];
          uv[i * 6 + 1] = uvs[a * 2 + 1];
          uv[i * 6 + 2] = uvs[b * 2];
          uv[i * 6 + 3] = uvs[b * 2 + 1];
          uv[i * 6 + 4] = uvs[c * 2];
          uv[i * 6 + 5] = uvs[c * 2 + 1];
        }
        geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
        const map = await this.texture(part, texgroup.texid);
        out.push({ geometry, material: new THREE.MeshPhongMaterial({ map, flatShading: true }) });
      } else if (bases) {
        const byIndex = /* @__PURE__ */ new Map();
        for (let i = 0; i < list.length; i++) {
          const index = p1(list[i]);
          let l = byIndex.get(index);
          if (!l)
            byIndex.set(index, l = []);
          l.push(list[i]);
        }
        for (const [index, l] of byIndex) {
          const geometry = new THREE.BufferGeometry();
          geometry.setAttribute("position", new THREE.BufferAttribute(await flat(Uint32Array.from(l)), 3));
          out.push({ geometry, material: this.baseMaterial(part, pid, bases, index) });
        }
      } else if (colours) {
        const linear = colours.map((c) => new THREE.Color().setStyle(c.substring(0, 7), THREE.SRGBColorSpace));
        const black = new THREE.Color(0, 0, 0);
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.BufferAttribute(await flat(list), 3));
        const colour = new Float32Array(list.length * 9);
        await chunks(list.length, this.pacer, (from, to) => {
          for (let i = from; i < to; i++) {
            const t = list[i], a = p1(t);
            const b = props && props[t * 4 + 2] >= 0 ? props[t * 4 + 2] : a, c = props && props[t * 4 + 3] >= 0 ? props[t * 4 + 3] : a;
            (linear[a] ?? black).toArray(colour, i * 9);
            (linear[b] ?? black).toArray(colour, i * 9 + 3);
            (linear[c] ?? black).toArray(colour, i * 9 + 6);
          }
        });
        geometry.setAttribute("color", new THREE.BufferAttribute(colour, 3));
        out.push({ geometry, material: new THREE.MeshPhongMaterial({ vertexColors: true, flatShading: true }) });
      } else {
        if (list.length === count) {
          indexed(triangles);
          continue;
        }
        const index = new Uint32Array(list.length * 3);
        for (let i = 0; i < list.length; i++)
          index.set(triangles.subarray(list[i] * 3, list[i] * 3 + 3), i * 3);
        indexed(index);
      }
    }
    return out;
  }
  /** The material of a base material, shared by all meshes of the part that use it. */
  baseMaterial(part, pid, bases, index) {
    const THREE = this.THREE;
    const key = `${pid}/${index}`;
    let material = part.materials.get(key);
    if (material)
      return material;
    const base = bases[index];
    if (!base) {
      material = new THREE.MeshPhongMaterial({ name: THREE.Loader.DEFAULT_MATERIAL_NAME, color: 16777215, flatShading: true });
    } else {
      const metallic = part.metallic.get(base.displaypropertiesid)?.[base.index];
      const m = metallic ? new THREE.MeshStandardMaterial({ flatShading: true, roughness: metallic.roughness, metalness: metallic.metallicness }) : new THREE.MeshPhongMaterial({ flatShading: true });
      m.name = base.name;
      m.color.setStyle(base.displaycolor.substring(0, 7), THREE.SRGBColorSpace);
      if (base.displaycolor.length === 9)
        m.opacity = parseInt(base.displaycolor.substring(7, 9), 16) / 255;
      material = m;
    }
    part.materials.set(key, material);
    return material;
  }
  /** The texture of a texture2d resource, loaded before the model shows. Null when the image cannot load. */
  async texture(part, id) {
    const THREE = this.THREE;
    const info = part.textures.get(id);
    const entry = info && entryOf(this.entries, info.path);
    if (!info || !entry)
      return null;
    const url = URL.createObjectURL(new Blob([await unpack(this.bytes, entry)], { type: info.contenttype }));
    try {
      const texture = await new THREE.TextureLoader().loadAsync(url);
      texture.colorSpace = THREE.SRGBColorSpace;
      const wrap = (style) => style === "mirror" ? THREE.MirroredRepeatWrapping : style === "clamp" || style === "none" ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
      texture.wrapS = wrap(info.tilestyleu);
      texture.wrapT = wrap(info.tilestylev);
      if (info.filter === "nearest") {
        texture.magFilter = texture.minFilter = THREE.NearestFilter;
        texture.generateMipmaps = false;
      } else if (info.filter === "linear") {
        texture.magFilter = texture.minFilter = THREE.LinearFilter;
        texture.generateMipmaps = false;
      } else {
        texture.magFilter = THREE.LinearFilter;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
      }
      return texture;
    } catch {
      return null;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}
async function startPart(bytes, entries) {
  const rels = entryOf(entries, "_rels/.rels");
  if (rels) {
    const xml = utf8.decode(await unpack(bytes, rels));
    let fallback;
    for (const [tag] of xml.matchAll(/<(?:\w+:)?Relationship\s[^>]*>/g)) {
      const target = /\sTarget\s*=\s*(["'])(.*?)\1/.exec(tag)?.[2];
      const type = /\sType\s*=\s*(["'])(.*?)\1/.exec(tag)?.[2];
      if (!target)
        continue;
      if (type?.endsWith("/3dmodel") && entryOf(entries, target))
        return target;
      if (/\.model$/i.test(target) && entryOf(entries, target))
        fallback ??= target;
    }
    if (fallback)
      return fallback;
  }
  const top = [...entries.keys()].find((name) => /^3D\/[^/]*\.model$/i.test(name));
  if (!top)
    throw new Error("3MF: the package has no 3D model.");
  return top;
}
async function parseThreeMF(THREE, data, options = {}) {
  const pacer = new Pacer(options.signal, options.budget ?? 25);
  const bytes = new Uint8Array(data);
  const entries = readZip(bytes);
  const builder = new Builder(THREE, bytes, entries, pacer);
  const start = await startPart(bytes, entries);
  const root = await builder.part(start);
  const group = new THREE.Group();
  for (const item of root.items)
    await builder.place(root, item, new THREE.Matrix4(), group);
  return group;
}
export {
  parseThreeMF
};
//# sourceMappingURL=three-mf.js.map
