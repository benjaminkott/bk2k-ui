import "./tokens-B-dk20vn.js";
import "./directive-CwRgozUW.js";
import "./layout-C9YVmIWa.js";
import "./if-defined-Jy3ojgpy.js";
import "./link--LWXu_Hm.js";
import "./resolve-length-CwcuUiH_.js";
import "./anchor-Dv7Zhfv4.js";
import "./registry-BWY8tU_Q.js";
import "./shortcuts-ZyR_YE_q.js";
import "./../bk-kbd.js";
import "./../bk-tooltip.js";
import "./submit-BFiXnMTZ.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./label-DmUQDmlB.js";
import { a, n as s, u as ce } from "./lit-CE6ENMV5.js";
import { c as rt, i, t as e } from "./define-DhPnT8na.js";
import { t as o } from "./style-map-BYZZXTL2.js";
import { c as t, t as c } from "./i18n-CZhU98gG.js";
import { n as l } from "./events-CslF_ewR.js";
import { t as u } from "./loading-DJ3qrupp.js";
import { n as d } from "./slots-C2tjcZWf.js";
import { C as f, t as p } from "./styles-BzahBZEO.js";
import "../bk-button.js";
import "./bk-icon-B8wE5OBX.js";
import "../bk-spinner.js";
import "./arrow-down-CaU2LOAq.js";
import "./arrow-up-BebhA1Kr.js";
import "./chevron-left-C4-IZ6bC.js";
import "./chevron-right-C5EFg70Y.js";
import "./error-CTe8j4Kh.js";
import "./fit-screen-C2TIffPk.js";
import "./refresh-CyjxOvYe.js";
import "./rotate-left-gigVZRaL.js";
import "./rotate-right-Bk-ETAK0.js";
import "./zoom-in-DPmFJKxj.js";
import "./zoom-out-C80mafKo.js";
// dist/internal/lightness.js
var m = .37, ee = .92;
function h(e, t, n) {
	let r = (e + .3963377774 * t + .2158037573 * n) ** 3, i = (e - .1055613458 * t - .0638541728 * n) ** 3, a = (e - .0894841775 * t - 1.291485548 * n) ** 3;
	return [
		4.0767416621 * r - 3.3077115913 * i + .2309699292 * a,
		-1.2684380046 * r + 2.6097574011 * i - .3413193965 * a,
		-.0041960863 * r - .7034186147 * i + 1.707614701 * a
	];
}
function g(e, t, n) {
	let r = Math.cbrt(.4122214708 * e + .5363325363 * t + .0514459929 * n), i = Math.cbrt(.2119034982 * e + .6806995451 * t + .1073969566 * n), a = Math.cbrt(.0883024619 * e + .2817188376 * t + .6299787005 * n), o = .2104542553 * r + .793617785 * i - .0040720468 * a;
	if (o >= .37 && o <= .92) return [
		e,
		t,
		n
	];
	let s = o < .37 ? m : ee, c = 1.9779984951 * r - 2.428592205 * i + .4505937099 * a, l = .0259040371 * r + .7827717662 * i - .808675766 * a, u = h(s, c, l);
	if (u.some((e) => e < 0 || e > 1)) {
		let e = 0, t = 1;
		for (let n = 0; n < 12; n++) {
			let n = (e + t) / 2;
			h(s, c * n, l * n).some((e) => e < 0 || e > 1) ? t = n : e = n;
		}
		u = h(s, c * e, l * e);
	}
	return u.map((e) => Math.min(1, Math.max(0, e)));
}
// dist/internal/three-mf.js
var te = class {
	signal;
	budget;
	deadline;
	constructor(e, t) {
		this.signal = e, this.budget = t, e?.throwIfAborted(), this.deadline = performance.now() + t;
	}
	get until() {
		return this.deadline;
	}
	get aborted() {
		return !!this.signal?.aborted;
	}
	async pause() {
		await new Promise((e) => {
			let t = new MessageChannel();
			t.port1.onmessage = () => {
				t.port1.close(), e();
			}, t.port2.postMessage(null);
		}), this.signal?.throwIfAborted(), this.deadline = performance.now() + this.budget;
	}
	async tick() {
		performance.now() > this.deadline && await this.pause();
	}
}, _ = 32768;
async function v(e, t, n) {
	for (let r = 0; r < e; r += _) n(r, Math.min(e, r + _)), await t.tick();
}
var y = new TextDecoder();
async function b(e, t, n) {
	let r = new DataView(e.buffer, e.byteOffset, e.byteLength), i = t.offset;
	if (i + 30 > e.length || r.getUint32(i, !0) !== 67324752) throw Error(`3MF: the zip entry ${t.name} is broken.`);
	if (t.flags & 1) throw Error(`3MF: the zip entry ${t.name} is encrypted.`);
	let a = i + 30 + r.getUint16(i + 26, !0) + r.getUint16(i + 28, !0);
	if (a + t.packed > e.length) throw Error(`3MF: the zip entry ${t.name} is broken.`);
	let o = e.subarray(a, a + t.packed);
	if (t.method === 0) return o;
	if (t.method !== 8) throw Error(`3MF: the zip entry ${t.name} uses an unknown compression.`);
	let s = 0, c = new ReadableStream({ pull(e) {
		s >= o.length ? e.close() : e.enqueue(o.subarray(s, s += ne));
	} }, { highWaterMark: 0 }), l = new Uint8Array(t.size), u = 0;
	try {
		let e = c.pipeThrough(new DecompressionStream("deflate-raw")).getReader();
		for (;;) {
			let { done: t, value: r } = await e.read();
			if (t) break;
			if (u + r.length > l.length) throw Error("too long");
			l.set(r, u), u += r.length, n && performance.now() > n.until && await n.pause();
		}
	} catch (e) {
		throw n?.aborted ? e : Error(`3MF: cannot inflate the zip entry ${t.name}.`);
	}
	if (u !== t.size) throw Error(`3MF: the zip entry ${t.name} is broken.`);
	return l;
}
var ne = 65536;
function x(e, t) {
	let n = t.replace(/^\/+/, "");
	try {
		n = decodeURIComponent(n);
	} catch {}
	let r = e.get(n);
	if (r) return r;
	let i = n.toLowerCase();
	for (let [t, n] of e) if (t.toLowerCase() === i) return n;
}
var S = 60, C = 62, w = 47, re = 63, ie = 33, T = 61, ae = 34, oe = 39, E = 58, D = 45, se = 91, O = (e) => e === 32 || e === 10 || e === 13 || e === 9, n = (e) => new TextEncoder().encode(e);
function k(e, t, n) {
	for (let r = e.indexOf(t[0], n); r >= 0; r = e.indexOf(t[0], r + 1)) {
		let n = 1;
		for (; n < t.length && e[r + n] === t[n];) n++;
		if (n === t.length) return r;
	}
	return -1;
}
var le = n("?>"), A = n("-->"), ue = n("]]>"), de = Array.from({ length: 23 }, (e, t) => 10 ** t), j = (e, t, n) => String.fromCharCode(...e.subarray(t, n));
function M(e, t, n) {
	let r = t, i = !1;
	e[r] === D ? (i = !0, r++) : e[r] === 43 && r++;
	let a = 0, o = 0, s = 0;
	for (; r < n; r++) {
		let t = e[r] - 48;
		if (t < 0 || t > 9) break;
		a = a * 10 + t, o++;
	}
	if (r < n && e[r] === 46) for (r++; r < n; r++) {
		let t = e[r] - 48;
		if (t < 0 || t > 9) break;
		a = a * 10 + t, o++, s++;
	}
	if (r !== n || o === 0 || o > 15) return parseFloat(j(e, t, n));
	let c = s ? a / de[s] : a;
	return i ? -c : c;
}
function N(e, t, n) {
	let r = 0, i = t;
	for (; i < n; i++) {
		let t = e[i] - 48;
		if (t < 0 || t > 9) break;
		r = r * 10 + t;
	}
	return i === n && n > t ? r : parseInt(j(e, t, n), 10);
}
var et = /&(?:#x([0-9a-f]+)|#([0-9]+)|(amp|lt|gt|quot|apos));/gi, tt = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: "\"",
	apos: "'"
};
function P(e, t, n) {
	let r = y.decode(e.subarray(t, n));
	return r.includes("&") ? r.replace(et, (e, t, n, r) => r ? tt[r.toLowerCase()] : String.fromCodePoint(parseInt(t ?? n, t ? 16 : 10))) : r;
}
var F = class {
	b;
	pos = 0;
	end = !1;
	empty = !1;
	nameStart = 0;
	localStart = 0;
	nameEnd = 0;
	attrs = /* @__PURE__ */ new Int32Array(64);
	count = 0;
	constructor(e) {
		this.b = e;
	}
	next() {
		let e = this.b, t = e.length;
		for (;;) {
			let n = e.indexOf(S, this.pos);
			if (n < 0) return this.pos = t, !1;
			let r = n + 1, i = e[r];
			if (i === re) {
				let n = k(e, le, r);
				this.pos = n < 0 ? t : n + 2;
				continue;
			}
			if (i === ie) {
				let n = e[r + 1] === D ? k(e, A, r) : e[r + 1] === se ? k(e, ue, r) : e.indexOf(C, r);
				this.pos = n < 0 ? t : n + 1;
				continue;
			}
			for (this.end = i === w, this.end && r++, this.nameStart = this.localStart = r; r < t; r++) {
				let t = e[r];
				if (t === C || t === w || O(t)) break;
				t === E && (this.localStart = r + 1);
			}
			this.nameEnd = r, this.empty = !1;
			let a = 0;
			for (;;) {
				for (; r < t && O(e[r]);) r++;
				if (r >= t) throw Error("3MF: the XML of a model ends inside a tag.");
				let n = e[r];
				if (n === C) {
					r++;
					break;
				}
				if (n === w) {
					this.empty = !0, r++;
					continue;
				}
				let i = r;
				for (; r < t && e[r] !== T && e[r] !== C && e[r] !== w && !O(e[r]);) r++;
				let o = r;
				for (; r < t && O(e[r]);) r++;
				if (e[r] !== T) throw Error("3MF: the XML of a model has an attribute without a value.");
				for (r++; r < t && O(e[r]);) r++;
				let s = e[r];
				if (s !== ae && s !== oe) throw Error("3MF: the XML of a model has a value without quotes.");
				let c = e.indexOf(s, r + 1);
				if (c < 0) throw Error("3MF: the XML of a model ends inside a value.");
				if (a * 4 + 4 > this.attrs.length) {
					let e = new Int32Array(this.attrs.length * 2);
					e.set(this.attrs), this.attrs = e;
				}
				let l = this.attrs, u = a * 4;
				l[u] = i, l[u + 1] = o, l[u + 2] = r + 1, l[u + 3] = c, a++, r = c + 1;
			}
			return this.count = a, this.pos = r, !0;
		}
	}
	is(e) {
		let t = this.localStart;
		if (this.nameEnd - t !== e.length) return !1;
		for (let n = 0; n < e.length; n++) if (this.b[t + n] !== e[n]) return !1;
		return !0;
	}
	prefix() {
		return this.localStart === this.nameStart ? "" : j(this.b, this.nameStart, this.localStart - 1);
	}
	find(e) {
		let t = this.attrs, n = this.b;
		e: for (let r = 0; r < this.count; r++) {
			let i = t[r * 4], a = t[r * 4 + 1], o = i;
			for (let e = i; e < a; e++) n[e] === E && (o = e + 1);
			if (a - o === e.length) {
				for (let t = 0; t < e.length; t++) if (n[o + t] !== e[t]) continue e;
				return r;
			}
		}
		return -1;
	}
	get(e) {
		let t = this.find(e);
		return t < 0 ? void 0 : P(this.b, this.attrs[t * 4 + 2], this.attrs[t * 4 + 3]);
	}
	id(e) {
		let t = this.find(e);
		if (t < 0) return -1;
		let n = N(this.b, this.attrs[t * 4 + 2], this.attrs[t * 4 + 3]);
		return Number.isFinite(n) ? n : -1;
	}
}, I = "http://schemas.microsoft.com/3dmanufacturing/core/2015/02", L = {
	model: n("model"),
	object: n("object"),
	mesh: n("mesh"),
	vertex: n("vertex"),
	triangle: n("triangle"),
	component: n("component"),
	basematerials: n("basematerials"),
	base: n("base"),
	build: n("build"),
	item: n("item"),
	colorgroup: n("colorgroup"),
	color: n("color"),
	texture2d: n("texture2d"),
	texture2dgroup: n("texture2dgroup"),
	tex2coord: n("tex2coord"),
	pbmetallicdisplayproperties: n("pbmetallicdisplayproperties"),
	pbmetallic: n("pbmetallic"),
	id: n("id"),
	name: n("name"),
	type: n("type"),
	pid: n("pid"),
	pindex: n("pindex"),
	objectid: n("objectid"),
	transform: n("transform"),
	path: n("path"),
	displaycolor: n("displaycolor"),
	displaypropertiesid: n("displaypropertiesid"),
	texid: n("texid"),
	contenttype: n("contenttype"),
	tilestyleu: n("tilestyleu"),
	tilestylev: n("tilestylev"),
	filter: n("filter"),
	u: n("u"),
	v: n("v"),
	metallicness: n("metallicness"),
	roughness: n("roughness")
}, R = class {
	tags;
	corePrefix = "";
	object;
	inMesh = !1;
	positions = /* @__PURE__ */ new Float32Array(3072);
	vertexCount = 0;
	triangles = /* @__PURE__ */ new Uint32Array(3072);
	triangleCount = 0;
	props;
	group;
	part;
	constructor(e, t) {
		this.tags = new F(e), this.part = {
			path: t,
			objects: /* @__PURE__ */ new Map(),
			bases: /* @__PURE__ */ new Map(),
			colours: /* @__PURE__ */ new Map(),
			textures: /* @__PURE__ */ new Map(),
			texgroups: /* @__PURE__ */ new Map(),
			metallic: /* @__PURE__ */ new Map(),
			items: [],
			materials: /* @__PURE__ */ new Map()
		};
	}
	core() {
		let e = this.tags;
		return e.localStart === e.nameStart || !!this.corePrefix && e.prefix() === this.corePrefix;
	}
	run(e) {
		let t = this.tags, n = t.b, r = 0;
		for (;;) {
			if (!(++r & 1023) && performance.now() > e) return !1;
			if (!t.next()) break;
			let i = t.localStart, a = t.nameEnd - i;
			if (this.inMesh && !t.end) {
				if (a === 6 && n[i] === 118 && t.is(L.vertex)) {
					this.vertex();
					continue;
				}
				if (a === 8 && n[i] === 116 && t.is(L.triangle)) {
					this.triangle();
					continue;
				}
			}
			t.end ? this.close() : this.open();
		}
		return this.object && this.closeObject(), !0;
	}
	vertex() {
		let e = this.tags, t = e.b, n = e.attrs, r = NaN, i = NaN, a = NaN;
		for (let o = 0; o < e.count; o++) {
			let e = n[o * 4];
			if (n[o * 4 + 1] - e !== 1) continue;
			let s = t[e];
			s === 120 ? r = M(t, n[o * 4 + 2], n[o * 4 + 3]) : s === 121 ? i = M(t, n[o * 4 + 2], n[o * 4 + 3]) : s === 122 && (a = M(t, n[o * 4 + 2], n[o * 4 + 3]));
		}
		let o = this.positions, s = this.vertexCount * 3;
		s + 3 > o.length && ((o = new Float32Array(o.length * 2)).set(this.positions), this.positions = o), o[s] = r, o[s + 1] = i, o[s + 2] = a, this.vertexCount++;
	}
	triangle() {
		let e = this.tags, t = e.b, n = e.attrs, r = 0, i = 0, a = 0, o = -1, s = -1, c = -1, l = -1, u = !1;
		for (let d = 0; d < e.count; d++) {
			let e = n[d * 4], f = n[d * 4 + 1] - e;
			if (f === 2) {
				let o = t[e], f = t[e + 1];
				if (o === 118) {
					let e = N(t, n[d * 4 + 2], n[d * 4 + 3]);
					f === 49 ? r = e : f === 50 ? i = e : f === 51 && (a = e);
				} else if (o === 112 && f >= 49 && f <= 51) {
					let e = N(t, n[d * 4 + 2], n[d * 4 + 3]);
					f === 49 ? s = e : f === 50 ? c = e : l = e, u = !0;
				}
			} else f === 3 && t[e] === 112 && t[e + 1] === 105 && t[e + 2] === 100 && (o = N(t, n[d * 4 + 2], n[d * 4 + 3]), u = !0);
		}
		let d = this.triangleCount, f = this.triangles;
		d * 3 + 3 > f.length && ((f = new Uint32Array(f.length * 2)).set(this.triangles), this.triangles = f, this.props &&= function(e, t) {
			let n = new Int32Array(t).fill(-1);
			return n.set(e), n;
		}(this.props, f.length / 3 * 4)), f[d * 3] = r, f[d * 3 + 1] = i, f[d * 3 + 2] = a, u && !this.props && (this.props = new Int32Array(f.length / 3 * 4).fill(-1));
		let p = this.props;
		p && (p[d * 4] = o, p[d * 4 + 1] = s, p[d * 4 + 2] = c, p[d * 4 + 3] = l), this.triangleCount = d + 1;
	}
	open() {
		let e = this.tags, t = this.part;
		if (e.is(L.model)) for (let t = 0; t < e.count; t++) {
			let n = j(e.b, e.attrs[t * 4], e.attrs[t * 4 + 1]);
			n.startsWith("xmlns:") && P(e.b, e.attrs[t * 4 + 2], e.attrs[t * 4 + 3]) === I && (this.corePrefix = n.slice(6));
		}
		else if (e.is(L.object) && this.core()) this.object && this.closeObject(), this.object = {
			id: e.id(L.id),
			name: e.get(L.name),
			type: e.get(L.type),
			pid: e.id(L.pid),
			pindex: e.id(L.pindex),
			components: []
		}, e.empty && this.closeObject();
		else if (e.is(L.mesh) && this.core() && this.object) this.inMesh = !e.empty, this.vertexCount = this.triangleCount = 0, this.props = void 0, e.empty && this.closeMesh();
		else if (e.is(L.component) && this.core() && this.object) this.object.components.push(this.ref());
		else if (e.is(L.item) && this.core()) t.items.push(this.ref());
		else if (e.is(L.basematerials) && this.core()) this.openGroup("bases", t.bases, []);
		else if (e.is(L.base) && this.core() && this.group?.kind === "bases") {
			let n = t.bases.get(this.group.id);
			n.push({
				name: e.get(L.name) ?? "",
				displaycolor: e.get(L.displaycolor) ?? "#ffffff",
				displaypropertiesid: e.id(L.displaypropertiesid),
				index: n.length
			});
		} else e.is(L.colorgroup) ? this.openGroup("colours", t.colours, []) : e.is(L.color) && this.group?.kind === "colours" ? t.colours.get(this.group.id).push(e.get(L.color) ?? "#ffffff") : e.is(L.texture2dgroup) ? this.openGroup("texgroup", t.texgroups, {
			texid: e.id(L.texid),
			uvs: []
		}) : e.is(L.tex2coord) && this.group?.kind === "texgroup" ? t.texgroups.get(this.group.id).uvs.push(parseFloat(e.get(L.u) ?? ""), parseFloat(e.get(L.v) ?? "")) : e.is(L.texture2d) ? t.textures.set(e.id(L.id), {
			path: e.get(L.path) ?? "",
			contenttype: e.get(L.contenttype) ?? "",
			tilestyleu: e.get(L.tilestyleu),
			tilestylev: e.get(L.tilestylev),
			filter: e.get(L.filter)
		}) : e.is(L.pbmetallicdisplayproperties) ? this.openGroup("metallic", t.metallic, []) : e.is(L.pbmetallic) && this.group?.kind === "metallic" && t.metallic.get(this.group.id).push({
			metallicness: parseFloat(e.get(L.metallicness) ?? ""),
			roughness: parseFloat(e.get(L.roughness) ?? "")
		});
	}
	close() {
		let e = this.tags;
		this.inMesh && e.is(L.mesh) ? this.closeMesh() : this.object && e.is(L.object) ? this.closeObject() : this.group && (e.is(L.basematerials) || e.is(L.colorgroup) || e.is(L.texture2dgroup) || e.is(L.pbmetallicdisplayproperties)) && (this.group = void 0);
	}
	openGroup(e, t, n) {
		let r = this.tags.id(L.id);
		t.set(r, n), this.group = this.tags.empty ? void 0 : {
			kind: e,
			id: r
		};
	}
	ref() {
		let e = this.tags;
		return {
			objectid: e.id(L.objectid),
			path: e.get(L.path),
			transform: e.get(L.transform)
		};
	}
	closeMesh() {
		if (this.inMesh = !1, !this.object) return;
		let e = this.triangleCount;
		this.object.mesh = {
			positions: this.positions.slice(0, this.vertexCount * 3),
			vertexCount: this.vertexCount,
			triangles: this.triangles.slice(0, e * 3),
			triangleCount: e,
			props: this.props?.slice(0, e * 4)
		}, this.positions = /* @__PURE__ */ new Float32Array(3072), this.triangles = /* @__PURE__ */ new Uint32Array(3072), this.props = void 0;
	}
	closeObject() {
		this.inMesh && this.closeMesh();
		let e = this.object;
		this.object = void 0, this.part.objects.set(e.id, e);
	}
}, z = class {
	THREE;
	bytes;
	entries;
	pacer;
	parts = /* @__PURE__ */ new Map();
	all = !1;
	constructor(e, t, n, r) {
		this.THREE = e, this.bytes = t, this.entries = n, this.pacer = r;
	}
	part(e) {
		let t = x(this.entries, e);
		if (!t) return Promise.reject(/* @__PURE__ */ Error(`3MF: the package has no part ${e}.`));
		let n = this.parts.get(t.name);
		return n || (n = (async () => {
			let e = new R(await b(this.bytes, t, this.pacer), t.name);
			for (; !e.run(this.pacer.until);) await this.pacer.pause();
			return e.part;
		})(), this.parts.set(t.name, n)), n;
	}
	async object(e, t) {
		let n = e.objects.get(t);
		if (n) return [e, n];
		if (!this.all) {
			this.all = !0;
			for (let e of this.entries.keys()) /^3D\/.*\.model$/i.test(e) && await this.part(e).catch(() => void 0);
		}
		for (let e of this.parts.values()) {
			let n = (await e.catch(() => void 0))?.objects.get(t);
			if (n) return [await e, n];
		}
	}
	async place(e, t, n, r, i = 0) {
		if (i > 32) return;
		let a = t.path ? await this.part(t.path) : e, o = await this.object(a, t.objectid);
		if (!o) return;
		let [s, c] = o, l = n.clone().multiply(function(e, t) {
			let n = new e.Matrix4(), r = t?.trim().split(/\s+/).map(Number) ?? [];
			return r.length === 12 && r.every(Number.isFinite) && n.set(r[0], r[3], r[6], r[9], r[1], r[4], r[7], r[10], r[2], r[5], r[8], r[11], 0, 0, 0, 1), n;
		}(this.THREE, t.transform));
		if (c.mesh) {
			c.built ??= this.meshes(s, c);
			for (let { geometry: e, material: t } of await c.built) {
				let n = new this.THREE.Mesh(e, t);
				n.name = c.name ?? "", n.matrixAutoUpdate = !1, n.matrix.copy(l), l.decompose(n.position, n.quaternion, n.scale), r.add(n);
			}
		} else for (let e of c.components) await this.place(s, e, l, r, i + 1);
	}
	async meshes(e, t) {
		let n = this.THREE, { positions: r, triangles: i, triangleCount: a, props: o } = t.mesh, s = [], c = (e) => {
			let t = new n.BufferGeometry();
			t.setIndex(new n.BufferAttribute(e, 1)), t.setAttribute("position", new n.BufferAttribute(r, 3));
			let i = new n.MeshPhongMaterial({
				name: n.Loader.DEFAULT_MATERIAL_NAME,
				color: 0xffffff,
				flatShading: !0
			});
			s.push({
				geometry: t,
				material: i
			});
		};
		if (!o && t.pid < 0) return c(i), s;
		let l = new Int32Array(a), u = /* @__PURE__ */ new Map();
		await v(a, this.pacer, (e, n) => {
			for (let r = e; r < n; r++) {
				let e = o && o[r * 4] >= 0 ? o[r * 4] : t.pid;
				l[r] = e, u.set(e, (u.get(e) ?? 0) + 1);
			}
		});
		let d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map();
		for (let [e, t] of u) d.set(e, new Uint32Array(t)), f.set(e, 0);
		await v(a, this.pacer, (e, t) => {
			for (let n = e; n < t; n++) {
				let e = l[n], t = f.get(e);
				d.get(e)[t] = n, f.set(e, t + 1);
			}
		});
		let p = (e) => o && o[e * 4 + 1] >= 0 ? o[e * 4 + 1] : Math.max(0, t.pindex), m = async (e) => {
			let t = new Float32Array(e.length * 9);
			return await v(e.length, this.pacer, (n, a) => {
				for (let o = n; o < a; o++) {
					let n = e[o];
					for (let e = 0; e < 3; e++) {
						let a = i[n * 3 + e] * 3, s = o * 9 + e * 3;
						t[s] = r[a], t[s + 1] = r[a + 1], t[s + 2] = r[a + 2];
					}
				}
			}), t;
		};
		for (let [t, r] of d) {
			let l = e.bases.get(t), u = e.colours.get(t), d = e.texgroups.get(t);
			if (d) {
				let t = new n.BufferGeometry();
				t.setAttribute("position", new n.BufferAttribute(await m(r), 3));
				let i = new Float32Array(r.length * 6), a = d.uvs;
				for (let e = 0; e < r.length; e++) {
					let t = r[e], n = p(t), s = o && o[t * 4 + 2] >= 0 ? o[t * 4 + 2] : n, c = o && o[t * 4 + 3] >= 0 ? o[t * 4 + 3] : n;
					i[e * 6] = a[n * 2], i[e * 6 + 1] = a[n * 2 + 1], i[e * 6 + 2] = a[s * 2], i[e * 6 + 3] = a[s * 2 + 1], i[e * 6 + 4] = a[c * 2], i[e * 6 + 5] = a[c * 2 + 1];
				}
				t.setAttribute("uv", new n.BufferAttribute(i, 2));
				let c = await this.texture(e, d.texid);
				s.push({
					geometry: t,
					material: new n.MeshPhongMaterial({
						map: c,
						flatShading: !0
					})
				});
			} else if (l) {
				let i = /* @__PURE__ */ new Map();
				for (let e = 0; e < r.length; e++) {
					let t = p(r[e]), n = i.get(t);
					n || i.set(t, n = []), n.push(r[e]);
				}
				for (let [r, a] of i) {
					let i = new n.BufferGeometry();
					i.setAttribute("position", new n.BufferAttribute(await m(Uint32Array.from(a)), 3)), s.push({
						geometry: i,
						material: this.baseMaterial(e, t, l, r)
					});
				}
			} else if (u) {
				let e = u.map((e) => new n.Color().setStyle(e.substring(0, 7), n.SRGBColorSpace)), t = new n.Color(0, 0, 0), i = new n.BufferGeometry();
				i.setAttribute("position", new n.BufferAttribute(await m(r), 3));
				let a = new Float32Array(r.length * 9);
				await v(r.length, this.pacer, (n, i) => {
					for (let s = n; s < i; s++) {
						let n = r[s], i = p(n), c = o && o[n * 4 + 2] >= 0 ? o[n * 4 + 2] : i, l = o && o[n * 4 + 3] >= 0 ? o[n * 4 + 3] : i;
						(e[i] ?? t).toArray(a, s * 9), (e[c] ?? t).toArray(a, s * 9 + 3), (e[l] ?? t).toArray(a, s * 9 + 6);
					}
				}), i.setAttribute("color", new n.BufferAttribute(a, 3)), s.push({
					geometry: i,
					material: new n.MeshPhongMaterial({
						vertexColors: !0,
						flatShading: !0
					})
				});
			} else {
				if (r.length === a) {
					c(i);
					continue;
				}
				let e = new Uint32Array(r.length * 3);
				for (let t = 0; t < r.length; t++) e.set(i.subarray(r[t] * 3, r[t] * 3 + 3), t * 3);
				c(e);
			}
		}
		return s;
	}
	baseMaterial(e, t, n, r) {
		let i = this.THREE, a = `${t}/${r}`, o = e.materials.get(a);
		if (o) return o;
		let s = n[r];
		if (!s) o = new i.MeshPhongMaterial({
			name: i.Loader.DEFAULT_MATERIAL_NAME,
			color: 0xffffff,
			flatShading: !0
		});
		else {
			let t = e.metallic.get(s.displaypropertiesid)?.[s.index], n = t ? new i.MeshStandardMaterial({
				flatShading: !0,
				roughness: t.roughness,
				metalness: t.metallicness
			}) : new i.MeshPhongMaterial({ flatShading: !0 });
			n.name = s.name, n.color.setStyle(s.displaycolor.substring(0, 7), i.SRGBColorSpace), s.displaycolor.length === 9 && (n.opacity = parseInt(s.displaycolor.substring(7, 9), 16) / 255), o = n;
		}
		return e.materials.set(a, o), o;
	}
	async texture(e, t) {
		let n = this.THREE, r = e.textures.get(t), i = r && x(this.entries, r.path);
		if (!r || !i) return null;
		let a = URL.createObjectURL(new Blob([await b(this.bytes, i)], { type: r.contenttype }));
		try {
			let e = await new n.TextureLoader().loadAsync(a);
			e.colorSpace = n.SRGBColorSpace;
			let t = (e) => e === "mirror" ? n.MirroredRepeatWrapping : e === "clamp" || e === "none" ? n.ClampToEdgeWrapping : n.RepeatWrapping;
			return e.wrapS = t(r.tilestyleu), e.wrapT = t(r.tilestylev), r.filter === "nearest" ? (e.magFilter = e.minFilter = n.NearestFilter, e.generateMipmaps = !1) : r.filter === "linear" ? (e.magFilter = e.minFilter = n.LinearFilter, e.generateMipmaps = !1) : (e.magFilter = n.LinearFilter, e.minFilter = n.LinearMipmapLinearFilter), e;
		} catch {
			return null;
		} finally {
			URL.revokeObjectURL(a);
		}
	}
};
async function nt(e, t) {
	let n = x(t, "_rels/.rels");
	if (n) {
		let r = y.decode(await b(e, n)), i;
		for (let [e] of r.matchAll(/<(?:\w+:)?Relationship\s[^>]*>/g)) {
			let n = /\sTarget\s*=\s*(["'])(.*?)\1/.exec(e)?.[2], r = /\sType\s*=\s*(["'])(.*?)\1/.exec(e)?.[2];
			if (n) {
				if (r?.endsWith("/3dmodel") && x(t, n)) return n;
				/\.model$/i.test(n) && x(t, n) && (i ??= n);
			}
		}
		if (i) return i;
	}
	let r = [...t.keys()].find((e) => /^3D\/[^/]*\.model$/i.test(e));
	if (!r) throw Error("3MF: the package has no 3D model.");
	return r;
}
async function B(e, t, n = {}) {
	let r = new te(n.signal, n.budget ?? 25), i = new Uint8Array(t), a = function(e) {
		let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = e.length, r = -1;
		for (let e = n - 22, i = Math.max(0, n - 22 - 65535); e >= i; e--) if (t.getUint32(e, !0) === 0x6054b50) {
			r = e;
			break;
		}
		if (r < 0) throw Error("3MF: the file is not a zip archive.");
		let i = t.getUint16(r + 10, !0), a = t.getUint32(r + 12, !0), o = t.getUint32(r + 16, !0);
		if (i === 65535 || a === 0xffffffff || o === 0xffffffff) throw Error("3MF: ZIP64 archives are not supported.");
		if (o + a > r) throw Error("3MF: the zip directory is broken.");
		let s = /* @__PURE__ */ new Map(), c = o;
		for (let n = 0; n < i; n++) {
			if (c + 46 > r || t.getUint32(c, !0) !== 33639248) throw Error("3MF: the zip directory is broken.");
			let n = t.getUint16(c + 28, !0), i = {
				name: y.decode(e.subarray(c + 46, c + 46 + n)),
				flags: t.getUint16(c + 8, !0),
				method: t.getUint16(c + 10, !0),
				packed: t.getUint32(c + 20, !0),
				size: t.getUint32(c + 24, !0),
				offset: t.getUint32(c + 42, !0)
			};
			if (i.packed === 0xffffffff || i.size === 0xffffffff || i.offset === 0xffffffff) throw Error("3MF: ZIP64 archives are not supported.");
			s.set(i.name, i), c += 46 + n + t.getUint16(c + 30, !0) + t.getUint16(c + 32, !0);
		}
		return s;
	}(i), o = new z(e, i, a, r), s = await nt(i, a), c = await o.part(s), l = new e.Group();
	for (let t of c.items) await o.place(c, t, new e.Matrix4(), l);
	return l;
}
// dist/internal/three.js
var r = (e) => () => import(
	/* @vite-ignore */
	e
), V = {
	three: r("three"),
	controls: r("three/addons/controls/OrbitControls.js"),
	stl: r("three/addons/loaders/STLLoader.js"),
	obj: r("three/addons/loaders/OBJLoader.js")
}, it, H = !1;
// dist/i18n/parts/en/components/bk-model-viewer.js
t("en", "components/bk-model-viewer", {
	details: "Details",
	loading: "Loading…",
	modelCounter: "{index} of {total}",
	modelError: "Cannot load the model.",
	modelLoading: "Loading the model…",
	modelStatus: "{index} of {total} · {name}",
	modelUnavailable: "Cannot show 3D models on this page.",
	modelViewer: "3D view",
	modelViewerHelp: "Drag the model, or turn and tilt it with the arrow keys. Scroll or press Plus and Minus to zoom. Home resets the view.",
	modelViewerStepHelp: "Page Up and Page Down show the previous or next model.",
	nextModel: "Next model",
	pictureRetry: "Try again",
	previousModel: "Previous model",
	resetView: "Reset view",
	tiltDown: "Tilt down",
	tiltUp: "Tilt up",
	turnLeft: "Turn left",
	turnRight: "Turn right",
	zoomIn: "Zoom in",
	zoomOut: "Zoom out"
});
// dist/components/bk-model-viewer.js
var U = Math.PI / 12, W = .8, G = {
	x: 1.5,
	y: -2.1,
	z: 1.4
}, K = {
	ambient: .7,
	sun: 2.7,
	from: [
		.43,
		-1.03,
		2.44
	]
};
function q(e) {
	if (e.type) return e.type;
	let t = e.src.split(/[?#]/)[0].toLowerCase();
	return t.endsWith(".3mf") ? "3mf" : t.endsWith(".obj") ? "obj" : "stl";
}
var J;
function Y(e) {
	if (!(J ??= document.createElement("canvas").getContext("2d", { willReadFrequently: !0 }))) return [
		128,
		128,
		128,
		255
	];
	J.clearRect(0, 0, 1, 1), J.fillStyle = "#000", J.fillStyle = e, J.fillRect(0, 0, 1, 1);
	let [t, n, r, i] = J.getImageData(0, 0, 1, 1).data;
	return [
		t,
		n,
		r,
		i
	];
}
var X = ([e, t, n]) => e << 16 | t << 8 | n, Z = "bkOwnMaterial";
function Q(e) {
	e && ("isBufferGeometry" in e ? e.dispose() : e.traverse((e) => {
		e.geometry?.dispose();
		for (let t of [e.material ?? [], e.userData?.[Z] ?? []].flat()) t.dispose();
	}));
}
function at(e, t, n, r) {
	t.specular?.setScalar(0);
	let i = t.vertexColors ? n.getAttribute("color") : void 0;
	if (i) {
		if (r.has(i)) return;
		r.add(i);
		let e = [], t = [];
		for (let n = 0; n < i.count; n++) {
			let r = i.getX(n), a = i.getY(n), o = i.getZ(n);
			(r !== e[0] || a !== e[1] || o !== e[2]) && (t = g(...e = [
				r,
				a,
				o
			])), i.setXYZ(n, t[0], t[1], t[2]);
		}
	} else r.has(t) || (r.add(t), t.map ? function(e, t) {
		let n = t.image;
		if (!n?.width || !n.height) return;
		let r = Object.assign(document.createElement("canvas"), {
			width: n.width,
			height: n.height
		}), i = r.getContext("2d", { willReadFrequently: !0 });
		if (!i) return;
		i.drawImage(n, 0, 0);
		let a = i.getImageData(0, 0, r.width, r.height), { data: o } = a, s = new e.Color(), c = /* @__PURE__ */ new Map();
		for (let e = 0; e < o.length; e += 4) {
			let t = o[e] << 16 | o[e + 1] << 8 | o[e + 2], n = c.get(t);
			n === void 0 && (s.setHex(t), n = s.setRGB(...g(s.r, s.g, s.b)).getHex(), c.set(t, n)), o[e] = n >> 16, o[e + 1] = n >> 8 & 255, o[e + 2] = n & 255;
		}
		i.putImageData(a, 0, 0), t.image = r, t.needsUpdate = !0;
	}(e, t.map) : t.color?.setRGB(...g(t.color.r, t.color.g, t.color.b)));
}
var $ = class extends i {
	static properties = {
		src: {},
		type: {},
		label: {},
		color: {},
		fill: {
			type: Boolean,
			reflect: !0
		},
		items: { attribute: !1 },
		index: { type: Number },
		prevLabel: { attribute: "prev-label" },
		nextLabel: { attribute: "next-label" },
		errorLabel: { attribute: "error-label" },
		retryLabel: { attribute: "retry-label" },
		state: { state: !0 },
		stacked: { state: !0 },
		attempt: { state: !0 }
	};
	i18n = new c(this);
	slots = new d(this);
	loader = new u(this);
	resizer = rt(() => this.measure());
	kit;
	renderer;
	scene;
	camera;
	controls;
	model;
	grid;
	partMaterial;
	lights;
	layer;
	overlays = /* @__PURE__ */ new Set();
	frame = 0;
	ticket = 0;
	abort;
	shown = "";
	motion;
	visible = !1;
	sighted = Promise.resolve();
	seen;
	away = 0;
	constructor() {
		super(), this.src = "", this.label = "", this.fill = !1, this.items = [], this.index = 0, this.prevLabel = "", this.nextLabel = "", this.errorLabel = "", this.retryLabel = "", this.state = "empty", this.stacked = !1, this.attempt = 0;
	}
	static styles = [
		p,
		f,
		ce`
    :host { display: block; min-inline-size: 0; }
    .layout { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-model-viewer-gap, var(--bk-space-components)); align-items: start; }
    .layout.side { grid-template-columns: minmax(0, 1fr) var(--bk-model-viewer-details-width, 20rem); }
    .main { display: grid; gap: var(--bk-model-viewer-bar-gap, var(--bk-space-2)); min-inline-size: 0; }
    .stage {
      /* The stage fills its column. With a height, the ratio does not apply: a grid item with a ratio and a height
         takes its width from the height, not from the column. */
      position: relative; overflow: hidden; inline-size: 100%;
      aspect-ratio: var(--bk-model-viewer-ratio, 4/3); block-size: var(--bk-model-viewer-height, auto);
      border-radius: var(--bk-model-viewer-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      background: var(--bk-model-viewer-bg, var(--bk-layer-sunken-bg));
    }
    .view { position: absolute; inset: 0; border-radius: inherit; touch-action: none; }
    .view.ready { cursor: grab; }
    .view.ready:active { cursor: grabbing; }
    .view:focus { outline: none; }
    .view:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .view canvas { display: block; inline-size: 100%; block-size: 100%; }
    .loading { position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none; color: var(--bk-text-faint); }
    .message {
      position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: var(--bk-space-2);
      padding: var(--bk-space-4); text-align: center;
      color: var(--bk-model-viewer-message-fg, var(--bk-text-muted)); font-size: var(--bk-text-sm); line-height: var(--bk-line-height-body);
    }
    .message bk-icon { --bk-icon-size: var(--bk-icon-lg); }
    /* Reads the colours of the scene. A change of a colour (the theme, a scope, the colour of the part)
       runs a short transition, and its end tells the viewer to read them again. */
    .probe {
      position: absolute; inline-size: 0; block-size: 0; visibility: hidden; pointer-events: none;
      color: var(--_bk-model-viewer-own-color, var(--bk-model-viewer-part-color, var(--bk-model-part)));
      background-color: var(--bk-model-viewer-bg, var(--bk-layer-sunken-bg));
      border-block-start: var(--bk-border-width) solid var(--bk-model-viewer-grid, var(--bk-line));
      transition: color 1ms, background-color 1ms, border-block-start-color 1ms;
    }
    .stack-probe { position: absolute; inline-size: var(--bk-model-viewer-stack-below, 56rem); block-size: 0; visibility: hidden; pointer-events: none; }
    .bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-2); }
    .status {
      flex: 1 1 8rem; min-inline-size: 0; overflow-wrap: anywhere; font-size: var(--bk-text-sm); line-height: var(--bk-line-height-body);
      font-variant-numeric: tabular-nums; color: var(--bk-model-viewer-status-fg, var(--bk-text-muted));
    }
    .tools, .nav { display: flex; align-items: center; gap: var(--bk-model-viewer-tools-gap, var(--bk-space-1)); }
    .end { display: flex; align-items: center; gap: var(--bk-space-2); }
    :host(:dir(rtl)) .nav bk-button { scale: -1 1; }
    .details { min-inline-size: 0; }
    .details[hidden] { display: none; }
    /* fill: the viewer takes the height of its container. The view stretches over the row that the bar leaves, and
       the details scroll on their own. A minimum height keeps the view usable in a low container: then the container scrolls. */
    :host([fill]) { block-size: 100%; }
    :host([fill]) .layout { block-size: 100%; grid-template-rows: 1fr; align-items: stretch; }
    :host([fill]) .layout.below { grid-template-rows: 1fr fit-content(var(--bk-model-viewer-details-height, 40%)); }
    :host([fill]) .main { grid-template-rows: 1fr auto; }
    :host([fill]) .stage { aspect-ratio: auto; min-block-size: var(--bk-model-viewer-min-height, 10rem); }
    :host([fill]) .details { overflow: auto; overscroll-behavior: contain; }
    @media (forced-colors: active) { .stage { border: var(--bk-border-width) solid CanvasText; } }
  `
	];
	get current() {
		return this.items[this.index] ?? {
			src: this.src,
			label: this.label,
			type: this.type,
			color: this.color
		};
	}
	get partColour() {
		return this.current.color || this.color || "";
	}
	get many() {
		return this.items.length > 1;
	}
	connectedCallback() {
		super.connectedCallback(), this.motion = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)"), this.motion?.addEventListener("change", this.onMotion);
		let e;
		this.sighted = new Promise((t) => e = t), this.seen = new IntersectionObserver(([t]) => {
			this.visible = t.isIntersecting, e(), clearTimeout(this.away), this.visible ? this.attach() : this.away = window.setTimeout(() => this.release(), 1e3);
		}, { rootMargin: "50%" }), this.seen.observe(this);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.motion?.removeEventListener("change", this.onMotion), this.resizer.disconnect(), this.seen?.disconnect(), this.seen = void 0, clearTimeout(this.away), this.visible = !1, this.teardown();
	}
	willUpdate(e) {
		if (e.has("items") || e.has("index")) {
			let e = this.items.length;
			e && (this.index < 0 || this.index >= e) && (this.index = Math.min(Math.max(0, this.index), e - 1));
		}
		this.loader.set(this.state === "loading");
	}
	firstUpdated() {
		let e = this.renderRoot;
		for (let t of [
			".layout",
			".stage",
			".stack-probe"
		]) {
			let n = e.querySelector(t);
			n && this.resizer.observe(n);
		}
	}
	updated(e) {
		let t = this.current, n = t.src ? `${t.src}|${q(t)}|${this.attempt}` : "";
		n === this.shown ? (e.has("color") || e.has("items") || e.has("index")) && this.applyColours() : this.load(n);
	}
	measure() {
		let e = this.renderRoot.querySelector(".layout"), t = this.renderRoot.querySelector(".stack-probe");
		if (e && t) {
			let n = e.getBoundingClientRect().width < t.getBoundingClientRect().width;
			n !== this.stacked && (this.stacked = n);
		}
		return this.readView();
	}
	resize() {
		this.readView()();
	}
	readView() {
		let e = this.renderRoot.querySelector(".stage");
		if (!e) return () => {};
		let t = e.clientWidth, n = e.clientHeight;
		return () => {
			t && n && this.renderer && this.camera && (this.renderer.setSize(t, n, !1), this.camera.aspect = t / n, this.camera.updateProjectionMatrix(), this.requestRender());
		};
	}
	async ensureScene() {
		if (this.scene) return !0;
		if (this.kit ??= await (it ??= (async () => {
			let [e, t] = await Promise.all([V.three(), V.controls()]);
			return {
				THREE: e,
				OrbitControls: t.OrbitControls,
				parse: async (t, n, r) => {
					if (t === "3mf") return B(e, n, { signal: r });
					let i = await V[t]();
					return t === "stl" ? new i.STLLoader().parse(n) : new i.OBJLoader().parse(new TextDecoder().decode(n));
				}
			};
		})().catch((e) => {
			throw H || (H = !0, console.error("bk-model-viewer: cannot load the package \"three\" (an optional peer dependency of @bk2k/ui). With a bundler: install three and import \"@bk2k/ui/model-viewer-three.js\" once. Without a bundler: map \"three\" and \"three/addons/\" in the import map of the page.", e)), e;
		})), !this.isConnected) return !1;
		if (this.scene) return !0;
		let { THREE: e, OrbitControls: t } = this.kit, n = new e.Scene(), r = new e.PerspectiveCamera(35, 1, .1, 5e3);
		r.up.set(0, 0, 1), n.add(new e.AmbientLight(0xffffff, K.ambient));
		let i = new e.DirectionalLight(0xffffff, K.sun);
		i.position.set(...K.from);
		let a = new e.Group().add(i);
		n.add(a), this.lights = a, this.layer = new e.Group(), n.add(this.layer);
		let o = new t(r);
		return o.enableDamping = !this.motion?.matches, o.dampingFactor = .25, o.addEventListener("change", this.requestRender), Object.assign(this, {
			scene: n,
			camera: r,
			controls: o
		}), await this.sighted, this.isConnected ? (this.attach(), !0) : !1;
	}
	attach() {
		if (this.renderer || !this.visible || !this.scene || !this.kit) return !0;
		let e = this.renderRoot.querySelector(".view"), t;
		if (!e) return !0;
		try {
			t = new this.kit.THREE.WebGLRenderer({
				antialias: !0,
				alpha: !0
			});
		} catch {
			return this.ticket++, this.abort?.abort(), this.clearModel(), this.state = "unavailable", !1;
		}
		return t.setPixelRatio(Math.min(window.devicePixelRatio, 2)), t.domElement.setAttribute("aria-hidden", "true"), e.append(t.domElement), this.renderer = t, this.controls.connect(t.domElement), this.resize(), this.applyColours(), this.model && this.updateOverlays(), !0;
	}
	release() {
		cancelAnimationFrame(this.frame), this.frame = 0, this.renderer &&= (this.controls && (this.controls.disconnect(), this.controls.domElement = null), this.renderer.dispose(), this.renderer.forceContextLoss(), this.renderer.domElement.remove(), void 0);
	}
	async load(e) {
		this.shown = e;
		let t = ++this.ticket;
		if (this.abort?.abort(), this.abort = void 0, !e) {
			this.clearModel(), this.state = "empty";
			return;
		}
		if (!this.isConnected) return;
		let n = this.current;
		this.state = "loading";
		try {
			if (!await this.ensureScene() || t !== this.ticket) return;
		} catch {
			t === this.ticket && (this.state = "unavailable");
			return;
		}
		let r = this.abort = new AbortController();
		try {
			let e = await fetch(n.src, { signal: r.signal });
			if (!e.ok) throw Error(`HTTP ${e.status}`);
			let i = await this.kit.parse(q(n), await e.arrayBuffer(), r.signal);
			if (t !== this.ticket || !this.scene) {
				Q(i);
				return;
			}
			this.show(i, q(n)), this.state = "ready";
		} catch {
			t === this.ticket && !r.signal.aborted && (this.clearModel(), this.state = "error");
		}
	}
	show(e, t) {
		let { THREE: n } = this.kit;
		this.clearModel();
		let r = new n.MeshLambertMaterial({ flatShading: t === "3mf" }), i;
		if (this.partMaterial = r, "isBufferGeometry" in e) e.computeVertexNormals(), i = new n.Mesh(e, r);
		else {
			i = e;
			let a = n.Loader.DEFAULT_MATERIAL_NAME, o = /* @__PURE__ */ new Set();
			i.traverse((e) => {
				if (!e.isMesh) return;
				let i = [e.material].flat();
				if (i.some((e) => function(e, t, n) {
					return !!e.vertexColors || !!e.map || t === "3mf" && e.name !== n;
				}(e, t, a))) {
					e.userData[Z] = e.material;
					for (let t of i) at(n, t, e.geometry, o);
				} else for (let e of i) e.dispose();
				e.geometry.getAttribute("normal") || e.geometry.computeVertexNormals(), e.material = r;
			});
		}
		let a = new n.Box3().setFromObject(i), o = a.getSize(new n.Vector3()), s = a.getCenter(new n.Vector3());
		i.position.x -= s.x, i.position.y -= s.y, i.position.z -= a.min.z;
		let c = Math.max(o.x, o.y, o.z) || 1, l = Math.max(1, Math.ceil(c * 1.6 / 10)), u = new n.GridHelper(l * 10, l);
		u.rotation.x = Math.PI / 2, Object.assign(u.material, {
			vertexColors: !1,
			transparent: !0,
			depthWrite: !1
		}), this.model = i, this.grid = u, this.scene.add(i, u);
		let d = this.camera, f = this.controls;
		d.near = c / 100, d.far = c * 100, d.updateProjectionMatrix(), f.target.set(0, 0, o.z / 2), d.position.set(c * G.x, c * G.y, o.z / 2 + c * G.z), f.minDistance = c * .2, f.maxDistance = c * 20, f.update(), f.saveState(), this.applyColours(), this.resize(), this.updateOverlays();
	}
	addOverlay(e) {
		this.overlays.add(e);
		let t = this.lent();
		return t && e.update(t), this.requestRender(), () => {
			this.overlays.delete(e) && (e.update(null), this.requestRender());
		};
	}
	lent() {
		let { kit: e, camera: t, renderer: n, model: r, layer: i, requestRender: a } = this;
		return e && t && n && r && i ? {
			THREE: e.THREE,
			camera: t,
			canvas: n.domElement,
			model: r,
			layer: i,
			requestRender: a
		} : null;
	}
	updateOverlays() {
		let e = this.lent();
		if (e || !this.model) for (let t of [...this.overlays]) t.update(e);
	}
	applyColours = () => {
		let e = this.renderRoot.querySelector(".probe");
		if (!e || !this.scene) return;
		let t = getComputedStyle(e), n = Y(t.backgroundColor), r = Y(t.borderBlockStartColor), i = Y(t.color);
		this.renderer?.setClearColor(X(n), n[3] / 255), this.grid && (this.grid.material.color.setHex(X(r)), this.grid.material.opacity = r[3] / 255, this.grid.material.needsUpdate = !0);
		let a = this.partMaterial;
		if (a) {
			a.color.setHex(X(i)), a.color.setRGB(...g(a.color.r, a.color.g, a.color.b));
			let e = !this.partColour;
			this.model?.traverse((t) => {
				t.isMesh && (t.material = e && t.userData[Z] || a);
			});
		}
		this.requestRender();
	};
	onProbe = () => this.applyColours();
	requestRender = () => {
		!this.frame && this.renderer && (this.frame = requestAnimationFrame(this.draw));
	};
	draw = () => {
		if (this.frame = 0, !this.renderer || !this.scene || !this.camera) return;
		this.controls?.update();
		let { x: e, y: t } = this.camera.position, n = this.controls?.target;
		this.lights && n && (this.lights.rotation.z = Math.atan2(t - n.y, e - n.x) - Math.atan2(G.y, G.x));
		for (let e of this.overlays) e.draw?.();
		this.renderer.render(this.scene, this.camera);
	};
	onMotion = () => {
		this.controls && (this.controls.enableDamping = !this.motion?.matches);
	};
	clearModel() {
		let e = !!this.model;
		this.model && (this.scene?.remove(this.model), Q(this.model)), this.grid && (this.scene?.remove(this.grid), Q(this.grid)), this.model = void 0, this.grid = void 0, this.partMaterial = void 0, e && this.updateOverlays(), this.requestRender();
	}
	teardown() {
		this.ticket++, this.abort?.abort(), this.abort = void 0, this.clearModel(), this.release(), this.controls?.removeEventListener("change", this.requestRender), this.scene = this.camera = this.controls = this.lights = this.layer = void 0, this.shown = "", this.state === "loading" && (this.state = "empty");
	}
	turn(e, t) {
		this.controls && this.state === "ready" && (e && this.controls.rotateLeft(e), t && this.controls.rotateUp(t), this.requestRender());
	}
	zoom(e) {
		this.controls && this.state === "ready" && (e ? this.controls.dollyIn(W) : this.controls.dollyOut(W), this.requestRender());
	}
	resetView() {
		this.controls && this.state === "ready" && (this.controls.reset(), this.requestRender());
	}
	go(e) {
		let t = this.items.length;
		if (t < 2) return;
		let n = (e % t + t) % t;
		n !== this.index && (this.index = n, l(this, "change", { index: n }));
	}
	retry() {
		this.attempt++;
	}
	onKey(e) {
		if (e.altKey || e.ctrlKey || e.metaKey) return;
		let t = this.matches(":dir(rtl)") ? -U : U, n = {
			ArrowLeft: () => this.turn(t, 0),
			ArrowRight: () => this.turn(-t, 0),
			ArrowUp: () => this.turn(0, U),
			ArrowDown: () => this.turn(0, -U),
			"+": () => this.zoom(!0),
			"=": () => this.zoom(!0),
			"-": () => this.zoom(!1),
			_: () => this.zoom(!1),
			Home: () => this.resetView(),
			...this.many ? {
				PageUp: () => this.go(this.index - 1),
				PageDown: () => this.go(this.index + 1)
			} : {}
		}[e.key];
		n && (e.preventDefault(), n());
	}
	status() {
		let e = this.current.label || "";
		if (!this.many) return e;
		let t = {
			index: this.index + 1,
			total: this.items.length
		};
		return e ? this.i18n.t("modelStatus", {
			...t,
			name: e
		}) : this.i18n.t("modelCounter", t);
	}
	render() {
		let e = this.current, t = this.state === "ready", n = this.state === "loading" || t, r = this.slots.has("details"), i = this.many ? `${this.i18n.t("modelViewerHelp")} ${this.i18n.t("modelViewerStepHelp")}` : this.i18n.t("modelViewerHelp"), c = (e, n, r) => a`<bk-button variant="ghost" size="sm" icon=${e} label=${n} ?disabled=${!t} @click=${r}></bk-button>`, l = r ? this.stacked ? "below" : "side" : "";
		return a`<div class="layout ${l}" part="base">
      <div class="main">
        <div class="stage" part="stage">
          <div class="view ${t ? "ready" : ""}" part="view" role="application" tabindex=${n ? "0" : "-1"} ?hidden=${!n}
            aria-roledescription=${this.i18n.t("modelViewer")} aria-label=${e.label || this.i18n.t("modelViewer")}
            aria-describedby="view-keys" aria-busy=${this.state === "loading" ? "true" : "false"} @keydown=${this.onKey}></div>
          ${this.loader.visible ? a`<div class="loading"><bk-spinner size="lg" label=${this.i18n.t("modelLoading")}></bk-spinner></div>` : s}
          ${this.state === "error" ? a`<div class="message" part="message" role="alert">
            <bk-icon name="error"></bk-icon>
            <span>${this.errorLabel || this.i18n.t("modelError")}</span>
            <bk-button size="sm" variant="outline" icon="refresh" @click=${this.retry}>${this.retryLabel || this.i18n.t("pictureRetry")}</bk-button>
          </div>` : s}
          ${this.state === "unavailable" ? a`<div class="message" part="message" role="alert">
            <bk-icon name="error"></bk-icon><span>${this.i18n.t("modelUnavailable")}</span>
          </div>` : s}
          <span class="probe" aria-hidden="true" style=${o({ "--_bk-model-viewer-own-color": this.partColour || void 0 })} @transitionend=${this.onProbe}></span>
          <span class="sr-only" id="view-keys">${i}</span>
        </div>
        <div class="bar" part="bar">
          <span class="status" part="status" aria-live="polite" aria-atomic="true">${this.status()}</span>
          <div class="end">
            <div class="tools" part="tools">
              ${c("rotate-left", this.i18n.t("turnLeft"), () => this.turn(U, 0))}
              ${c("rotate-right", this.i18n.t("turnRight"), () => this.turn(-U, 0))}
              ${c("arrow-up", this.i18n.t("tiltUp"), () => this.turn(0, U))}
              ${c("arrow-down", this.i18n.t("tiltDown"), () => this.turn(0, -U))}
              ${c("zoom-out", this.i18n.t("zoomOut"), () => this.zoom(!1))}
              ${c("zoom-in", this.i18n.t("zoomIn"), () => this.zoom(!0))}
              ${c("fit-screen", this.i18n.t("resetView"), () => this.resetView())}
            </div>
            ${this.many ? a`<div class="nav" part="nav">
              <bk-button variant="ghost" size="sm" icon="chevron-left" label=${this.prevLabel || this.i18n.t("previousModel")} @click=${() => this.go(this.index - 1)}></bk-button>
              <bk-button variant="ghost" size="sm" icon="chevron-right" label=${this.nextLabel || this.i18n.t("nextModel")} @click=${() => this.go(this.index + 1)}></bk-button>
            </div>` : s}
          </div>
        </div>
      </div>
      <div class="details" part="details" ?hidden=${!r}><slot name="details"></slot></div>
      <span class="stack-probe" aria-hidden="true"></span>
    </div>`;
	}
};
e("bk-model-viewer", $);
export { $ as t };
