// dist/internal/pan-zoom.js
function e(e) {
	try {
		e.currentTarget.setPointerCapture(e.pointerId);
	} catch {}
}
var t = (e, t, n) => Math.min(n, Math.max(t, e)), n = 1.5, r = 2.5, i = .1, a = (e) => typeof e == "function" ? e() : e, o = class {
	enabled = !0;
	instant = !1;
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
	host;
	options;
	constructor(e, t = {}) {
		this.host = e, this.options = t, e.addController(this);
	}
	clampZoom(e) {
		let n = a(this.options.min ?? 1);
		return t(e, Math.min(n, 1), Math.max(a(this.options.max ?? 8), n));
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
		let n = this.clampZoom(e.zoom ?? this.view.zoom), r = this.options.content?.() ?? {
			w: 1,
			h: 1
		}, i = Math.max(0, (r.w * n - 1) / 2) / n, a = Math.max(0, (r.h * n - 1) / 2) / n, o = {
			zoom: n,
			x: t(e.x ?? this.view.x, .5 - i, .5 + i),
			y: t(e.y ?? this.view.y, .5 - a, .5 + a)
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
		if (!this.enabled || !e.ctrlKey && !e.metaKey && this.view.zoom === 1) return;
		e.preventDefault();
		let n = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY, { fx: r, fy: i } = this.at(e, t);
		this.zoomAt(this.view.zoom * Math.exp(-n * (e.ctrlKey ? .01 : .002)), r, i);
	}
	doubleClick(e, t) {
		if (this.enabled) {
			if (this.view.zoom > 1) this.set({ zoom: 1 });
			else {
				let { fx: n, fy: i } = this.at(e, t);
				this.zoomAt(r, n, i);
			}
		}
	}
	pointerDown(t, n) {
		if (!(!this.enabled || t.pointerType === "mouse" && t.button !== 0)) {
			if (e(t), this.pointers.set(t.pointerId, {
				x: t.clientX,
				y: t.clientY
			}), this.pointers.size === 1) {
				let { w: e, h: r } = this.at(t, n);
				this.drag = {
					x: t.clientX,
					y: t.clientY,
					vx: this.view.x,
					vy: this.view.y,
					w: e,
					h: r
				};
			} else if (this.pointers.size === 2) {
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
		if (n.x = e.clientX, n.y = e.clientY, this.pointers.size === 2) {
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
	pointerUp(e, t) {
		if (this.pointers.delete(e.pointerId)) {
			if (this.pointers.size === 1) {
				let [n] = [...this.pointers.values()], { w: r, h: i } = this.at(e, t);
				this.drag = {
					x: n.x,
					y: n.y,
					vx: this.view.x,
					vy: this.view.y,
					w: r,
					h: i
				};
			} else !this.pointers.size && this.instant && (this.instant = !1, this.host.requestUpdate());
		}
	}
	key(e) {
		if (!this.enabled || e.altKey || e.ctrlKey || e.metaKey) return !1;
		let t = this.view.zoom, r = i / t, a = {
			"+": () => this.zoomAt(t * n),
			"=": () => this.zoomAt(t * n),
			"-": () => this.zoomAt(t / n),
			0: () => this.set({ zoom: 1 }),
			...t > 1 ? {
				ArrowLeft: () => this.set({ x: this.view.x - r }),
				ArrowRight: () => this.set({ x: this.view.x + r }),
				ArrowUp: () => this.set({ y: this.view.y - r }),
				ArrowDown: () => this.set({ y: this.view.y + r })
			} : {}
		}[e.key];
		return a ? (e.preventDefault(), a(), !0) : !1;
	}
};
export { e as n, o as t };
