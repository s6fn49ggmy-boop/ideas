// Dotted orthographic globe on canvas, with DOM pins, clustering, drag / pinch / wheel and fly-to.
class Globe {
  constructor(wrap, dots, opts = {}) {
    this.wrap = wrap; this.opts = opts;
    this.cv = document.createElement('canvas'); wrap.appendChild(this.cv);
    this.layer = document.createElement('div'); this.layer.className = 'pins'; wrap.appendChild(this.layer);
    this.ctx = this.cv.getContext('2d');
    const n = dots.length / 2, r = Math.PI / 1800;
    this.sp = new Float32Array(n); this.cp = new Float32Array(n); this.sl = new Float32Array(n); this.cl = new Float32Array(n);
    for (let i = 0; i < n; i++) { const p = dots[i * 2] * r, l = dots[i * 2 + 1] * r; this.sp[i] = Math.sin(p); this.cp[i] = Math.cos(p); this.sl[i] = Math.sin(l); this.cl[i] = Math.cos(l); }
    this.n = n;
    this.lat = opts.lat ?? 30; this.lon = opts.lon ?? 0; this.zoom = opts.zoom ?? 1;
    this.vx = 0; this.vy = 0; this.pins = []; this.clusters = []; this.idle = 0; this.auto = true; this.anim = null;
    this.stars = Array.from({length: 140}, () => [Math.random(), Math.random(), Math.random() * 1.2 + .2, Math.random() * .6 + .15]);
    this.bind(); this.resize();
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(wrap);
    this.loop = this.loop.bind(this); this.raf = requestAnimationFrame(this.loop);
  }
  resize() {
    const d = Math.min(devicePixelRatio || 1, 2), w = this.wrap.clientWidth, h = this.wrap.clientHeight;
    this.w = w; this.h = h; this.dpr = d; this.cv.width = w * d; this.cv.height = h * d;
  }
  get R() { return Math.min(this.w, this.h * .8) * .43 * this.zoom; }
  get cx() { return this.w / 2; }
  get cy() { return this.h * (this.opts.cy ?? .47); }
  project(lat, lon) {
    const r = Math.PI / 180, p = lat * r, l = lon * r, p0 = this.lat * r, l0 = this.lon * r;
    const cd = Math.cos(l - l0), cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * cd;
    return {x: this.cx + this.R * Math.cos(p) * Math.sin(l - l0), y: this.cy - this.R * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * cd), v: cosc};
  }
  bind() {
    const pts = new Map(); let last = null, pinch = null, moved = 0, lastTap = 0;
    const el = this.wrap;
    el.addEventListener('pointerdown', e => {
      if (e.target.closest('.pin')) return;
      el.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, {x: e.clientX, y: e.clientY});
      this.anim = null; this.idle = 0; this.vx = this.vy = 0; moved = 0;
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = {d: Math.hypot(a.x - b.x, a.y - b.y), z: this.zoom}; }
      last = {x: e.clientX, y: e.clientY, t: performance.now()};
    });
    el.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, {x: e.clientX, y: e.clientY});
      if (pts.size === 2 && pinch) { const [a, b] = [...pts.values()]; this.setZoom(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d); moved += 10; return; }
      const dx = e.clientX - last.x, dy = e.clientY - last.y; moved += Math.abs(dx) + Math.abs(dy);
      const k = 180 / Math.PI / this.R;
      this.lon -= dx * k; this.lat = Math.max(-80, Math.min(80, this.lat + dy * k));
      const now = performance.now(), dt = Math.max(1, now - last.t);
      this.vx = -dx * k / dt * 16; this.vy = dy * k / dt * 16;
      last = {x: e.clientX, y: e.clientY, t: now}; this.idle = 0;
    });
    const up = e => {
      pts.delete(e.pointerId); if (pts.size < 2) pinch = null;
      if (moved < 6 && pts.size === 0) {
        const now = performance.now();
        if (now - lastTap < 300) this.flyTo(this.lat, this.lon, Math.min(this.zoom * 2, 14));
        else this.opts.onTap?.();
        lastTap = now;
      }
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); this.anim = null; this.idle = 0; this.setZoom(this.zoom * Math.exp(-e.deltaY * .0015)); }, {passive: false});
  }
  setZoom(z) { this.zoom = Math.max(.7, Math.min(16, z)); }
  flyTo(lat, lon, zoom = this.zoom, ms = 1100) {
    let dl = ((lon - this.lon) % 360 + 540) % 360 - 180;
    this.anim = {t0: performance.now(), ms, from: [this.lat, this.lon, this.zoom], to: [lat, this.lon + dl, zoom]};
    this.idle = 0; this.vx = this.vy = 0;
  }
  setPins(pins) { // pins: [{id, lat, lon, el, cluster:true|false, z}]
    this.layer.innerHTML = ''; this.pins = pins;
    for (const p of pins) { p.el.classList.add('pin'); this.layer.appendChild(p.el); p.w = 0; }
  }
  loop(t) {
    this.raf = requestAnimationFrame(this.loop);
    if (!this.wrap.isConnected) return this.destroy();
    if (this.anim) {
      const a = this.anim, k = Math.min(1, (t - a.t0) / a.ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      // zoom out a little mid-flight for a nicer arc
      const arc = Math.sin(k * Math.PI) * Math.min(.45, Math.abs(a.to[1] - a.from[1]) / 400 + Math.abs(a.to[0] - a.from[0]) / 300);
      this.lat = a.from[0] + (a.to[0] - a.from[0]) * e; this.lon = a.from[1] + (a.to[1] - a.from[1]) * e;
      this.zoom = (a.from[2] + (a.to[2] - a.from[2]) * e) * (1 - arc);
      if (k >= 1) this.anim = null;
    } else if (Math.abs(this.vx) + Math.abs(this.vy) > .002) {
      this.lon += this.vx; this.lat = Math.max(-80, Math.min(80, this.lat + this.vy)); this.vx *= .93; this.vy *= .93;
    } else if (this.auto && ++this.idle > 200) this.lon += .04;
    this.draw(); this.layout();
  }
  draw() {
    const c = this.ctx, d = this.dpr, R = this.R, cx = this.cx, cy = this.cy;
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, this.w, this.h);
    for (const [x, y, s, a] of this.stars) { c.fillStyle = `rgba(255,255,255,${a})`; c.fillRect(x * this.w, y * this.h, s, s); }
    // atmosphere
    let g = c.createRadialGradient(cx, cy, R * .9, cx, cy, R * 1.28);
    g.addColorStop(0, 'rgba(90,150,255,.28)'); g.addColorStop(.35, 'rgba(70,120,255,.10)'); g.addColorStop(1, 'rgba(40,80,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R * 1.28, 0, 7); c.fill();
    // ocean sphere
    g = c.createRadialGradient(cx - R * .35, cy - R * .4, R * .1, cx, cy, R);
    g.addColorStop(0, '#16243f'); g.addColorStop(.6, '#0b1426'); g.addColorStop(1, '#060a14');
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
    // graticule
    c.strokeStyle = 'rgba(160,190,255,.07)'; c.lineWidth = 1;
    const line = f => { c.beginPath(); let pen = false; for (let i = 0; i <= 72; i++) { const [la, lo] = f(i / 72); const p = this.project(la, lo); if (p.v > 0) { pen ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); pen = true; } else pen = false; } c.stroke(); };
    for (let lo = -180; lo < 180; lo += 30) line(k => [-85 + k * 170, lo]);
    for (let la = -60; la <= 60; la += 30) line(k => [la, -180 + k * 360]);
    // land dots
    const r = Math.PI / 180, p0 = this.lat * r, l0 = this.lon * r, sp0 = Math.sin(p0), cp0 = Math.cos(p0), sl0 = Math.sin(l0), cl0 = Math.cos(l0);
    const ds = Math.max(1.15, Math.min(4.2, 1.1 * Math.sqrt(this.zoom))) * (R / 260 > 1 ? 1 : .9);
    const W = this.w, H = this.h;
    for (let i = 0; i < this.n; i++) {
      const cd = this.cl[i] * cl0 + this.sl[i] * sl0, cosc = sp0 * this.sp[i] + cp0 * this.cp[i] * cd;
      if (cosc < 0) continue;
      const x = cx + R * this.cp[i] * (this.sl[i] * cl0 - this.cl[i] * sl0), y = cy - R * (cp0 * this.sp[i] - sp0 * this.cp[i] * cd);
      if (x < -5 || y < -5 || x > W + 5 || y > H + 5) continue;
      const a = .2 + .75 * cosc;
      c.fillStyle = `rgba(${170 + 60 * cosc | 0},${200 + 40 * cosc | 0},255,${a})`;
      c.fillRect(x - ds / 2, y - ds / 2, ds, ds);
    }
    // rim light
    g = c.createRadialGradient(cx, cy, R * .82, cx, cy, R);
    g.addColorStop(0, 'rgba(120,170,255,0)'); g.addColorStop(1, 'rgba(140,190,255,.22)');
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
  }
  layout() {
    const vis = [];
    for (const p of this.pins) {
      const q = this.project(p.lat, p.lon); p.x = q.x; p.y = q.y; p.v = q.v;
      p.show = q.v > .08 && q.x > -40 && q.x < this.w + 40 && q.y > -40 && q.y < this.h + 40;
      if (p.show) vis.push(p);
    }
    // greedy screen-space clustering (selected and "me" pins never cluster)
    const used = new Set(), groups = [];
    vis.sort((a, b) => (b.z || 0) - (a.z || 0));
    for (const p of vis) {
      if (used.has(p) || p.solo) continue;
      const g = [p]; used.add(p);
      for (const q of vis) if (!used.has(q) && !q.solo && Math.hypot(p.x - q.x, p.y - q.y) < 46) { g.push(q); used.add(q); }
      if (g.length > 1) groups.push(g);
    }
    const hidden = new Set(groups.flatMap(g => g.slice(1)));
    for (const p of this.pins) {
      const show = p.show && !hidden.has(p);
      p.el.style.opacity = show ? Math.min(1, (p.v - .08) * 6) : 0;
      p.el.style.pointerEvents = show ? 'auto' : 'none';
      if (show) p.el.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-50%)`;
      const cnt = groups.find(g => g[0] === p)?.length || 0;
      if (p.badge !== cnt) { p.badge = cnt; this.opts.onCluster?.(p, cnt); }
    }
  }
  destroy() { cancelAnimationFrame(this.raf); this.ro?.disconnect(); }
}
