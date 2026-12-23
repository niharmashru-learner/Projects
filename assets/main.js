import * as THREE from 'three';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const $ = (s) => document.querySelector(s);
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;

/* ---------- Projects: edit this list to add or change a demo ---------- */
const PROJECTS = [
  { name: 'CadiPulse', file: 'CadiPulse_Dashboard.html', shot: 'CadiPulse_Dashboard', tools: 'Field force sales dashboard', text: 'Sales by product, stockist and zone, growth against last year, and stock, in one place for a field team.' },
  { name: 'EKA Dashboard', file: 'EKA_Dashboard.html', shot: 'EKA_Dashboard', tools: 'Flask and Google Sheets', text: 'See stock health by SKU, enter the physical count, and find where the two don’t match.' },
  { name: 'MT 360', file: 'mt360/index.html', shot: 'mt360', tools: 'Modern trade analytics', text: 'Chain, store and SKU performance with pricing, distribution and a growth simulator. Runs on mock data.' },
  { name: 'SAP Runner', file: 'SAP_RUNNER.html', shot: 'SAP_RUNNER', tools: 'VBScript, Excel VBA, Power Query', text: 'Press run and watch four SAP reports download, clean themselves and get mailed out.' },
  { name: 'Dispatch Tracker', file: 'Dispatch_Tracker.html', shot: 'Dispatch_Tracker', tools: 'Order and delivery tracking', text: 'Which orders are late, with which courier, and where stock is short. Sample records.' },
  { name: 'HO Order Form', file: 'HO_Order_Form.html', shot: 'HO_Order_Form', tools: 'Apps Script and Google Sheets', text: 'Head office orders that check themselves: customer, division, products, attachments, confirmation.' },
  { name: 'New Stockist Form', file: 'New_Stk.html', shot: 'New_Stk', tools: 'Seven step onboarding', text: 'Stockist requests with documents, progress, resubmission and an admin view behind them.' },
  { name: 'Ticket Desk', file: 'Ticket_System.html', shot: 'Ticket_System', tools: 'Support for store teams', text: 'Short shipments, damaged stock and invoice issues, raised and tracked by status and priority.' },
];

/* ---------- Plain page behaviour (works without 3D) ---------- */
const list = $('#list');
PROJECTS.forEach((p, i) => { const li = document.createElement('li'), a = document.createElement('a'); a.href = p.file; a.textContent = p.name; a.onclick = (e) => { if (flat) return; e.preventDefault(); goTo(i); }; li.append(a); list.append(li); });
let flat = false, active = -1;
function show(i) {
  if (i === active) return; active = i; const p = PROJECTS[i];
  $('#pName').textContent = p.name; $('#pText').textContent = p.text; $('#pTools').textContent = p.tools; $('#pOpen').href = p.file;
  [...list.querySelectorAll('a')].forEach((a, j) => { a.classList.toggle('on', j === i); j === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
}
show(0);
const projSec = $('#projects');
const span = (el) => el.offsetHeight - innerHeight;
function goTo(i) { i = clamp(i, 0, PROJECTS.length - 1); scrollTo({ top: projSec.offsetTop + span(projSec) * ((i + .5) / PROJECTS.length), behavior: calm ? 'auto' : 'smooth' }); if (flat) show(i); }
$('#prev').onclick = () => goTo((active + 7) % 8); $('#next').onclick = () => goTo((active + 1) % 8);

const demo = $('#demo'), frame = demo.querySelector('iframe'), film = $('#film'), video = film.querySelector('video');
let dive = 0;
function openDemo() { const p = PROJECTS[active]; $('#dName').textContent = p.name; $('#dTab').href = p.file; dive = 1; setTimeout(() => { frame.src = p.file; demo.showModal(); }, calm || flat ? 0 : 480); }
$('#pOpen').onclick = (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); openDemo(); };
demo.addEventListener('close', () => { dive = 0; frame.src = 'about:blank'; });
$('#playIntro').onclick = () => { film.showModal(); video.play().catch(() => {}); };
film.addEventListener('close', () => video.pause());
document.querySelectorAll('dialog').forEach((d) => { d.querySelector('.x').onclick = () => d.close(); d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); });
$('#copy').onclick = async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText('mashrunihar1@gmail.com'); b.textContent = 'Copied'; } catch { b.textContent = 'Select it by hand'; } setTimeout(() => (b.textContent = 'Copy email'), 1800); };
const photo = $('#photo');
addEventListener('pointermove', (e) => { if (!calm) photo.style.setProperty('--x', (e.clientX / innerWidth - .5) * 26 + 'px'); }, { passive: true });

/* ---------- 3D ---------- */
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('#stage'), alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { flat = true; root.classList.add('flat'); }
if (!flat) start();

function start() {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 80);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .62;
  const key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(-5, 10, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.normalBias = .03;
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 26 }); scene.add(key);

  /* Beauty products, one shape per column. Each is one merged mesh with vertex colours. */
  const C = { ink: '#1b2e35', cream: '#f8f6f1', rouge: '#b0616d', orange: '#7fabb2', powder: '#dcc3bf', gold: '#cbb893', wine: '#5c3b49' };
  const V = (a) => a.map(([x, y]) => new THREE.Vector2(x, y));
  const paint = (g, col, x = 0, y = 0, z = 0) => { g = g.index ? g.toNonIndexed() : g; g.translate(x, y, z); const c = new THREE.Color(col), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  const lathe = (pts, col, y = 0, seg = 36) => paint(new THREE.LatheGeometry(V(pts), seg), col, 0, y);
  const cyl = (r, h, col, y, r2 = r) => lathe([[0, 0], [r - .02, 0], [r, .02], [r2, h - .03], [r2 - .03, h], [0, h]], col, y);
  const box = (w, h, d, col, y) => { const s = new THREE.Shape(), r = .05, a = w / 2, b = d / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); const g = new THREE.ExtrudeGeometry(s, { depth: h - .05, bevelSize: .025, bevelThickness: .025, bevelSegments: 2, curveSegments: 5 }); g.rotateX(-Math.PI / 2); return paint(g, col, 0, y + .025); };
  const bullet = () => { const g = new THREE.CylinderGeometry(.15, .15, .5, 32, 6).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > .2) p.setY(i, .12 + (p.getX(i) + .15) * .75); g.computeVertexNormals(); return paint(g, C.rouge, 0, 1.0); };
  const clean = (arr) => mergeGeometries(arr.map((g) => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); return g; }));
  const shapes = [
    clean([cyl(.24, .52, C.ink, 0), cyl(.2, .28, C.gold, .52), bullet()]),
    clean([lathe([[0, 0], [.3, 0], [.33, .04], [.33, .62], [.26, .74], [.13, .8], [.13, .86]], C.orange), cyl(.17, .24, C.cream, .84), lathe([[.1, 0], [.11, .1], [.12, .24], [.07, .34], [0, .36]], C.ink, 1.08)]),
    clean([cyl(.4, .34, C.cream, 0), cyl(.42, .2, C.rouge, .35)]),
    clean([lathe([[0, 0], [.27, 0], [.31, .05], [.31, .38], [.2, .5], [.12, .54]], C.rouge), cyl(.13, .62, C.ink, .53, .1)]),
    clean([cyl(.11, .95, C.ink, 0), lathe([[.11, 0], [.035, .26], [0, .3]], C.wine, .95), cyl(.115, .12, C.gold, .16)]),
    clean([box(.62, .74, .34, C.powder, 0), cyl(.1, .1, C.gold, .76), box(.3, .28, .24, C.ink, .84)]),
    clean([cyl(.2, .22, C.ink, 0, .2), lathe([[.2, 0], [.27, .1], [.27, .6], [.25, .92], [0, .94]], C.cream, .22)]),
  ];
  const NAMES = ['Lipstick', 'Face serum', 'Day cream', 'Nail paint', 'Kajal', 'Perfume', 'Foundation'], REG = ['Online', 'West', 'North', 'South', 'East'];
  const VAL = [[92, 61, 48, 70, 85, 56, 74], [78, 88, 52, 43, 66, 71, 90], [60, 47, 81, 58, 39, 64, 55], [71, 54, 36, 66, 49, 42, 68], [44, 69, 57, 31, 73, 38, 46]];

  const atlas = document.createElement('canvas'); atlas.width = 896; atlas.height = 640; const ax = atlas.getContext('2d'); ax.textAlign = 'center'; ax.textBaseline = 'middle';
  const tex = new THREE.CanvasTexture(atlas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const drawAtlas = () => { ax.clearRect(0, 0, 896, 640); ax.font = '900 62px "Inter D",sans-serif'; VAL.forEach((r, j) => r.forEach((v, i) => { ax.fillStyle = v >= 70 ? C.rouge : C.ink; ax.fillText(v, i * 128 + 64, j * 128 + 68); })); tex.needsUpdate = true; };
  drawAtlas(); document.fonts.load('900 60px "Inter D"').then(() => { drawAtlas(); size(); });

  const group = new THREE.Group(); scene.add(group);
  const boxG = new THREE.BoxGeometry(1, 1, 1); boxG.translate(0, .5, 0);
  const prodM = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .3, clearcoat: .7, clearcoatRoughness: .15 });
  const decM = new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const S = 1.12, cells = []; let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) {
    const g = new THREE.Group(), m = new THREE.Mesh(boxG, new THREE.MeshStandardMaterial({ color: C.cream, roughness: .55 }));
    const dg = new THREE.PlaneGeometry(.9, .9); dg.rotateX(-Math.PI / 2); const uv = dg.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, (i + uv.getX(k)) / 7, 1 - (j + 1 - uv.getY(k)) / 5);
    const d = new THREE.Mesh(dg, decM), p = new THREE.Mesh(shapes[i], prodM); m.castShadow = m.receiveShadow = p.castShadow = p.receiveShadow = true;
    g.add(m, d, p); group.add(g);
    cells.push({ i, j, g, m, d, p, v: VAL[j][i], bx: (i - 3) * S, bz: (j - 2) * S, a: { x: (i - 3) * S, y: -3 - rnd() * 3, z: (j - 2) * S, h: .1, s: 0, n: 0, rx: 0, rz: 0 }, r: [rnd(), rnd(), rnd(), rnd(), rnd()], k: 5 + rnd() * 4, col: new THREE.Color(C.cream), hop: 0, hv: 0, spin: 0, lift: 0 });
  }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .26, color: 0x1a3038 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; group.add(ground);

  /* Each layout says where a cell wants to be; every frame the cell eases toward it. */
  const L = {
    mess: (c, t) => ({ x: (c.r[0] - .5) * 9.5, z: (c.r[1] - .5) * 6, y: .3 + c.r[2] * 2.6 + Math.sin(t * .8 + c.r[3] * 6) * .15, h: .1, s: 0, n: 1, rx: (c.r[3] - .5) * 2.2, rz: (c.r[4] - .5) * 2.2, col: C.cream }),
    sheet: (c) => ({ x: c.bx, z: c.bz, y: 0, h: .12, s: 0, n: 1, rx: 0, rz: 0, col: C.cream }),
    chart: (c) => ({ x: c.bx, z: c.bz, y: 0, h: .15 + (c.v - 25) / 26, s: 0, n: 1, rx: 0, rz: 0, col: c.v >= 70 ? C.powder : C.cream }),
    auto: (c, t) => { const w = Math.sin(t * 2.4 - c.i * .75 - c.j * .45); return { x: c.bx, z: c.bz, y: 0, h: .9 + .75 * w, s: 0, n: 0, rx: 0, rz: 0, col: w > .35 ? C.orange : C.cream }; },
    shelf: (c) => ({ x: c.bx, z: c.bz, y: 0, h: .14 + (4 - c.j) * .5, s: 1, n: 0, rx: 0, rz: 0, col: C.cream }),
    gone: (c) => ({ x: c.bx, z: c.bz, y: -9 - c.r[0] * 4, h: .1, s: 0, n: 0, rx: 0, rz: 0, col: C.cream }),
  };

  /* Ring of project screens */
  const ring = new THREE.Group(); scene.add(ring); const R = 6.1, step = Math.PI / 4, tl = new THREE.TextureLoader();
  const scr = PROJECTS.map((p, i) => {
    const h = 2.65, th = (h * 1.6) / R, g = new THREE.CylinderGeometry(R, R, h, 20, 1, true, -th / 2, th), t = tl.load(`assets/shots/${p.shot}.webp`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, toneMapped: false })), b = new THREE.Mesh(new THREE.CylinderGeometry(R - .03, R - .03, h, 20, 1, true, -th / 2, th), new THREE.MeshBasicMaterial({ color: '#2c4a55', side: THREE.BackSide, toneMapped: false }));
    const o = new THREE.Group(); o.add(m, b); o.rotation.y = i * step; ring.add(o); return { o, m, b, i };
  });
  ring.position.y = -12;

  /* Scroll decides the scene */
  const secs = [...document.querySelectorAll('[data-scene]')], bgs = { hero: '#c6d4d8', work: '#d9d4e3', projects: '#15262d', about: '#eae7e2', contact: '#2f5661' }, fgs = { hero: '#16262c', work: '#16262c', projects: '#f6f4ef', about: '#16262c', contact: '#f6f4ef' }, ons = { hero: '#c6d4d8', work: '#d9d4e3', projects: '#15262d', about: '#eae7e2', contact: '#2f5661' };
  const slot = {}; let mode = 'shelf', now = 'hero', prog = 0, W = 0, H = 0, small = false, yaw = 0, yawT = 0, ringA = 0, dv = 0;
  const steps = [...document.querySelectorAll('#steps li')], bg = new THREE.Color(bgs.hero), bgT = new THREE.Color();
  function read() {
    const y = scrollY + innerHeight * .5; let s = secs[0]; for (const k of secs) if (k.offsetTop <= y) s = k;
    const n = s.dataset.scene; prog = clamp((scrollY - s.offsetTop) / Math.max(1, span(s)));
    if (n !== now) { now = n; root.style.setProperty('--fg', fgs[n]); root.style.setProperty('--on', ons[n]); document.querySelector('meta[name=theme-color]').content = bgs[n]; hideTip(); }
    root.classList.toggle('scrolled', scrollY > innerHeight * .5);
    if (n === 'work') { const k = Math.min(4, Math.floor(prog * 5)); steps.forEach((e, i) => e.classList.toggle('on', i === k)); }
    if (n === 'projects') show(Math.min(7, Math.floor(prog * 8)));
  }
  const layout = () => now === 'hero' ? mode : now === 'work' ? ['mess', 'sheet', 'chart', 'auto', 'shelf'][Math.min(4, Math.floor(prog * 5))] : now === 'contact' ? 'shelf' : 'gone';
  addEventListener('scroll', read, { passive: true });
  function size() { W = innerWidth; H = $('#stage').clientHeight; small = W <= 820; renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 1.8)); renderer.setSize(W, H, false); cam.aspect = W / H; slots(); read(); }
  /* Phones: find the free strip between the texts and fit the scene inside it */
    function slots() { const b = (e) => e.offsetTop + e.offsetHeight, q = (n, top, bot) => (slot[n] = { mid: (top + bot) / 2, h: Math.max(90, bot - top) }); q('hero', b($('h1')) - 30, $('.play').offsetTop); q('work', b($('#work-h')), $('#steps').offsetTop); q('projects', b($('#proj-h')), $('.card').offsetTop); q('contact', b($('#contact .row')) + 30, $('footer').offsetTop + 60); }
  addEventListener('resize', size); steps[0].classList.add('on'); size();

  document.querySelectorAll('.seg button').forEach((b) => (b.onclick = () => { mode = b.dataset.mode; hideTip(); document.querySelectorAll('.seg button').forEach((x) => x.setAttribute('aria-pressed', x === b)); }));

  /* Pointer: hover lifts cells, tap reads one, sideways drag turns the scene */
  const ptr = new THREE.Vector2(9, 9), ray = new THREE.Raycaster(), tip = $('#tip'); let down = null, moved = 0, over = false, tipC = null, tipT = 0;
  const ui = (e) => e.target.closest('a,button,dialog,header');
  function hideTip() { tip.classList.remove('on'); tipC = null; }
  function pick() { ray.setFromCamera(ptr, cam); const hit = ray.intersectObjects(cells.flatMap((c) => [c.m, c.p]), false).find((h) => h.object.scale.x > .3); return hit && cells.find((c) => c.m === hit.object || c.p === hit.object); }
  const cellScene = () => now === 'hero' || now === 'work' || now === 'contact';
  addEventListener('pointermove', (e) => { ptr.set((e.clientX / W) * 2 - 1, -(e.clientY / H) * 2 + 1); over = !ui(e); if (down) { const dx = e.clientX - down.x; moved = Math.max(moved, Math.abs(dx)); if (now === 'projects') { down.drag = dx; } else yawT = down.yaw + dx * .006; } }, { passive: true });
  addEventListener('pointerdown', (e) => { if (ui(e)) return; ptr.set((e.clientX / W) * 2 - 1, -(e.clientY / H) * 2 + 1); down = { x: e.clientX, y: e.clientY, yaw: yawT, drag: 0 }; moved = 0; over = true; });
  addEventListener('pointerup', (e) => {
    if (!down) return; const d = down; down = null; const still = moved < 7 && Math.abs(e.clientY - d.y) < 9;
    if (now === 'projects') { if (Math.abs(d.drag) > 50) goTo(active - Math.sign(d.drag)); else if (still) { ray.setFromCamera(ptr, cam); const h = ray.intersectObjects(scr.map((s) => s.m), false)[0]; if (h) { const i = scr.findIndex((s) => s.m === h.object); i === active ? openDemo() : goTo(i); } } }
    else if (still && cellScene()) { const c = pick(); if (c) { c.hv = 4.6; c.spin += Math.PI * 2; tip.textContent = `${NAMES[c.i]}, ${REG[c.j]}: ${c.v}`; tipC = c; tipT = 2.6; tip.classList.add('on'); } else hideTip(); }
    if (e.pointerType !== 'mouse') over = false;
  });
  addEventListener('pointercancel', () => { down = null; over = false; });
  document.body.style.touchAction = 'pan-y pinch-zoom';

  /* Camera: position, target, and how far the picture is pushed off centre */
  const view = { p: new THREE.Vector3(0, 9, 15), t: new THREE.Vector3(0, .6, 0), ox: 0, oy: 0 }, want = { p: new THREE.Vector3(), t: new THREE.Vector3(), ox: 0, oy: 0 };
  function aim() {
    const f = small ? clamp(.62 / cam.aspect, 1, 1.75) : clamp(1.6 / cam.aspect, 1, 1.5);
    if (now === 'hero') { want.p.set(0, 7.5 * f, 14 * f); want.t.set(0, .7, 0); want.ox = 0; want.oy = small ? -.035 : -.03; }
    else if (now === 'work') { want.p.set(0, 8.2 * f, 14.8 * f); want.t.set(0, .7, 0); want.ox = small ? 0 : .17; want.oy = small ? -.03 : .02; }
    else if (now === 'projects') { want.p.set(0, small ? 1 : 1.5, R + (small ? 11.2 : 10.4)); want.t.set(0, 0, 0); want.ox = 0; want.oy = small ? .09 : .075; }
    else if (now === 'about') { want.p.set(0, 7, 14); want.t.set(0, .5, 0); want.ox = want.oy = 0; }
    else { want.p.set(0, 6.8 * f, 17 * f); want.t.set(0, .8, 0); want.ox = small ? 0 : .2; want.oy = small ? -.2 : -.2; }
    const sl = slot[now]; if (small && sl) {
      const tan = Math.tan(cam.fov * Math.PI / 360), fit = (w, h) => Math.max(w / 2 / (tan * cam.aspect), h / 2 / (tan * sl.h / H));
      if (now === 'projects') want.p.set(0, 1, R + fit(4.7, 3));
      else want.p.sub(want.t).setLength(fit(8.8, now === 'hero' ? 4.6 : 5.6)).add(want.t);
      want.ox = 0; want.oy = .5 - sl.mid / H;
    }
  }
  const ease = (dt, k) => 1 - Math.exp(-dt * k), tmp = new THREE.Vector3(), pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.8), hit = new THREE.Vector3(), col = new THREE.Color();
  let T = 0, first = true;
  function frameStep(dt) {
    T += calm ? 0 : dt; const inst = calm || first, e = (k) => (inst ? 1 : ease(dt, k)); first = false;
    aim(); const ec = e(3.4); view.p.lerp(want.p, ec); view.t.lerp(want.t, ec); view.ox = mix(view.ox, want.ox, ec); view.oy = mix(view.oy, want.oy, ec);
    dv = mix(dv, dive, e(6)); cam.position.copy(view.p); if (dv > .001) cam.position.z = mix(view.p.z, R + 3.2, dv);
    cam.lookAt(view.t); cam.setViewOffset(W, H, -view.ox * W * (1 - dv), view.oy * H * (1 - dv), W, H); cam.updateMatrixWorld();
    bg.lerp(bgT.set(bgs[now]), e(5)); document.body.style.backgroundColor = '#' + bg.getHexString();

    if (now === 'about' || now === 'projects') yawT = 0; yaw = mix(yaw, yawT + (calm ? 0 : Math.sin(T * .35) * .13) - .18, e(5)); group.rotation.y = yaw;
    const lay = L[layout()]; let hov = null; if (over && cellScene() && !calm) { ray.setFromCamera(ptr, cam); if (ray.ray.intersectPlane(pl, hit)) hov = group.worldToLocal(tmp.copy(hit)); }
    let any = false;
    for (const c of cells) {
      const q = lay(c, T), a = c.a, k = e(c.k * .8);
      for (const n of ['x', 'y', 'z', 'h', 's', 'n', 'rx', 'rz']) a[n] = mix(a[n], q[n], k);
      const near = hov ? Math.exp(-((a.x - hov.x) ** 2 + (a.z - hov.z) ** 2) / 1.1) : 0; c.lift = mix(c.lift, near * .55, e(9));
      c.hv -= 15 * dt; c.hop += c.hv * dt; if (c.hop < 0) { c.hop = 0; c.hv = 0; } c.spin = c.spin > 0 ? Math.max(0, c.spin - dt * (2 + c.spin * 1.6)) : 0;
      const h = a.h + c.lift; c.g.position.set(a.x, a.y, a.z); c.g.rotation.set(a.rx, 0, a.rz); c.m.scale.set(1.04, h, 1.04); c.g.visible = a.y > -7; any ||= c.g.visible;
      const nn = Math.max(.001, a.n); c.d.position.y = h + .006; c.d.scale.set(nn, 1, nn); c.d.visible = nn > .04;
      const s = Math.max(.001, a.s); c.p.visible = s > .02; c.p.position.y = h + c.hop; c.p.scale.setScalar(s * .98); c.p.rotation.y = -yaw * .6 + (1 - s) * 4 + c.spin;
      if (c.p.visible === false && c.hop > 0) c.g.position.y += c.hop * .6;
      c.col.lerp(col.set(q.col), e(7)); c.m.material.color.copy(c.col);
    }
    group.visible = any; ground.material.opacity = mix(ground.material.opacity, now === 'work' && layout() === 'mess' ? .1 : cellScene() ? .26 : 0, e(4));

    const rOn = now === 'projects'; ring.position.y = mix(ring.position.y, rOn ? 0 : (secs.findIndex((s) => s.dataset.scene === now) < 2 ? -12 : 12), e(3.6)); ring.visible = Math.abs(ring.position.y) < 9;
    const f = rOn ? clamp(prog * 8 - .5, 0, 7) : active, base = Math.round(f), fr = f - base, eased = base + Math.sign(fr) * Math.pow(Math.abs(fr) * 2, 3) / 2;
    ringA = mix(ringA, -eased * step + (rOn && down ? down.drag * .0011 : 0) + (rOn && over && !small && !calm ? ptr.x * -.05 : 0), e(7)); ring.rotation.y = ringA;
    if (ring.visible) for (const s of scr) { const d = Math.cos(ringA + s.i * step), on = clamp((d - .72) / .26), v = .28 + .72 * on; s.m.material.color.setScalar(v); s.o.scale.setScalar(1 + .035 * on); s.b.material.color.set('#2c4a55').multiplyScalar(.55 + .45 * -Math.min(0, d)); }

    if (tipC) { tipT -= dt; if (tipT < 0) hideTip(); else { tmp.set(0, tipC.a.h + (tipC.a.s > .5 ? 1.5 : .4), 0).applyMatrix4(tipC.g.matrixWorld).project(cam); const w = tip.offsetWidth; tip.style.transform = `translate(${clamp((tmp.x * .5 + .5) * W - w / 2, 8, W - w - 8)}px,${(-tmp.y * .5 + .5) * H - 44}px)`; } }
    if (group.visible || ring.visible) { renderer.render(scene, cam); drawn = true; } else if (drawn) { renderer.clear(); drawn = false; }
  }
  let drawn = false, last = 0;
  function loop(t) { const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (!demo.open && !film.open) frameStep(dt); requestAnimationFrame(loop); }
  window.__step = (n, dt = .05) => { for (let i = 0; i < n - 1; i++) { const r = renderer.render; renderer.render = () => {}; frameStep(dt); renderer.render = r; } frameStep(dt); };
  requestAnimationFrame(loop);
}
