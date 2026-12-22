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
const LOOK = [                                                                          // a colour ending in ! is neon and gives off light
  { glow: '#19e3ff', tiles: ['#dfe6f2', '#19e3ff!', '#2b3350', '#ff2e88!'] },
  { glow: '#7a5cff', tiles: ['#aeb8cf', '#ff2e88!', '#323c5e', '#19e3ff!'] },
  { glow: '#ff2e88', tiles: ['#dfe6f2', '#19e3ff!', '#46527c', '#ff2e88!'] },
  { glow: '#4d6bff', tiles: ['#5a69a6', '#19e3ff!', '#cfd8ea'] },
  { glow: '#ff2e88', tiles: ['#aab5d3', '#ff2e88!', '#2b3350', '#ffd23f!'] },
  { glow: '#ffc93c', tiles: ['#ffc93c', '#ff2e88!', '#f4efe6'] },
  { glow: '#7a5cff', tiles: ['#dfe6f2', '#19e3ff!', '#2b3350', '#ffd23f!'] },
  { glow: '#35f0a0', tiles: ['#cfd8ea', '#7f8cb0', '#2b3350', '#b4c0da'] },
  { glow: '#7a5cff', tiles: ['#6a4dff', '#19e3ff!', '#a08cff'] },
  { glow: '#19e3ff', tiles: ['#cfd8ea', '#ff2e88!'] },
  { glow: '#4da3ff', tiles: ['#0a66c2', '#f4efe6'] },                                    // LinkedIn and Substack logos, from the contact cards
  { glow: '#ff6719', tiles: ['#ff6719'] },
];
const FILE = 7;                                                                         // the section with the rule check
// The insurtech file, one step at a time: the words, and how the four marked rows of the file light up
const ROWS = ['#ffd23f!', '#35f0a0!', '#ff3b5c!', '#19e3ff!'];                              // warning, pass, missing, signature
const STEP = [
  ['“One at-fault accident in 2024.” “$2 million liability is good.” Nobody mentions uninsured cover.', [0, 0, 0, 0]],
  ['MeetPilot pulls out each fact and links it to the line where it was said.', [1, 1, 0, 0]],
  ['One warning, one pass, one missing: ask about uninsured cover before quoting.', [1, 1, 1, 0]],
  ['MeetPilot suggests an option. The underwriter makes the decision, and every change is logged.', [1, 1, 1, 1]],
];

// Each product skill: a real example, the section it comes from, and the colour of the piece that snaps in
const SENSE = [
  ['Staff in four countries relied on workarounds. I mapped them, and we launched one platform for all four.', '#aid', '#ff2e88'],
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
  ['I’m a product person. I find the real problem, then help the team build the right thing.', '#sense', 'How I think'],
  ['I’ve done that in fintech, non-profit and insurance.', '#work', 'See my work'],
  ['Then I did my MBA in Vancouver.', '#mba', 'About my MBA'],
  ['Now I’m building AI projects to grow my skills.', '#projects', 'See my projects'],
  ['Next, I’m looking for a product role.', '#contact', 'Let’s talk'],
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
  const key = new THREE.DirectionalLight('#eaf0ff', 2); key.position.set(-6, 11, 9); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.normalBias = .03;
  Object.assign(key.shadow.camera, { left: -13, right: 13, top: 11, bottom: -11, near: 1, far: 40 });
  scene.add(key, new THREE.HemisphereLight('#b9c6ff', '#1a1030', .4));
  { const room = new THREE.Scene(); room.background = new THREE.Color('#1c2036');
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
  // Neon tiles carry a colour brighter than white; the shader turns that into light. A soft scan line also passes over every object.
  const paint = c => { const k = new THREE.Color(c.replace('!', '')); return c.endsWith('!') ? k.multiplyScalar(2.2 / Math.max(k.r, k.g, k.b)) : k; };
  const neon = { glow: { value: .8 }, scan: { value: 9 } };
  const lit3d = m => { m.onBeforeCompile = p => {
    p.uniforms.uGlow = neon.glow; p.uniforms.uScan = neon.scan;
    p.vertexShader = p.vertexShader.replace('#include <common>', '#include <common>\nvarying float vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvUp = (instanceMatrix * vec4(transformed, 1.)).y;');
    p.fragmentShader = p.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vUp; uniform float uGlow, uScan;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat top = max(vColor.r, max(vColor.g, vColor.b)), hot = smoothstep(1.1, 2., top); diffuseColor.rgb /= max(1., top);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor / max(1., top) * hot * uGlow + vec3(.05, .55, .7) * exp(-pow((vUp - uScan) * 5., 2.)) * .55;');
  }; return m; };
  const mesh = new THREE.InstancedMesh(geo, lit3d(new THREE.MeshStandardMaterial({ roughness: .3, metalness: .3, envMapIntensity: .7 })), N);
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  const spin = new THREE.Group(), stage = new THREE.Group(); spin.add(mesh); stage.add(spin); scene.add(stage);
  // The floor reflection is the same set of tiles, upside down and faint
  const mirror = new THREE.InstancedMesh(geo, lit3d(new THREE.MeshStandardMaterial({ roughness: .5, transparent: true, opacity: .2, envMapIntensity: .6 })), N);
  mirror.frustumCulled = false; mirror.scale.y = -1; mirror.position.y = FLOOR * 2; mirror.instanceMatrix = mesh.instanceMatrix; spin.add(mirror);

  // The neon room: a grid on the floor, a far-off city, and coloured light from both sides
  { const grid = new THREE.GridHelper(60, 50, '#2fc7e6', '#2fc7e6'); grid.position.y = -2.47; Object.assign(grid.material, { transparent: true, opacity: .2, depthWrite: false }); scene.add(grid);
    scene.fog = new THREE.Fog('#0a0c1a', 19, 42);
    const pink = new THREE.PointLight('#ff2e88', 90, 22, 1.6), cyan = new THREE.PointLight('#19e3ff', 90, 22, 1.6); pink.position.set(-7, 1.5, -3); cyan.position.set(7, 2.5, -2.5); scene.add(pink, cyan);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), z = new THREE.Vector3(), k = new THREE.Color(), towers = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#141a33' }), 44), lamps = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial(), 260);
    let n = 0;
    for (let i = 0; i < 44; i++) {
      const w = .9 + rnd() * 1.3, h = 2 + rnd() * rnd() * 9, x = (i - 21.5) * .72 + rnd() * .5, d = -9 - rnd() * 9; towers.setMatrixAt(i, m.compose(p.set(x, h / 2 - 2.5, d), q, z.set(w, h, 1)));
      for (let j = 0; j < 7 && n < 260; j++) if (rnd() < .8) { lamps.setMatrixAt(n, m.compose(p.set(x + (Math.floor(rnd() * 4) - 1.5) * w * .22, rnd() * (h - .6) - 2.2, d + .52), q, z.set(.1, .16, 1))); lamps.setColorAt(n++, k.set(['#19e3ff', '#ff2e88', '#ffd23f', '#7a5cff'][Math.floor(rnd() * 4)]).multiplyScalar(.75)); }
    }
    lamps.count = n; towers.frustumCulled = lamps.frustumCulled = false; scene.add(towers, lamps); }

  // The robot's engine: small glowing tiles that stream down from the engine
  const FL = 70, flame = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial(), FL), glow = new THREE.PointLight('#19e3ff', 0, 9, 1.4);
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

  const block = (x, y, z, w, h, d, r) => Math.hypot(Math.max(0, Math.abs(x) - w + r), Math.max(0, Math.abs(y) - h + r), Math.max(0, Math.abs(z) - d + r)) <= r;
  const robot = () => solid((x, y, z) => {                                                // floats on one engine and waves
    y += .9; const a = Math.abs(x), t = clamp((y + 1.7) / 2.3);
    if (Math.hypot(x, y - 3.2, z) < .22) return 3;
    if (a < .1 && Math.abs(z) < .1 && y > 2.6 && y < 3.1) return 2;
    if (block(x, y - 1.75, z, 1.4, .95, 1, .45)) {
      if (z < .62 || a > 1.12 || Math.abs(y - 1.75) > .56) return 0;
      return Math.hypot((a - .52) / .8, y - 1.78) < .27 ? 1 : 2;
    }
    if (a < 1.68 && Math.hypot(y - 1.75, z) < .4) return 3;
    if (a < .36 && Math.abs(z) < .36 && y > .5 && y < .9) return 2;
    if (y > -1.7 && y < .6 && (a / (.55 + .75 * smooth(t))) ** 3 + (Math.abs(z) / (.45 + .4 * t)) ** 3 < 1) return z > 0 && Math.hypot(x, y + .02) < .3 ? 1 : y < -1.4 ? 2 : 0;
    if (y > -2.1 && y <= -1.7 && Math.hypot(x, z) < .46) return 2;
    const up = x > 0, arm = up ? seg(x, y, 1.72, .2, 2.3, .95) : seg(x, y, -1.72, .2, -2.02, -.85), hand = up ? Math.hypot(x - 2.42, y - 1.42, z - .1) : Math.hypot(x + 2.05, y + 1.3, z - .1);
    return hand < .38 ? 2 : Math.hypot(arm, z) < .28 ? 0 : -1;
  }, [5.8, 5.9, 2.4]);
  const chip = () => solid((x, y, z) => {                                                 // its core changes with the skill you pick
    y += .2; const a = Math.abs(x), b = Math.abs(y), m = Math.max(a, b), k = Math.min(a, b), pin = Math.abs(k / .62 % 1 - .5) < .27;
    if (m < 1.02) return z > -.3 && z < .72 ? 1 : -1;
    if (Math.abs(z) > .3) return -1;
    if (m > 2.25) return m < 2.78 && k < 2.1 && pin && Math.abs(z) < .16 ? 0 : -1;
    return z > .1 && (m < 1.24 || k < 1 && Math.abs(k / .62 % 1 - .5) < .13) ? 3 : 2;
  }, [5.6, 5.6, 1.5]);
  const GEAR = [[-1.15, -1.05, 1.6, 12, 0], [1.3, .55, 1.15, 9, .2], [.1, 2.35, .85, 7, .1]];   // x, y, radius, teeth, start angle
  const gears = () => solid((x, y, z) => {
    if (Math.abs(z) > .4) return -1;
    for (let g = 0; g < 3; g++) {
      const [cx, cy, r, n, s] = GEAR[g], d = Math.hypot(x - cx, y - cy);
      if (d > r + .18 || d < r * .24 || d > r - .12 && Math.cos((Math.atan2(y - cy, x - cx) - s) * n) < 0) continue;
      return g * 10 + (z > .1 && Math.abs(d / r - .6) < .1 ? g === 1 ? 3 : 1 : g === 1 ? 2 : 0);
    }
    return -1;
  }, [6.2, 6.4, 1]).map(t => ({ ...t, g: Math.floor(t.c / 10), c: t.c % 10 }));
  const graduate = () => solid((x, y, z) => {                                             // a robot head in a graduation cap
    const a = Math.abs(x), Y = y + 1.05;
    if (Math.abs(x - 2.32) < .11 && Math.abs(z - .3) < .11 && y > -.5 && y < .95) return 3;
    if (Math.abs(x - 2.32) < .2 && Math.abs(z - .3) < .2 && y > -.85 && y <= -.5) return 3;
    if (y > .8 && y < 1.1 && a + Math.abs(z) * 1.35 < 2.75) return a + Math.abs(z) * 1.35 > 2.5 ? 1 : 2;
    if (y > .2 && y <= .8 && Math.hypot(x, z) < 1.35) return 2;
    if (block(x, Y, z, 2, 1.4, 1.35, .6)) {
      if (z < .95 || a > 1.6 || Math.abs(Y) > .85) return 0;
      const d = Math.hypot(a - .78, Y - .02); return d > .26 && d < .52 && Y > 0 || Math.hypot(x, Y + .22) > .3 && Math.hypot(x, Y + .22) < .48 && Y < -.32 ? 1 : 2;
    }
    if (a < 2.2 && Math.hypot(Y, z) < .5) return 1;
    return a < .7 && Math.abs(z) < .6 && Y < -1.3 && y > FLOOR ? 2 : -1;
  }, [5.2, 4.3, 4.2]);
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
  const bubble = () => solid((x, y, z) => {
    y -= .15; if (Math.abs(z) > .5) return -1;
    const r = .8, d = Math.hypot(Math.max(0, Math.abs(x) - 2.9 + r), Math.max(0, Math.abs(y) - 1.95 + r)), tail = y < -1.7 && y > -3.1 && x > -1.9 && x < -1.9 + (y + 3.15) * 1.05;
    if (d > r && !tail) return -1;
    const smile = Math.hypot(x, y - .25), tick = Math.hypot((Math.abs(x) - 1.05) / .85, y - .7) < .4 || smile > .85 && smile < 1.2 && y < -.2;   // the robot's face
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

  // ---------- pack every arrangement into flat arrays, ordered left to right so tiles sweep across ----------
  const shapes = [robot, chip, gears, shield, homes, coins, graduate, file, bubble, letter, logo('#linkedin', true), logo('#substack')].map((make, si) => {
    const list = make().slice(0, N).map(t => ({ ...t, k: t.p[0] + rnd() * 2.4 })), real = list.length;
    while (list.length < N) { const t = list[Math.floor(rnd() * real)]; list.push({ ...t, s: [0, 0, 0], row: -1 }); }
    list.sort((a, b) => a.k - b.k);
    const col = LOOK[si].tiles.map(paint);
    const P = new Float32Array(N * 3), S = new Float32Array(N * 3), C = new Float32Array(N * 3), Y = new Float32Array(N), Z = new Float32Array(N), R = new Int8Array(N), G = new Int8Array(N).fill(-1);
    list.forEach((t, i) => { P.set(t.p, i * 3); S.set(t.s, i * 3); const c = col[t.c], v = .95 + rnd() * .1; C.set([c.r * v, c.g * v, c.b * v], i * 3); Y[i] = t.y || 0; Z[i] = t.z || 0; if (t.s[0] && t.g !== undefined) G[i] = t.g; R[i] = si === 1 ? (t.c === 1 && t.s[0] ? 3 : -1) : t.row ?? -1; });
    return { P, S, C, Y, Z, R, G };
  });
  const chaos = Array.from({ length: N }, (_, i) => ({ d: i / N * .84 + rnd() * .16, x: rnd() - .5, y: rnd(), z: rnd() - .35, r: (rnd() - .5) * 1.1, q: (rnd() - .5) * 1.1 }));
  const mark = ROWS.map(paint), found = paint('#6f8cff!'), lit = ROWS.map(() => found.clone()), on = [0, 0, 0, 0];
  const fits = SENSE.map(r => paint(r[2] + '!')), piece = fits[0].clone(); let apart = 0;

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
      const s = clamp(seen * .84 / (i ? 6.7 : 6.2), .3, i ? .96 : 1);     // the robot gets a little more room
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
  const STORY = secs.indexOf($('#experience'));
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
  // Category cards. Choosing one moves the camera in and opens it; the button in the room comes back out.
  const doors = [...document.querySelectorAll('.doors a')], out = $('#out'); let diving = -1, zoom = 0, from = null;
  const dive = (i, then) => {
    if (diving >= 0) return;
    if (still) { secs[i].scrollIntoView(); return then(); }
    diving = i; document.body.classList.add('dive');
    setTimeout(() => { secs[i].scrollIntoView({ behavior: 'instant' }); document.body.classList.remove('dive'); then(); peek = -1; setTimeout(() => diving = -1, 250); }, 650);
  };
  doors.forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); from = a; const el = $(a.getAttribute('href'));
    dive(secs.indexOf(el), () => { const t = el.querySelector('h2'); t.tabIndex = -1; t.focus({ preventScroll: true }); history.replaceState(null, '', a.getAttribute('href')); });
  }));
  out.addEventListener('click', () => dive(0, () => { (from || doors[0]).focus({ preventScroll: true }); history.replaceState(null, '', location.pathname); }));
  let hop = null;                                                              // hop: a direct change from object a to object n, whatever lies between
  let s = goal(), shown = -1, last = 0, T = 0;
  mesh.setColorAt(0, K); for (let i = 0; i < FL; i++) flame.setColorAt(i, K.set(['#d5fbff', '#6fefff', '#19bfff'][i % 3])); mirror.instanceColor = mesh.instanceColor;

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!still) T += dt;
    const ease = k => still ? 1 : 1 - Math.exp(-dt * k);
    const page = goal(), show = diving >= 0 ? diving : peek >= 0 ? peek : here === STORY ? tell : -1, dest = show < 0 ? Math.round(page) : show;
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
    if (Math.round(page) !== here) { here = Math.round(page); if (menu.hidden) peek = -1; $('#prev').disabled = !here; out.hidden = !here; $('#next').textContent = here === END ? 'Start ↑' : 'Next →'; }

    const p = spots[a], q = spots[n]; stage.position.set(mix(p[0], q[0], g), mix(p[1], q[1], g), 0); stage.scale.setScalar(mix(p[2], q[2], g));
    spin.rotation.y = turn - .4 + Math.sin(T * .4) * .1 + ptr.x * (here < 1 ? .5 : .25);
    camera.position.x = ptr.x * .5; camera.position.y = 2.4 + ptr.y * .4; camera.position.z = 16 - (still ? 0 : Math.sin(g * Math.PI) * .7) - zoom; camera.lookAt(0, .35, 0);
    const hover = still ? 0 : .45 + Math.sin(T * 1.6) * .09, lift = a === 0 ? f * f * 7 + hover : 0, land = n === 0 ? hover + (1 - f) ** 2 * 5 : 0;           // the robot hovers, then leaves as you scroll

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

    const wheel = GEAR.map(([x, y, r, n], i) => { const a = T * 3 / n * (i % 2 ? -1 : 1) % TAU; return { x, y, a, c: Math.cos(a), s: Math.sin(a) }; });
    neon.glow.value = .82 + Math.sin(T * 1.3) * .08; neon.scan.value = still ? 9 : 4.5 - T % 7 * 2.4;                            // the scan line passes every seven seconds
    const fileA = a === FILE, fileB = n === FILE;
    for (let i = 0; i < N; i++) {
      const j = i * 3, c = chaos[i], t = ease5(clamp(f * 1.75 - c.d * .75)), air = Math.sin(t * Math.PI) + fly * (.35 + c.d * .65);
      let ax = A.P[j], ay = A.P[j + 1], az = A.P[j + 2], ah = A.S[j + 1];
      let bx = B.P[j], by = B.P[j + 1], za = A.Z[i], zb = B.Z[i];
      if (A.G[i] >= 0) { const w = wheel[A.G[i]], x = ax - w.x, y = ay - w.y; ax = w.x + x * w.c - y * w.s; ay = w.y + x * w.s + y * w.c; za += w.a; }
      if (B.G[i] >= 0) { const w = wheel[B.G[i]], x = bx - w.x, y = by - w.y; bx = w.x + x * w.c - y * w.s; by = w.y + x * w.s + y * w.c; zb += w.a; }
      ay += lift * (1 - t);
      const rowA = fileA && A.R[i] >= 0 ? on[A.R[i]] : 0, rowB = fileB && B.R[i] >= 0 ? on[B.R[i]] : 0;
      const pc = a === 1 && A.R[i] === 3 ? 1 - t : n === 1 && B.R[i] === 3 ? t : 0;
      V.set(mix(ax, bx, t) + c.x * air * .9, mix(ay, by + land, t) + c.y * air * .8, mix(az + rowA * .3, B.P[j + 2] + rowB * .3, t) + pc * apart * 1.2 + (.5 + c.z) * air * 1.3);
      if (push > .01) {                                                                 // tiles rise toward the pointer
        const x = V.x - O.x, y = V.y - O.y, z = V.z - O.z, k = x * D.x + y * D.y + z * D.z, e = (x - D.x * k) ** 2 + (y - D.y * k) ** 2 + (z - D.z * k) ** 2;
        if (e < 1.6) V.addScaledVector(D, -Math.exp(-e * 3.2) * .55 * push);
      }
      E.set(c.r * air, mix(A.Y[i], B.Y[i], t) + c.q * air, mix(za, zb, t)); Q.setFromEuler(E);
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
