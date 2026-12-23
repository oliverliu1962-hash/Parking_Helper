// Practice: a van seen from above. Metres everywhere; +y is down the screen (behind the van at the start).
const Sim = (() => {
  const L = 4.8, W = 1.8, WB = 2.95, RO = 0.95, MAX = 0.6;   // length, width, wheelbase, rear overhang, steering limit
  const WW = 10, WH = 17, ZS = [0.4, 0.9, 1.6], ZC = [1, 2, 3];
  const WALL = { k: 'wall', x: 0, y: 16.3, w: 10, h: 0.7 };
  const cars = [{ k: 'car', x: 1.35, y: 11.4, w: 1.8, h: 4.4, c: '#b7413a' }, { k: 'car', x: 6.85, y: 11.4, w: 1.8, h: 4.4, c: '#e9e6dc' }];
  let lv = 0, mode = 'sensor', s, raf = 0, last = 0, gas = 0, cv, cx, ui, beeper, over = false;
  const corner = (px, py) => { const c = Math.cos(s.a), n = Math.sin(s.a); return [s.x + px * c - py * n, s.y + px * n + py * c]; };
  const local = (x, y) => { const c = Math.cos(s.a), n = Math.sin(s.a), dx = x - s.x, dy = y - s.y; return [dx * c + dy * n, -dx * n + dy * c]; };
  function reset() {
    s = { x: lv === 1 ? 3.6 : 5, y: 4.9, a: -Math.PI / 2, st: 0, v: 0, t: 0 };
    s.ob = [WALL]; if (lv === 1) s.ob = [WALL, ...cars];
    if (lv === 2) s.ob = [WALL, { k: 'person', x: 0.8, y: 10.6, r: 0.28, dir: 1 }];
    if (lv === 3) s.ob = [WALL, { k: 'post', x: 5.6, y: 12.6, r: 0.12 }];
    over = false; gas = 0; ui.steer(0); ui.msg(T('lt')[lv], '');
  }
  function edge(o, n) {   // outline points of an obstacle
    if (o.r) return Array.from({ length: 12 }, (_, i) => [o.x + o.r * Math.cos(i * Math.PI / 6), o.y + o.r * Math.sin(i * Math.PI / 6)]);
    const p = []; for (let i = 0; i <= n; i++) { const t = i / n; p.push([o.x + o.w * t, o.y], [o.x + o.w * t, o.y + o.h], [o.x, o.y + o.h * t], [o.x + o.w, o.y + o.h * t]); } return p;
  }
  function measure() {
    let hit = false; const res = [];
    const cr = [corner(-RO, -W / 2), corner(-RO, W / 2), corner(L - RO, -W / 2), corner(L - RO, W / 2)];
    for (const o of s.ob) {
      let best = Infinity;
      for (const [x, y] of edge(o, 40)) {
        const [u, v] = local(x, y);
        if (u > -RO && u < L - RO && Math.abs(v) < W / 2) hit = true;
        if (u <= -RO) { const side = Math.max(0, Math.abs(v) - W / 2), back = -RO - u; if (side < 0.25 + back * 0.15) best = Math.min(best, Math.hypot(side, back)); }
      }
      if (!o.r) for (const [x, y] of cr) if (x > o.x && x < o.x + o.w && y > o.y && y < o.y + o.h) hit = true;
      if (best < Infinity) res.push({ k: o.k, d: best });
    }
    for (const [x, y] of cr) if (x < 0 || x > WW || y < -3) hit = true;
    res.sort((a, b) => a.d - b.d);
    return { hit, res };
  }
  const gapTo = k => { const r = measure().res.find(o => o.k === k); return r ? r.d : Infinity; };
  function step(dt) {
    if (!over) {
      const target = gas * 1.1; s.v += Math.max(-dt * (gas ? 0.9 : 2.6), Math.min(dt * (gas ? 0.9 : 2.6), target - s.v));
      s.x += s.v * Math.cos(s.a) * dt; s.y += s.v * Math.sin(s.a) * dt; s.a += s.v / WB * Math.tan(s.st) * dt;
      for (const o of s.ob) if (o.dir) { o.x += o.dir * 0.75 * dt; if (o.x > 11 || o.x < -1) o.dir *= -1; }
    }
    const m = measure();
    if (m.hit && !over) { over = true; s.v = 0; gas = 0; ui.msg(T('hit'), 'bad'); }
    const seen = mode === 'sensor' ? m.res[0] : m.res.find(o => o.k === 'person' || o.k === 'car');
    const z = seen ? Core.zone(seen.d, mode === 'sensor' ? ZS : ZC) : 0;
    ui.read(z ? seen : null, z, mode); beeper.alive = false; beeper.set(over ? 0 : z, seen && seen.k);
    draw(z);
  }
  function finish() {
    if (over) return; const f = d => d.toFixed(1);
    if (lv === 3) { const d = gapTo('post'); return ui.msg(d > 2 ? T('far', { d: f(d) }) : T('postok', { d: d.toFixed(2) }), d > 2 ? '' : 'good'); }
    const d = gapTo('wall'), r = [corner(-RO, -W / 2), corner(-RO, W / 2), corner(L - RO, -W / 2), corner(L - RO, W / 2)];
    if (d > 1.04) return ui.msg(T('far', { d: f(d) }), '');
    if (r.some(([x]) => x < 3.6 || x > 6.4)) return ui.msg(T('out'), '');
    ui.msg(T(d < 0.36 ? 'close' : 'win', { d: f(d) }), d < 0.36 ? 'bad' : 'good');
  }
  function rr(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
  function vehicle(col, len, wid) {   // drawn along +x, centre at 0,0
    cx.fillStyle = 'rgba(0,0,0,.35)'; rr(-len / 2 + .08, -wid / 2 + .1, len, wid, .35); cx.fill();
    cx.fillStyle = col; rr(-len / 2, -wid / 2, len, wid, .36); cx.fill();
    cx.fillStyle = '#1d2830'; rr(len * .17, -wid * .4, len * .13, wid * .8, .15); cx.fill(); rr(-len * .46, -wid * .37, len * .06, wid * .74, .08); cx.fill();
    cx.fillRect(-len * .36, -wid * .47, len * .5, .1); cx.fillRect(-len * .36, wid * .47 - .1, len * .5, .1);
    cx.fillStyle = 'rgba(255,255,255,.16)'; rr(-len * .37, -wid * .38, len * .5, wid * .76, .2); cx.fill();
    cx.fillStyle = '#ffe9a8'; cx.fillRect(len / 2 - .16, -wid * .42, .12, .32); cx.fillRect(len / 2 - .16, wid * .42 - .32, .12, .32);
    cx.fillStyle = '#d8262c'; cx.fillRect(-len / 2 + .03, -wid * .44, .1, .3); cx.fillRect(-len / 2 + .03, wid * .44 - .3, .1, .3);
  }
  function draw() {
    const r = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
    const k = Math.min(w / WW, h / WH);
    cx.setTransform(r, 0, 0, r, 0, 0); cx.fillStyle = '#4a4f55'; cx.fillRect(0, 0, w, h);
    cx.setTransform(r * k, 0, 0, r * k, r * (w - WW * k) / 2, r * (h - WH * k));
    cx.fillStyle = '#5b6168'; for (let i = 0; i < 70; i++) cx.fillRect((i * 3.7) % 10, (i * 5.3) % 16, .05, .05);
    cx.fillStyle = '#f4f5f2'; for (const x of [.85, 3.55, 6.35, 9.05]) cx.fillRect(x, 10.9, .1, 5.4);
    cx.fillStyle = 'rgba(255,255,255,.75)'; cx.font = '700 1.6px sans-serif'; cx.textAlign = 'center'; cx.fillText('P', 5, 15.2);
    // distance zones behind the bumper
    const z = mode === 'sensor' ? ZS : ZC, col = ['#e5352b', '#ffc91f', '#38b558'];
    cx.save(); cx.translate(s.x, s.y); cx.rotate(s.a);
    [0, ...z].slice(0, 3).forEach((a, i) => { cx.globalAlpha = .42; cx.fillStyle = col[i]; cx.fillRect(-RO - z[i], -W / 2 - .1, z[i] - a, W + .2); cx.globalAlpha = 1; cx.fillRect(-RO - z[i], -W / 2 - .1, .07, W + .2); });
    cx.restore();
    for (const o of s.ob) {
      if (o.k === 'wall') { cx.fillStyle = '#c9c3b6'; cx.fillRect(o.x, o.y, o.w, o.h); cx.fillStyle = '#a49d8f'; for (let i = 0; i < 10; i++) cx.fillRect(i + .1, o.y + .33, .8, .04); cx.fillStyle = '#8a8477'; cx.fillRect(o.x, o.y, o.w, .08); }
      if (o.k === 'car') { cx.save(); cx.translate(o.x + o.w / 2, o.y + o.h / 2); cx.rotate(-Math.PI / 2); vehicle(o.c, o.h, o.w); cx.restore(); }
      if (o.k === 'post') { cx.fillStyle = 'rgba(0,0,0,.4)'; cx.fillRect(o.x, o.y, .5, .12); cx.fillStyle = '#ff7a1a'; cx.beginPath(); cx.arc(o.x, o.y, o.r + .06, 0, 7); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(o.x, o.y, .09, 0, 7); cx.fill(); }
      if (o.k === 'person') {
        const sw = Math.sin(performance.now() / 160) * .16; cx.fillStyle = 'rgba(0,0,0,.3)'; cx.beginPath(); cx.ellipse(o.x + .1, o.y + .12, .3, .34, 0, 0, 7); cx.fill();
        cx.fillStyle = '#22314a'; cx.fillRect(o.x + sw - .1, o.y - .2, .24, .14); cx.fillRect(o.x - sw - .1, o.y + .06, .24, .14);
        cx.fillStyle = '#f2d21b'; cx.beginPath(); cx.ellipse(o.x, o.y, .2, .34, 0, 0, 7); cx.fill(); cx.fillStyle = '#3a2618'; cx.beginPath(); cx.arc(o.x, o.y, .15, 0, 7); cx.fill();
      }
    }
    cx.save(); cx.translate(s.x, s.y); cx.rotate(s.a);
    cx.fillStyle = '#15181b'; for (const y of [-W / 2 + .05, W / 2 - .05]) { cx.save(); cx.translate(WB, y); cx.rotate(s.st); cx.fillRect(-.33, -.13, .66, .26); cx.restore(); }
    cx.translate(L / 2 - RO, 0); vehicle('#cfd6da', L, W);
    if (gas < 0) { cx.fillStyle = '#fff'; cx.fillRect(-L / 2 - .02, -.5, .1, .2); cx.fillRect(-L / 2 - .02, .3, .1, .2); }
    cx.restore();
  }
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; step(dt); raf = requestAnimationFrame(loop); }
  return {
    init(canvas, hooks, bp) { cv = canvas; cx = cv.getContext('2d'); ui = hooks; beeper = bp; },
    open() { reset(); last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); },
    close() { cancelAnimationFrame(raf); raf = 0; gas = 0; beeper.off(); },
    level(n) { lv = n; reset(); }, get lv() { return lv; }, setMode(m) { mode = m; }, reset, finish,
    gas(g) { gas = over ? 0 : g; }, steer(v) { s.st = v * MAX; }, _step: d => step(d), _s: () => s, _m: () => measure()
  };
})();
