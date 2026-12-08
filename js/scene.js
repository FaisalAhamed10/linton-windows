// Three.js scenes: hero window, glass shards (inner page heroes), window configurator
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function setup(canvas, onResize) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    onResize && onResize(w, h, camera);
  };
  new ResizeObserver(resize).observe(canvas);
  // only render while on screen
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  const loop = fn => {
    const clock = new THREE.Clock();
    renderer.setAnimationLoop(() => {
      if (!visible) return;
      fn(clock.getElapsedTime(), Math.min(clock.getDelta(), .05));
      renderer.render(scene, camera);
    });
  };
  resize();
  return { renderer, scene, camera, loop, resize };
}

// painted view out of the window: Lake Ontario at golden hour
function viewTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640;
  const g = c.getContext('2d');
  let gr = g.createLinearGradient(0, 0, 0, 400);
  gr.addColorStop(0, '#7fb1c9'); gr.addColorStop(.6, '#cfe1e3'); gr.addColorStop(1, '#f6dfb8');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 400);
  g.fillStyle = 'rgba(255,240,210,.9)'; g.beginPath(); g.arc(330, 330, 46, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.55)';
  [[80, 120, 90], [260, 80, 120], [420, 160, 70]].forEach(([x, y, w]) => { g.beginPath(); g.ellipse(x, y, w, 16, 0, 0, 7); g.fill(); });
  g.fillStyle = '#6f8f8a'; g.beginPath(); g.moveTo(0, 380);
  for (let x = 0; x <= 512; x += 32) g.lineTo(x, 372 - Math.sin(x * .02) * 14 - Math.sin(x * .07) * 6);
  g.lineTo(512, 400); g.lineTo(0, 400); g.fill();
  gr = g.createLinearGradient(0, 400, 0, 640);
  gr.addColorStop(0, '#9cc0c4'); gr.addColorStop(1, '#3f6b6a');
  g.fillStyle = gr; g.fillRect(0, 400, 512, 240);
  g.strokeStyle = 'rgba(255,236,200,.55)'; g.lineWidth = 2;
  for (let i = 0; i < 26; i++) { const y = 410 + i * 9, w = 70 - i * 2; g.beginPath(); g.moveTo(330 - w + Math.random() * 10, y); g.lineTo(330 + w, y); g.stroke(); }
  // foreground pines
  g.fillStyle = '#1c3a33';
  [[30, 640, 120], [90, 640, 170], [470, 640, 150]].forEach(([x, y, h]) => { g.beginPath(); g.moveTo(x, y - h * 1.6); g.lineTo(x - h * .35, y); g.lineTo(x + h * .35, y); g.fill(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export const FRAME_COLORS = { white: '#efebe3', black: '#1d1f1e', pine: '#24493f', oak: '#8a5a34' };
export const GLASS = {
  clear: { color: '#ffffff', roughness: .03, transmission: 1 },
  lowe: { color: '#cfeee6', roughness: .04, transmission: 1 },
  frosted: { color: '#ffffff', roughness: .42, transmission: 1 },
  tinted: { color: '#7f9894', roughness: .05, transmission: .9 },
};

export function buildWindow({ type = 'casement', frame = 'pine', glass = 'clear', view } = {}) {
  const W = 2.4, H = 3, F = .16, D = .3, S = .09;
  const group = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: FRAME_COLORS[frame], roughness: .45, metalness: .05 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#c9974f', roughness: .25, metalness: 1 });
  const glassMat = new THREE.MeshPhysicalMaterial({ transmission: 1, thickness: .06, ior: 1.5, roughness: .03, metalness: 0, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.4 });
  const box = (w, h, d, m, x = 0, y = 0, z = 0, parent = group) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); mesh.position.set(x, y, z); parent.add(mesh); return mesh;
  };
  // outer frame + sill
  box(W + 2 * F, F, D, frameMat, 0, H / 2 + F / 2);
  box(W + 2 * F, F, D, frameMat, 0, -H / 2 - F / 2);
  box(F, H, D, frameMat, -W / 2 - F / 2, 0);
  box(F, H, D, frameMat, W / 2 + F / 2, 0);
  box(W + 2 * F + .34, .08, D + .28, frameMat, 0, -H / 2 - F - .04, .12);
  // the view
  const viewMesh = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: view || viewTexture(), toneMapped: false }));
  viewMesh.position.z = -D / 2 + .005; group.add(viewMesh);

  const sash = (w, h, cols, rows, parent, ox = 0, oy = 0, oz = 0, handle) => {
    const g = new THREE.Group(); g.position.set(ox, oy, oz); parent.add(g);
    box(w, S, .08, frameMat, 0, h / 2 - S / 2, 0, g);
    box(w, S, .08, frameMat, 0, -h / 2 + S / 2, 0, g);
    box(S, h - 2 * S, .08, frameMat, -w / 2 + S / 2, 0, 0, g);
    box(S, h - 2 * S, .08, frameMat, w / 2 - S / 2, 0, 0, g);
    box(w - 2 * S + .02, h - 2 * S + .02, .025, glassMat, 0, 0, 0, g);
    const iw = w - 2 * S, ih = h - 2 * S, m = .03;
    for (let i = 1; i < cols; i++) box(m, ih, .05, frameMat, -iw / 2 + iw * i / cols, 0, 0, g);
    for (let j = 1; j < rows; j++) box(iw, m, .05, frameMat, 0, -ih / 2 + ih * j / rows, 0, g);
    if (handle) { const hd = box(.05, .22, .05, brassMat, handle * (w / 2 - S / 2), 0, .07, g); hd.rotation.z = .1; }
    return g;
  };

  let setOpen = () => {};
  const sw = W / 2;
  if (type === 'casement') {
    const lp = new THREE.Group(); lp.position.set(-W / 2, 0, .02); group.add(lp);
    const rp = new THREE.Group(); rp.position.set(W / 2, 0, .02); group.add(rp);
    sash(sw, H, 2, 3, lp, sw / 2, 0, 0, 1);
    sash(sw, H, 2, 3, rp, -sw / 2, 0, 0, -1);
    setOpen = t => { lp.rotation.y = -t * 1.2; rp.rotation.y = t * 1.2; };
  } else if (type === 'doublehung') {
    sash(W, H / 2 + S / 2, 3, 2, group, 0, H / 4 - S / 4, -.05);
    const low = sash(W, H / 2 + S / 2, 3, 2, group, 0, -H / 4 + S / 4, .05);
    box(.3, .035, .05, brassMat, 0, H / 4 - .02, .07, low);
    setOpen = t => { low.position.y = -H / 4 + S / 4 + t * H * .42; };
  } else {
    sash(W, H, 1, 1, group, 0, 0, .02);
  }
  const api = {
    group, glassMat, frameMat, setOpen, opens: type !== 'picture',
    setFrame: c => frameMat.color.set(FRAME_COLORS[c]),
    setGlass: g => { const o = GLASS[g]; glassMat.color.set(o.color); glassMat.roughness = o.roughness; glassMat.transmission = o.transmission; },
  };
  api.setGlass(glass);
  return api;
}

function shard(mat, edgeMat) {
  const g = new THREE.Group();
  const geo = new THREE.BoxGeometry(1, 1.35, .02);
  g.add(new THREE.Mesh(geo, mat));
  g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat));
  return g;
}

/* ---------- HOME HERO ---------- */
export function heroScene(canvas, toggleBtn) {
  let win, ctx;
  ctx = setup(canvas, (w, h) => {
    const a = w / h, wide = innerWidth > 1024; // matches the CSS stacked-hero breakpoint
    if (win) win.group.position.x = wide ? 1.45 : 0;
    // narrow (phone/tablet): canvas sits under the text — frame the window to fill it
    if (ctx) ctx.camera.position.z = wide ? 11 : Math.max(4.3, 3.9 / a) / (2 * Math.tan(THREE.MathUtils.degToRad(16)));
  });
  const { scene, camera, loop } = ctx;
  camera.position.set(0, .1, 11);
  scene.add(new THREE.HemisphereLight('#fff7ea', '#9fb9b5', 1.2));
  const sun = new THREE.DirectionalLight('#ffe8c8', 2.2); sun.position.set(-4, 5, 6); scene.add(sun);

  win = buildWindow({ type: 'casement', frame: 'pine', glass: 'clear' });
  scene.add(win.group);
  ctx.resize();

  // drifting glass shards
  const sMat = new THREE.MeshPhysicalMaterial({ color: '#e9f6f6', metalness: .1, roughness: .05, transparent: true, opacity: .28, envMapIntensity: 2, side: THREE.DoubleSide });
  const eMat = new THREE.LineBasicMaterial({ color: '#b8894a', transparent: true, opacity: .55 });
  const shards = [];
  for (let i = 0; i < 14; i++) {
    const s = shard(sMat, eMat);
    const sc = .25 + Math.random() * .45;
    s.scale.setScalar(sc);
    s.position.set((Math.random() - .3) * 12, (Math.random() - .5) * 7, -3 + Math.random() * 4);
    s.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    s.userData = { sp: .1 + Math.random() * .3, y: s.position.y, ph: Math.random() * 6 };
    scene.add(s); shards.push(s);
  }

  let open = false, cur = 0;
  const mouse = new THREE.Vector2(), tgt = new THREE.Vector2();
  addEventListener('pointermove', e => { tgt.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); });

  const ray = new THREE.Raycaster();
  const setLabel = () => toggleBtn && (toggleBtn.querySelector('span').textContent = open ? 'Close the window' : 'Open the window');
  canvas.addEventListener('click', e => {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: -((e.clientY - r.top) / r.height) * 2 + 1 }, camera);
    if (ray.intersectObject(win.group, true).length) { open = !open; setLabel(); }
  });
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: -((e.clientY - r.top) / r.height) * 2 + 1 }, camera);
    canvas.style.cursor = ray.intersectObject(win.group, true).length ? 'pointer' : '';
  });
  toggleBtn && toggleBtn.addEventListener('click', () => { open = !open; setLabel(); });

  loop(t => {
    mouse.lerp(tgt, .06);
    const scrollOpen = innerWidth > 1024 ? Math.min(scrollY / (innerHeight * .6), 1) * .55 : 0; // phones/tablets: tap only
    const target = Math.max(open ? 1 : (reduced ? 0 : .08 + Math.sin(t * .8) * .04), scrollOpen);
    cur += (target - cur) * .06;
    win.setOpen(cur);
    win.group.rotation.y = -.28 + mouse.x * .32;
    win.group.rotation.x = mouse.y * -.12;
    win.group.position.y = reduced ? 0 : Math.sin(t * .6) * .08;
    shards.forEach(s => {
      const u = s.userData;
      s.rotation.x += u.sp * .004; s.rotation.y += u.sp * .006;
      s.position.y = u.y + Math.sin(t * u.sp + u.ph) * .3;
    });
    camera.position.x = mouse.x * .4; camera.position.y = .1 + mouse.y * .25;
    camera.lookAt(0, 0, 0);
  });
}

/* ---------- INNER PAGE HEROES ---------- */
export function shardsScene(canvas) {
  const { scene, camera, loop } = setup(canvas);
  camera.position.set(0, 0, 12);
  scene.add(new THREE.HemisphereLight('#ffffff', '#24493f', 1));
  const sMat = new THREE.MeshPhysicalMaterial({ color: '#cfe3e6', metalness: .2, roughness: .08, transparent: true, opacity: .18, envMapIntensity: 2.5, side: THREE.DoubleSide });
  const eMat = new THREE.LineBasicMaterial({ color: '#d9b27a', transparent: true, opacity: .5 });
  const root = new THREE.Group(); scene.add(root);
  const list = [];
  for (let i = 0; i < 26; i++) {
    const s = shard(sMat, eMat);
    s.scale.setScalar(.35 + Math.random() * .9);
    const a = Math.random() * Math.PI * 2, r = 3 + Math.random() * 5;
    s.position.set(Math.cos(a) * r + 2.5, Math.sin(a) * r * .55, -Math.random() * 6);
    s.rotation.set(Math.random() * 3, Math.random() * 3, Math.random());
    s.userData.sp = .2 + Math.random() * .6;
    root.add(s); list.push(s);
  }
  const m = new THREE.Vector2(), t2 = new THREE.Vector2();
  addEventListener('pointermove', e => t2.set(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5));
  loop(t => {
    m.lerp(t2, .05);
    root.rotation.y = m.x * .5 + (reduced ? 0 : t * .03);
    root.rotation.x = m.y * .3;
    list.forEach(s => { s.rotation.y += s.userData.sp * .004; s.rotation.x += s.userData.sp * .002; });
  });
}

/* ---------- SERVICES: WINDOW CONFIGURATOR ---------- */
export function configScene(canvas) {
  const { scene, camera, loop } = setup(canvas);
  camera.position.set(0, .1, 7.6);
  scene.add(new THREE.HemisphereLight('#fff7ea', '#9fb9b5', 1.2));
  const sun = new THREE.DirectionalLight('#ffe8c8', 2); sun.position.set(-4, 5, 6); scene.add(sun);
  const view = viewTexture();
  const state = { type: 'casement', frame: 'pine', glass: 'clear' };
  let win, open = false, cur = 0, rotY = -.4, rotX = 0, velY = 0, dragging = false, last = 0, lastY = 0;
  const rebuild = () => {
    if (win) scene.remove(win.group);
    win = buildWindow({ ...state, view }); cur = 0;
    scene.add(win.group);
  };
  rebuild();
  canvas.addEventListener('pointerdown', e => { dragging = true; last = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    velY = (e.clientX - last) * .008; rotY += velY; rotX = THREE.MathUtils.clamp(rotX + (e.clientY - lastY) * .004, -.35, .35);
    last = e.clientX; lastY = e.clientY;
  });
  canvas.addEventListener('pointerup', () => { dragging = false; });
  loop(() => {
    if (!dragging) { velY *= .95; rotY += velY; rotY += (-.4 - rotY) * .01; }
    win.group.rotation.y = rotY; win.group.rotation.x = rotX;
    cur += ((open && win.opens ? 1 : 0) - cur) * .07;
    win.setOpen(cur);
    camera.lookAt(0, 0, 0);
  });
  return {
    set(key, val) {
      state[key] = val;
      if (key === 'type') rebuild();
      else if (key === 'frame') win.setFrame(val);
      else win.setGlass(val);
    },
    toggle() { open = !open; return open; },
  };
}

/* ---------- PHOTO → 3D helpers ---------- */
function loadTex(url) {
  const t = new THREE.TextureLoader().load(url);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
// plane showing only the [u0,u1]×[v0,v1] part of a photo, sized in world units
function uvPlane(tex, W, H, u0, u1, v0, v1, tint = '#ffffff') {
  const geo = new THREE.PlaneGeometry((u1 - u0) * W, (v1 - v0) * H);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0));
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, color: tint, toneMapped: false, side: THREE.DoubleSide }));
}
const at = (m, W, H, u0, u1, v0, v1, z = 0) => { m.position.set(((u0 + u1) / 2 - .5) * W, ((v0 + v1) / 2 - .5) * H, z); return m; };

function interact(canvas, onTap) {
  const p = new THREE.Vector2(), t = new THREE.Vector2();
  let downX = 0, downY = 0;
  canvas.style.touchAction = 'pan-y';
  canvas.style.cursor = 'pointer';
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    t.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  });
  canvas.addEventListener('pointerleave', () => t.set(0, 0));
  canvas.addEventListener('pointerdown', e => { downX = e.clientX; downY = e.clientY; });
  canvas.addEventListener('pointerup', e => { if (Math.hypot(e.clientX - downX, e.clientY - downY) < 8) onTap(); });
  return { p, step: () => p.lerp(t, .07) };
}

/* ---------- OUR STORY: bay-window photo folded into a real bay ---------- */
export function bayScene(canvas, label) {
  const { scene, camera, loop } = setup(canvas, (w, h, camera) => {
    camera.position.z = Math.max(6.4, 6.4 * 1.25 / (w / h));
  });
  camera.position.set(0, 0, 7);
  const tex = loadTex('img/bay-window.webp');
  const W = 5.4, H = W * 442 / 766, A = .385, B = .635; // pillar lines in the photo
  const root = new THREE.Group(); scene.add(root);
  const centre = at(uvPlane(tex, W, H, A, B, 0, 1), W, H, A, B, 0, 1);
  centre.position.x = 0; root.add(centre);
  const cw = (B - A) * W, lw = A * W, rw = (1 - B) * W;
  const lp = new THREE.Group(); lp.position.x = -cw / 2; root.add(lp);
  const rp = new THREE.Group(); rp.position.x = cw / 2; root.add(rp);
  const left = uvPlane(tex, W, H, 0, A, 0, 1, '#e6e0d6'); left.position.x = -lw / 2; lp.add(left);
  const right = uvPlane(tex, W, H, B, 1, 0, 1, '#e6e0d6'); right.position.x = rw / 2; rp.add(right);
  // sunbeams through the glass
  const beamMat = new THREE.MeshBasicMaterial({ color: '#fff2cf', transparent: true, opacity: .0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beams = [];
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(.18 + i * .05, 4.2), beamMat.clone());
    b.position.set(-.6 + i * .45, .1, 1.1 + i * .15); b.rotation.z = .5; root.add(b); beams.push(b);
  }
  let bay = true, f = 0;
  const ui = interact(canvas, () => { bay = !bay; if (label) label.textContent = bay ? 'Tap to flatten' : 'Tap to fold into a bay'; });
  let seen = false;
  new IntersectionObserver(([e]) => { if (e.isIntersecting) seen = true; }, { threshold: .35 }).observe(canvas);
  loop(t => {
    ui.step();
    f += (((seen && bay) ? .72 : 0) - f) * .05;
    lp.rotation.y = f; rp.rotation.y = -f;
    root.position.z = -f * 1.1;
    root.rotation.y = ui.p.x * .35;
    root.rotation.x = -ui.p.y * .12;
    beams.forEach((b, i) => { b.material.opacity = f * (.08 + Math.sin(t * .7 + i) * .035); });
    camera.lookAt(0, 0, -f * 1.1);
  });
}

/* ---------- FEATURE: French-door photo with doors that swing open ---------- */
export function doorsScene(canvas, label) {
  const { scene, camera, loop } = setup(canvas, (w, h, camera) => {
    camera.position.z = Math.max(7, 7 * 1.3 / (w / h));
  });
  camera.position.set(0, 0, 7.5);
  scene.add(new THREE.HemisphereLight('#ffffff', '#cfd8d4', 1.4));
  const tex = loadTex('img/french-doors.png');
  const W = 4.6, H = W * 441 / 573;
  const U0 = .3, U1 = .715, UM = .508, V0 = .058, V1 = .705; // the two opening doors in the photo
  const root = new THREE.Group(); scene.add(root);
  // surround = photo minus the door opening (4 strips)
  [[0, U0, 0, 1], [U1, 1, 0, 1], [U0, U1, V1, 1], [U0, U1, 0, V0]].forEach(r => root.add(at(uvPlane(tex, W, H, ...r), W, H, ...r)));
  // the room beyond: the bay-window interior, set back for depth
  const ow = (U1 - U0) * W, oh = (V1 - V0) * H, ox = ((U0 + U1) / 2 - .5) * W, oy = ((V0 + V1) / 2 - .5) * H, depth = 1.4;
  const room = new THREE.Mesh(new THREE.PlaneGeometry(ow * 1.9, oh * 1.25), new THREE.MeshBasicMaterial({ map: loadTex('img/bay-window.webp'), toneMapped: false }));
  room.position.set(ox, oy + oh * .08, -depth); root.add(room);
  const wallMat = new THREE.MeshStandardMaterial({ color: '#e9e4da', roughness: .9, side: THREE.DoubleSide });
  const floorMat = new THREE.MeshStandardMaterial({ color: '#8c7a63', roughness: .8, side: THREE.DoubleSide });
  const jamb = (w, h, x, y, rx, ry, m) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); s.position.set(x, y, -depth / 2); s.rotation.set(rx, ry, 0); root.add(s); };
  jamb(depth, oh, ox - ow / 2, oy, 0, Math.PI / 2, wallMat);
  jamb(depth, oh, ox + ow / 2, oy, 0, Math.PI / 2, wallMat);
  jamb(ow, depth, ox, oy + oh / 2, Math.PI / 2, 0, wallMat);
  jamb(ow, depth, ox, oy - oh / 2, Math.PI / 2, 0, floorMat);
  // doors, hinged on their outer edges
  const brass = new THREE.MeshStandardMaterial({ color: '#c9974f', metalness: 1, roughness: .3 });
  const door = (u0, u1, hingeU, dir) => {
    const pivot = new THREE.Group(); pivot.position.set((hingeU - .5) * W, oy, .01); root.add(pivot);
    const leaf = uvPlane(tex, W, H, u0, u1, V0, V1);
    leaf.position.x = dir * (u1 - u0) * W / 2; pivot.add(leaf);
    const edge = new THREE.Mesh(new THREE.BoxGeometry((u1 - u0) * W, oh, .05), new THREE.MeshStandardMaterial({ color: '#f1efe9', roughness: .6 }));
    edge.position.set(leaf.position.x, 0, -.03); pivot.add(edge);
    const h = new THREE.Mesh(new THREE.BoxGeometry(.04, .26, .05), brass);
    h.position.set(dir * ((u1 - u0) * W - .12), -.05, .04); pivot.add(h);
    return pivot;
  };
  const ld = door(U0, UM, U0, 1), rd = door(UM, U1, U1, -1);
  let open = false, o = 0;
  const ui = interact(canvas, () => { open = !open; if (label) label.textContent = open ? 'Tap to close the doors' : 'Tap to open the doors'; });
  loop(t => {
    ui.step();
    o += ((open ? 1 : 0) - o) * .05;
    ld.rotation.y = -o * 1.45; rd.rotation.y = o * 1.45;
    root.rotation.y = ui.p.x * .3 + (reduced ? 0 : Math.sin(t * .4) * .03);
    root.rotation.x = -ui.p.y * .1;
    camera.position.x = ox * o * .6;
    camera.lookAt(ox * o * .6, 0, -o * 1.2);
  });
}
