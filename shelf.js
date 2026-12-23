// Three.js: the bookshelf. Without WebGL, the page keeps a plain book list.
(async () => {
const $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const INK = '#17181c', PAPER = '#ffffff', MINT = '#bdeccd', PEACH = '#ffc3b3', BUTTER = '#ffe27a', LILAC = '#ffffff', PEN = '#2443d8';
if (!window.THREE) return;
try { await Promise.all([document.fonts.load('600 40px Sans3'), document.fonts.load('500 40px Sans3')]); } catch {}

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t), span = (t, a, b) => ease(clamp((t - a) / (b - a)));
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
const text = (g, s, x, y, size, align = 'left', weight = 700, color = INK) => { g.font = `${weight} ${size}px Sans3, sans-serif`; g.textAlign = align; g.fillStyle = color; g.fillText(s, x, y); };
const line = (g, w, ...p) => { g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };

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

// ---------- the bookshelf ----------
function shelf() {
  const host = $('#shelf'), list = [...document.querySelectorAll('#books li button')];
  // small original pictures for the covers, drawn in a 100 x 100 box
  const ring = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } g.lineWidth = 5; g.stroke(); };
  const ART = [
    g => { g.fillStyle = PAPER; g.lineWidth = 5; g.beginPath(); g.arc(50, 44, 25, 2.2, 7.22); g.lineTo(62, 78); g.lineTo(38, 78); g.closePath(); g.fill(); g.stroke(); line(g, 5, [42, 90], [58, 90]); line(g, 5, [50, 4], [50, 10]); line(g, 5, [12, 20], [18, 24]); line(g, 5, [88, 20], [82, 24]); },
    g => { g.fillStyle = PAPER; g.lineWidth = 5; g.beginPath(); g.rect(44, 30, 42, 42); g.fill(); g.stroke(); ring(g, 36, 51, 23, MINT); g.strokeRect(44, 30, 42, 42); },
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
  const LOOK = [[BUTTER, 40, 240], [PEACH, 38, 218], [MINT, 37, 236], [PAPER, 43, 214], [PEACH, 34, 200], [BUTTER, 46, 226], [PEN, 54, 244], [PAPER, 40, 206], [MINT, 43, 228], [PEACH, 44, 216], [BUTTER, 36, 236]], DEEP = 160;
  const wrap = (g, s, max) => s.split(' ').reduce((a, w) => { const l = a.at(-1); if (l && g.measureText(l + ' ' + w).width <= max) a[a.length - 1] = l + ' ' + w; else a.push(w); return a; }, []);

  let row = 0; const books = list.map((b, i) => {
    const [c, t, h] = LOOK[i], title = b.querySelector('b').textContent, by = b.querySelector('span').textContent;
    const on = c === PEN ? '#ffffff' : INK;
    const cover = paint(DEEP, h, g => {
      g.fillStyle = c; g.fillRect(0, 0, DEEP, h); g.strokeStyle = on; g.lineWidth = 3; g.strokeRect(9, 9, DEEP - 18, h - 18); g.fillStyle = INK;
      g.font = '600 21px Sans3, sans-serif'; const ls = wrap(g, title, DEEP - 40), fs = Math.min(21, 21 * (DEEP - 40) / Math.max(...ls.map(l => g.measureText(l).width))); ls.forEach((l, j) => text(g, l, 20, 38 + j * 23, fs, 'left', 600, on));
      g.save(); const k = Math.min(.95, (h - 66 - ls.length * 23) / 100); g.translate(DEEP / 2 - 50 * k, 26 + ls.length * 23 + (h - 66 - ls.length * 23 - 100 * k) / 2 + 6); g.scale(k, k); ART[i](g); g.restore();
      g.font = '500 11px Sans3, sans-serif'; const w = g.measureText(by).width; text(g, by, 20, h - 20, Math.min(11.5, 11 * (DEEP - 40) / w), 'left', 500, on);
    }, 4);
    const spine = paint(t, h, g => {
      g.fillStyle = c; g.fillRect(0, 0, t, h); g.strokeStyle = on; line(g, 4, [0, 16], [t, 16]); line(g, 4, [0, h - 16], [t, h - 16]);
      g.save(); g.translate(t / 2, h / 2); g.rotate(Math.PI / 2); g.textBaseline = 'middle'; let z = 23; do g.font = `600 ${--z}px Sans3, sans-serif`; while (g.measureText(title).width > h - 50); text(g, title, 0, 1, z, 'center', 600, on); g.restore();
    }, 4);
    const leaf = paint(40, 40, g => { g.fillStyle = '#f3ead9'; g.fillRect(0, 0, 40, 40); g.strokeStyle = '#cdbfa8'; [8, 16, 24, 32].forEach(y => line(g, 1, [y, 0], [y, 40])); }, 1);
    const o = block(t, h, DEEP, [cover, flat(dark(c, .86)), leaf, leaf, spine, leaf], 2.6);
    const k = { o, h, x: row + t / 2, pull: 0, up: 0 }; row += t + 7; o.traverse(m => { m.userData.i = i; }); return k;
  }); row -= 7;

  const plank = block(row + 34, 20, DEEP + 40, [flat('#b4b7bf'), flat('#b4b7bf'), flat('#d9dbe0'), flat('#b4b7bf'), flat('#c4c7ce'), flat('#d9dbe0')], 3), set = new THREE.Group();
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

try { shelf(); } catch (e) { console.warn(e); }
window.STAGES = stages;
let last = performance.now();
requestAnimationFrame(function loop(n) { const dt = Math.min(.05, (n - last) / 1000); last = n; if (!window.HOLD) stages.forEach(s => s.on && s.w && s.draw(dt)); requestAnimationFrame(loop); });
})();
