{
const $ = i => document.getElementById(i), bp = new Beeper();
const PREVIEW = /claude/.test(location.hostname) || !window.isSecureContext;   // no camera or offline copy there
let mode = 'home', offKey = PREVIEW ? 'offp' : 'off0', camMsg = '';

function show(v) { mode = v; for (const s of ['home', 'sim', 'cam', 'helpv']) $(s).hidden = s !== v; scrollTo(0, 0); }
function words() {
  document.documentElement.lang = LANG === 'zh' ? 'zh-Hant' : 'en'; document.title = T('title');
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = T(e.dataset.t));
  $('lang').textContent = LANG === 'zh' ? 'English' : '中文'; $('off').textContent = T(offKey); $('wheel').setAttribute('aria-label', T('steer'));
  for (const [i, k] of [['hl', 'helpL'], ['hb', 'helpB']]) $(i).replaceChildren(...T(k).map(t => { const l = document.createElement('li'); l.textContent = t; return l; }));
}
$('lang').onclick = () => { LANG = LANG === 'zh' ? 'en' : 'zh'; try { localStorage.setItem('ph-lang', LANG); } catch (e) {} words(); };
$('goHelp').onclick = () => show('helpv'); $('helpBack').onclick = () => show('home');

// ---- practice
Sim.init($('road'), {
  steer: v => { $('wheel').value = v; }, msg: (t, c) => { $('msg').textContent = t; $('msg').className = c; $('lvName').textContent = Sim.lv + 1 + '. ' + T('lv')[Sim.lv]; },
  read: (o, z, m) => { const t = o ? T(o.k) + ' · ' + T('behind', { d: o.d.toFixed(1) }) : m === 'camera' ? T('camNoWall') : '–', r = $('read'); if (r.textContent !== t) r.textContent = t; r.className = 'z' + z; }
}, bp);
$('goSim').onclick = () => { bp.unlock(); show('sim'); Sim.open(); };
$('simBack').onclick = () => { Sim.close(); show('home'); };
$('lvNext').onclick = () => Sim.level((Sim.lv + 1) % 4);
const seg = m => { Sim.setMode(m); $('mS').setAttribute('aria-pressed', m === 'sensor'); $('mC').setAttribute('aria-pressed', m === 'camera'); };
$('mS').onclick = () => seg('sensor'); $('mC').onclick = () => seg('camera');
$('wheel').oninput = e => Sim.steer(+e.target.value); $('mid').onclick = () => { $('wheel').value = 0; Sim.steer(0); };
for (const [i, g] of [['rev', -1], ['fwd', 1]]) {
  const b = $(i); b.onpointerdown = e => { bp.unlock(); try { b.setPointerCapture(e.pointerId); } catch (x) {} Sim.gas(g); };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = b.onblur = () => Sim.gas(0); b.oncontextmenu = e => e.preventDefault();
  b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); bp.unlock(); Sim.gas(g); } }; b.onkeyup = () => Sim.gas(0);
}
$('fin').onclick = () => Sim.finish(); $('msg').onclick = () => Sim.reset();
addEventListener('keydown', e => { if (mode === 'sim' && e.key === 'r') Sim.reset(); });

// ---- camera
Cam.init($('vid'), $('pic'), $('over'), {
  state(s, near, z, ms) {
    const b = $('big'); b.hidden = false; let a, c;
    if (s === 'fail') { a = T('failw'); c = T('fail2'); }
    else if (near && z) { a = z === 3 ? T('stopw') : T('approx', { d: near.m.toFixed(1) }); c = T(near.kind) + (near.cut ? ' · ' + T('under') : z === 3 ? ' · ' + T('approx', { d: near.m.toFixed(1) }) : ''); }
    else { a = T('nothing'); c = T('lookself'); if (near) { a = T(near.kind); c = near.m > 15 ? T('beyond') : T('approx', { d: near.m.toFixed(1) }); } }
    b.className = s === 'fail' ? 'fail' : 'z' + z; if (b.children[0].textContent !== a) b.children[0].textContent = a; if (b.children[1].textContent !== c) b.children[1].textContent = c;
    if (ms && s === 'on') $('info').textContent = T('blind', { d: Cam.blind.toFixed(1) }) + ' · ' + T('speed', { ms: Math.round(ms), cm: Math.round(ms / 1000 * 83) });
  }
}, bp);
function camUI(kind, text) {   // kind: idle, edit, on, photo, wait
  for (const [i, k] of [['cLines', ['idle']], ['cStart', ['idle']], ['cSave', ['edit']], ['cCancel', ['edit']], ['cStop', ['on']]]) $(i).hidden = !k.includes(kind);
  if (kind !== 'on') $('big').hidden = true; $('info').textContent = text;
}
const idle = () => camUI('idle', !Cam.ready ? T('needSet') : Cam.turned ? T('turned') : T('same'));
$('goCam').onclick = async () => {
  if (PREVIEW) { $('off').scrollIntoView({ block: 'center' }); return; }
  bp.unlock(); show('cam'); camUI('wait', T('load'));
  try { await Cam.openCamera(); } catch (e) { return camUI('wait', T('camx')); }
  if (mode !== 'cam') return Cam.close();
  try { await Cam.detector(); } catch (e) { console.error(e); return camUI('wait', T('loadx')); }
  if (mode === 'cam') idle();
};
$('camBack').onclick = () => { Cam.close(); show('home'); };
$('cLines').onclick = () => { Cam.edit(); camUI('edit', T('setHow')); }; $('cCancel').onclick = () => { Cam.cancel(); idle(); };
$('cSave').onclick = () => Cam.save() ? idle() : camUI('edit', T('setBad'));
$('cStart').onclick = () => { bp.unlock(); if (!Cam.ready || Cam.turned) return idle(); Cam.start(); camUI('on', ''); };
$('cStop').onclick = () => { Cam.stop(); idle(); };
// Battery level: Chrome on Android gives it; Safari on iPhone does not, so the line stays hidden there.
if (navigator.getBattery) navigator.getBattery().then(b => {
  const f = () => { const n = Math.round(b.level * 100), low = n <= 20 && !b.charging, e = $('bat'); e.hidden = false; e.className = low ? 'low' : ''; bp.low = low;
    e.textContent = T('bat', { n }) + (b.charging ? ' · ' + T('batC') : '') + (low ? ' · ' + T('batL') : ''); };
  f(); b.onlevelchange = b.onchargingchange = f; $('lang').addEventListener('click', f);
}).catch(() => {});
if (PREVIEW) { $('goPhoto').hidden = true; }
$('file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; show('cam'); camUI('photo', T('load'));
  try { const n = await Cam.openPhoto(f); camUI('photo', n ? T('photoN', { n }) : T('photo0')); } catch (x) { console.error(x); camUI('photo', T('loadx')); }
};

// ---- keep a copy on the phone
async function keep() {
  if (PREVIEW || !('serviceWorker' in navigator)) return;
  const set = (k, p) => { offKey = k; $('off').textContent = T(k); $('bar').hidden = p === undefined; if (p !== undefined) $('bar').firstChild.style.width = p * 100 + '%'; };
  try {
    await navigator.serviceWorker.register('sw.js'); const c = await caches.open(PH_VERSION); let n = 0;
    for (const f of PH_FILES) { if (!await c.match(f)) { set('off0', n / PH_FILES.length); const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw Error(f); await c.put(f, r); } n++; }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    set('off1');
  } catch (e) { console.error(e); set('offx'); }
}
words(); keep();
}
