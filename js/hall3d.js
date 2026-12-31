// LUMIÈRE 3D hall — Three.js scene: procedural cinema hall, seats, people, camera flights.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { EYE_H } from './layout.js';

const ACCENT = new THREE.Color('#ff3d5a');
const GOLD = new THREE.Color('#ffc94d');
const COL = {
  stdFree: new THREE.Color('#8a1b2d'), stdSold: new THREE.Color('#3a3338'), stdHover: new THREE.Color('#d23a55'),
  vipFree: new THREE.Color('#2a252c'), vipSold: new THREE.Color('#1c191e'), vipHover: new THREE.Color('#5d4c3c'),
  sel: GOLD, hover: new THREE.Color('#ffe9b8'), rec: new THREE.Color('#ffd6de'),
};
const TMP = new THREE.Color(), TMP2 = new THREE.Color(), TMPV = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
// where a seated person's eyes are, relative to the seat origin (seat faces -z, backrest at +z)
const SIT_TILT = 0.085; // how far a seated viewer's gaze sits below the screen center (radians)
const EYE = { std: new THREE.Vector3(0, EYE_H, 0.12), vip: new THREE.Vector3(0, EYE_H - 0.06, 0.2) };
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = t => 1 - Math.pow(1 - t, 3);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const isMobile = matchMedia('(pointer: coarse)').matches || innerWidth < 760;

export function webglOK() {
  try { const c = document.createElement('canvas'); return !!(window.WebGL2RenderingContext && c.getContext('webgl2')); } catch (e) { return false; }
}

// brand mark: lens ring + projector beam (same as the SVG logo in the header)
export function drawMark(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s / 32, s / 32);
  c.lineWidth = 2.4; c.strokeStyle = '#ffc94d'; c.beginPath(); c.arc(16, 16, 14.2, 0, Math.PI * 2); c.stroke();
  const g = c.createLinearGradient(8, 16, 26, 16); g.addColorStop(0, '#ff3d5a'); g.addColorStop(1, '#ffc94d');
  c.fillStyle = g; c.beginPath(); c.moveTo(9, 16); c.lineTo(24.5, 9.2); c.quadraticCurveTo(26.6, 16, 24.5, 22.8); c.closePath(); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(9.2, 16, 2.7, 0, Math.PI * 2); c.fill();
  c.restore();
}

// ---------- geometry helpers ----------
function part(geo, x, y, z, rx = 0, sx = 1) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const m = new THREE.Matrix4().makeRotationX(rx);
  if (sx !== 1) m.premultiply(new THREE.Matrix4().makeScale(sx, 1, 1));
  m.setPosition(x, y, z);
  g.applyMatrix4(m);
  return g;
}
const RB = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 2, r);
const BX = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const paint = (g, c) => { const n = g.attributes.position.count; const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c[0]; a[i * 3 + 1] = c[1]; a[i * 3 + 2] = c[2]; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };

function chairGeos(type) {
  if (type === 'vip') {
    return {
      up: mergeGeometries([
        part(RB(0.62, 0.2, 0.64, 0.08), 0, 0.44, -0.04),           // seat cushion
        part(RB(0.64, 0.94, 0.2, 0.09), 0, 0.96, 0.34, 0.24),       // reclined back
        part(RB(0.5, 0.2, 0.14, 0.06), 0, 1.38, 0.47, 0.24),        // headrest pillow
        part(RB(0.58, 0.14, 0.28, 0.05), 0, 0.3, -0.44),            // leg rest
      ]),
      frame: mergeGeometries([
        part(RB(0.15, 0.36, 0.8, 0.06), 0.395, 0.5, 0.0), part(RB(0.15, 0.36, 0.8, 0.06), -0.395, 0.5, 0.0),
        part(BX(0.66, 0.3, 0.56), 0, 0.17, 0.02),
      ]),
      pipe: mergeGeometries([part(BX(0.56, 0.012, 0.012), 0, 1.17, 0.47, 0.24), part(BX(0.56, 0.012, 0.012), 0, 0.555, -0.36)]),
      logo: { y: 0.92, z: 0.43, rx: 0.24, size: 0.18 },
    };
  }
  return {
    up: mergeGeometries([
      part(RB(0.5, 0.12, 0.5, 0.05), 0, 0.46, -0.03),             // seat cushion
      part(RB(0.52, 0.74, 0.12, 0.06), 0, 0.88, 0.23, 0.15),      // high backrest
    ]),
    frame: mergeGeometries([
      part(RB(0.06, 0.62, 0.52, 0.025), 0.29, 0.31, 0.02), part(RB(0.06, 0.62, 0.52, 0.025), -0.29, 0.31, 0.02), // side panels
      part(RB(0.09, 0.05, 0.5, 0.02), 0.29, 0.645, -0.02), part(RB(0.09, 0.05, 0.5, 0.02), -0.29, 0.645, -0.02), // armrests
      part(BX(0.46, 0.3, 0.05), 0, 0.22, 0.17),
    ]),
    pipe: null, logo: null,
  };
}

// a seated audience member: shoulders, neck, head with hair. Bodies and heads are separate meshes so they can be colored apart.
function personGeos() {
  const torso = part(new THREE.CapsuleGeometry(0.155, 0.2, 4, 12), 0, 0.78, 0.13, 0.08, 1.3);
  const arms = mergeGeometries([part(new THREE.CapsuleGeometry(0.055, 0.26, 3, 8), 0.235, 0.74, 0.08, 0.5), part(new THREE.CapsuleGeometry(0.055, 0.26, 3, 8), -0.235, 0.74, 0.08, 0.5)]);
  const neck = part(new THREE.CylinderGeometry(0.045, 0.05, 0.1, 8), 0, 1.0, 0.13);
  const body = mergeGeometries([paint(torso, [1, 1, 1]), paint(arms, [0.9, 0.9, 0.9]), paint(neck, [0.78, 0.6, 0.5])]);
  const skull = new THREE.SphereGeometry(0.095, 16, 12); skull.scale(0.92, 1.1, 1.02);
  const hair = new THREE.SphereGeometry(0.1, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.56); hair.scale(0.95, 1.08, 1.06);
  const head = mergeGeometries([paint(part(skull, 0, 1.11, 0.12), [0.82, 0.64, 0.54]), paint(part(hair, 0, 1.125, 0.13), [0.16, 0.12, 0.1])]);
  return { body, head };
}

// instance glow injection: per-instance emissive = instanceColor * instanceGlow
function glowMaterial(mat) {
  mat.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float instanceGlow;\nvarying float vGlow;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = instanceGlow;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * vGlow;');
  };
  return mat;
}

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

// =====================================================================
export class Hall3D {
  constructor(container, opts) {
    this.el = container;
    this.L = opts.layout;
    this.o = opts;
    this.selected = new Set();
    this.hover = null;
    this.current = null;
    this.mode = 'loading';
    this.t0 = performance.now();
    this.lastInput = performance.now();
    this.inView = true;
    this.dragging = false;
    this.labels = [];
  }

  async init() {
    const L = this.L;
    RectAreaLightUniformsLib.init();
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    r.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.0;
    this.el.prepend(r.domElement);
    r.domElement.setAttribute('aria-label', '3D hall');

    const scene = this.scene = new THREE.Scene();
    scene.background = new THREE.Color('#050406');
    scene.fog = new THREE.Fog('#050406', 45, 110);
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.05, 220);

    // ---------- assets ----------
    const screenImg = await loadImg(this.o.screenImage);
    this.screenTex = new THREE.Texture(screenImg); this.screenTex.colorSpace = THREE.SRGBColorSpace; this.screenTex.needsUpdate = true;
    this.screenTex.anisotropy = 8;
    const imgAspect = screenImg.width / screenImg.height;
    this.texBase = imgAspect > L.screenAspect ? { rx: L.screenAspect / imgAspect, ry: 1 } : { rx: 1, ry: imgAspect / L.screenAspect };
    const avg = (() => { const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d'); g.drawImage(screenImg, 0, 0, 8, 8); const d = g.getImageData(0, 0, 8, 8).data; let R = 0, G = 0, B = 0; for (let i = 0; i < d.length; i += 4) { R += d[i]; G += d[i + 1]; B += d[i + 2]; } const n = d.length / 4; return new THREE.Color(`rgb(${Math.round(R / n)},${Math.round(G / n)},${Math.round(B / n)})`); })();
    const screenLightCol = avg.clone().lerp(new THREE.Color('#ffffff'), 0.45);

    const carpet = canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#1b1215'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,220,200' : '0,0,0'},${Math.random() * 0.05})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      g.globalAlpha = 0.07;
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) drawMark(g, x * 128 + (y % 2) * 64 + 40, y * 128 + 40, 48);
    });
    carpet.wrapS = carpet.wrapT = THREE.RepeatWrapping;
    const markTex = canvasTex(256, 256, (c2, w) => drawMark(c2, 8, 8, w - 16));

    // ---------- materials ----------
    const M = this.M = {
      floor: new THREE.MeshStandardMaterial({ map: carpet, roughness: 1 }),
      wall: new THREE.MeshStandardMaterial({ color: '#17121a', roughness: 0.95 }),
      slat: new THREE.MeshStandardMaterial({ color: '#241b22', roughness: 0.85 }),
      dark: new THREE.MeshStandardMaterial({ color: '#0a080b', roughness: 1 }),
      riser: new THREE.MeshStandardMaterial({ color: '#140f13', roughness: 0.9 }),
      led: new THREE.MeshBasicMaterial({ color: ACCENT.clone().multiplyScalar(2.6) }),
      ledWarm: new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb46b').multiplyScalar(2.6) }),
      ledWhite: new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffffff').multiplyScalar(2.2) }),
      concrete: new THREE.MeshStandardMaterial({ color: '#6f6a6c', roughness: 0.9 }),
      frame: new THREE.MeshStandardMaterial({ color: '#141114', roughness: 0.55, metalness: 0.25 }),
      leather: new THREE.MeshStandardMaterial({ color: '#16131a', roughness: 0.38, metalness: 0.05 }),
      velvet: new THREE.MeshStandardMaterial({ color: '#5c0d1b', roughness: 0.82 }),
    };

    // ---------- room ----------
    const g = this.room = new THREE.Group(); scene.add(g);
    const W = L.hallW, hw = L.halfW, D = L.backZ, H = L.ceilY;
    const mesh = (geo, mat, x, y, z, parent = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };

    // main floor
    const floorTex = carpet.clone(); floorTex.repeat.set(W / 2.2, (D + 1) / 2.2); floorTex.needsUpdate = true;
    const floorMat = M.floor.clone(); floorMat.map = floorTex;
    const fl = mesh(new THREE.PlaneGeometry(W, D + 1), floorMat, 0, 0, (D + 1) / 2 - 1); fl.rotation.x = -Math.PI / 2;

    // stepped platforms (front edge follows the row curve)
    const c = L.curveC;
    const platformGeo = (front, back, h) => {
      const geo = new THREE.BoxGeometry(W, h, back - front, 48, 1, 1);
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i); if (p.getZ(i) < 0) p.setZ(i, p.getZ(i) - c * Math.min(x * x, (L.maxW / 2 + 0.6) ** 2)); }
      geo.computeVertexNormals();
      geo.translate(0, h / 2, (front + back) / 2);
      return geo;
    };
    const stepLights = [];
    const addPlatform = (front, h) => {
      const tex = carpet.clone(); tex.repeat.set(W / 2.2, (D - front) / 2.2); tex.needsUpdate = true;
      const mat = M.floor.clone(); mat.map = tex;
      g.add(new THREE.Mesh(platformGeo(front, D, h), [M.riser, M.riser, mat, M.riser, M.riser, M.riser]));
      for (const side of [-1, 1]) {
        const ax = side * (L.maxW / 2 + L.aisle / 2 + 0.1);
        stepLights.push([ax, h - 0.06, front - c * Math.min(ax * ax, (L.maxW / 2 + 0.6) ** 2) - 0.005]);
      }
    };
    L.rows.forEach((row, i) => { if (i > 0) addPlatform(row.z - row.depth / 2, row.y); });
    { const last = L.rows[L.rows.length - 1]; addPlatform(last.z + last.depth / 2, L.topY); }
    const sl = new THREE.InstancedMesh(BX(0.5, 0.025, 0.02), M.ledWarm, stepLights.length);
    stepLights.forEach((p, i) => sl.setMatrixAt(i, new THREE.Matrix4().setPosition(...p)));
    g.add(sl);

    // walls (grouped so they can hide in the cut-away view)
    this.walls = {};
    const sideWall = side => {
      const wg = new THREE.Group(); g.add(wg);
      const x = side * hw;
      const wl = mesh(new THREE.PlaneGeometry(D + 1, H), M.wall, x, H / 2, (D + 1) / 2 - 1, wg); wl.rotation.y = -side * Math.PI / 2;
      const n = Math.floor((D - 0.5) / 0.55);
      const slats = new THREE.InstancedMesh(BX(0.06, H - 0.6, 0.22), M.slat, n);
      for (let i = 0; i < n; i++) slats.setMatrixAt(i, new THREE.Matrix4().setPosition(x - side * 0.04, H / 2 + 0.1, 0.4 + i * 0.55));
      wg.add(slats);
      // LED stripe following the seating rake
      const z0 = L.firstZ - 1, z1 = D - 0.2, y0 = 1.05, y1 = L.topY + 1.05;
      const len = Math.hypot(z1 - z0, y1 - y0);
      const st = mesh(BX(0.03, 0.03, len), M.led, x - side * 0.08, (y0 + y1) / 2, (z0 + z1) / 2, wg);
      st.rotation.x = -Math.atan2(y1 - y0, z1 - z0);
      mesh(BX(0.03, 0.03, z0 + 0.5), M.led, x - side * 0.08, y0, (z0 - 0.5) / 2, wg);
      // warm wall sconces
      const sc = new THREE.InstancedMesh(BX(0.05, 0.5, 0.12), M.ledWarm, 4);
      for (let i = 0; i < 4; i++) { const zz = L.firstZ + i * (D - L.firstZ) / 4; const yy = y0 + (y1 - y0) * ((zz - z0) / (z1 - z0)) + 1.6; sc.setMatrixAt(i, new THREE.Matrix4().setPosition(x - side * 0.08, yy, zz)); }
      wg.add(sc);
      const exit = canvasTex(256, 96, (c2, w, h) => { c2.fillStyle = '#0c7a3d'; c2.fillRect(0, 0, w, h); c2.fillStyle = '#fff'; c2.font = 'bold 40px Inter, sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.font = `bold ${(this.o.exitText || 'EXIT').length > 6 ? 30 : 40}px Inter, "Noto Sans Georgian", sans-serif`; c2.fillText((this.o.exitText || 'EXIT') + ' ⟶', w / 2, h / 2 + 2); });
      const ex = mesh(new THREE.PlaneGeometry(0.6, 0.22), new THREE.MeshBasicMaterial({ map: exit, color: new THREE.Color(1.5, 1.5, 1.5) }), x - side * 0.09, 2.6, 1.4, wg); ex.rotation.y = -side * Math.PI / 2;
      return wg;
    };
    this.walls.left = sideWall(-1); this.walls.right = sideWall(1);

    // front wall + stage + screen + velvet curtains
    const front = this.walls.front = new THREE.Group(); g.add(front);
    mesh(new THREE.PlaneGeometry(W, H), M.dark, 0, H / 2, -0.6, front);
    mesh(BX(W, 0.5, 1.4), M.riser, 0, 0.25, 0.2, front);
    mesh(BX(W - 0.2, 0.025, 0.025), M.led, 0, 0.5, 0.91, front);
    const curveDepth = L.tpl.kind === 'IMAX' ? 0.9 : L.screenW * 0.012;
    const sg = new THREE.PlaneGeometry(L.screenW, L.screenH, 40, 1);
    { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (L.screenW / 2); p.setZ(i, curveDepth * u * u); } sg.computeVertexNormals(); }
    this.screenMat = new THREE.MeshBasicMaterial({ map: this.screenTex, color: new THREE.Color(1.0, 1.0, 1.0) });
    this.screen = mesh(sg, this.screenMat, 0, L.screenY + L.screenH / 2, 0, front);
    this.screen.position.z = -0.35;
    const fw = 0.25;
    mesh(BX(L.screenW + fw * 2, fw, 0.1), M.dark, 0, L.screenY + L.screenH + fw / 2, -0.35, front);
    mesh(BX(L.screenW + fw * 2, fw, 0.1), M.dark, 0, L.screenY - fw / 2, -0.35, front);
    this.setScreenUV(0);
    // drapes from the screen edge to the side walls (folds by vertex displacement)
    const drapeW = hw - L.screenW / 2 - 0.15;
    if (drapeW > 0.5 && !L.tpl.sideScreens) {
      for (const side of [-1, 1]) {
        const dg = new THREE.PlaneGeometry(drapeW, H - 0.1, Math.max(24, Math.round(drapeW * 18)), 1);
        const p = dg.attributes.position;
        for (let i = 0; i < p.count; i++) { const xx = p.getX(i); p.setZ(i, Math.sin(xx * 9.5) * 0.09 + Math.sin(xx * 23) * 0.025); }
        dg.computeVertexNormals();
        mesh(dg, M.velvet, side * (L.screenW / 2 + 0.15 + drapeW / 2), (H - 0.1) / 2, -0.4, front);
      }
      // valance over the screen
      const vg = new THREE.PlaneGeometry(W, Math.max(0.3, H - (L.screenY + L.screenH + fw) - 0.05), 120, 1);
      { const p = vg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 7) * 0.06); vg.computeVertexNormals(); }
      const vh = vg.parameters.height;
      mesh(vg, M.velvet, 0, H - vh / 2, -0.3, front);
    }

    // ScreenX side panels
    if (L.tpl.sideScreens) {
      for (const side of [-1, 1]) {
        const tex = this.screenTex.clone(); tex.needsUpdate = true; tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.repeat.set(this.texBase.rx * 0.22, this.texBase.ry); tex.offset.set(side < 0 ? (1 - this.texBase.rx) / 2 : 1 - (1 - this.texBase.rx) / 2 - this.texBase.rx * 0.22, (1 - this.texBase.ry) / 2);
        const fade = canvasTex(256, 4, (c2, w) => { const gr = c2.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c2.fillStyle = gr; c2.fillRect(0, 0, w, 4); });
        fade.colorSpace = THREE.NoColorSpace;
        const len = Math.min(L.firstZ + 5, D - 2);
        const pm = new THREE.Mesh(new THREE.PlaneGeometry(len, L.screenH * 1.05), new THREE.MeshBasicMaterial({ map: tex, alphaMap: fade, transparent: true, opacity: 0.75, depthWrite: false, color: new THREE.Color(0.85, 0.85, 0.85) }));
        pm.position.set(side * (hw - 0.12), L.screenY + L.screenH / 2 + 0.4, len / 2 - 0.3);
        pm.rotation.y = -side * Math.PI / 2;
        if (side > 0) { pm.scale.x = -1; }
        (side < 0 ? this.walls.left : this.walls.right).add(pm);
      }
    }

    // ceiling: dark panel, warm downlights, acoustic clouds and a twinkling fibre-optic star field
    const ceil = this.walls.ceil = new THREE.Group(); g.add(ceil);
    const cm = mesh(new THREE.PlaneGeometry(W, D + 1), M.dark, 0, H, (D + 1) / 2 - 1, ceil); cm.rotation.x = Math.PI / 2;
    const dl = [];
    for (let z = 2; z < D - 0.5; z += 2.4) for (let x = -hw + 1.5; x <= hw - 1.5; x += 2.6) dl.push([x, H - 0.01, z]);
    const dlm = new THREE.InstancedMesh(new THREE.CircleGeometry(0.06, 12), M.ledWarm, dl.length);
    dl.forEach((p, i) => dlm.setMatrixAt(i, new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(...p)));
    ceil.add(dlm);
    for (let z = 3; z < D - 2; z += 5) mesh(BX(W * 0.7, 0.12, 2.6), M.slat, 0, H - 0.5, z, ceil);
    {
      const N = isMobile ? 260 : 700, sp = new Float32Array(N * 3), ph = new Float32Array(N);
      for (let i = 0; i < N; i++) { sp[i * 3] = (Math.random() * 2 - 1) * (hw - 0.4); sp[i * 3 + 1] = H - 0.03; sp[i * 3 + 2] = 0.6 + Math.random() * (D - 1.2); ph[i] = Math.random() * 100; }
      const sgeo = new THREE.BufferGeometry(); sgeo.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sgeo.setAttribute('ph', new THREE.BufferAttribute(ph, 1));
      this.starMat = new THREE.ShaderMaterial({
        uniforms: { t: { value: 0 }, px: { value: Math.min(devicePixelRatio, 2) } },
        vertexShader: 'attribute float ph; uniform float t; uniform float px; varying float vA; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vA = 0.35 + 0.65*pow(0.5+0.5*sin(t*(0.6+fract(ph)*1.7)+ph),3.); gl_PointSize = px*(1.4+1.8*fract(ph*7.13))*clamp(14./-mv.z,0.6,3.); gl_Position = projectionMatrix*mv; }',
        fragmentShader: 'varying float vA; void main(){ float d = length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor = vec4(vec3(1.,.9,.75)*1.8, vA*(1.-d*2.)); }',
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      ceil.add(new THREE.Points(sgeo, this.starMat));
    }

    // back wall with entrance tunnel + projector window + wordmark
    const back = this.walls.back = new THREE.Group(); g.add(back);
    const tW = 2.4, tH = 2.7, tY = L.topY;
    const bwL = (W - tW) / 2;
    mesh(new THREE.PlaneGeometry(bwL, H), M.wall, -(tW / 2 + bwL / 2), H / 2, D, back).rotation.y = Math.PI;
    mesh(new THREE.PlaneGeometry(bwL, H), M.wall, (tW / 2 + bwL / 2), H / 2, D, back).rotation.y = Math.PI;
    mesh(new THREE.PlaneGeometry(tW, H - tY - tH), M.wall, 0, tY + tH + (H - tY - tH) / 2, D, back).rotation.y = Math.PI;
    mesh(new THREE.PlaneGeometry(tW, tY + 0.001), M.riser, 0, tY / 2, D, back).rotation.y = Math.PI;
    const logoTex = canvasTex(1024, 256, (c2, w, h) => {
      drawMark(c2, 40, 48, 160);
      c2.fillStyle = '#f5efe6'; c2.font = '600 132px Fraunces, "Noto Serif Georgian", Georgia, serif'; c2.textBaseline = 'middle';
      c2.fillText('LUMIÈRE', 236, h / 2 + 8);
    });
    const logoW = 3.4;
    const lg = mesh(new THREE.PlaneGeometry(logoW, logoW / 4), new THREE.MeshBasicMaterial({ map: logoTex, transparent: true, color: new THREE.Color(1.5, 1.5, 1.5) }), 0, Math.min(H - 1, tY + tH + 1.3), D - 0.02, back);
    lg.rotation.y = Math.PI;
    const proj = mesh(new THREE.PlaneGeometry(0.5, 0.3), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.8, 2.5) }), 1.9, Math.min(H - 0.5, tY + tH + 0.4), D - 0.01, back);
    proj.rotation.y = Math.PI;
    this.projPos = proj.position.clone();

    // tunnel
    const tun = this.walls.tunnel = new THREE.Group(); back.add(tun);
    const TL = 9;
    const tz = D + TL / 2;
    mesh(new THREE.PlaneGeometry(TL, tH), M.concrete, -tW / 2, tY + tH / 2, tz, tun).rotation.y = Math.PI / 2;
    mesh(new THREE.PlaneGeometry(TL, tH), M.concrete, tW / 2, tY + tH / 2, tz, tun).rotation.y = -Math.PI / 2;
    const tc = mesh(new THREE.PlaneGeometry(tW, TL), M.dark, 0, tY + tH, tz, tun); tc.rotation.x = Math.PI / 2;
    const tf = mesh(new THREE.PlaneGeometry(tW, TL), M.riser, 0, tY + 0.002, tz, tun); tf.rotation.x = -Math.PI / 2;
    mesh(new THREE.PlaneGeometry(tW, tH), M.dark, 0, tY + tH / 2, D + TL, tun);
    for (const s of [-1, 1]) {
      mesh(BX(0.02, 0.06, TL), M.led, s * (tW / 2 - 0.02), tY + 1.0, tz, tun);
      mesh(BX(0.06, 0.03, TL), M.ledWhite, s * (tW / 2 - 0.2), tY + tH - 0.02, tz, tun);
    }
    const signTex = canvasTex(1024, 192, (c2, w, h) => {
      c2.fillStyle = '#100c10'; c2.fillRect(0, 0, w, h);
      drawMark(c2, 34, 34, 124);
      c2.fillStyle = '#fff'; c2.font = '700 78px Inter, "Noto Sans Georgian", sans-serif'; c2.textBaseline = 'middle';
      c2.fillText(this.o.signText, 186, h / 2 + 4);
      const gr = c2.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff3d5a'); gr.addColorStop(1, '#ffc94d');
      c2.fillStyle = gr; c2.fillRect(w - 22, 0, 22, h);
    });
    mesh(new THREE.PlaneGeometry(2.2, 0.41), new THREE.MeshBasicMaterial({ map: signTex, color: new THREE.Color(1.25, 1.25, 1.25) }), 0, tY + tH - 0.32, D + 0.35, tun);

    // ---------- lights ----------
    scene.add(this.hemi = new THREE.HemisphereLight('#b8a3b0', '#1a1012', 0.55));
    const ra = this.screenLight = new THREE.RectAreaLight(screenLightCol, 3.2, L.screenW, L.screenH);
    ra.position.set(0, L.screenY + L.screenH / 2, 0.1); ra.lookAt(0, L.screenY + L.screenH / 2, 10); scene.add(ra);
    this.spots = [];
    const nSpots = isMobile ? 2 : 4;
    for (let i = 0; i < nSpots; i++) {
      const z = L.firstZ + (i + 0.5) * (D - L.firstZ) / nSpots;
      const p = new THREE.PointLight('#ffcf9e', 6, 9, 1.6); p.position.set(0, H - 0.6, z); scene.add(p); this.spots.push(p);
    }
    for (const s of [-1, 1]) { const p = new THREE.PointLight('#ff4d6a', 4, 7, 1.5); p.position.set(s * (hw - 0.6), 1.6, L.firstZ + 1); scene.add(p); this.spots.push(p); }
    const tl = new THREE.PointLight('#ffffff', 3, 6, 1.5); tl.position.set(0, tY + tH - 0.3, D + 4); tun.add(tl);

    // ---------- projector beam + dust ----------
    {
      const sTop = L.screenY + L.screenH, sBot = L.screenY, hw2 = L.screenW / 2;
      const p0 = this.projPos;
      const pos = new Float32Array([
        p0.x, p0.y, p0.z, -hw2, sBot, -0.3, hw2, sBot, -0.3,
        p0.x, p0.y, p0.z, hw2, sBot, -0.3, hw2, sTop, -0.3,
        p0.x, p0.y, p0.z, hw2, sTop, -0.3, -hw2, sTop, -0.3,
        p0.x, p0.y, p0.z, -hw2, sTop, -0.3, -hw2, sBot, -0.3,
      ]);
      const al = new Float32Array([1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0]);
      const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); bg.setAttribute('a', new THREE.BufferAttribute(al, 1));
      this.beamMat = new THREE.ShaderMaterial({
        uniforms: { op: { value: 0.02 }, col: { value: screenLightCol.clone() } },
        vertexShader: 'attribute float a; varying float vA; void main(){ vA=a; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'uniform float op; uniform vec3 col; varying float vA; void main(){ gl_FragColor=vec4(col, op*(0.2+0.8*vA*vA)); }',
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      });
      g.add(new THREE.Mesh(bg, this.beamMat));
      const N = isMobile ? 350 : 900;
      const dp = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        const u = Math.random() * 0.92 + 0.04, tx = (Math.random() - 0.5) * 2 * hw2, ty = sBot + Math.random() * (sTop - sBot);
        dp[i * 3] = p0.x + (tx - p0.x) * u; dp[i * 3 + 1] = p0.y + (ty - p0.y) * u; dp[i * 3 + 2] = p0.z + (-0.3 - p0.z) * u;
      }
      const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
      this.dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.012, color: screenLightCol.clone().multiplyScalar(1.4), transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending }));
      g.add(this.dust);
    }

    // ---------- seats ----------
    this.buildSeats(markTex);

    // ---------- post ----------
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: isMobile ? 2 : 4 });
    this.composer = new EffectComposer(r, rt);
    this.composer.addPass(new RenderPass(scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.5, 0.9);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    this.resize();
    new ResizeObserver(() => this.resize()).observe(this.el);
    new IntersectionObserver(([e]) => { this.inView = e.isIntersecting; }).observe(this.el);
    this.bindInput();

    // camera rig
    this.ovGoal = this.mapGoal();
    this.ov = { ...this.ovGoal, target: this.ovGoal.target.clone() };
    this.baseTheta = 0;
    this.ovLimits = { rMin: this.ovGoal.radius * 0.55, rMax: this.ovGoal.radius * 1.6 };
    this.look = { yaw: 0, pitch: 0, gy: 0, gp: 0 };
    // compile every shader now (while the loader is still showing) so the intro never stutters
    try {
      this.camera.position.set(0, L.topY + 4, L.backZ + 2); this.camera.lookAt(0, L.screenY, 0);
      this.labels.forEach(l => (l.visible = true)); this.decals.visible = true;
      if (r.compileAsync) await r.compileAsync(scene, this.camera); else r.compile(scene, this.camera);
      this.composer.render();
    } catch (e) { /* older browsers: compile lazily */ }
    // adaptive quality: weak phones/laptops drop resolution a little instead of stuttering
    this.maxPR = Math.min(devicePixelRatio, isMobile ? 1.5 : 2);
    this.pr = this.maxPR; this.ft = 16.7; this.qT = performance.now() + 2500; this.qLock = 0;
    this.renderer.setAnimationLoop(() => this.tick());
  }
  setQuality(pr) {
    this.pr = pr;
    this.renderer.setPixelRatio(pr); this.composer.setPixelRatio(pr); this.resize();
  }
  adaptQuality(now) {
    const dt = now - (this.lastT || now); this.lastT = now;
    if (dt > 0 && dt < 250) this.ft = this.ft * 0.94 + dt * 0.06;
    if (now < this.qT) return;
    this.qT = now + 1500;
    const fps = 1000 / this.ft;
    if (fps < 42 && this.pr > 0.65) { this.setQuality(Math.max(0.65, +(this.pr - 0.25).toFixed(2))); this.qLock = now + 20000; this.qT = now + 2500; }
    else if (fps > 57 && this.pr < this.maxPR && now > this.qLock) this.setQuality(Math.min(this.maxPR, +(this.pr + 0.25).toFixed(2)));
  }

  buildSeats(markTex) {
    const L = this.L, scene = this.scene;
    this.seatMeshes = {};
    const groups = { std: L.seats.filter(s => s.type === 'std'), vip: L.seats.filter(s => s.type === 'vip') };
    const dummy = new THREE.Object3D();
    const pick = this.pick = new THREE.InstancedMesh(BX(1, 1, 1), new THREE.MeshBasicMaterial({ visible: false }), L.seats.length);
    L.seats.forEach(s => {
      const sp = s.type === 'vip' ? [0.9, 1.3, 1.1] : [0.58, 1.2, 0.75];
      dummy.position.set(s.x, s.y + 0.62, s.z + 0.02); dummy.rotation.set(0, s.yaw, 0); dummy.scale.set(...sp); dummy.updateMatrix();
      pick.setMatrixAt(s.idx, dummy.matrix);
    });
    pick.computeBoundingSphere();
    scene.add(pick);

    for (const type of ['std', 'vip']) {
      const list = groups[type];
      if (!list.length) continue;
      const geos = chairGeos(type);
      const up = geos.up; up.setAttribute('instanceGlow', new THREE.InstancedBufferAttribute(new Float32Array(list.length), 1));
      const upMat = glowMaterial(type === 'vip' ? new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.05 }) : new THREE.MeshStandardMaterial({ roughness: 0.88 }));
      const upM = new THREE.InstancedMesh(up, upMat, list.length);
      const frM = new THREE.InstancedMesh(geos.frame, type === 'vip' ? this.M.leather : this.M.frame, list.length);
      const pipeM = geos.pipe ? new THREE.InstancedMesh(geos.pipe, new THREE.MeshBasicMaterial({ color: GOLD.clone().multiplyScalar(0.85) }), list.length) : null;
      let logoM = null;
      if (geos.logo) logoM = new THREE.InstancedMesh(new THREE.PlaneGeometry(geos.logo.size, geos.logo.size), new THREE.MeshBasicMaterial({ map: markTex, transparent: true, color: new THREE.Color(1.2, 1.2, 1.2), depthWrite: false }), list.length);
      list.forEach((s, i) => {
        dummy.position.set(s.x, s.y, s.z); dummy.rotation.set(0, s.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        upM.setMatrixAt(i, dummy.matrix); frM.setMatrixAt(i, dummy.matrix); if (pipeM) pipeM.setMatrixAt(i, dummy.matrix);
        if (logoM) {
          const m = new THREE.Matrix4().makeRotationX(geos.logo.rx).setPosition(0, geos.logo.y, geos.logo.z + 0.004);
          logoM.setMatrixAt(i, dummy.matrix.clone().multiply(m));
        }
        upM.setColorAt(i, type === 'vip' ? COL.vipFree : COL.stdFree);
        s._mi = i;
      });
      upM.instanceColor.needsUpdate = true;
      [upM, frM, pipeM, logoM].forEach(m => m && scene.add(m));
      this.seatMeshes[type] = { up: upM, glow: up.attributes.instanceGlow, list };
    }

    // the audience on sold seats
    this.buildPeople();

    // glowing zone patches under the seats (the "arena map" look)
    const dgeo = new THREE.PlaneGeometry(1, 1); dgeo.rotateX(-Math.PI / 2);
    this.decalMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0, 0, 0) });
    const dm = this.decals = new THREE.InstancedMesh(dgeo, this.decalMat, L.seats.length);
    L.seats.forEach(s => {
      const row = L.rows[s.row - 1];
      dummy.position.set(s.x, s.y + 0.015, s.z - 0.04); dummy.rotation.set(0, s.yaw, 0); dummy.scale.set(row.seatW * 1.01, 1, row.depth * 0.94); dummy.updateMatrix();
      dm.setMatrixAt(s.idx, dummy.matrix); dm.setColorAt(s.idx, new THREE.Color(0, 0, 0));
    });
    dm.renderOrder = 2;
    scene.add(dm);
    this.zoneCol = {};
    for (const z of L.zones || []) this.zoneCol[z.id] = new THREE.Color(z.color);
    this.tint = true; this.focusZone = null; this.hoverZone = null;
    this.rec = new Set(); this.recSeats = []; this.group = new Set();
    this.refreshAll();

    // row number sprites at both aisles
    L.rows.forEach(row => {
      const tex = canvasTex(128, 128, (c, w, h) => { c.fillStyle = 'rgba(16,12,16,.85)'; c.beginPath(); c.arc(64, 64, 54, 0, 7); c.fill(); c.lineWidth = 6; c.strokeStyle = '#ff3d5a'; c.stroke(); c.fillStyle = '#fff'; c.font = '700 58px Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(row.label, 64, 68); });
      for (const side of [-1, 1]) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
        const x = side * (row.n * row.seatW / 2 + 0.45);
        sp.position.set(x, row.y + 0.95, row.z - this.L.curveC * x * x + 0.1);
        sp.scale.setScalar(0.4);
        this.scene.add(sp); this.labels.push(sp);
      }
    });
  }

  buildPeople() {
    if (this.people) { this.people.forEach(m => { this.scene.remove(m); m.geometry.dispose(); }); }
    this.people = [];
    const sold = this.L.seats.filter(s => s.sold);
    if (!sold.length) return;
    const { body, head } = personGeos();
    const bm = new THREE.InstancedMesh(body, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), sold.length);
    const hm = new THREE.InstancedMesh(head, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }), sold.length);
    const rnd = (i => () => { i = (i * 16807) % 2147483647; return i / 2147483647; })(sold.length * 97 + 13);
    const clothes = ['#2b2b33', '#3a2f2b', '#24303a', '#4a2430', '#2e3329', '#40404a', '#1f1f24', '#4a3a2e', '#5a5560', '#233046'].map(c => new THREE.Color(c));
    const skin = ['#ffffff', '#f0e0d8', '#e0c8b8', '#c9a48e', '#a8806a'].map(c => new THREE.Color(c));
    const dummy = new THREE.Object3D();
    sold.forEach((s, i) => {
      const sc = 0.93 + rnd() * 0.12;
      dummy.position.set(s.x, s.y + (s.type === 'vip' ? -0.04 : 0), s.z + (s.type === 'vip' ? 0.1 : 0));
      dummy.rotation.set(s.type === 'vip' ? -0.12 : 0, s.yaw + (rnd() - 0.5) * 0.22, (rnd() - 0.5) * 0.06); dummy.scale.set(sc, sc, sc); dummy.updateMatrix();
      bm.setMatrixAt(i, dummy.matrix); bm.setColorAt(i, clothes[Math.floor(rnd() * clothes.length)]);
      hm.setMatrixAt(i, dummy.matrix); hm.setColorAt(i, skin[Math.floor(rnd() * skin.length)]);
    });
    [bm, hm].forEach(m => { this.scene.add(m); this.people.push(m); });
  }

  setScreenUV(t) {
    const b = this.texBase, z = 1 - 0.035 * (0.5 + 0.5 * Math.sin(t * 0.12));
    const rx = b.rx * z, ry = b.ry * z;
    this.screenTex.repeat.set(rx, ry);
    this.screenTex.offset.set((1 - rx) / 2 + Math.sin(t * 0.07) * (b.rx - rx) * 0.4, (1 - ry) / 2);
  }

  // ---------- seat visual state ----------
  refreshSeat(s) {
    const m = this.seatMeshes[s.type]; if (!m) return;
    const zc = this.zoneCol && this.zoneCol[s.zone];
    const dim = this.tint && this.focusZone && s.zone !== this.focusZone;
    const c = TMP;
    let glow = 0;
    if (this.selected.has(s.id)) { c.copy(COL.sel); glow = this.group.has(s.id) ? 1.1 : 0.8; }
    else if (s.sold) { c.copy(s.type === 'vip' ? COL.vipSold : COL.stdSold); if (dim) c.multiplyScalar(0.8); }
    else if (this.group.has(s.id)) { c.copy(COL.sel); glow = 0.6; }
    else if (s === this.hover) { c.copy(COL.hover); glow = 0.45; }
    else if (this.rec.has(s.id)) { c.copy(COL.rec); glow = 0.4; }
    else if (this.tint && zc) c.copy(zc).multiplyScalar(dim ? 0.34 : 0.75);
    else c.copy(s.type === 'vip' ? COL.vipFree : COL.stdFree);
    m.up.setColorAt(s._mi, c); m.up.instanceColor.needsUpdate = true;
    m.glow.setX(s._mi, glow); m.glow.needsUpdate = true;
    this.refreshDecal(s);
  }
  refreshDecal(s) {
    if (!this.decals) return;
    const zc = this.zoneCol[s.zone];
    let k = 0.22;
    if (this.focusZone) k = s.zone === this.focusZone ? 0.4 : 0.08;
    if (this.hoverZone === s.zone) k = 0.6;
    if (s.sold) k *= 0.35;
    if (this.selected.has(s.id) || this.group.has(s.id)) { TMP2.copy(COL.sel).multiplyScalar(0.7); }
    else if (zc) TMP2.copy(zc).multiplyScalar(k); else TMP2.setRGB(0, 0, 0);
    this.decals.setColorAt(s.idx, TMP2); this.decals.instanceColor.needsUpdate = true;
  }
  refreshAll() { this.L.seats.forEach(s => this.refreshSeat(s)); }
  setTint(on) { if (this.tint === on) return; this.tint = on; this.refreshAll(); }
  setFocusZone(id) { this.focusZone = id; this.refreshAll(); }
  setHoverZone(id) { if (this.hoverZone === id) return; this.hoverZone = id; this.L.seats.forEach(s => this.refreshDecal(s)); }
  setRecommended(seats) { const old = this.recSeats; this.recSeats = seats; this.rec = new Set(seats.map(s => s.id)); old.forEach(s => this.refreshSeat(s)); seats.forEach(s => this.refreshSeat(s)); }
  setGroup(seats) { const old = [...this.group].map(id => this.L.seats.find(s => s.id === id)); this.group = new Set(seats.map(s => s.id)); old.forEach(s => s && this.refreshSeat(s)); seats.forEach(s => this.refreshSeat(s)); }
  setSelected(ids) { const prev = new Set(this.selected); this.selected = new Set(ids); for (const s of this.L.seats) if (prev.has(s.id) !== this.selected.has(s.id)) this.refreshSeat(s); }
  setHover(s) {
    if (s === this.hover) return; const p = this.hover; this.hover = s; if (p) this.refreshSeat(p); if (s) this.refreshSeat(s);
    this.setHoverZone(s && this.tint ? s.zone : null);
  }
  project(x, y, z) {
    const p = TMPV.set(x, y, z).project(this.camera);
    return { x: (p.x * 0.5 + 0.5) * this.el.clientWidth, y: (-p.y * 0.5 + 0.5) * this.el.clientHeight, vis: p.z < 1 && Math.abs(p.x) < 1.05 && Math.abs(p.y) < 1.05 };
  }

  // ---------- camera ----------
  // height of the stepped floor (risers) under a point — the camera must never go below this
  floorAt(x, z) {
    const L = this.L, c = L.curveC || 0;
    if (z < 0.5) return 0;
    let y = 0;
    for (const r of L.rows) if (z >= r.z - c * x * x - r.depth / 2 - 0.05) y = r.y;
    const last = L.rows[L.rows.length - 1];
    if (z >= last.z - c * x * x + last.depth / 2) y = L.topY;
    return y;
  }
  // keep a free-orbit camera position in the "good" space: in front of the screen wall, above heads
  safePos(p, clear = 2.1) {
    p.z = Math.max(p.z, 1.2);
    const xm = this.L.halfW + 1.5; p.x = clamp(p.x, -xm, xm);
    const need = this.floorAt(p.x, p.z) + clear;
    if (p.y < need) p.y = need;
    if (p.y > this.L.ceilY + 14) p.y = this.L.ceilY + 14;
    return p;
  }
  ovPose(o = this.ov) {
    const p = new THREE.Vector3(Math.sin(o.theta) * Math.cos(o.phi), Math.sin(o.phi), Math.cos(o.theta) * Math.cos(o.phi)).multiplyScalar(o.radius).add(o.target);
    return { pos: this.safePos(p), target: o.target.clone(), fov: 50 };
  }
  // Field of view a person would "focus" with: the whole screen fits with a little room around it,
  // like the eye naturally frames it. Close seats overflow (as in real life), far seats zoom in a bit.
  seatFov(pos) {
    const L = this.L, a = this.camera.aspect || 1.6;
    const dist = Math.max(2, Math.hypot(pos.x, pos.z + 0.35));
    const hHalf = Math.atan((L.screenW / 2) / dist);
    const vHalf = Math.atan(((L.screenH / 2) + 0.6) / dist);
    let hf = clamp(hHalf * 2 * 1.3, 1.0, 1.78);
    let vf = 2 * Math.atan(Math.tan(hf / 2) / a);
    vf = Math.max(vf, (vHalf + SIT_TILT) * 2 * 1.08);
    vf = clamp(vf, 0.62, 1.5);
    return THREE.MathUtils.radToDeg(vf);
  }
  eyePose(s, yawOff = 0, pitchOff = 0) {
    const e = (s.type === 'vip' ? EYE.vip : EYE.std).clone().applyAxisAngle(UP, s.yaw);
    const pos = new THREE.Vector3(s.x, s.y, s.z).add(e);
    const sc = new THREE.Vector3(0, this.L.screenY + this.L.screenH * 0.5, -0.2);
    const d = sc.sub(pos);
    // a seated person looks at the screen but sees the tops of the rows in front at the bottom of their view
    const baseYaw = Math.atan2(-d.x, -d.z), basePitch = Math.asin(d.y / d.length()) - SIT_TILT;
    const yaw = baseYaw + yawOff, pitch = basePitch + pitchOff;
    const dir = new THREE.Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
    return { pos, target: pos.clone().add(dir.multiplyScalar(8)), fov: this.seatFov(pos), baseYaw, basePitch };
  }
  currentPose() { const dir = new THREE.Vector3(); this.camera.getWorldDirection(dir); return { pos: this.camera.position.clone(), target: this.camera.position.clone().add(dir.multiplyScalar(8)), fov: this.camera.fov }; }
  applyPose(p) { this.camera.position.copy(p.pos); this.camera.lookAt(p.target); if (this.camera.fov !== p.fov) { this.camera.fov = p.fov; this.camera.updateProjectionMatrix(); } }

  // straight flight with an optional upward arc (map/zone moves)
  flyTo(to, dur, arc, done) {
    const from = this.currentPose();
    this.tween = { from, to, t0: performance.now(), dur, arc, done };
    this.mode = 'tween';
  }
  // flight along a curve through points (walking to a seat and sitting down)
  flyPath(points, to, dur, done, lookLead = 1.5) {
    const from = this.currentPose();
    this.tween = { from, to, pc: new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.5), t0: performance.now(), dur, arc: 0, done, lookLead };
    this.mode = 'tween';
  }

  playIntro(onProgress, quick = false) {
    const L = this.L, tY = L.topY, D = L.backZ;
    const end = this.ovPose();
    const sc = new THREE.Vector3(0, L.screenY + L.screenH * 0.5, 0);
    const P = [new THREE.Vector3(0, tY + 1.6, D + 8.2), new THREE.Vector3(0, tY + 1.62, D + 3.5), new THREE.Vector3(0, tY + 1.7, D - 0.6), new THREE.Vector3(0.4, tY + 3.2, D - 3.5), end.pos.clone().lerp(new THREE.Vector3(0, tY + 4, D - 2), 0.35), end.pos];
    const T = [new THREE.Vector3(0, tY + 1.45, D - 4), new THREE.Vector3(0, tY + 1.4, D - 6), sc.clone(), sc.clone(), end.target.clone().lerp(sc, 0.4), end.target];
    this.intro = { pc: new THREE.CatmullRomCurve3(P, false, 'centripetal'), tc: new THREE.CatmullRomCurve3(T, false, 'centripetal'), t0: performance.now(), dur: quick ? 2700 : 4800, onProgress };
    this.mode = 'intro';
    return new Promise(res => { this.intro.done = res; });
  }
  skipIntro() { if (this.mode === 'intro') { this.intro.t0 = -1e9; } }

  mapGoal() {
    const L = this.L, a = this.camera.aspect || 1.5;
    const r = Math.max(L.backZ * 1.02, L.hallW / (0.93 * a)) * 1.04 + 1;
    return { theta: 0, phi: 1.13, radius: r, target: new THREE.Vector3(0, L.topY * 0.3, L.backZ * 0.5 + 0.4) };
  }
  zoneGoal(z) {
    const a = this.camera.aspect || 1.5;
    const r = Math.max(z.d * 1.6, (z.w * 1.25) / (0.93 * a), 5) + 2.5;
    return { theta: clamp(z.cx / 12, -0.55, 0.55), phi: 0.88, radius: r, target: new THREE.Vector3(z.cx * 0.92, z.cy, z.cz - 0.3) };
  }
  orbitTo(goal, dur, arc, tag) {
    this.setGroup([]); this.current = null;
    this.ovGoal = goal; this.baseTheta = goal.theta; this.ovTag = tag;
    this.ovLimits = { rMin: goal.radius * 0.55, rMax: goal.radius * 1.6 };
    const fromSeat = this.mode === 'seat';
    // leaving a seat: stand up first, then fly out
    if (fromSeat) {
      const from = this.currentPose(), end = this.ovPose(goal);
      const stand = from.pos.clone().add(new THREE.Vector3(0, 0.6, 0.3));
      const mid = stand.clone().lerp(end.pos, 0.45); mid.y = Math.max(mid.y, stand.y + 2.2);
      this.flyPath([from.pos, stand, mid, end.pos], end, dur + 300, () => this.arrived(tag), 1.0);
    } else this.flyTo(this.ovPose(goal), dur, arc, () => this.arrived(tag));
    this.o.onMode && this.o.onMode('toOverview', tag);
  }
  arrived(tag) { this.mode = 'overview'; this.lastInput = performance.now(); this.o.onMode && this.o.onMode('overview', tag); }
  goMap() { this.orbitTo(this.mapGoal(), 1150, this.mode === 'idle' ? 3 : 1, 'map'); }
  goZone(z) { this.ovZone = z; this.orbitTo(this.zoneGoal(z), 1050, 0.5, z.id); }
  overview() { this.goMap(); }
  viewSeat(s) { this.viewGroup([s]); }
  // Walk to the seat and sit down: arc over the hall, stop standing in front of the seat, then lower into it.
  viewGroup(seats) {
    this.setGroup(seats);
    const s = seats[Math.floor((seats.length - 1) / 2)];
    this.current = s;
    const pose = this.eyePose(s);
    const from = this.currentPose();
    const fromSeat = this.mode === 'seat' || (this.mode === 'tween' && this.tween && this.tween.to.baseYaw !== undefined);
    const stand = pose.pos.clone().add(new THREE.Vector3(0, 0.62, 0.22));
    let pts, dur;
    if (fromSeat) {
      const mid = from.pos.clone().lerp(stand, 0.5); mid.y = Math.max(from.pos.y, stand.y) + 0.35;
      pts = [from.pos, mid, stand, pose.pos]; dur = 1050 + Math.min(700, from.pos.distanceTo(pose.pos) * 50);
    } else {
      const hi = from.pos.clone().lerp(stand, 0.6); hi.y = Math.max(hi.y, stand.y + 2.6, this.floorAt(hi.x, hi.z) + 3);
      const near = stand.clone().add(new THREE.Vector3(0, 0.7, 1.1));
      pts = [from.pos, hi, near, stand, pose.pos]; dur = 1950;
    }
    this.o.onMode && this.o.onMode('toSeat', s);
    this.flyPath(pts, pose, dur, () => {
      this.look = { yaw: 0, pitch: 0, gy: 0, gp: 0 };
      this.mode = 'seat'; this.sitT = performance.now(); this.lastInput = performance.now();
      this.o.onMode && this.o.onMode('seat');
    });
  }
  zoom(f) {
    if (this.mode === 'overview') this.ovGoal.radius = clamp(this.ovGoal.radius * f, this.ovLimits.rMin, this.ovLimits.rMax);
    else if (this.mode === 'seat') { this.fovMul = clamp((this.fovMul || 1) * f, 0.55, 1.25); }
  }

  // ---------- snapshot of a seat's view (for compare / thumbnails) ----------
  snapshot(s, w = 0, h = 0) {
    const saved = this.currentPose(), savedCur = this.current, tint = this.tint, dv = this.decals.visible;
    const lv = this.labels.map(l => l.visible);
    this.labels.forEach(l => (l.visible = false));
    this.decals.visible = false;
    if (tint) { this.tint = false; this.refreshAll(); }
    this.current = s;
    this.applyPose(this.eyePose(s)); this.updateWalls(); this.setCinema(1);
    this.composer.render();
    const src = this.renderer.domElement;
    let url;
    if (w) {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const sa = src.width / src.height, ta = w / h;
      let sw = src.width, sh = src.height, sx = 0, sy = 0;
      if (sa > ta) { sw = sh * ta; sx = (src.width - sw) / 2; } else { sh = sw / ta; sy = (src.height - sh) / 2; }
      c.getContext('2d').drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
      url = c.toDataURL('image/jpeg', 0.82);
    } else url = src.toDataURL('image/jpeg', 0.86);
    this.current = savedCur;
    if (tint) { this.tint = true; this.refreshAll(); }
    this.decals.visible = dv;
    this.applyPose(saved); this.updateWalls(); this.setCinema(this.cinemaK || 0);
    this.labels.forEach((l, i) => (l.visible = lv[i]));
    this.composer.render(); // put the normal frame back so the snapshot never flashes
    return url;
  }

  // ---------- input ----------
  bindInput() {
    const el = this.renderer.domElement;
    const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
    const ptrs = new Map(); let down = null, pinch0 = 0, moved = false;
    const pickAt = (cx, cy) => {
      const r = el.getBoundingClientRect();
      ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, this.camera);
      const hit = ray.intersectObject(this.pick, false)[0];
      return hit ? this.L.seats[hit.instanceId] : null;
    };
    el.addEventListener('pointerdown', e => {
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      el.setPointerCapture(e.pointerId);
      if (ptrs.size === 1) { down = { x: e.clientX, y: e.clientY }; moved = false; }
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); moved = true; }
      this.lastInput = performance.now(); this.dragging = true;
      this.el.classList.add('dragging');
    });
    el.addEventListener('pointermove', e => {
      const p = ptrs.get(e.pointerId);
      if (!p) {
        if (e.pointerType === 'mouse' && (this.mode === 'overview' || this.mode === 'seat')) {
          const s = pickAt(e.clientX, e.clientY);
          this.setHover(s && s !== this.current ? s : null);
          this.el.classList.toggle('hover-seat', !!s);
          this.o.onHover && this.o.onHover(s, e.clientX, e.clientY);
        }
        return;
      }
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY;
      if (ptrs.size === 2) {
        const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch0) this.zoom(pinch0 / d); pinch0 = d; return;
      }
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) moved = true;
      if (!moved) return;
      this.lastInput = performance.now();
      this.o.onHover && this.o.onHover(null);
      if (this.mode === 'overview') {
        const b0 = this.baseTheta || 0;
        this.ovGoal.theta = clamp(this.ovGoal.theta - dx * 0.006, Math.max(-0.95, b0 - 0.6), Math.min(0.95, b0 + 0.6));
        this.ovGoal.phi = clamp(this.ovGoal.phi + dy * 0.005, 0.62, 1.42);
      } else if (this.mode === 'seat') {
        // turning your head: natural limits, like a person in a chair
        this.look.gy = clamp(this.look.gy + dx * 0.0042, -1.3, 1.3);
        this.look.gp = clamp(this.look.gp + dy * 0.0032, -0.45, 0.5);
      }
    });
    const up = e => {
      ptrs.delete(e.pointerId);
      if (ptrs.size < 2) pinch0 = 0;
      if (ptrs.size === 0) {
        this.el.classList.remove('dragging'); this.dragging = false; this.lastInput = performance.now();
        if (!moved && down && (this.mode === 'overview' || this.mode === 'seat')) {
          const s = pickAt(e.clientX, e.clientY);
          if (s && this.o.onPick) this.o.onPick(s);
        }
        down = null;
      }
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', () => { if (!ptrs.size) { this.setHover(null); this.o.onHover && this.o.onHover(null); } });
    el.addEventListener('wheel', e => { if (this.mode !== 'overview' && this.mode !== 'seat') return; e.preventDefault(); this.zoom(e.deltaY > 0 ? 1.08 : 0.93); this.lastInput = performance.now(); }, { passive: false });
    el.addEventListener('contextmenu', e => e.preventDefault());
  }

  // ---------- per-frame ----------
  updateWalls() {
    const p = this.camera.position, L = this.L;
    const inTunnel = p.z > L.backZ - 0.05 && Math.abs(p.x) < 1.25 && p.y < L.topY + 2.7 && p.y > L.topY;
    this.walls.back.visible = p.z < L.backZ - 0.05 || inTunnel;
    this.walls.tunnel.visible = inTunnel || p.z < L.backZ;
    this.walls.ceil.visible = p.y < L.ceilY - 0.05;
    this.walls.left.visible = p.x > -L.halfW;
    this.walls.right.visible = p.x < L.halfW;
  }
  setCinema(k) { // 0 = house lights, 1 = film mode (lights down, screen pops)
    this.hemi.intensity = 0.9 - 0.7 * k;
    this.spots.forEach((s, i) => (s.intensity = (i < this.spots.length - 2 ? 9 : 4) * (1 - 0.82 * k)));
    this.screenLight.intensity = 3.2 + 1.4 * k;
    this.beamMat.uniforms.op.value = 0.012 + 0.008 * k;
    this.dust.material.opacity = 0.05 + 0.22 * k;
    this.bloom.strength = 0.5 - 0.3 * k;
  }

  tick() {
    if (!this.inView || document.hidden) return;
    const now = performance.now(), t = (now - this.t0) / 1000;
    this.adaptQuality(now);
    this.cinemaK = this.cinemaK ?? 0;
    const goalK = this.mode === 'seat' || (this.mode === 'tween' && this.tween && this.tween.to.baseYaw !== undefined && (now - this.tween.t0) / this.tween.dur > 0.55) ? 1 : 0;
    this.cinemaK += (goalK - this.cinemaK) * 0.035;
    this.setCinema(this.cinemaK);
    this.setScreenUV(t);
    this.screenLight.intensity *= 0.97 + 0.03 * Math.sin(t * 9.1) * Math.sin(t * 3.7);
    this.starMat.uniforms.t.value = t;
    this.dust.rotation.y = Math.sin(t * 0.05) * 0.003;
    this.dust.position.y = Math.sin(t * 0.3) * 0.03;
    const showLabels = this.mode === 'overview' || (this.mode === 'tween' && this.tween.to.baseYaw === undefined);
    this.labels.forEach(l => { l.material.opacity += ((showLabels ? 1 : 0) - l.material.opacity) * 0.12; l.visible = l.material.opacity > 0.02; });
    // zone patches fade with the map view
    this.decalK = this.decalK ?? 0;
    this.decalK += (((showLabels || this.mode === 'intro') && this.tint ? 1 : 0) - this.decalK) * 0.08;
    this.decalMat.color.setScalar(this.decalK);
    this.decals.visible = this.decalK > 0.01;
    this.beamMat.uniforms.op.value *= 1 - 0.85 * this.decalK;
    this.dust.material.opacity *= 1 - 0.8 * this.decalK;
    // recommended seats breathe
    if (this.recSeats.length) {
      const gl = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 4.2));
      for (const s of this.recSeats) {
        if (this.selected.has(s.id) || this.group.has(s.id) || s === this.hover) continue;
        const m = this.seatMeshes[s.type]; m.glow.setX(s._mi, gl); m.glow.needsUpdate = true;
      }
    }

    if (this.mode === 'intro') {
      const I = this.intro; const k = clamp((now - I.t0) / I.dur, 0, 1); const e = ease(k);
      this.camera.position.copy(I.pc.getPointAt(e)); this.camera.lookAt(I.tc.getPointAt(e));
      if (this.camera.fov !== 50) { this.camera.fov = 50; this.camera.updateProjectionMatrix(); }
      I.onProgress && I.onProgress(k);
      if (k >= 1) { this.mode = 'overview'; this.ov = { ...this.ovGoal, target: this.ovGoal.target.clone() }; I.done(); }
    } else if (this.mode === 'tween') {
      const T = this.tween; const k = clamp((now - T.t0) / T.dur, 0, 1); const e = ease(k);
      let pos;
      if (T.pc) pos = T.pc.getPointAt(e);
      else { pos = T.from.pos.clone().lerp(T.to.pos, e); pos.y += Math.sin(Math.PI * e) * T.arc; }
      { // never fly through the seating steps (fades out at both ends so seat-eye poses stay exact)
        const need = this.floorAt(pos.x, pos.z) + 1.8, w = smooth(0, 0.12, k) * (1 - smooth(T.pc ? 0.62 : 0.85, T.pc ? 0.86 : 1, k));
        if (pos.y < need) pos.y += (need - pos.y) * w;
      }
      // the gaze turns toward where we're going a bit ahead of the body (feels like a person)
      const le = ease(clamp(k * (T.lookLead || 1), 0, 1));
      const tg = T.from.target.clone().lerp(T.to.target, le);
      this.camera.position.copy(pos); this.camera.lookAt(tg);
      this.camera.fov = T.from.fov + (T.to.fov - T.from.fov) * e; this.camera.updateProjectionMatrix();
      if (k >= 1) { this.mode = 'idle'; if (T.to.baseYaw === undefined) this.ov = { ...this.ovGoal, target: this.ovGoal.target.clone() }; T.done && T.done(); }
    } else if (this.mode === 'overview') {
      const o = this.ov, gl = this.ovGoal, f = 0.1;
      o.theta += (gl.theta - o.theta) * f; o.phi += (gl.phi - o.phi) * f; o.radius += (gl.radius - o.radius) * f;
      if (now - this.lastInput > 6000) gl.theta = this.baseTheta + Math.sin((now - this.lastInput - 6000) / 6000) * 0.22;
      const p = this.ovPose(o); this.camera.position.copy(p.pos); this.camera.lookAt(p.target);
    } else if (this.mode === 'seat' && this.current) {
      const l = this.look;
      // after looking around, the eyes drift back to the film
      if (!this.dragging && now - this.lastInput > 2200) { l.gy *= 0.965; l.gp *= 0.965; }
      l.yaw += (l.gy - l.yaw) * 0.1; l.pitch += (l.gp - l.pitch) * 0.1;
      // tiny breathing motion so it feels alive, never enough to leave the screen
      const by = Math.sin(t * 0.37) * 0.006, bp = Math.sin(t * 0.29) * 0.004;
      const pose = this.eyePose(this.current, l.yaw + by, l.pitch + bp);
      // settle into the cushion right after sitting down
      const ss = (now - (this.sitT || 0)) / 650;
      if (ss < 1) pose.pos.y -= 0.03 * Math.sin(Math.PI * ss);
      this.camera.position.copy(pose.pos); this.camera.lookAt(pose.target);
      const fov = pose.fov * (this.fovMul || 1);
      if (Math.abs(this.camera.fov - fov) > 0.01) { this.camera.fov += (fov - this.camera.fov) * 0.15; this.camera.updateProjectionMatrix(); }
    }
    this.updateWalls();
    this.composer.render();
    this.o.onFrame && this.o.onFrame();
  }

  resize() {
    const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.bloom.resolution.set(w / 2, h / 2);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    // re-fit the map / zone framing to the new window shape
    if (this.ovGoal && (this.mode === 'overview' || this.mode === 'intro' || this.mode === 'loading')) {
      const g = this.ovTag && this.ovTag !== 'map' && this.ovZone ? this.zoneGoal(this.ovZone) : this.mapGoal();
      this.ovGoal.radius = g.radius;
      this.ovLimits = { rMin: g.radius * 0.55, rMax: g.radius * 1.6 };
    }
  }
}
