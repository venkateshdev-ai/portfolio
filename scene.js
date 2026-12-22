// One set of 2,400 tiles. Each section of the page is a different arrangement of the same tiles.
{
const N = 2400, FLOOR = -3, TAU = Math.PI * 2;
const $ = s => document.querySelector(s);
const secs = [...document.querySelectorAll('section')];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);
const ease5 = t => t * t * t * (t * (t * 6 - 15) + 10);                                // a softer start and stop, for the tiles
const mix = (a, b, t) => a + (b - a) * t;
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

// Light on the showroom floor and tile colours for each section
const LOOK = [
  { glow: '#ff6b35', tiles: ['#f4efe6', '#ff6b35', '#4a443e', '#b8afa3'] },
  { glow: '#4da3ff', tiles: ['#f4efe6', '#ff6b35'] },
  { glow: '#a98bff', tiles: ['#4a443e', '#b8afa3', '#f4efe6', '#ff6b35'] },
  { glow: '#4d6bff', tiles: ['#f4efe6', '#ff6b35', '#b8afa3'] },
  { glow: '#ffb238', tiles: ['#f4efe6', '#ff6b35', '#4a443e', '#ffc93c'] },
  { glow: '#ffc93c', tiles: ['#ffc93c', '#ff6b35', '#f4efe6'] },
  { glow: '#35c98a', tiles: ['#f4efe6', '#b8afa3', '#4a443e', '#ddd6ca'] },
  { glow: '#ff6b35', tiles: ['#ff6b35', '#f4efe6', '#ff9a73'] },
  { glow: '#4ecbd6', tiles: ['#ff6b35', '#f4efe6', '#9fdfe6'] },
  { glow: '#ff8d70', tiles: ['#f4efe6', '#ff6b35'] },
  { glow: '#4da3ff', tiles: ['#0a66c2', '#f4efe6'] },                                    // LinkedIn and Substack logos, from the contact cards
  { glow: '#ff6719', tiles: ['#ff6719'] },
];
const FILE = 6;                                                                         // the section with the rule check
// The insurtech file, one step at a time: the words, and how the four marked rows of the file light up
const ROWS = ['#ffc93c', '#6fd6a0', '#ff5b35', '#ff6b35'];                              // warning, pass, missing, signature
const STEP = [
  ['“One at-fault accident in 2024.” “$2 million liability is good.” Nobody mentions uninsured cover.', [0, 0, 0, 0]],
  ['MeetPilot pulls out each fact and links it to the line where it was said.', [1, 1, 0, 0]],
  ['One warning, one pass, one missing: ask about uninsured cover before quoting.', [1, 1, 1, 0]],
  ['MeetPilot suggests an option. The underwriter makes the decision, and every change is logged.', [1, 1, 1, 1]],
];

// Each product skill: a real example, the section it comes from, and the colour of the piece that snaps in
const SENSE = [
  ['Staff in four countries relied on workarounds. I mapped them, and we launched one platform for all four.', '#aid', '#ff5b35'],
  ['AI meeting notes was a crowded market. I pointed MeetPilot at what happens after the meeting, and cut the rest.', '#meetpilot', '#6fd6a0'],
  ['AI is fast but can misread a meeting. In MeetPilot it only suggests, and a person approves.', '#meetpilot', '#6f8cff'],
  ['At actyv.ai, I used customer interviews and funnel data to decide what to build next.', '#finance', '#ffc93c'],
];
// Put words on the page one after another
const say = (el, text) => {
  el.replaceChildren(...text.split(' ').flatMap((w, i) => { const s = document.createElement('span'); s.className = 'word'; s.style.setProperty('--i', i); s.textContent = w; return [s, ' ']; }));
};

// The journey, in Experience: each year tells one part of the story and builds that work in the 3D room.
// It plays once by itself. Picking a year, or leaving the section, hands control back to the visitor.
const TALE = [
  ['I trained as an engineer, then joined a startup and helped take a fintech product from idea to launch.', '#finance', 'See this work'],
  ['Next, I listened to aid teams in four countries. We replaced their workarounds with one platform.', '#aid', 'See this work'],
  ['At Vertafore, I turned strict payment rules into a plan Legal, Risk and engineering agreed on. We delivered early.', '#work', 'See this work'],
  ['After my MBA in Vancouver, I started building AI tools where a person makes the final decision.', '#projects', 'See this work'],
  ['New industry, same habit: listen first, then launch. Your product could be next.', '#contact', 'Let’s talk'],
];
let here = -1;                                                                          // the section on screen
let tell = -1;                                                                          // the object the story is showing, -1 for the section's own
{ const box = $('#journey'), years = TALE.map((_, i) => $('#year' + i)), END = TALE.length - 1;
  let at = 0, clock = 0, playing = !still, seen = false, held = false;
  const show = i => {
    at = i; clock = 0; say($('#tale'), TALE[i][0]); $('#part').href = TALE[i][1]; $('#part').textContent = TALE[i][2];
    years.forEach((b, k) => { b.setAttribute('aria-pressed', k === i); b.classList.toggle('past', k < i); });
    box.style.setProperty('--at', i / END); tell = i === END ? 0 : secs.indexOf($(TALE[i][1]));
  };
  years.forEach((b, i) => b.addEventListener('click', () => { playing = false; show(i); }));
  box.addEventListener('pointerenter', e => held = e.pointerType === 'mouse'); box.addEventListener('pointerleave', () => held = false);
  box.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) playing = false; });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) { tell = -1; if (at) playing = false; } }, { threshold: .6 }).observe(box);
  let first = true;
  setInterval(() => {
    if (!playing || !seen || secs[here]?.id !== 'experience' || held || document.hidden || ++clock < (first ? 12 : 26)) return;   // quarter seconds: the steps get a moment, then each part about six seconds
    if (first) { first = false; show(0); } else if (at < END) show(at + 1); else playing = false;
  }, 250);
}

// Pain points: pick a problem to see where something like it was solved
const PAIN = [
  ['At Vertafore, I turned bank payment rules into clear requirements. We delivered early.', '#work'],
  ['I mapped manual work in four countries, and we moved it onto one platform.', '#aid'],
  ['At actyv.ai, I helped take sign-up, billing and contracts from idea to live.', '#finance'],
  ['I built MeetPilot, which turns a meeting into tracked tasks. A person approves each one.', '#meetpilot'],
  ['At Vertafore, I got Legal, Risk and engineering to agree on trade-offs.', '#work'],
];
let picked = -1;                                                                        // the object for the chosen problem
const pains = PAIN.map((_, i) => $('#pain' + i));
pains.forEach((b, i) => b.addEventListener('click', () => {
  picked = secs.indexOf($(PAIN[i][1])); say($('#cure'), PAIN[i][0]); $('#how').href = PAIN[i][1]; $('#how').hidden = false;
  pains.forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}));

let sense = 0, gap = 0;
const senses = SENSE.map((_, i) => $('#sense' + i));
senses.forEach((b, i) => b.addEventListener('click', () => {
  sense = i; gap = 1;
  senses.forEach((x, k) => x.setAttribute('aria-pressed', k === i));
  say($('#proof'), SENSE[i][0]); $('#see').href = SENSE[i][1];
}));

let step = 0;
const steps4 = STEP.map((_, i) => $('#step' + i));
steps4.forEach((b, i) => b.addEventListener('click', () => {
  step = i; say($('#step'), STEP[i][0]);
  steps4.forEach((x, k) => x.setAttribute('aria-pressed', k === i));
}));

function start() {
  const canvas = $('#gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, .1, 80);
  camera.position.set(0, 2.4, 16);

  // Studio light: one key light with shadow, plus soft boxes baked into reflections
  const key = new THREE.DirectionalLight('#fff3e2', 2.5); key.position.set(-6, 11, 9); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.normalBias = .03;
  Object.assign(key.shadow.camera, { left: -13, right: 13, top: 11, bottom: -11, near: 1, far: 40 });
  scene.add(key, new THREE.HemisphereLight('#fff', '#3a2f28', .25));
  { const room = new THREE.Scene(); room.background = new THREE.Color('#2a2725');
    const box = (x, y, z, w, h, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
    box(0, 9, 0, 9, 9, 5); box(-9, 3, 4, 4, 9, 4); box(9, 2, 5, 2, 9, 3); box(0, 1, -9, 12, 4, 1.5);
    const p = new THREE.PMREMGenerator(renderer); scene.environment = p.fromScene(room, .03).texture; p.dispose(); }

  // A cube with rounded edges
  const geo = new THREE.BoxGeometry(1, 1, 1, 3, 3, 3);
  { const p = geo.attributes.position, n = geo.attributes.normal, r = .16, v = new THREE.Vector3(), c = new THREE.Vector3(), l = .5 - r;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      for (const a of 'xyz') if (Math.abs(v[a]) < .3) v[a] = Math.sign(v[a]) * l;
      c.copy(v).clampScalar(-l, l); v.sub(c).normalize();
      n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r);
    } }
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: .26, metalness: .08, envMapIntensity: .75 }), N);
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  const spin = new THREE.Group(), stage = new THREE.Group(); spin.add(mesh); stage.add(spin); scene.add(stage);
  // The floor reflection is the same set of tiles, upside down and faint
  const mirror = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: .5, transparent: true, opacity: .16, envMapIntensity: .6 }), N);
  mirror.frustumCulled = false; mirror.scale.y = -1; mirror.position.y = FLOOR * 2; mirror.instanceMatrix = mesh.instanceMatrix; spin.add(mirror);

  // The rocket's flame: small glowing tiles that stream down from the engine
  const FL = 70, flame = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial(), FL), glow = new THREE.PointLight('#ff7a3d', 0, 9, 1.4);
  flame.frustumCulled = false; glow.position.set(0, FLOOR + .5, 0); spin.add(flame, glow);

  // ---------- arrangements: lists of {p:[x,y,z], s:[w,h,d], c:colour index, y,z: rotation, row} ----------
  // Fill a solid with tiles, keep only its surface, and pick the tile size that uses as many tiles as possible.
  function solid(f, [X, Y, Z]) {
    let lo = .08, hi = .6, best = [];
    for (let k = 0; k < 14; k++) {
      const d = (lo + hi) / 2, nx = Math.ceil(X / d), ny = Math.ceil(Y / d), nz = Math.ceil(Z / d), out = [];
      const at = (i, j, k) => f((i - nx / 2 + .5) * d, (j + .5) * d + FLOOR, (k - nz / 2 + .5) * d);
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) {
        const c = at(i, j, k); if (c < 0) continue;
        if (at(i - 1, j, k) >= 0 && at(i + 1, j, k) >= 0 && at(i, j - 1, k) >= 0 && at(i, j + 1, k) >= 0 && at(i, j, k - 1) >= 0 && at(i, j, k + 1) >= 0) continue;
        out.push({ p: [(i - nx / 2 + .5) * d, (j + .5) * d + FLOOR, (k - nz / 2 + .5) * d], s: [d * .94, d * .94, d * .94], c });
      }
      if (out.length <= N) { best = out; hi = d; } else lo = d;
    }
    return best;
  }
  const seg = (x, y, a, b, c, d) => { const t = clamp(((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)); return Math.hypot(x - a - t * (c - a), y - b - t * (d - b)); };

  const rocket = () => solid((x, y, z) => {
    y -= FLOOR; const r = Math.hypot(x, z), a = Math.abs(x), b = Math.abs(z);
    const fin = Math.min(a, b) < .13 && Math.max(a, b) < 2.05 && y > .25 + (Math.max(a, b) - 1) * -.1 && y < 2.5 - (Math.max(a, b) - .9) * 1.15;
    const wide = y < .3 ? -1 : y < .85 ? .62 : y < 3.7 ? 1.06 : y < 6.3 ? 1.06 * Math.sqrt(1 - ((y - 3.7) / 2.6) ** 2) : -1;
    if (r > wide) return fin ? 1 : -1;
    if (y < .85) return 2;
    if (y > 5) return 1;
    if (z > .5 && Math.hypot(x, y - 3.45) < .5) return Math.hypot(x, y - 3.45) < .32 ? 2 : 3;
    return y > 1.05 && y < 1.35 ? 2 : 0;
  }, [4.2, 6.4, 4.2]);
  const jigsaw = () => solid((x, y, z) => {                                               // two pieces that lock together
    y -= -.95; if (Math.abs(z) > .42) return -1;
    const knob = (a, b, r = .5) => Math.hypot(x - a, y - b) < r;
    if (knob(.4, 0)) return 0;
    if (knob(-1.45, 2.2) || knob(3.2, 0)) return x < 0 ? 0 : 1;
    if (Math.abs(x) > 2.85 || Math.abs(y) > 1.85 || knob(1.45, 1.75) || knob(-2.5, 0) || knob(-1.45, -1.75) || knob(1.45, -1.75)) return -1;
    return x < 0 ? 0 : 1;
  }, [7.6, 4.8, 1]);
  function file() {
    const out = [], d = .148;
    for (const back of [0, 1]) for (let i = 0; i < 30; i++) for (let j = 0; j < 40; j++) {
      const top = 39 - j; let c = back ? 1 : 0, z = 0, row = -1;
      if (i > 23 && top < 6 && i - 24 > top) continue;                       // folded corner
      if (!back) {
        if (top > 3 && top < 6 && i > 2 && i < 17) { c = 2; z = .06; }        // title
        [11, 19, 27].forEach((a, k) => { if (top >= a && top < a + 5 && i > 2 && i < 27) { c = 3; row = k; } });
        if (top > 34 && top < 37 && i > 2 && i < 13) { c = 1; z = .06; row = 3; }      // signature line
      }
      const x = (i - 14.5) * d, y = (j + .5) * d, a = back ? -.13 : 0;
      out.push({ p: [x * Math.cos(a) - y * Math.sin(a) - (back ? .1 : 0), FLOOR + .05 + x * Math.sin(a) + y * Math.cos(a) + (back ? .3 : 0), z - back * .55], s: [d * .95, d * .95, .2], c, z: a, row });
    }
    return out;
  }
  const shield = () => solid((x, y, z) => {
    y -= .1; const w = 2.45 * (y > .4 ? 1 - .05 * Math.sin((y - .4) * 1.3) : Math.cos(clamp((.4 - y) / 3.5) * Math.PI / 2) ** .62);
    if (Math.abs(x) > w || y > 2.7 + .28 * Math.cos(x * 1.25) || y < -3.1) return -1;
    const zz = z - .55 * (1 - (x / 2.5) ** 2), tick = Math.min(seg(x, y, -1.15, .2, -.3, -.75), seg(x, y, -.3, -.75, 1.25, 1.25)) < .3;
    if (zz < -.4 || zz > (tick ? .62 : .3)) return -1;
    return tick && zz > .1 ? 1 : w - Math.abs(x) < .22 || y > 2.55 + .28 * Math.cos(x * 1.25) ? 2 : 0;
  }, [5.4, 6.2, 2.6]);
  const HOMES = [[-1.95, -1.2, .95, 2.3], [1.75, -1.5, 1.1, 2.9], [-1.3, 1.5, .85, 1.35], [1.45, 1.55, .95, 1.6]];
  const homes = () => solid((x, y, z) => {
    y -= FLOOR;
    for (const [cx, cz, w, h] of HOMES) {
      const X = Math.abs(x - cx), Z = z - cz, roof = h + (w - X) * .95;
      if (X > w + .16 || Math.abs(Z) > w * .95 + .1 || y > roof + .12 || y < 0) continue;
      if (y > roof - .2) return 1;
      if (X > w || Math.abs(Z) > w * .95) continue;
      if (Z > w * .95 - .3 && X < .27 && y < .85) return 2;
      if (Z > w * .95 - .3 && X < .24 && y > h - .35 && y < h + .15) return 3;
      return 0;
    }
    return -1;
  }, [6.4, 4.6, 5.8]);
  function coins() {
    const out = [], H = .27, S = [[-2.2, .7, 5], [-1, -.9, 9], [.15, .9, 11], [1.15, -.9, 17], [2.35, .7, 14]];
    S.forEach(([cx, cz, n], k) => {
      for (let l = 0; l < n; l++) {
        const ox = (rnd() - .5) * .12, oz = (rnd() - .5) * .12, y = FLOOR + (l + .5) * H, turn = rnd();
        const ring = (r, m, w) => { for (let q = 0; q < m; q++) { const a = (q + turn) / m * TAU; out.push({ p: [cx + ox + Math.cos(a) * r, y, cz + oz + Math.sin(a) * r], s: [w, H * .86, TAU * r / m * 1.06], c: (l + k) % 5 === 4 ? 1 : 0, y: -a }); } };
        ring(.7, 28, .22);
        if (l === n - 1) { ring(.5, 18, .2); ring(.31, 11, .2); ring(.12, 4, .2); }
      }
    });
    return out;
  }
  const steps = () => solid((x, y, z) => {                                                // four jobs, four steps
    const i = Math.floor((x + 3) / 1.5); y -= FLOOR;
    return i < 0 || i > 3 || Math.abs(z) > 1.1 || y > (i + 1) * 1.2 ? -1 : i;
  }, [6.2, 5, 2.4]);
  const bubble = () => solid((x, y, z) => {
    y -= .15; if (Math.abs(z) > .5) return -1;
    const r = .8, d = Math.hypot(Math.max(0, Math.abs(x) - 2.9 + r), Math.max(0, Math.abs(y) - 1.95 + r)), tail = y < -1.7 && y > -3.1 && x > -1.9 && x < -1.9 + (y + 3.15) * 1.05;
    if (d > r && !tail) return -1;
    const tick = Math.min(seg(x, y, -1.1, .05, -.3, -.75), seg(x, y, -.3, -.75, 1.2, .95)) < .28;
    if (z > .25 && !tick) return -1;
    return tick && z > 0 ? 1 : d > r - .2 && !tail ? 2 : 0;
  }, [6, 5.6, 1.1]);
  const letter = () => solid((x, y, z) => {
    y -= -.75; const w = 3.1, h = 2.1;
    if (Math.abs(x) > w || Math.abs(y) > h || Math.abs(z) > .42) return -1;
    const line = Math.min(seg(x, y, -w, h, 0, -.35), seg(x, y, w, h, 0, -.35)) < .17;
    if (z > .2 && !line) return -1;
    return line && z > 0 ? 1 : Math.hypot(x, y + .35) < .48 && z > 0 ? 1 : 0;
  }, [6.4, 4.8, 1]);

  // A logo, cut from the icon on its contact card
  const logo = (id, plate) => () => {
    const path = new Path2D($(id + ' path').getAttribute('d')), c = document.createElement('canvas').getContext('2d'), w = 5;
    return solid((x, y, z) => {
      if (Math.abs(x) > w / 2 || y > FLOOR + w || Math.abs(z) > .45) return -1;
      const ink = c.isPointInPath(path, (x / w + .5) * 24, 24 - (y - FLOOR) / w * 24);
      if (!plate) return ink ? 0 : -1;
      const r = .4, q = Math.hypot(Math.max(0, Math.abs(x) - w / 2 + r), Math.max(0, Math.abs(y - FLOOR - w / 2) - w / 2 + r));
      return q > r ? -1 : ink ? 0 : 1;
    }, [w, w, .9]);
  };

  const lens = () => solid((x, y, z) => {                                                   // a magnifying glass, for the categories
    const r = Math.hypot(x + .55, y - .45);
    if (Math.abs(z) < .42 && r > 1.75 && r < 2.35) return 0;
    if (Math.abs(z) < .12 && r <= 1.75) return seg(x, y, -1.5, .75, -.95, 1.35) < .16 ? 1 : 2;
    return r >= 2.3 && Math.hypot(seg(x, y, 1.1, -1.2, 2.45, -2.55), z) < .42 ? 1 : -1;
  }, [6, 6, 1]);

  // ---------- pack every arrangement into flat arrays, ordered left to right so tiles sweep across ----------
  const shapes = [rocket, jigsaw, steps, shield, homes, coins, file, bubble, lens, letter, logo('#linkedin', true), logo('#substack')].map((make, si) => {
    const list = make().slice(0, N).map(t => ({ ...t, k: t.p[0] + rnd() * 2.4 })), real = list.length;
    while (list.length < N) { const t = list[Math.floor(rnd() * real)]; list.push({ ...t, s: [0, 0, 0], row: -1 }); }
    list.sort((a, b) => a.k - b.k);
    const col = LOOK[si].tiles.map(c => new THREE.Color(c));
    const P = new Float32Array(N * 3), S = new Float32Array(N * 3), C = new Float32Array(N * 3), Y = new Float32Array(N), Z = new Float32Array(N), R = new Int8Array(N);
    list.forEach((t, i) => { P.set(t.p, i * 3); S.set(t.s, i * 3); const c = col[t.c], v = .95 + rnd() * .1; C.set([c.r * v, c.g * v, c.b * v], i * 3); Y[i] = t.y || 0; Z[i] = t.z || 0; R[i] = si === 1 ? (t.c === 1 && t.s[0] ? 3 : -1) : t.row ?? -1; });
    return { P, S, C, Y, Z, R };
  });
  const chaos = Array.from({ length: N }, (_, i) => ({ d: i / N * .84 + rnd() * .16, x: rnd() - .5, y: rnd(), z: rnd() - .35, r: (rnd() - .5) * 1.1, q: (rnd() - .5) * 1.1 }));
  const mark = ROWS.map(c => new THREE.Color(c)), found = new THREE.Color('#6f8cff'), lit = ROWS.map(() => found.clone()), on = [0, 0, 0, 0];
  const fits = SENSE.map(r => new THREE.Color(r[2])), piece = fits[0].clone(); let apart = 0;

  // ---------- where the object stands, by section and window shape ----------
  const room = $('#room'), glows = LOOK.map(l => new THREE.Color(l.glow));
  let W, H;
  const spots = [];
  function size() {
    W = room.clientWidth; H = room.clientHeight; if (!W || !H) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.75 : 2)); renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    const seen = 9.17 * W / H;
    for (let i = 0; i < LOOK.length; i++) {
      const s = clamp(seen * .84 / (i === 1 ? 7.9 : i ? 6.7 : 4.6), .3, i ? .96 : 1);     // the jigsaw is the widest object, the rocket the tallest
      spots[i] = [0, -2.45 - FLOOR * s, s];
    }
  }
  addEventListener('resize', size); document.body.classList.add('on'); size();

  // ---------- input ----------
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  const aim = new THREE.Vector2(), ray = new THREE.Raycaster(), inv = new THREE.Matrix4(), O = new THREE.Vector3(), D = new THREE.Vector3(); let push = 0;
  let drag = null, turn = 0, turnTo = 0;
  addEventListener('pointermove', e => {
    ptr.tx = e.clientX / innerWidth * 2 - 1; ptr.ty = 1 - e.clientY / innerHeight * 2;
    if (drag !== null) { turnTo += (e.clientX - drag) * .011; drag = e.clientX; }
  });
  let down = 0, burst = still ? 0 : 1, over = 0;                                            // burst: 1 = tiles flown apart, 0 = in place
  room.addEventListener('pointerdown', e => { if (!e.target.closest('button,#menu')) down = drag = e.clientX; });
  room.addEventListener('click', e => { if (!still && !e.target.closest('button,#menu') && Math.abs(e.clientX - down) < 6) burst = Math.max(burst, .4); });
  room.addEventListener('pointermove', e => { const b = room.getBoundingClientRect(); aim.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); over = e.pointerType === 'mouse' ? 1 : 0; });
  room.addEventListener('pointerleave', () => over = 0);
  for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => drag = null);

  // ---------- draw ----------
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), Sc = new THREE.Vector3(), K = new THREE.Color();
  const goal = () => {
    let s = 0; const from = innerWidth > innerHeight && innerWidth > 800 ? 0 : secs[0].offsetTop, y = scrollY + from;
    for (let i = 0; i < secs.length - 1; i++) { const a = i ? secs[i].offsetTop : from, b = secs[i + 1].offsetTop; if (y >= a) s = i + clamp((y - a) / (b - a)); }
    return scrollY + innerHeight >= document.documentElement.scrollHeight - 4 ? secs.length - 1 : s;
  };
  const FIND = secs.indexOf($('#find')), STORY = secs.indexOf($('#experience'));
  let aimed = 0, since = -1e4;                                                            // where the last press was heading, so quick presses add up
  const go = d => {
    let i = performance.now() - since < 1000 ? aimed : here;
    aimed = i = (i + d + secs.length) % secs.length; since = performance.now(); secs[i].scrollIntoView();
  };
  $('#prev').addEventListener('click', () => go(-1)); $('#next').addEventListener('click', () => go(1));

  // The menu: pointing at a name builds that object in the room, choosing it goes there
  const menu = $('#menu'), opener = $('#open'); let peek = -1;
  const items = secs.map((el, i) => {
    const b = document.createElement('button'); b.textContent = i ? el.dataset.name : 'Start';
    for (const n of ['pointerenter', 'focus']) b.addEventListener(n, () => peek = i);
    b.addEventListener('click', () => { toggle(false); el.scrollIntoView(); });
    menu.append(b); return b;
  });
  function toggle(show) {
    menu.hidden = !show; opener.textContent = show ? 'Close' : 'Menu'; opener.setAttribute('aria-expanded', show); room.classList.toggle('menu', show); peek = -1; size();
    if (show) { items.forEach((b, i) => b.setAttribute('aria-current', i === here)); items[here].focus({ preventScroll: true }); } else opener.focus({ preventScroll: true });
  }
  opener.addEventListener('click', () => toggle(menu.hidden));
  addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || e.target.closest?.('form')) return;
    if (!menu.hidden) {
      const i = items.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (e.key === 'Escape') toggle(false);
      if (d) { e.preventDefault(); items[(i + d + items.length) % items.length].focus(); }
    } else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1);
  });
  // Pointing at a contact card turns the envelope into that logo
  const END = secs.length - 1, cards = ['#linkedin', '#substack'].map($);
  cards.forEach((b, i) => {
    for (const n of ['pointerenter', 'focus']) b.addEventListener(n, () => peek = END + 1 + i);
    for (const n of ['pointerleave', 'blur']) b.addEventListener(n, () => peek = -1);
  });
  document.querySelectorAll('.jobs a,.doors a').forEach(b => {                                       // and a job builds what was made there
    const i = secs.indexOf($(b.getAttribute('href')));
    for (const n of ['pointerenter', 'focus']) b.addEventListener(n, () => peek = i);
    for (const n of ['pointerleave', 'blur', 'click']) b.addEventListener(n, () => peek = -1);
  });
  // Category cards: each shows its own object in small. Choosing one moves the camera in and opens it; the button in the room comes back out.
  const doors = [...document.querySelectorAll('.doors a')], out = $('#out'); let diving = -1, zoom = 0, from = null;
  const dive = (i, then) => {
    if (diving >= 0) return;
    if (still) { secs[i].scrollIntoView(); return then(); }
    diving = i; document.body.classList.add('dive');
    setTimeout(() => { secs[i].scrollIntoView({ behavior: 'instant' }); document.body.classList.remove('dive'); then(); setTimeout(() => diving = -1, 250); }, 650);
  };
  doors.forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); from = a; const el = $(a.getAttribute('href'));
    dive(secs.indexOf(el), () => { const t = el.querySelector('h2'); t.tabIndex = -1; t.focus({ preventScroll: true }); history.replaceState(null, '', a.getAttribute('href')); });
  }));
  out.addEventListener('click', () => dive(0, () => { (from || doors[0]).focus({ preventScroll: true }); history.replaceState(null, '', location.pathname); }));
  {
    const px = 360; renderer.setPixelRatio(1); renderer.setSize(px, px, false); camera.aspect = 1; camera.updateProjectionMatrix(); camera.position.set(0, 2.4, 16); camera.lookAt(0, 0, 0);
    mirror.visible = flame.visible = false; spin.rotation.y = -.4; const m = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), v = new THREE.Vector3(), z = new THREE.Vector3(), c = new THREE.Color();
    for (const a of doors) {
      const S = shapes[secs.indexOf($(a.getAttribute('href')))]; let top = 0; for (let i = 0; i < N; i++) if (S.S[i * 3]) top = Math.max(top, S.P[i * 3 + 1]);
      for (let i = 0; i < N; i++) { const j = i * 3; mesh.setMatrixAt(i, m.compose(v.fromArray(S.P, j), q.setFromEuler(e.set(0, S.Y[i], S.Z[i])), z.fromArray(S.S, j))); mesh.setColorAt(i, c.fromArray(S.C, j)); }
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true; stage.position.y = -(top + FLOOR) / 2; renderer.render(scene, camera);
      const to = a.querySelector('canvas'); to.width = to.height = px; to.getContext('2d').drawImage(renderer.domElement, 0, 0);
    }
    mirror.visible = true; size();
  }
  let hop = null;                                                              // hop: a direct change from object a to object n, whatever lies between
  let s = goal(), shown = -1, last = 0, T = 0;
  mesh.setColorAt(0, K); for (let i = 0; i < FL; i++) flame.setColorAt(i, K.set(['#ffd45e', '#ff9a4a', '#ff6b35'][i % 3])); mirror.instanceColor = mesh.instanceColor;

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!still) T += dt;
    const ease = k => still ? 1 : 1 - Math.exp(-dt * k);
    const page = goal(), show = diving >= 0 ? diving : peek >= 0 ? peek : here === STORY ? tell : here === FIND ? picked : -1, dest = show < 0 ? Math.round(page) : show;
    if (!hop && show >= 0 && Math.round(s) !== show) hop = { a: Math.round(s), n: show, t: 0 };
    if (hop) {
      hop.t = still ? 1 : Math.min(1, hop.t + dt * .72);
      if (hop.t === 1) { s = hop.n; hop = dest === s ? null : { a: s, n: dest, t: 0 }; }
    } else if (show < 0) s = Math.abs(page - s) > 1.2 ? page - Math.sign(page - s) * .8 : mix(s, page, ease(7));        // long jumps skip the objects in between
    const a = hop ? hop.a : Math.min(END, Math.floor(s)), n = hop ? hop.n : Math.min(END, a + 1), raw = hop ? hop.t : clamp((s - a - .22) / .7), f = still ? Math.round(raw) : raw, g = smooth(f), A = shapes[a], B = shapes[n];
    zoom = mix(zoom, diving < 0 ? 0 : diving ? 5 : -5, ease(diving < 0 ? 2.6 : 3.4));                                  // move closer on the way in, step back on the way out
    ptr.x = mix(ptr.x, ptr.tx, ease(5)); ptr.y = mix(ptr.y, ptr.ty, ease(5));
    if (f > .1 && f < .9 && drag === null) turnTo = Math.round(turnTo / TAU) * TAU;
    turn = mix(turn, turnTo, ease(9));
    for (let i = 0; i < 4; i++) { on[i] = mix(on[i], STEP[step][1][i], ease(6)); lit[i].lerp(step > 1 ? mark[i] : found, ease(8)); }

    gap = Math.max(0, gap - dt * 1.7); apart = still ? 0 : Math.sin(Math.min(1, gap) * Math.PI) ** 1.5 * 1.5; piece.lerp(fits[sense], ease(9));

    // floor light, name plate
    K.lerpColors(glows[a], glows[n], g); room.style.setProperty('--glow', '#' + K.getHexString());
    $('#bar').style.transform = `scaleX(${page / END})`;
    const near = f > .5 ? n : a;
    if (near !== shown) { shown = near; $('#name').textContent = (secs[near] || cards[near - END - 1]).dataset.name; }
    if (Math.round(page) !== here) { here = Math.round(page); $('#prev').disabled = !here; out.hidden = !here; $('#next').textContent = here === END ? 'Start ↑' : 'Next →'; }

    const p = spots[a], q = spots[n]; stage.position.set(mix(p[0], q[0], g), mix(p[1], q[1], g), 0); stage.scale.setScalar(mix(p[2], q[2], g));
    spin.rotation.y = turn - .4 + Math.sin(T * .4) * .1 + ptr.x * .2;
    camera.position.x = ptr.x * .5; camera.position.y = 2.4 + ptr.y * .4; camera.position.z = 16 - (still ? 0 : Math.sin(g * Math.PI) * .7) - zoom; camera.lookAt(0, .35, 0);
    const hover = still ? 0 : .45 + Math.sin(T * 1.6) * .09, lift = a === 0 ? f * f * 7 + hover : 0, land = n === 0 ? hover + (1 - f) ** 2 * 5 : 0;           // the rocket hovers, then leaves as you scroll

    burst = Math.max(0, burst - dt * .75); const fly = smooth(burst);
    push = mix(push, still ? 0 : over * (drag === null), ease(8));
    stage.updateMatrixWorld(true); camera.updateMatrixWorld();
    ray.setFromCamera(aim, camera); inv.copy(spin.matrixWorld).invert(); O.copy(ray.ray.origin).applyMatrix4(inv); D.copy(ray.ray.origin).add(ray.ray.direction).applyMatrix4(inv).sub(O).normalize();

    const heat = still ? 0 : (a === 0 ? clamp(1 - f * 1.6) : n === 0 ? clamp(f * 2.6 - 1.6) : 0) * (1 - fly), base = a === 0 ? lift : land, trail = a === 0 ? f * 6 : 0; flame.visible = heat > .01; glow.intensity = heat * (26 + Math.sin(T * 31) * 5);
    if (heat > .01) {
      for (let i = 0; i < FL; i++) {
        const k = (i / FL + T * (1.6 + i % 5 * .16)) % 1, w = i * 2.4, out = .1 + k * .34, z = (.26 * (1 - k) + .05) * heat;
        M.compose(V.set(Math.cos(w) * out, FLOOR + base + .35 - k * (.95 + trail), Math.sin(w) * out), Q.identity(), Sc.set(z, z * 1.4, z)); flame.setMatrixAt(i, M);
      }
      flame.instanceMatrix.needsUpdate = true;
    }

    const fileA = a === FILE, fileB = n === FILE;
    for (let i = 0; i < N; i++) {
      const j = i * 3, c = chaos[i], t = ease5(clamp(f * 1.75 - c.d * .75)), air = Math.sin(t * Math.PI) + fly * (.35 + c.d * .65);
      let ax = A.P[j], ay = A.P[j + 1], az = A.P[j + 2], ah = A.S[j + 1];
      ay += lift * (1 - t);
      const rowA = fileA && A.R[i] >= 0 ? on[A.R[i]] : 0, rowB = fileB && B.R[i] >= 0 ? on[B.R[i]] : 0;
      const pc = a === 1 && A.R[i] === 3 ? 1 - t : n === 1 && B.R[i] === 3 ? t : 0;
      V.set(mix(ax, B.P[j], t) + pc * apart + c.x * air * .9, mix(ay, B.P[j + 1] + land, t) + c.y * air * .8, mix(az + rowA * .3, B.P[j + 2] + rowB * .3, t) + (.5 + c.z) * air * 1.3);
      if (push > .01) {                                                                 // tiles rise toward the pointer
        const x = V.x - O.x, y = V.y - O.y, z = V.z - O.z, k = x * D.x + y * D.y + z * D.z, e = (x - D.x * k) ** 2 + (y - D.y * k) ** 2 + (z - D.z * k) ** 2;
        if (e < 1.6) V.addScaledVector(D, -Math.exp(-e * 3.2) * .55 * push);
      }
      E.set(c.r * air, mix(A.Y[i], B.Y[i], t) + c.q * air, mix(A.Z[i], B.Z[i], t)); Q.setFromEuler(E);
      Sc.set(mix(A.S[j], B.S[j], t), mix(ah, B.S[j + 1], t), mix(A.S[j + 2], B.S[j + 2], t));
      M.compose(V, Q, Sc); M.toArray(mesh.instanceMatrix.array, i * 16);
      let r = mix(A.C[j], B.C[j], t), gg = mix(A.C[j + 1], B.C[j + 1], t), b = mix(A.C[j + 2], B.C[j + 2], t);
      if (pc) { r = mix(r, piece.r, pc); gg = mix(gg, piece.g, pc); b = mix(b, piece.b, pc); }
      if (rowA || rowB) { const m = lit[(fileA ? A : B).R[i]], k = fileA ? rowA * (1 - t) : rowB * t; r = mix(r, m.r, k); gg = mix(gg, m.g, k); b = mix(b, m.b, k); }
      mesh.instanceColor.array.set([r, gg, b], j);
    }
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(frame);
  canvas.addEventListener('webglcontextlost', () => { renderer.setAnimationLoop(null); document.body.classList.remove('on'); });
}
try { if (self.THREE) start(); } catch (e) { console.warn('3D is off:', e); document.body.classList.remove('on'); }
}
