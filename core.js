// Pure calculations: no screen or camera code here, so it can be tested alone.
const Core = {
  // Flat ground seen by a tilted camera: y = (a*d + b) / (c*d + 1).
  // Three marks (y = 0 top .. 1 bottom, at 1, 2 and 3 m) fix a, b and c exactly.
  fit(y1, y2, y3) {
    if (!(y1 > y2 && y2 > y3)) return null;
    const p1 = y2 - y1, p2 = y3 - y2, q1 = 2 * y2 - y1, q2 = 3 * y3 - 2 * y2;
    // a - q*c = p for each neighbouring pair
    const den = q1 - q2;
    if (Math.abs(den) < 1e-6) return null;
    const c = (p2 - p1) / den, a = p1 + q1 * c, b = y1 * (c + 1) - a;
    // Spacing must shrink with distance, otherwise the marks are not on flat ground.
    if (!(c > 0.01)) return null;
    return { a, b, c, horizon: a / c };
  },
  dist(f, y) {
    if (y <= f.horizon + 0.005) return Infinity;
    return Math.max(0, (f.b - y) / (f.c * y - f.a));
  },
  // Left and right edge of the car's path at height y
  path(cal, y) {
    const t = (y - cal.y[0]) / (cal.y[2] - cal.y[0]);
    return [cal.near[0] + t * (cal.far[0] - cal.near[0]), cal.near[1] + t * (cal.far[1] - cal.near[1])];
  },
  WATCH: { person: 'person', bicycle: 'bike', motorcycle: 'bike', car: 'car', bus: 'car', truck: 'car',
    dog: 'animal', cat: 'animal', chair: 'thing', bench: 'thing', suitcase: 'thing', 'potted plant': 'thing',
    'fire hydrant': 'thing', 'stop sign': 'thing', 'parking meter': 'thing' },
  // dets: [{class, score, box:[x,y,w,h]}] with 0..1 numbers
  assess(dets, cal, f) {
    const out = [];
    for (const d of dets) {
      const kind = Core.WATCH[d.class];
      if (!kind) continue;
      const [x, y, w, h] = d.box, foot = Math.min(1, y + h);
      const cut = foot > 0.98;                    // feet below the picture: closer than the camera can see
      const m = cut ? 0 : Core.dist(f, foot);
      const [l, r] = Core.path(cal, foot), pad = (r - l) * 0.15;
      const inPath = x + w > l - pad && x < r + pad;
      // People and animals move, so they count anywhere in the picture.
      out.push({ kind, m, cut, box: d.box, counts: inPath || kind === 'person' || kind === 'animal' });
    }
    const near = out.filter(o => o.counts).sort((p, q) => p.m - q.m)[0] || null;
    return { all: out, near };
  },
  zone(m, z) { return m < z[0] ? 3 : m < z[1] ? 2 : m < z[2] ? 1 : 0; }
};
if (typeof module !== 'undefined') module.exports = Core;

class Beeper {
  constructor() { this.ctx = null; this.zone = 0; this.kind = ''; this.fail = false; this.alive = false; this.next = 0; this.muted = false; this.low = false; this.nextLow = 0; }
  unlock() {   // must be called from a tap
    const A = window.AudioContext || window.webkitAudioContext;
    if (!this.ctx && A) { this.ctx = new A(); this.timer = setInterval(() => this.tick(), 25); }
    if (this.ctx && this.ctx.state !== 'running') this.ctx.resume();
  }
  set(zone, kind) { if (zone > this.zone) this.next = 0; this.zone = zone; this.kind = kind || ''; }
  off() { this.zone = 0; this.fail = false; this.alive = false; }
  tone(f, len, vol, at = 0) {
    const t = this.ctx.currentTime + at, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = 'square'; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.setValueAtTime(vol, t + len); g.gain.linearRampToValueAtTime(0, t + len + 0.012);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + len + 0.03);
  }
  tick() {
    const now = performance.now();
    if (this.muted || now < this.next || this.ctx.state !== 'running') return;
    if (this.low && this.alive && !this.zone && now > this.nextLow) { [880, 660, 440].forEach((f, i) => this.tone(f, 0.1, 0.4, i * 0.16)); this.nextLow = now + 30000; this.next = now + 700; return; }
    if (this.fail) { this.tone(220, 0.35, 0.5); this.tone(165, 0.45, 0.5, 0.4); this.next = now + 1600; return; }
    if (this.zone) {
      const p = this.kind === 'person', f = p ? 1500 : 950, gap = [0, 800, 380, 130][this.zone];
      this.tone(f, 0.075, 0.6); if (p && this.zone < 3) this.tone(1900, 0.075, 0.6, 0.1);
      this.next = now + gap;
    } else if (this.alive) { this.tone(420, 0.02, 0.12); this.next = now + 3000; }
  }
}
