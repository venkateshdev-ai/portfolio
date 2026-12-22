// Three.js: the sketch that becomes an app (first screen) and the bookshelf. Without WebGL, the page keeps its flat drawing and a plain book list.
(async () => {
const $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const INK = '#29231f', PAPER = '#fffaf0', MINT = '#a9d8c6', PEACH = '#f4b79b', BUTTER = '#f6d879', LILAC = '#cfc6f1', NAVY = '#3b4a6b';
if (!window.THREE) return;
try { await Promise.all([document.fonts.load('700 40px Grotesk'), document.fonts.load('500 40px Grotesk')]); } catch {}

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t), span = (t, a, b) => ease(clamp((t - a) / (b - a)));
const spring = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;       // eases out with a small overshoot
const dark = (c, k = .8) => new THREE.Color(c).multiplyScalar(k);
const flat = c => new THREE.MeshBasicMaterial({ color: c });
const hull = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });

// a texture drawn with 2D canvas, in the same units as the object
function paint(w, h, draw, k = 3) {
  const c = document.createElement('canvas'); c.width = w * k; c.height = h * k;
  const g = c.getContext('2d'); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = INK; draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return Object.assign(new THREE.MeshBasicMaterial({ map: t }), { g, w, h });
}
const text = (g, s, x, y, size, align = 'left', weight = 700, color = INK) => { g.font = `${weight} ${size}px Grotesk, sans-serif`; g.textAlign = align; g.fillStyle = color; g.fillText(s, x, y); };
const line = (g, w, ...p) => { g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
const tick = (g, x, y, r, c = PAPER) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 4; g.stroke(); line(g, 4, [x - r * .42, y], [x - r * .1, y + r * .36], [x + r * .46, y - r * .34]); };

// a solid block with an ink outline
function block(w, h, d, mats, edge = 3) {
  const o = new THREE.Group();
  o.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats), new THREE.Mesh(new THREE.BoxGeometry(w + edge * 2, h + edge * 2, d + edge * 2), hull));
  return o;
}

// a canvas that fills `host`, draws only while on screen, and shows `view(w, h)` units at depth 0
const stages = [];
function stage(host, fov, view, tickFn) {
  const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true');
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2));
  host.append(canvas);
  const s = { canvas, scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(fov, 1, 10, 6000), on: false, px: 0, py: 0, t: 0, w: 0, h: 0 };
  s.size = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    r.setSize(w, h, false); s.w = w; s.h = h; const v = view(w, h); s.vh = v; s.cam.aspect = w / h;
    s.cam.position.z = v / 2 / Math.tan(fov * Math.PI / 360); s.cam.updateProjectionMatrix(); s.fit?.();
  };
  s.draw = dt => { tickFn(s, dt); r.render(s.scene, s.cam); };
  new ResizeObserver(() => { s.size(); s.draw(0); }).observe(host);
  new IntersectionObserver(([e]) => { s.on = e.isIntersecting; }).observe(host);
  stages.push(s); return s;
}
addEventListener('pointermove', e => stages.forEach(s => {
  const b = s.canvas.getBoundingClientRect(); if (e.pointerType === 'touch' || !b.width) return;
  s.tx = clamp((e.clientX - b.left - b.width / 2) / innerWidth * 2, -1, 1); s.ty = clamp((e.clientY - b.top - b.height / 2) / innerHeight * 2, -1, 1);
}), { passive: true });

// ---------- first screen: a pencil sketch flips over and becomes an app ----------
function idea() {
  const W = 296, H = 346, D = 16, host = document.createElement('div'); host.className = 'gl';
  const bar = (g, x, y, w) => line(g, 6, [x, y], [x + w, y]);
  const home = g => { g.fillStyle = PAPER; g.lineWidth = 4; g.beginPath(); [[38, 66], [38, 40], [58, 23], [78, 40], [78, 66]].forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); g.stroke(); };
  // blocks are x, y, width, height on the page, a colour, how far they stand out, and what is drawn on them
  const APPS = [
    ['Insurance payment', [
      [24, 72, 248, 96, LILAC, 26, g => { text(g, 'Policy payment', 18, 32, 18); bar(g, 18, 54, 150); bar(g, 18, 74, 96); }],
      [24, 188, 248, 40, '#ffffff', 16, g => { bar(g, 18, 20, 70); bar(g, 184, 20, 46); }],
      [24, 250, 248, 62, MINT, 44, g => { tick(g, 88, 31, 17); text(g, 'Paid', 118, 39, 23); }]]],
    ['Supply chain finance', [
      [24, 72, 112, 118, '#ffffff', 22, g => { text(g, 'Bill', 56, 32, 18, 'center'); bar(g, 20, 54, 72); text(g, 'US$15K', 56, 97, 22, 'center'); }],
      [184, 84, 92, 92, MINT, 46, g => { text(g, 'US$10K', 46, 46, 19, 'center'); text(g, 'now', 46, 65, 15, 'center', 500); }, 'coin'],
      [24, 224, 248, 86, PEACH, 26, g => { text(g, 'Retailer pays back', 18, 36, 19); text(g, 'later', 18, 62, 19, 'left', 500); tick(g, 216, 54, 16); }]]],
    ['Non-profit platform', [
      [24, 68, 116, 90, MINT, 34, home], [156, 68, 116, 90, LILAC, 22, home], [24, 174, 116, 90, PEACH, 22, home], [156, 174, 116, 90, BUTTER, 34, home],
      [24, 282, 248, 42, '#ffffff', 16, g => text(g, '4 countries, 1 platform', 124, 28, 18, 'center')]]],
    ['AI call assistant', [
      [24, 68, 176, 46, MINT, 20, g => bar(g, 18, 23, 120)], [96, 130, 176, 46, LILAC, 28, g => bar(g, 18, 23, 132)], [24, 192, 176, 46, MINT, 20, g => bar(g, 18, 23, 86)],
      [24, 260, 248, 56, PEACH, 46, g => { line(g, 7, [22, 17], [22, 31]); line(g, 7, [22, 41], [22, 41.5]); text(g, 'Missing: ask about it', 42, 35, 19); }]]],
  ];

  // rough pencil strokes that trace each app's layout
  let seed = 5; const r = a => ((seed = seed * 16807 % 2147483647) / 2147483647 - .5) * 2 * a;
  const stroke = (x1, y1, x2, y2) => { const a = [x1 + r(2.5), y1 + r(2.5)], b = [x2 + r(2.5), y2 + r(2.5)], m = [(x1 + x2) / 2 + r(4), (y1 + y2) / 2 + r(4)]; return Array.from({ length: 13 }, (_, i) => { const t = i / 12, u = 1 - t; return [0, 1].map(k => u * u * a[k] + 2 * u * t * m[k] + t * t * b[k]); }); };
  const sketch = list => [stroke(6, 46, 290, 46), ...list.flatMap(([x, y, w, h, , , , coin]) => coin
    ? [Array.from({ length: 26 }, (_, i) => [x + w / 2 + Math.cos(i / 4) * (w / 2 + r(2)), y + h / 2 + Math.sin(i / 4) * (h / 2 + r(2))])]
    : [stroke(x, y, x + w, y), stroke(x + w, y, x + w, y + h), stroke(x + w, y + h, x, y + h), stroke(x, y + h, x, y), stroke(x + 16, y + h * .4, x + w * .6, y + h * .4)])];

  const front = paint(W, H, () => {}), back = paint(W, H, g => {
    g.fillStyle = PAPER; g.fillRect(0, 0, W, H); g.fillStyle = NAVY; g.fillRect(0, 0, W, 46); line(g, 4, [0, 46], [W, 46]);
    [PEACH, BUTTER, MINT].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(22 + i * 19, 23, 6, 0, 7); g.fill(); });
  });
  const side = flat(dark(BUTTER, .82)), board = block(W, H, D, [side, side, side, side, front, back], 4);
  const s = stage(host, 28, () => 480 * 1.3, run), all = new THREE.Group(), page = new THREE.Group(); page.rotation.y = Math.PI; board.add(page); all.add(board); s.scene.add(all);

  const apps = APPS.map(([name, list]) => {
    const g = new THREE.Group(), lines = sketch(list), total = lines.reduce((n, l) => n + l.length, 0); page.add(g);
    const parts = list.map(([x, y, w, h, c, d, draw, coin]) => {
      const face = paint(w, h, q => { q.fillStyle = c; q.fillRect(0, 0, w, h); q.fillStyle = INK; draw(q); }), edge = flat(dark(c));
      let o;
      if (coin) {
        o = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, d, 48), [edge, face, edge]), k = new THREE.Mesh(new THREE.CylinderGeometry(w / 2 + 3, w / 2 + 3, d + 6, 48), hull);
        m.rotation.set(Math.PI / 2, Math.PI / 2, 0, 'XYZ'); k.rotation.copy(m.rotation); o.add(m, k);
      } else o = block(w, h, d, [edge, edge, edge, edge, face, edge]);
      o.position.set(x + w / 2 - W / 2, H / 2 - y - h / 2, 0); o.userData.d = d; g.add(o); return o;
    });
    const label = block(236, 46, 14, [flat(PAPER), flat(PAPER), flat(PAPER), flat(PAPER), paint(236, 46, q => { q.fillStyle = PAPER; q.fillRect(0, 0, 236, 46); text(q, name, 118, 31, 21, 'center'); }), flat(PAPER)], 4);
    label.position.set(0, -196, 34); all.add(label);
    return { g, parts, lines, total, label };
  });

  // the pencil: its tip is at 0,0,0
  const pencil = new THREE.Group(), lay = (geo, c, y) => { const m = new THREE.Mesh(geo, c); m.position.y = y; pencil.add(m); }, cyl = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 6);
  lay(cyl(12, 12, 84), [flat(PEACH), flat(PEACH), flat(PEACH)], 72); lay(cyl(12, 0, 30), [flat(PAPER), flat(PAPER), flat(PAPER)], 15); lay(cyl(5, 0, 12), flat(INK), 5.8); lay(cyl(12, 12, 16), flat(MINT), 122);
  lay(cyl(15.5, 15.5, 106), hull, 80); lay(cyl(15.5, 0, 37), hull, 9.5); lay(new THREE.BoxGeometry(3, 84, 1), flat(INK), 72);
  pencil.children.at(-1).position.z = 11; pencil.rotation.set(.5, 0, -.6); all.add(pencil);

  let inked = '';
  function sketchTo(a, k) {
    const n = Math.floor(a.total * k), key = apps.indexOf(a) + ':' + n; if (key === inked) return; inked = key;
    const g = front.g; g.fillStyle = BUTTER; g.fillRect(0, 0, W, H); g.strokeStyle = '#6b5c3c';
    let left = n; for (const l of a.lines) { if (left < 2) break; line(g, 3.4, ...l.slice(0, left)); left -= l.length; }
    front.map.needsUpdate = true;
  }
  const at = (a, k) => { let n = a.total * k; for (const l of a.lines) { if (n < l.length) { const i = Math.floor(n), p = l[i], q = l[i + 1] || p, f = n - i; return [p[0] + (q[0] - p[0]) * f - W / 2, H / 2 - p[1] - (q[1] - p[1]) * f]; } n -= l.length; } return [W / 2 - 24, 40 - H / 2]; };

  const LONG = 8.5;                                                                         // seconds for each app
  function run(s, dt) {
    if (!$('#idea').classList.contains('still')) s.t += dt;
    const i = Math.floor(s.t / LONG) % apps.length, t = s.t % LONG, a = apps[i], draw = clamp((t - .3) / 2.7), turn = span(t, 3.1, 4.1) + span(t, 7.7, 8.5);
    sketchTo(t > 7.9 ? apps[(i + 1) % apps.length] : a, t > 7.9 ? 0 : draw);
    board.rotation.y = Math.PI * turn; board.position.z = Math.sin(Math.PI * (turn % 1)) * 60;
    apps.forEach(b => {
      b.g.visible = b === a && t > 3.6 && t < 8.1; b.label.visible = b === a; b.label.scale.setScalar(Math.max(.001, spring(t / .5) * (1 - span(t, 8.1, 8.5))));
      if (b.g.visible) b.parts.forEach((o, j) => { const k = Math.max(.001, spring((t - 4 - j * .2) / .7) * (1 - span(t, 7.3, 7.7))); o.scale.set(.6 + .4 * Math.min(1, k * 2), .6 + .4 * Math.min(1, k * 2), k); o.position.z = D / 2 + 4 + o.userData.d / 2 * k; o.visible = k > .02; });
    });
    const [x, y] = at(a, draw), away = Math.max(1 - span(t, 0, .3), span(t, 2.9, 3.6)), lift = Math.sin(draw * 60) * 1.5;
    pencil.position.set(x + (150 - x) * away, y + (-178 - y) * away, D / 2 + 6 + lift + away * 50);
    s.px += ((s.tx || 0) - s.px) * Math.min(1, dt * 3); s.py += ((s.ty || 0) - s.py) * Math.min(1, dt * 3);
    all.rotation.set(.1 + s.py * .22 + Math.sin(s.t * .5) * .02, -.24 + s.px * .4 + Math.sin(s.t * .4) * .05, 0); all.position.y = 12 + Math.sin(s.t * .8) * 3;
  }
  $('#idea').insertBefore(host, $('#pause')); s.size(); s.draw(0); $('#idea').classList.add('solid');
}

// ---------- the bookshelf ----------
function shelf() {
  const host = $('#shelf'), list = [...document.querySelectorAll('#books li button')];
  // small original pictures for the covers, drawn in a 100 x 100 box
  const ring = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } g.lineWidth = 5; g.stroke(); };
  const ART = [
    g => { ring(g, 20, 50, 18); line(g, 5, [46, 50], [68, 50]); line(g, 5, [60, 42], [68, 50], [60, 58]); line(g, 8, [80, 38], [88, 31], [88, 69]); },
    g => { g.lineWidth = 6; g.beginPath(); g.arc(50, 50, 30, .5, 5.6); g.stroke(); line(g, 6, [73, 14], [74, 32], [56, 32]); },
    g => { g.globalAlpha = .75; [[36, 36], [64, 36], [36, 64], [64, 64]].forEach(([x, y], i) => ring(g, x, y, 25, [PEACH, MINT, BUTTER, LILAC][i])); g.globalAlpha = 1; },
    g => { ring(g, 50, 50, 36, PAPER); g.fillStyle = PEACH; g.beginPath(); [[66, 26], [57, 57], [34, 74], [43, 43]].forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); g.stroke(); },
    g => { [[24, 84], [40, 66], [62, 40], [78, 26]].forEach(([y, w], i) => line(g, i < 2 ? 9 : 5, [10, y], [i < 2 ? w : w, y])); },
    g => { g.fillStyle = BUTTER; g.lineWidth = 5; g.beginPath(); g.arc(50, 50, 32, .6, 5.2); g.quadraticCurveTo(38, 46, 76, 68); g.fill(); g.stroke(); line(g, 5, [80, 24], [80, 36]); line(g, 5, [74, 30], [86, 30]); },
    g => { ring(g, 50, 50, 34, PAPER); g.fillStyle = INK; g.beginPath(); g.arc(50, 50, 34, -1.57, 1.57); g.fill(); },
    g => { g.fillStyle = PAPER; g.lineWidth = 5; g.beginPath(); [[41, 12], [59, 12], [59, 34], [72, 50], [72, 90], [28, 90], [28, 50], [41, 34]].forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); g.stroke(); line(g, 5, [28, 62], [72, 62]); },
    g => { line(g, 9, [36, 10], [46, 40]); line(g, 9, [64, 10], [54, 40]); ring(g, 50, 62, 26, BUTTER); line(g, 6, [45, 56], [51, 50], [51, 74]); },
  ];
  const LOOK = [[MINT, 44, 236], [PEACH, 52, 214], [BUTTER, 40, 200], [PAPER, 56, 226], [MINT, 66, 244], [LILAC, 48, 206], [PEACH, 52, 228], [BUTTER, 54, 216], ['#8fb4e3', 42, 236]], DEEP = 160;
  const wrap = (g, s, max) => s.split(' ').reduce((a, w) => { const l = a.at(-1); if (l && g.measureText(l + ' ' + w).width <= max) a[a.length - 1] = l + ' ' + w; else a.push(w); return a; }, []);

  let row = 0; const books = list.map((b, i) => {
    const [c, t, h] = LOOK[i], title = b.querySelector('b').textContent, by = b.querySelector('span').textContent;
    const cover = paint(DEEP, h, g => {
      g.fillStyle = c; g.fillRect(0, 0, DEEP, h); g.lineWidth = 3; g.strokeRect(9, 9, DEEP - 18, h - 18); g.fillStyle = INK;
      g.font = '700 21px Grotesk, sans-serif'; const ls = wrap(g, title, DEEP - 40); ls.forEach((l, j) => text(g, l, 20, 38 + j * 23, 21));
      g.save(); const k = Math.min(.95, (h - 66 - ls.length * 23) / 100); g.translate(DEEP / 2 - 50 * k, 26 + ls.length * 23 + (h - 66 - ls.length * 23 - 100 * k) / 2 + 6); g.scale(k, k); ART[i](g); g.restore();
      g.font = '500 11px Grotesk, sans-serif'; const w = g.measureText(by).width; text(g, by, 20, h - 20, Math.min(11.5, 11 * (DEEP - 40) / w), 'left', 500);
    }, 4);
    const spine = paint(t, h, g => {
      g.fillStyle = c; g.fillRect(0, 0, t, h); g.fillStyle = INK; line(g, 4, [0, 16], [t, 16]); line(g, 4, [0, h - 16], [t, h - 16]);
      g.save(); g.translate(t / 2, h / 2); g.rotate(Math.PI / 2); g.textBaseline = 'middle'; let z = 23; do g.font = `700 ${--z}px Grotesk, sans-serif`; while (g.measureText(title).width > h - 50); text(g, title, 0, 1, z, 'center'); g.restore();
    }, 4);
    const leaf = paint(40, 40, g => { g.fillStyle = '#f3ead9'; g.fillRect(0, 0, 40, 40); g.strokeStyle = '#cdbfa8'; [8, 16, 24, 32].forEach(y => line(g, 1, [y, 0], [y, 40])); }, 1);
    const o = block(t, h, DEEP, [cover, flat(dark(c, .86)), leaf, leaf, spine, leaf], 2.6);
    const k = { o, h, x: row + t / 2, pull: 0, up: 0 }; row += t + 7; o.traverse(m => { m.userData.i = i; }); return k;
  }); row -= 7;

  const plank = block(row + 34, 20, DEEP + 40, [flat(dark(PEACH)), flat(dark(PEACH)), flat(dark(PEACH, 1)), flat(dark(PEACH)), flat(dark(PEACH, .9)), flat(PEACH)], 4), set = new THREE.Group();
  let now = 0, hot = -1, wide = true;
  const s = stage(host, 24, (w, h) => (wide = w > 700) ? 1310 * h / w : 640 * h / w, run); set.add(plank); s.scene.add(set); books.forEach(b => set.add(b.o));
  s.fit = () => { set.position.set(wide ? -572 + row / 2 : 0, wide ? -s.vh / 2 + 76 : -s.vh / 2 + 56, 0); };
  function run(s, dt) {
    s.t += dt; const go = calm || !dt ? 1 : Math.min(1, dt * 4.5); s.px += ((s.tx || 0) - s.px) * go * .6; s.py += ((s.ty || 0) - s.py) * go * .6;
    const show = wide ? [118 - set.position.x, 4 - set.position.y] : [0, s.vh / 2 - 232 - set.position.y], sway = calm ? 0 : Math.sin(s.t * .7) * .1;
    books.forEach((b, i) => {
      b.pull += ((i === now) - b.pull) * go; b.up += ((i === hot && i !== now) - b.up) * go;
      const out = span(b.pull, 0, .45), over = span(b.pull, .3, 1), home = b.x - row / 2, big = wide ? 1.4 : 1.42;
      b.o.position.set(home + (show[0] - home) * over, 13 + b.h / 2 + b.up * 16 + (show[1] - 13 - b.h / 2) * over + Math.sin(Math.PI * over) * 40, b.up * 24 + out * 170 - over * 60);
      b.o.rotation.set(b.up * -.06 + (.04 + s.py * .15) * over, (-1.16 + sway + s.px * .3) * over, 0); b.o.scale.setScalar(1 + (big - 1) * over);
    });
    s.cam.position.y = 46; s.cam.lookAt(0, 0, 0);
  }

  function choose(i) {
    now = i; const b = list[i]; list.forEach((x, j) => x.setAttribute('aria-pressed', i === j));
    $('#book-title').textContent = b.querySelector('b').textContent; $('#book-by').textContent = b.querySelector('span').textContent; $('#book-kind').textContent = b.dataset.kind;
    if (calm) s.draw(0);
  }
  window.chooseBook = choose;
  const ray = new THREE.Raycaster(), hit = e => { const q = s.canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - q.left) / q.width * 2 - 1, 1 - (e.clientY - q.top) / q.height * 2), s.cam); return ray.intersectObjects(books.map(b => b.o)).filter(x => x.object.material !== hull)[0]?.object.userData.i ?? -1; };
  s.canvas.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; hot = hit(e); s.canvas.style.cursor = hot < 0 ? '' : 'pointer'; });
  s.canvas.addEventListener('pointerleave', () => { hot = -1; });
  s.canvas.addEventListener('click', e => { const i = hit(e); if (i < 0) return; choose(i === now ? (i + 1) % books.length : i); window.clarity?.('event', 'picked_book'); });
  list.forEach((b, i) => { b.addEventListener('focus', () => { hot = i; }); b.addEventListener('blur', () => { hot = -1; }); });
  $('#books').classList.add('solid'); s.size(); s.draw(0);
}

try { if (!calm) idea(); } catch (e) { console.warn(e); }
try { shelf(); } catch (e) { console.warn(e); }
window.STAGES = stages;
let last = performance.now();
requestAnimationFrame(function loop(n) { const dt = Math.min(.05, (n - last) / 1000); last = n; if (!window.HOLD) stages.forEach(s => s.on && s.w && s.draw(dt)); requestAnimationFrame(loop); });
})();
