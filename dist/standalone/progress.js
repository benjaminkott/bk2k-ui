var e = class {
	list = /* @__PURE__ */ new Map();
	listeners = /* @__PURE__ */ new Set();
	marks = [];
	constructor(e = []) {
		this.add(e);
	}
	get parts() {
		return [...this.list.values()].map((e) => ({ ...e }));
	}
	get value() {
		return this.sum((e) => e.value);
	}
	get max() {
		return this.sum((e) => e.size);
	}
	get done() {
		return this.sum((e) => +(e.state === "done"));
	}
	get state() {
		let e = [...this.list.values()].map((e) => e.state), t = (t) => e.includes(t);
		return t("running") ? "running" : t("waiting") ? e.every((e) => e === "waiting") ? "waiting" : "running" : t("failed") ? "failed" : t("stopped") ? "stopped" : e.length ? "done" : "waiting";
	}
	get secondsLeft() {
		let e = this.marks[0], t = this.marks.at(-1);
		if (!(this.state !== "running" || !e || !t || t.v <= e.v || t.t - e.t < 1e3)) return this.sum((e) => e.state === "waiting" || e.state === "running" ? e.size - e.value : 0) * (t.t - e.t) / (t.v - e.v) / 1e3;
	}
	part(e) {
		let t = this.list.get(e);
		return t && { ...t };
	}
	add(e) {
		for (let { id: t, size: n } of e) {
			let e = this.list.get(t), r = Math.max(0, n);
			e ? (e.size = r, e.value = e.state === "done" ? r : Math.min(e.value, r)) : this.list.set(t, {
				id: t,
				size: r,
				value: 0,
				state: "waiting"
			});
		}
		this.changed(!1);
	}
	report(e) {
		let t = !1;
		for (let [n, r] of Object.entries(e)) {
			let e = this.list.get(n);
			if (!e || e.state === "done" || !Number.isFinite(r)) continue;
			let i = Math.min(e.size, Math.max(e.value, r)), a = e.size > 0 && i >= e.size ? "done" : "running";
			(i !== e.value || a !== e.state) && (e.value = i, e.state = a, t = !0);
		}
		t && this.changed();
	}
	setState(e, t) {
		let n = this.list.get(e);
		n && n.state !== t && (n.state = t, t === "done" && (n.value = n.size), this.changed());
	}
	restart(...e) {
		for (let t of this.list.values()) (!e.length || e.includes(t.id)) && (t.value = 0, t.state = "waiting");
		this.marks = [], this.changed(!1);
	}
	subscribe(e) {
		return this.listeners.add(e), () => {
			this.listeners.delete(e);
		};
	}
	follow(e, t) {
		let n = () => {
			let n = t === void 0 ? {
				size: this.max,
				value: this.value,
				state: this.state
			} : this.list.get(t);
			n && (e.max = n.size || 1, e.running = n.state === "running", e.value = t !== void 0 && e.running && !n.value ? void 0 : n.value);
		};
		return n(), this.subscribe(n);
	}
	sum(e) {
		let t = 0;
		for (let n of this.list.values()) t += e(n);
		return t;
	}
	changed(e = !0) {
		if (e) {
			let e = performance.now(), t = this.value;
			for (this.marks.push({
				t: e,
				v: t
			}); this.marks.length > 2 && e - this.marks[1].t >= 6e4;) this.marks.shift();
		}
		for (let e of [...this.listeners]) e();
	}
}, t = (t = []) => new e(t);
export { e as ProgressTracker, t as trackProgress };
