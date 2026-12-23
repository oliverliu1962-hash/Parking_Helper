// Live camera (or a photo), distance lines, detection and warnings.
const Cam = (() => {
  const ZONES = [1, 2, 3], KEY = 'ph-lines-1';
  const DEF = { y: [0.86, 0.6, 0.47], near: [0.12, 0.88], far: [0.32, 0.68], ar: 0 };
  let video, photo, cv, cx, ui, beeper, model = null, loading = null, stream = null, lock = null, raf = 0;
  let src = null, cal = null, fit = null, edit = null, drag = null, on = false, run = 0;
  let found = null, lastDone = 0, lastVid = -1, lastVidAt = 0, ms = 0, holds = [];
  const small = document.createElement('canvas');
  try { cal = JSON.parse(localStorage.getItem(KEY)); fit = cal && Core.fit(...cal.y); if (!fit) cal = null; } catch (e) { cal = null; }

  const script = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.append(s); });
  function detector() {
    return loading = loading || (async () => {
      if (!self.tf) await script('vendor/tf.min.js');
      if (!self.cocoSsd) await script('vendor/coco-ssd.min.js');
      await tf.ready();
      const m = await cocoSsd.load({ modelUrl: 'model/model.json' });
      small.width = 320; small.height = 240; small.getContext('2d').fillRect(0, 0, 320, 240);
      await m.detect(small);            // first run is slow; do it before the user relies on it
      return model = m;
    })().catch(e => { loading = null; throw e; });
  }
  const size = () => src === video ? [video.videoWidth, video.videoHeight] : src ? [src.naturalWidth, src.naturalHeight] : [0, 0];
  async function detect() {
    const [w, h] = size(); if (!w) return [];
    const sw = src === video ? 320 : 640; small.width = sw; small.height = Math.round(sw * h / w);
    small.getContext('2d').drawImage(src, 0, 0, small.width, small.height);
    const d = await model.detect(small, 20, 0.4);
    return d.map(o => ({ class: o.class, score: o.score, box: [o.bbox[0] / small.width, o.bbox[1] / small.height, o.bbox[2] / small.width, o.bbox[3] / small.height] }));
  }
  async function watch(id) {
    while (on && id === run) {
      const t = performance.now();
      try {
        const d = await detect(); if (!on || id !== run) return;
        const now = performance.now(); found = Core.assess(d, cal, fit); ms = ms ? ms * .8 + (now - t) * .2 : now - t; lastDone = now;
        if (found.near) holds.push({ t: now, m: found.near.m, kind: found.near.kind, cut: found.near.cut });
      } catch (e) { console.error(e); await new Promise(r => setTimeout(r, 300)); }   // lastDone is not updated, so the alarm sounds
      await new Promise(r => setTimeout(r, 15));
    }
  }
  function status() {
    if (!on) return;
    const now = performance.now();
    if (video.currentTime !== lastVid) { lastVid = video.currentTime; lastVidAt = now; }
    const track = stream && stream.getVideoTracks()[0];
    const bad = now - lastDone > Math.max(2000, ms * 3) || now - lastVidAt > 1500 || !track || track.readyState !== 'live' || track.muted;
    beeper.fail = bad; beeper.alive = !bad;
    if (bad) { beeper.set(0); return ui.state('fail'); }
    holds = holds.filter(o => now - o.t < Math.max(700, ms * 2.2));    // keep a warning briefly if one check misses it
    const near = holds.reduce((a, b) => !a || b.m < a.m ? b : a, null), z = near ? Core.zone(near.m, ZONES) : 0;
    beeper.set(z, near && near.kind); ui.state('on', near, z, ms);
  }
  function place() {   // where the picture sits inside the canvas
    const w = cv.clientWidth, h = cv.clientHeight, [iw, ih] = size(); if (!iw) return [0, 0, w, h];
    const k = Math.min(w / iw, h / ih); return [(w - iw * k) / 2, (h - ih * k) / 2, iw * k, ih * k];
  }
  function draw() {
    raf = requestAnimationFrame(draw); status();
    const r = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight; if (!W) return;
    if (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
    cx.setTransform(r, 0, 0, r, 0, 0); cx.clearRect(0, 0, W, H);
    const [ox, oy, w, h] = place(), X = v => ox + v * w, Y = v => oy + v * h, c = src === video ? edit || cal : null, col = ['#ff4136', '#ffd21f', '#3fd169'];
    if (src === photo) cx.drawImage(photo, ox, oy, w, h);
    if (c && size()[0]) {
      const line = (a, b, cc, lw) => { cx.strokeStyle = cc; cx.lineWidth = lw; cx.beginPath(); cx.moveTo(...a); cx.lineTo(...b); cx.stroke(); };
      c.y.forEach((y, i) => {
        const [a, b] = Core.path(c, y); line([X(a), Y(y)], [X(b), Y(y)], '#000a', 8); line([X(a), Y(y)], [X(b), Y(y)], col[i], 4);
        if (i < 2) { const [d, e] = Core.path(c, c.y[i + 1]); line([X(a), Y(y)], [X(d), Y(c.y[i + 1])], col[i], 3); line([X(b), Y(y)], [X(e), Y(c.y[i + 1])], col[i], 3); }
        cx.font = '700 16px system-ui'; cx.textAlign = 'center'; const t = (i + 1) + ' m', mx = X((a + b) / 2); cx.fillStyle = '#000c'; cx.fillRect(mx - 20, Y(y) - 12, 40, 24); cx.fillStyle = '#fff'; cx.fillText(t, mx, Y(y) + 6);
        if (edit && i !== 1) for (const e of [a, b]) { cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(X(e), Y(y), 12, 0, 7); cx.fill(); cx.fillStyle = col[i]; cx.beginPath(); cx.arc(X(e), Y(y), 8, 0, 7); cx.fill(); }
      });
    }
    if (found && !edit) for (const o of found.all) {
      const live = cal && src === video, z = live ? Core.zone(o.m, ZONES) : 0, [x, y, bw, bh] = o.box; cx.lineWidth = o.counts ? 4 : 2; cx.strokeStyle = !o.counts ? '#fff9' : ['#fff', '#3fd169', '#ffd21f', '#ff4136'][z];
      cx.strokeRect(X(x), Y(y), bw * w, bh * h);
      const t = T(o.kind) + (live ? ' · ' + (o.cut ? T('under') : o.m > 15 ? T('beyond') : T('approx', { d: o.m.toFixed(1) })) : '');
      cx.font = '600 14px system-ui'; cx.textAlign = 'left'; const tw = cx.measureText(t).width + 12, tx = Math.max(0, Math.min(W - tw, X(x))), ty = Math.max(0, Y(y) - 22); cx.fillStyle = '#000c'; cx.fillRect(tx, ty, tw, 22); cx.fillStyle = '#fff'; cx.fillText(t, tx + 6, ty + 16);
    }
  }
  function down(e) {
    if (!edit) return; const [ox, oy, w, h] = place(), b = cv.getBoundingClientRect(), x = (e.clientX - b.left - ox) / w, y = (e.clientY - b.top - oy) / h;
    let best = 34; drag = null;
    for (const i of [0, 2]) Core.path(edit, edit.y[i]).forEach((p, j) => { const d = Math.hypot((p - x) * w, (edit.y[i] - y) * h); if (d < best) { best = d; drag = { i, j }; } });
    if (!drag) { best = 40; edit.y.forEach((p, i) => { const d = Math.abs(p - y) * h; if (d < best) { best = d; drag = { i, dy: p - y }; } }); }
    if (drag) cv.setPointerCapture(e.pointerId);
  }
  function move(e) {
    if (!drag || !edit) return; const [ox, oy, w, h] = place(), b = cv.getBoundingClientRect(), x = (e.clientX - b.left - ox) / w, y = (e.clientY - b.top - oy) / h;
    if (drag.j !== undefined) { const a = drag.i ? edit.far : edit.near, o = a[1 - drag.j]; a[drag.j] = drag.j ? Math.min(1.3, Math.max(o + .08, x)) : Math.max(-.3, Math.min(o - .08, x)); }
    else { const i = drag.i, lo = i < 2 ? edit.y[i + 1] + .02 : .02, hi = i ? edit.y[i - 1] - .02 : .99; edit.y[i] = Math.min(hi, Math.max(lo, y + drag.dy)); }
  }
  const awake = async () => { try { if (navigator.wakeLock) lock = await navigator.wakeLock.request('screen'); } catch (e) {} };
  document.addEventListener('visibilitychange', () => { if (on && document.visibilityState === 'visible') { lastDone = lastVidAt = performance.now(); awake(); } });
  return {
    init(v, p, c, hooks, bp) { video = v; photo = p; cv = c; cx = c.getContext('2d'); ui = hooks; beeper = bp; c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => drag = null); },
    get ready() { return !!cal; }, get blind() { return fit ? Core.dist(fit, 1) : 0; }, get editing() { return !!edit; }, get on() { return on; },
    get turned() { const [w, h] = size(); return !!(cal && w && Math.abs(cal.ar - w / h) > .05); },
    async openCamera() {
      stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 640 }, height: { ideal: 480 } } });
      video.srcObject = stream; await video.play(); src = video; found = null; cancelAnimationFrame(raf); draw();
    },
    async openPhoto(file) {
      const u = URL.createObjectURL(file); photo.src = u; await photo.decode(); src = photo; found = null; cancelAnimationFrame(raf); draw();
      await detector(); const d = await detect(), c = { ...DEF }; const all = Core.assess(d, c, Core.fit(...c.y)).all; found = { all }; URL.revokeObjectURL(u); return all.length;
    },
    detector, edit() { this.stop(); found = null; edit = JSON.parse(JSON.stringify(cal || DEF)); }, cancel() { edit = null; },
    save() { const f = Core.fit(...edit.y); if (!f) return false; const [w, h] = size(); edit.ar = w / h; cal = edit; fit = f; edit = null; try { localStorage.setItem(KEY, JSON.stringify(cal)); } catch (e) {} return true; },
    start() { on = true; ms = 0; holds = []; lastDone = lastVidAt = performance.now(); awake(); watch(++run); },
    stop() { on = false; run++; holds = []; beeper.off(); if (lock) { lock.release().catch(() => {}); lock = null; } },
    close() { this.stop(); edit = null; found = null; cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null; src = null; }
  };
})();
