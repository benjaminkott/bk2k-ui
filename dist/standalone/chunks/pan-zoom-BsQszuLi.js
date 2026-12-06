// dist/internal/immersive.js
var e = [2, 4];
function t(t) {
	return e.find((e) => t < e - .01) ?? 0;
}
function n(e, t) {
	for (let n of e) {
		if (n === t) break;
		if (n instanceof Element && (n.matches("input, textarea, select, [contenteditable]:not([contenteditable=false]), [role~=textbox], [role~=searchbox], [role~=combobox], [role~=spinbutton], [role~=slider], [role~=listbox], [role~=menu], [role~=menubar], [role~=radiogroup], [role~=tablist], [role~=tree], [role~=grid], [role~=treegrid]") || n.isContentEditable)) return !0;
	}
	return !1;
}
var r = class {
	scope = null;
	host;
	active;
	onKey;
	constructor(e, t, n) {
		this.host = e, this.active = t, this.onKey = n, e.addController(this);
	}
	hostConnected() {
		this.host.hasUpdated && this.bind();
	}
	hostDisconnected() {
		this.unbind();
	}
	bind() {
		if (this.unbind(), this.active() && this.host.isConnected) {
			for (let e = this.host; e; e = e.parentElement ?? e.getRootNode().host ?? null) if (e !== this.host && (e.localName === "dialog" || e.localName === "bk-dialog" || e.getAttribute("role") === "dialog")) {
				this.scope = e, e.addEventListener("keydown", this.handle);
				return;
			}
		}
	}
	unbind() {
		this.scope?.removeEventListener("keydown", this.handle), this.scope = null;
	}
	handle = (e) => {
		let t = e;
		if (t.defaultPrevented) return;
		let r = t.composedPath();
		r.includes(this.host) || n(r, this.scope) || this.onKey(t);
	};
};
// dist/internal/pan-zoom.js
function i(e) {
	try {
		e.currentTarget.setPointerCapture(e.pointerId);
	} catch {}
}
var a = (e, t, n) => Math.min(n, Math.max(t, e)), o = 1.5, s = 2.5, c = .1, l = 8, u = (e) => typeof e == "function" ? e() : e, d = class {
	enabled = !0;
	instant = !1;
	immersive = !1;
	view = {
		zoom: 1,
		x: .5,
		y: .5
	};
	pointers = /* @__PURE__ */ new Map();
	drag = {
		x: 0,
		y: 0,
		vx: .5,
		vy: .5,
		w: 1,
		h: 1
	};
	pinch = {
		dist: 1,
		zoom: 1
	};
	press = {
		x: 0,
		y: 0,
		fx: .5,
		fy: .5,
		moved: !0,
		type: ""
	};
	host;
	options;
	constructor(e, t = {}) {
		this.host = e, this.options = t, e.addController(this);
	}
	clampZoom(e) {
		let t = u(this.options.min ?? 1);
		return a(e, Math.min(t, 1), Math.max(u(this.options.max ?? 8), t));
	}
	hostDisconnected() {
		this.pointers.clear(), this.instant = !1;
	}
	get zoom() {
		return this.view.zoom;
	}
	get() {
		return { ...this.view };
	}
	set(e) {
		let t = this.clampZoom(e.zoom ?? this.view.zoom), n = this.options.content?.() ?? {
			w: 1,
			h: 1
		}, r = Math.max(0, (n.w * t - 1) / 2) / t, i = Math.max(0, (n.h * t - 1) / 2) / t, o = {
			zoom: t,
			x: a(e.x ?? this.view.x, .5 - r, .5 + r),
			y: a(e.y ?? this.view.y, .5 - i, .5 + i)
		};
		(o.zoom !== this.view.zoom || o.x !== this.view.x || o.y !== this.view.y) && (this.view = o, this.options.onChange ? this.options.onChange() : this.host.requestUpdate());
	}
	zoomAt(e, t = .5, n = .5) {
		let r = this.view.zoom, i = this.clampZoom(e), a = this.view.x + (t - .5) / r, o = this.view.y + (n - .5) / r;
		this.set({
			zoom: i,
			x: a - (t - .5) / i,
			y: o - (n - .5) / i
		});
	}
	transform() {
		let { zoom: e, x: t, y: n } = this.view;
		return `translate(${(.5 - t * e) * 100}%, ${(.5 - n * e) * 100}%) scale(${e})`;
	}
	at(e, t) {
		let n = (e.target.closest?.(t) ?? e.currentTarget).getBoundingClientRect();
		return {
			fx: n.width ? (e.clientX - n.left) / n.width : .5,
			fy: n.height ? (e.clientY - n.top) / n.height : .5,
			w: n.width || 1,
			h: n.height || 1
		};
	}
	wheel(e, t) {
		if (!this.enabled || !this.immersive && !e.ctrlKey && !e.metaKey && this.view.zoom === 1) return;
		e.preventDefault();
		let n = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY, { fx: r, fy: i } = this.at(e, t);
		this.zoomAt(this.view.zoom * Math.exp(-n * (e.ctrlKey ? .01 : .002)), r, i);
	}
	doubleClick(e, t) {
		if (!(!this.enabled || this.immersive && this.press.type !== "touch")) {
			if (this.view.zoom > 1) this.set({ zoom: 1 });
			else {
				let { fx: n, fy: r } = this.at(e, t);
				this.zoomAt(s, n, r);
			}
		}
	}
	pointerDown(e, t) {
		if (!(!this.enabled || e.pointerType === "mouse" && e.button !== 0)) {
			if (i(e), this.pointers.set(e.pointerId, {
				x: e.clientX,
				y: e.clientY
			}), this.pointers.size === 1) {
				let { fx: n, fy: r, w: i, h: a } = this.at(e, t);
				this.drag = {
					x: e.clientX,
					y: e.clientY,
					vx: this.view.x,
					vy: this.view.y,
					w: i,
					h: a
				};
				let o = !!e.target.closest?.(t);
				this.press = {
					x: e.clientX,
					y: e.clientY,
					fx: n,
					fy: r,
					moved: !o,
					type: e.pointerType
				};
			} else if (this.pointers.size === 2) {
				this.press.moved = !0;
				let [e, t] = [...this.pointers.values()];
				this.pinch = {
					dist: Math.hypot(e.x - t.x, e.y - t.y) || 1,
					zoom: this.view.zoom
				};
			}
		}
	}
	pointerMove(e, t) {
		let n = this.pointers.get(e.pointerId);
		if (!n) return;
		if (n.x = e.clientX, n.y = e.clientY, Math.hypot(e.clientX - this.press.x, e.clientY - this.press.y) >= l && (this.press.moved = !0), this.pointers.size === 2) {
			let [n, r] = [...this.pointers.values()], i = this.at(e, t), a = {
				fx: i.fx + ((n.x + r.x) / 2 - e.clientX) / i.w,
				fy: i.fy + ((n.y + r.y) / 2 - e.clientY) / i.h
			};
			this.instant = !0, this.zoomAt(this.pinch.zoom * (Math.hypot(n.x - r.x, n.y - r.y) / this.pinch.dist), a.fx, a.fy);
			return;
		}
		if (this.pointers.size !== 1 || this.view.zoom === 1) return;
		let r = this.drag;
		this.instant = !0, this.set({
			x: r.vx - (e.clientX - r.x) / (r.w * this.view.zoom),
			y: r.vy - (e.clientY - r.y) / (r.h * this.view.zoom)
		});
	}
	pointerUp(e, n) {
		if (!this.pointers.delete(e.pointerId)) return;
		if (this.pointers.size === 1) {
			let [t] = [...this.pointers.values()], { w: r, h: i } = this.at(e, n);
			this.drag = {
				x: t.x,
				y: t.y,
				vx: this.view.x,
				vy: this.view.y,
				w: r,
				h: i
			};
			return;
		}
		!this.pointers.size && this.instant && (this.instant = !1, this.host.requestUpdate());
		let r = this.press;
		if (!this.pointers.size && this.immersive && e.type === "pointerup" && !r.moved && r.type !== "touch") {
			let e = t(this.view.zoom);
			e ? this.zoomAt(e, r.fx, r.fy) : this.set({ zoom: 1 });
		}
	}
	key(e) {
		if (!this.enabled || e.altKey || e.ctrlKey || e.metaKey) return !1;
		let t = this.view.zoom, n = c / t, r = {
			"+": () => this.zoomAt(t * o),
			"=": () => this.zoomAt(t * o),
			"-": () => this.zoomAt(t / o),
			0: () => this.set({ zoom: 1 }),
			...t > 1 ? {
				ArrowLeft: () => this.set({ x: this.view.x - n }),
				ArrowRight: () => this.set({ x: this.view.x + n }),
				ArrowUp: () => this.set({ y: this.view.y - n }),
				ArrowDown: () => this.set({ y: this.view.y + n })
			} : {}
		}[e.key];
		if (!r) return !1;
		let i = this.view;
		return r(), [
			"+",
			"=",
			"-",
			"0"
		].includes(e.key) && this.view === i ? !1 : (e.preventDefault(), !0);
	}
};
export { n as a, t as i, i as n, r, d as t };
