// The 3D planet: scrolling turns it, and the explorer walks from stop to stop.
try {
const canvas = document.querySelector('#gl'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const R = 9, STEP = Math.PI * 2 / 9, INK = '#2b2350';
const SKY = ['#93d9ff', '#ffd685', '#a9ccff', '#ffbccd', '#b2ecd6', '#ffd0a8', '#c6b8ff', '#ffc2e4', '#9fe3ff'].map(c => new THREE.Color(c));
const mix = (a, b, t) => a + (b - a) * t, clamp = x => Math.min(1, Math.max(0, x));

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, 1, .1, 120);
scene.add(new THREE.HemisphereLight('#fff', '#d6c9ff', 2.1));
const sun = new THREE.DirectionalLight('#fff', 1.8); sun.position.set(-6, 9, 9); sun.target.position.y = -1; sun.castShadow = true;
sun.shadow.mapSize.setScalar(innerWidth < 800 ? 1024 : 2048); sun.shadow.radius = 6; sun.shadow.normalBias = .03;
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 9, bottom: -9, far: 40 }); scene.add(sun, sun.target);

// ---------- building blocks ----------
const clays = {}, clay = (c, o) => o ? new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o }) : clays[c] ||= new THREE.MeshStandardMaterial({ color: c, roughness: .7 });
const put = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, typeof m === 'string' ? clay(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const cyl = (a, b, h, n = 40) => new THREE.CylinderGeometry(a, b, h, n), ball = r => new THREE.SphereGeometry(r, 32, 24), pill = (r, h) => new THREE.CapsuleGeometry(r, h, 8, 20);
const solid = (s, depth, b = .05) => new THREE.ExtrudeGeometry(s, { depth, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 16 });
function block(w, h, d, r = .06) {
  const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r, q = Math.PI / 2;
  s.absarc(x, y, r, 0, q); s.absarc(-x, y, r, q, q * 2); s.absarc(-x, -y, r, q * 2, q * 3); s.absarc(x, -y, r, q * 3, q * 4);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - r * 2, bevelSize: r * .6, bevelThickness: r, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -d / 2 + r); return g;
}
function heart() { const s = new THREE.Shape(); s.moveTo(0, -.36); s.bezierCurveTo(-.75, .05, -.42, .58, 0, .22); s.bezierCurveTo(.42, .58, .75, .05, 0, -.36); const g = solid(s, .12); g.translate(0, 0, -.06); return g; }
function spark(r) { const s = new THREE.Shape(); s.moveTo(0, r); for (const [x, y] of [[r, 0], [0, -r], [-r, 0], [0, r]]) s.quadraticCurveTo(0, 0, x, y); const g = solid(s, .08, .03); g.translate(0, 0, -.04); return g; }
function print(w, h, draw) { const c = document.createElement('canvas'), k = 300; c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.redraw = () => { draw(g, w, h); t.needsUpdate = true; }; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshBasicMaterial({ map: t }); }

// ---------- the planet ----------
const planet = new THREE.Group(); planet.position.y = -R; scene.add(planet);
put(planet, new THREE.SphereGeometry(R, 160, 96), '#5cc98a').castShadow = false;
{ const p = put(planet, cyl(R + .03, R + .03, 1, 220), '#fff1d0', 0, 0, .35); p.rotation.x = Math.PI / 2; p.castShadow = false; }
const UP = new THREE.Vector3(0, 1, 0), places = [];
function spot(deg, z) {                                                                   // deg: how far along the walk; z: behind (-) or in front (+) of the path
  const g = new THREE.Group(), a = deg * Math.PI / 180, r = Math.sqrt(R * R - z * z); g.position.set(Math.sin(a) * r, Math.cos(a) * r, z);
  g.rotation.z = -a; planet.add(g); g.a = a; places.push(g); return g;
}
const floaters = [];
const float = (o, s = .06) => { o.s = s; floaters.push(o); return o; };
const tower = (g, w, h, c, lit = '#fff7e0') => { put(g, block(w, h + .5, .95), c, 0, h / 2 - .25); const n = w > 1.1 ? 3 : 2; for (let y = .4; y < h - .25; y += .42) for (let i = 0; i < n; i++) put(g, block(.24, .22, .06, .03), lit, (i - (n - 1) / 2) * .42, y, .48).castShadow = false; };

{ const g = spot(3, -.75), glow = clay('#ffcb3d', { emissive: '#ffb100', emissiveIntensity: .25 });                                    // hello: an idea
  put(g, cyl(.5, .62, .3), '#ff7a6b', 0, .1); for (const y of [.33, .47, .61]) put(g, new THREE.TorusGeometry(.27, .085, 16, 40), INK, 0, y).rotation.x = Math.PI / 2;
  put(g, cyl(.46, .3, .35), glow, 0, .88); put(g, ball(.72), glow, 0, 1.5); }
{ const g = spot(43, -.7); put(g, cyl(.09, .11, 2.7), '#8a5a44', 0, 1.2); put(g, ball(.14), '#ffcb3d', 0, 2.6);                         // experience: a signpost
  [['Insurance', '#6f8bff', 1, 2.15], ['Fintech', '#ff7a6b', -1, 1.62], ['Non-profit', '#8f6bff', 1, 1.09]].forEach(([t, c, k, y]) => {
    const s = new THREE.Shape(), w = .82; s.moveTo(-w * k, -.19); s.lineTo(w * k, -.19); s.lineTo((w + .26) * k, 0); s.lineTo(w * k, .19); s.lineTo(-w * k, .19); s.closePath();
    const o = new THREE.Group(); o.position.set(k * .2, y, .16); o.rotation.y = -k * .12; g.add(o); put(o, solid(s, .06, .035), c, 0, 0, -.03);
    put(o, new THREE.PlaneGeometry(1.5, .34), print(1.5, .34, (q, W, H) => { q.fillStyle = c; q.fillRect(0, 0, W, H); q.fillStyle = '#fff'; q.font = '600 .25px Fredoka, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(t, W / 2, H / 2 + .01); }), 0, 0, .075).castShadow = false; }); }
{ const g = spot(84, -.95); tower(g, 1.45, 1.3, '#6f8bff'); const o = float(new THREE.Group()); o.position.y = 1.4; g.add(o); put(o, cyl(.045, .045, 1), INK, 0, .4); put(o, new THREE.SphereGeometry(.95, 48, 20, 0, 7, 0, Math.PI / 2), clay('#ff5f8a', { side: 2 }), 0, .62).scale.y = .75; tower(spot(91.5, -1.3), .9, 1.1, '#fff', '#ffcb3d'); }   // insurance: under one umbrella
{ [['#ff9f6b', 119.5, -1.1], ['#fff', 125, -.8], ['#6f8bff', 130.5, -1.1], ['#ffcb3d', 136, -.8]].forEach(([c, d, z]) => { const g = spot(d, z); put(g, block(.72, .8, .7), c, 0, .25); const r = put(g, new THREE.ConeGeometry(.68, .5, 4), '#ff5f8a', 0, .92); r.rotation.y = Math.PI / 4; put(g, block(.2, .36, .06, .03), INK, 0, .2, .36); }); put(float(spotUp(127.5, -1, 2)), heart(), '#ff5f8a').scale.setScalar(1.35); }   // four countries
function spotUp(deg, z, y) { const g = spot(deg, z), o = new THREE.Group(); o.position.y = y; g.add(o); return o; }
{ const g = spot(163, -.8), coin = (x, y, z, r = .5) => { put(g, cyl(r, r, .15, 48), '#ffcb3d', x, y, z); }; [[-.75, 3], [.35, 6]].forEach(([x, n]) => { for (let i = 0; i < n; i++) coin(x + Math.sin(i * 2) * .035, .05 + i * .17, 0); }); const o = float(new THREE.Group()); o.position.set(.35, 1.75, 0); g.add(o); o.turn = 1; put(o, cyl(.5, .5, .14, 56), '#ffcb3d').rotation.x = Math.PI / 2; put(o, cyl(.35, .35, .17, 56), '#f0a800').rotation.x = Math.PI / 2; tower(spot(170.5, -1.2), 1.1, 1.8, '#8f6bff'); }     // fintech
{ const g = spot(203.5, -1); put(g, block(3, .5, 1.3), '#fff7e6', 0, -.05); put(g, block(2.6, .3, 1), '#ffe3b8', 0, .3); for (const x of [-1, -.34, .34, 1]) put(g, cyl(.13, .15, 1.1), '#fff', x, .95, .28); put(g, block(2.2, 1.1, .5), '#c9b8ff', 0, .95, -.15); put(g, block(2.7, .2, 1), '#fff7e6', 0, 1.56);  // MBA: the campus
  const s = new THREE.Shape(); s.moveTo(-1.3, 0); s.lineTo(1.3, 0); s.lineTo(0, .62); put(g, solid(s, .8, .03), '#ff7a6b', 0, 1.68, -.4);
  const h = float(new THREE.Group()); h.position.y = 2.5; h.rotation.set(.3, .5, 0); g.add(h); put(h, cyl(.34, .38, .3), INK); put(h, block(1.15, .08, 1.15, .03), INK, 0, .19); put(h, cyl(.02, .02, .45), '#ffcb3d', .55, 0, .55); put(h, ball(.07), '#ffcb3d', .55, -.24, .55); }
{ const g = spot(243.5, -.85); put(g, block(2.4, .2, 1.4, .08), '#eef0ff', 0, .12); const c = new THREE.Group(); c.position.set(0, .2, -.62); c.rotation.x = -.16; g.add(c); put(c, block(2.4, 1.65, .12), INK, 0, .85);   // underwriting: a call, checked
  put(c, new THREE.PlaneGeometry(2.16, 1.4), print(2.16, 1.4, (q, w, h) => { q.fillStyle = '#6f4dff'; q.fillRect(0, 0, w, h); q.lineCap = q.lineJoin = 'round'; ['#7df0b2', '#7df0b2', '#ffcb3d'].forEach((k, i) => { const y = .32 + i * .38; q.fillStyle = k; q.beginPath(); q.arc(.36, y, .14, 0, 7); q.fill(); q.strokeStyle = '#2b2350'; q.lineWidth = .045; q.beginPath(); if (i < 2) { q.moveTo(.29, y); q.lineTo(.34, y + .055); q.lineTo(.43, y - .055); } else { q.moveTo(.36, y - .065); q.lineTo(.36, y + .015); q.moveTo(.36, y + .07); q.lineTo(.36, y + .071); } q.stroke(); q.strokeStyle = '#ffffffd9'; q.lineWidth = .1; q.beginPath(); q.moveTo(.66, y); q.lineTo([1.75, 1.45, 1.6][i], y); q.stroke(); }); }), 0, .85, .068).castShadow = false;
  for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) put(g, block(.19, .05, .17, .02), '#b7b2dd', -.88 + i * .25, .235, -.3 + r * .24).castShadow = false;
  const o = float(new THREE.Group(), .09); o.position.set(1.05, 2.15, -.4); g.add(o); o.turn = .5; put(o, spark(.42), '#ffcb3d'); }
{ const g = spot(283.5, -.7); const bubble = (w, h, c, k) => { const s = new THREE.Shape(), r = .26, x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(-.18 * k - .16, -y); s.lineTo(-.45 * k, -y - .32); s.lineTo(-.18 * k + .16, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return solid(s, .2, .05); };          // meetings become tasks
  const a = float(new THREE.Group()), b = float(new THREE.Group(), .09); a.position.set(-.25, 1, 0); b.position.set(.6, 1.98, -.3); g.add(a, b); put(a, bubble(1.7, 1, '#fff', 1), '#fff', 0, 0, -.1); for (const x of [-.4, 0, .4]) put(a, ball(.12), '#8f6bff', x, 0, .16);
  put(b, bubble(1.25, .85, '', -1), '#8f6bff', 0, 0, -.1); const t = put(b, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-.27, .02], [-.08, -.17], [.3, .22]].map(([x, y]) => new THREE.Vector3(x, y, .18)), false, 'catmullrom', 0), 40, .065, 12), '#7df0b2'); t.castShadow = false; }
{ const g = spot(323.5, -.85); put(g, block(1.9, .35, 1.2), '#fff7e6', 0, .02); for (const x of [-.68, .68]) put(g, block(.18, 2.3, .24), INK, x, 1.3); put(g, block(1.54, .18, .24), INK, 0, 2.4); put(g, new THREE.PlaneGeometry(1.2, 2.15), new THREE.MeshBasicMaterial({ color: '#fff2a8' }), 0, 1.25, -.05).castShadow = false;   // the open door
  const h = new THREE.Group(); h.position.set(.6, 1.25, .1); h.rotation.y = 1.05; g.add(h); put(h, block(1.16, 2.1, .1), '#ff7a6b', -.58); put(h, ball(.07), '#ffcb3d', -1, 0, .1); put(h, ball(.07), '#ffcb3d', -1, 0, -.1);
  const c = spot(332, -.55); put(c, block(.85, .42, .55), '#8a5a44', 0, .18); put(c, block(.12, .46, .58, .03), '#ffcb3d', 0, .2); const l = put(c, block(.85, .16, .55), '#a56d50', 0, .56, -.3); l.rotation.x = -.95; for (let i = 0; i < 12; i++) put(c, ball(.095), i % 3 ? '#ffcb3d' : '#ff5f8a', Math.sin(i * 7) * .3, .42 + (i % 2) * .05, Math.cos(i * 5) * .15); }   // and a treasure chest

// a little sailing boat, off the path between hello and the first job
{ const g = spot(22, -1.7), w = put(g, cyl(1.5, 1.5, .1, 64), '#4db8f0', 0, .1); w.scale.z = .7; w.castShadow = false; put(g, cyl(1.62, 1.62, .1, 64), '#ffe6ae', 0, .06).scale.z = .74;
  const b = float(new THREE.Group(), .035); b.position.y = .3; b.sway = 1; g.add(b); const s = new THREE.Shape(); s.moveTo(-.75, .2); s.lineTo(.85, .2); s.quadraticCurveTo(.6, -.2, .25, -.2); s.lineTo(-.4, -.2); s.quadraticCurveTo(-.7, -.15, -.75, .2); put(b, solid(s, .4, .05), '#ff7a6b', 0, 0, -.2); put(b, cyl(.035, .035, 1.7), '#8a5a44', 0, 1);
  const t = new THREE.Shape(); t.moveTo(0, 0); t.quadraticCurveTo(.95, .15, .06, 1.25); put(b, solid(t, .02, .02), '#fff', .06, .45); const u = new THREE.Shape(); u.moveTo(0, 0); u.quadraticCurveTo(-.55, .12, -.04, .95); put(b, solid(u, .02, .02), '#ffcb3d', -.06, .5); }

// trees and flowers, drawn together so phones stay smooth
{ const kinds = { trunk: [cyl(.09, .11, .7, 12), '#8a5a44', .25], cone: [new THREE.ConeGeometry(.48, 1.3, 28), '#2f9e6b', 1.1], round: [new THREE.SphereGeometry(.55, 24, 18), '#3fb578', .95], stem: [cyl(.04, .04, .5, 8), '#2f9e6b', .2], y: [new THREE.SphereGeometry(.2, 16, 12), '#ffcb3d', .5], r: [new THREE.SphereGeometry(.2, 16, 12), '#ff7a6b', .5], w: [new THREE.SphereGeometry(.2, 16, 12), '#ffffff', .5] };
  const list = Object.fromEntries(Object.keys(kinds).map(k => [k, []])), busy = [[3, 5], [22, 11], [43, 7], [85, 10], [128, 13], [165, 11], [203.5, 11], [243.5, 9], [283.5, 8], [327, 11]], o = new THREE.Object3D(), n = new THREE.Vector3();
  let q = 7; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 330; i++) { const d = rnd() * 360, back = i % 3 < 2, z = back ? -1.7 - rnd() * 2.6 : 1.3 + rnd() * 3; if (back && z > -2.7 && busy.some(([b, w]) => Math.abs(b - d) < w)) continue; const a = d * Math.PI / 180, k = back ? .7 + rnd() * .65 : .26 + rnd() * .2, r = Math.sqrt(R * R - z * z); n.set(Math.sin(a) * r, Math.cos(a) * r, z).normalize();
    for (const t of back ? ['trunk', rnd() < .5 ? 'cone' : 'round'] : ['stem', 'yrw'[i % 9 / 3 | 0]]) { o.quaternion.setFromUnitVectors(UP, n); o.position.copy(n).multiplyScalar(R + kinds[t][2] * k); o.scale.setScalar(k); o.updateMatrix(); list[t].push(o.matrix.clone()); } }
  for (const [k, [geo, c]] of Object.entries(kinds)) { const m = new THREE.InstancedMesh(geo, clay(c), list[k].length); list[k].forEach((x, i) => m.setMatrixAt(i, x)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; planet.add(m); } }

const clouds = new THREE.Group(); scene.add(clouds);
for (const [x, y, z, k] of [[-6.4, 1.7, -5, 1], [6.7, 1.2, -5, 1.1], [-10, .4, -6, .9], [10.5, 2.6, -6, .9]]) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(k); g.x = x; for (const [a, b, r] of [[-.7, 0, .42], [0, .16, .62], [.75, 0, .46]]) { const m = put(g, ball(r), '#fff', a, b); m.scale.y = .8; m.castShadow = m.receiveShadow = false; } clouds.add(g); }

// ---------- the walker: a cartoon of me, in a hoodie and sunglasses, and in a graduation gown at the MBA stop ----------
const me = new THREE.Group(), skin = '#bb8058', dark = '#1c1920', coat = '#3d3e4a', fold = '#5d5a66'; scene.add(me);
const limb = (x, y, parts) => { const g = new THREE.Group(); g.position.set(x, y, 0); me.add(g); g.bits = parts.map(([geo, c, a = 0, b = 0, rx = 0]) => { const m = put(g, geo, c, 0, a, b); m.rotation.x = rx; return m; }); return g; };
const leg = () => [[pill(.1, .2), '#3c5a8c', -.14], [pill(.105, .13), '#ffffff', -.33, .05, Math.PI / 2]], sleeve = () => [[pill(.09, .27), coat, -.16], [ball(.09), skin, -.39]];
const legs = [limb(-.13, .42, leg()), limb(.13, .42, leg())], arms = [limb(-.35, .93, sleeve()), limb(.35, .93, sleeve())];
const casual = new THREE.Group(), gown = new THREE.Group(); me.add(casual, gown);
put(casual, pill(.28, .26), coat, 0, .79); put(casual, ball(.24), '#3c5a8c', 0, .48).scale.y = .8; put(casual, cyl(.285, .3, .09), fold, 0, .5);
{ const h = put(casual, new THREE.TorusGeometry(.21, .09, 16, 40), fold, 0, 1.06, -.03); h.rotation.x = Math.PI / 2 - .2; put(casual, ball(.2), fold, 0, .98, -.24).scale.set(1.1, .9, .6); put(casual, pill(.012, .4), '#c9c9d6', 0, .74, .283); for (const x of [-.09, .09]) put(casual, pill(.013, .13), '#ffffff', x, .9, .27); }
{ const p = [[.2, 1.12], [.33, 1], [.36, .8], [.42, .45], [.47, .16], [.44, .14], [0, .16]].map(([x, y]) => new THREE.Vector2(x, y)); put(gown, new THREE.LatheGeometry(p, 56), clay('#24222c', { side: 2 }));
  put(gown, ball(.15), '#2563a0', 0, 1.02, .19).scale.set(1, 1, .6); for (const k of [-1, 1]) { const t = put(gown, block(.12, .5, .05, .022), '#d9a184', k * .115, .9, .335); t.rotation.set(-.16, k * .3, k * -.4); } put(gown, new THREE.TorusGeometry(.23, .06, 14, 40), '#d9a184', 0, 1.08, -.02).rotation.x = Math.PI / 2 - .15; }

const head = new THREE.Group(); head.position.y = 1.44; me.add(head); put(head, ball(.33), skin).scale.set(.97, 1.08, 1);
{ // beard: follows the jaw, high at the ears and low under the nose
  const g = new THREE.SphereGeometry(1, 120, 44), P = g.attributes.position, U = g.attributes.uv;
  for (let i = 0; i < P.count; i++) { const a = U.getX(i) * Math.PI * 2, front = Math.max(0, Math.cos(a)), k = 1 - U.getY(i), top = 1.5 + .42 * front ** 1.5, t = mix(top, Math.PI, k), edge = Math.min(1, k * 9), r = .3 + .047 * Math.sin(edge * Math.PI / 2); P.setXYZ(i, Math.sin(a) * Math.sin(t) * r * .98, Math.cos(t) * r * 1.13, Math.cos(a) * Math.sin(t) * r * 1.02); }
  g.computeVertexNormals(); put(head, g, clay(dark, { side: 2, roughness: .9 })); }
for (const k of [-1, 1]) { const m = put(head, pill(.027, .1), dark, k * .066, -.118, .326); m.rotation.z = k * 1.2; m.castShadow = false; put(head, ball(.07), skin, k * .325, -.01, -.01).scale.set(.5, 1, .8); put(head, ball(.036), '#ffffff', k * .352, -.02, .035); put(head, pill(.015, .07), '#ffffff', k * .353, -.075, .05).rotation.x = -.2; }
put(head, ball(.052), skin, 0, -.045, .338).scale.set(.95, .9, .8);
{ put(head, ball(.07), '#b96f60', 0, -.168, .312).scale.set(1.05, .4, .6); const m = put(head, new THREE.TorusGeometry(.062, .007, 8, 28, Math.PI), '#5e2d2a', 0, -.15, .356); m.rotation.set(.2, 0, Math.PI); m.scale.y = .38; m.castShadow = false; }
const eyes = new THREE.Group(), shades = new THREE.Group(); head.add(eyes, shades);
for (const k of [-1, 1]) { const w = put(eyes, ball(.052), '#ffffff', k * .115, .045, .287); w.scale.set(1.1, .85, .5); put(eyes, ball(.031), '#2a1a14', k * .112, .045, .31).castShadow = false; put(eyes, ball(.009), '#ffffff', k * .112 + .012, .058, .34).castShadow = false; const b = put(head, pill(.02, .09), dark, k * .118, .13, .298); b.rotation.z = Math.PI / 2 - k * .12; b.castShadow = false; }
{ const lens = clay('#33222f', { roughness: .12, metalness: .3 }), rim = clay('#121015', { roughness: .25 });
  for (const k of [-1, 1]) { const g = new THREE.Group(); g.position.set(k * .122, .035, .325); g.rotation.y = k * .3; shades.add(g); put(g, cyl(.098, .098, .02, 40), lens).rotation.x = Math.PI / 2; put(g, new THREE.TorusGeometry(.1, .019, 14, 44), rim); const s = put(g, pill(.008, .05), '#ffffff', -.035, .035, .014); s.rotation.z = -.8; s.castShadow = false; const t = put(shades, pill(.014, .27), rim, k * .3, .055, .15); t.rotation.x = Math.PI / 2; t.rotation.z = k * .22; }
  put(shades, pill(.014, .035), rim, 0, .05, .35).rotation.z = Math.PI / 2; }
const hair = new THREE.Group(), shine = clay('#1e1a24', { roughness: .5 }); head.add(hair);
{ // loose waves: tapered locks laid over the head, each one swept to the side
  let q = 11; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647, at = (a, t, r) => new THREE.Vector3(Math.sin(a) * Math.sin(t) * r, Math.cos(t) * r * 1.1 + .02, Math.cos(a) * Math.sin(t) * r);
  const lock = (a, t, da, dt, r, w) => {
    const c = new THREE.CatmullRomCurve3([0, .33, .66, 1].map(k => at(a + da * k + Math.sin(k * 5 + a) * .09, t + dt * k, r + Math.sin(k * Math.PI) * .045 + (k > .9 ? .012 : 0)))), g = new THREE.TubeGeometry(c, 14, w, 10), P = g.attributes.position, p = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) { const k = Math.floor(i / 11) / 14, m = c.getPointAt(k), f = Math.sin(Math.min(1, .28 + k * .9) * Math.PI) ** .6 * (k > .98 ? .15 : 1); p.fromBufferAttribute(P, i).sub(m).multiplyScalar(Math.max(.12, f)).add(m); P.setXYZ(i, p.x, p.y, p.z); }
    g.computeVertexNormals(); const o = put(hair, g, shine); o.low = t > .95; return o; };
  const base = put(hair, new THREE.SphereGeometry(.35, 40, 24, 0, 7, 0, 1.75), shine, 0, .045, -.045); base.rotation.x = -.42; base.low = true;
  for (let i = 0; i < 34; i++) { const a = i * 2.4, t = .1 + .85 * Math.sqrt(i / 34); lock(a, t, .55 + rnd() * .5, .3 + rnd() * .3, .365, .062 + rnd() * .02); }
  for (let i = 0; i < 13; i++) lock(Math.PI + (i - 6) * .31, 1.05 + rnd() * .12, .15 + rnd() * .3, .5 + rnd() * .12, .352, .058);       // back and sides
  for (let i = 0; i < 8; i++) lock(-.72 + i * .19, .55 + (i % 2) * .08, .3 + rnd() * .16, .53 + rnd() * .16, .37, .05); }                  // the fringe
const cap = new THREE.Group(); cap.position.set(0, .2, -.02); cap.rotation.x = -.1; head.add(cap);
{ put(cap, cyl(.34, .365, .2, 48), '#24222c', 0, .06); put(cap, block(.98, .045, .98, .02), '#24222c', 0, .19).rotation.y = Math.PI / 4; put(cap, ball(.035), '#ffcb3d', 0, .225); const t = put(cap, cyl(.011, .011, .5, 8), '#ffcb3d', .25, .222, .12); t.rotation.set(0, -.45, Math.PI / 2); put(cap, cyl(.011, .011, .3, 8), '#ffcb3d', .475, .08, .228); put(cap, cyl(.02, .04, .13, 14), '#ffcb3d', .475, -.1, .228); }
const paper = put(arms[0], cyl(.05, .05, .42, 20), '#fff1d0', 0, -.42, .06); paper.rotation.x = Math.PI / 2;

let dressed;
function dress(grad) {
  if (dressed === grad) return; dressed = grad;
  casual.visible = shades.visible = !grad; gown.visible = eyes.visible = cap.visible = paper.visible = grad;
  hair.children.forEach(m => { m.visible = !grad || m.low; }); arms.forEach(a => { a.bits[0].material = clay(grad ? '#24222c' : coat); a.bits[0].scale.set(grad ? 1.35 : 1, 1, grad ? 1.35 : 1); });
}

// ---------- size, dive and draw ----------
let W, H, dive = 0;
function size() {
  W = innerWidth; H = document.querySelector('section').offsetHeight || innerHeight; H = Math.max(H, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W, H); camera.aspect = W / H;
}
addEventListener('resize', size); size();
const pointer = { x: 0 }; addEventListener('pointermove', e => { pointer.x = e.clientX / innerWidth * 2 - 1; });

let turn = PAGE.pos * STEP, walk = 0, T = 0; const sky = new THREE.Color(), bar = document.querySelector('meta[name=theme-color]');
function tick(dt) {
  T += dt; const e = still ? 1 : 1 - Math.exp(-dt * 5), narrow = W < 800;
  const i = Math.floor(PAGE.pos), f = clamp((PAGE.pos - i - .12) / .76), goal = (i + f * f * (3 - 2 * f)) * STEP, was = turn;      // rest a little at every stop
  turn = still ? goal : mix(turn, goal, 1 - Math.exp(-dt * 3.2)); planet.rotation.z = turn;
  const v = dt ? (turn - was) / dt : 0, go = clamp(Math.abs(v) * 6); walk += Math.min(Math.abs(v) * R, 5) * dt * 2.9;
  const s = Math.sin(walk) * .8 * go; legs[0].rotation.x = s; legs[1].rotation.x = -s; arms[0].rotation.x = -s; arms[1].rotation.x = s; arms[0].rotation.z = -.16;
  arms[1].rotation.z = mix(arms[1].rotation.z, go < .15 ? 2.5 + Math.sin(T * 4.5) * .22 * !still : .16, e); me.rotation.y = mix(me.rotation.y, go > .15 ? Math.sign(v) * 1.2 : .15, e); head.rotation.y = mix(head.rotation.y, go > .15 ? 0 : pointer.x * .5, e);
  dress(Math.abs(turn / STEP - 5) < .5); me.scale.setScalar(narrow ? 1.12 : 1.28); const x = narrow ? -1.5 : -2; me.position.set(x, .03 - x * x / (2 * R) + Math.abs(Math.cos(walk)) * .06 * go, .45); me.rotation.z = -x / R * .6;
  for (const p of places) { let d = (p.a - turn) % (Math.PI * 2); if (d < -Math.PI) d += Math.PI * 2; if (d > Math.PI) d -= Math.PI * 2; p.visible = Math.abs(d) < 1.15; }
  if (!still) { floaters.forEach((o, n) => { o.y0 ??= o.position.y; o.position.y = o.y0 + Math.sin(T * 1.4 + n) * o.s; if (o.turn) o.rotation.y = Math.sin(T * .8 + n) * .7 * o.turn; if (o.sway) o.rotation.z = Math.sin(T * 1.1) * .06; }); for (const c of clouds.children) c.position.x = c.x + Math.sin(T * .12 + c.x) * .5; }

  dive = mix(dive, PAGE.inside ? 1 : 0, still ? 1 : 1 - Math.exp(-dt * 4)); const t = Math.tan(12 * Math.PI / 180) * 2, d = Math.max(7.6 / t, 5 / (t * W / H)) * (1 - dive * (narrow ? .02 : .2));
  camera.position.set(0, 1.9, d); camera.lookAt(0, mix(narrow ? 1.75 : 2.15, narrow ? .9 : 1.2, dive), 0); camera.setViewOffset(W, H, narrow ? 0 : W * .17 * dive, narrow ? H * .2 * dive : 0, W, H);
  const at = Math.max(0, Math.min(7.999, turn / STEP)), n = Math.floor(at); sky.copy(SKY[n]).lerp(SKY[n + 1], at - n); const c = '#' + sky.getHexString(); if (c !== tick.c) { tick.c = c; document.body.style.backgroundColor = c; bar.content = document.body.classList.contains('end') ? '#63d495' : c; }
}
const paint = () => renderer.render(scene, camera);

// tapping an object opens its story
const ray = new THREE.Raycaster(), hit = e => { ray.setFromCamera({ x: e.clientX / W * 2 - 1, y: 1 - e.clientY / H * 2 }, camera); const near = places.filter(p => p.visible); for (const { object } of ray.intersectObjects(near, true)) { let o = object; while (o.parent !== planet) o = o.parent; return Math.round(o.a / STEP) === PAGE.at; } return false; };
const button = () => document.querySelector('section.now .look');
canvas.addEventListener('click', e => { if (button() && hit(e)) button().click(); });
canvas.addEventListener('pointermove', e => { canvas.style.cursor = e.pointerType === 'mouse' && button() && hit(e) ? 'pointer' : ''; });

let last = performance.now(); window.WORLD = { tick, paint, pause: false };
(function loop(ms) { requestAnimationFrame(loop); if (WORLD.pause) return; const dt = Math.min(.05, Math.max(0, (ms - last) / 1000)); last = ms; if (PAGE.covered) return; tick(dt); paint(); })(last);
document.fonts.load('600 20px Fredoka').then(() => { for (const g of places) g.traverse(o => o.material?.map?.redraw?.()); });
} catch (e) { console.warn('3D is off:', e.message); document.querySelector('#gl').remove(); }
