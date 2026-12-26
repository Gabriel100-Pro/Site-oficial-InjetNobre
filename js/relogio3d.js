// =====================================================
// Relógio clássico em 3D, sem marca
// Modelado em código para este site: não usa arquivo nem desenho de terceiros.
// O mostrador fica voltado para cima (+Y), com o 12 em -Z.
// =====================================================
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const WATCH_TOP = 0.075; // altura do vidro, para apoiar na almofada

const R = 0.3; // raio da caixa
const DIAL_R = 0.246;

function dialTexture() {
  const S = 1024, c = document.createElement("canvas");
  c.width = c.height = S;
  const x = c.getContext("2d");
  // fundo preto com brilho em raios
  const g = x.createConicGradient(0.4, S / 2, S / 2);
  for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? "#040405" : "#1b1d21");
  x.fillStyle = g;
  x.fillRect(0, 0, S, S);
  x.translate(S / 2, S / 2);
  for (let i = 0; i < 60; i++) {
    x.fillStyle = i % 5 ? "rgba(236,232,222,.75)" : "#efe9dc";
    x.fillRect(i % 5 ? -1.5 : -3, -S * 0.482, i % 5 ? 3 : 6, i % 5 ? 20 : 26);
    x.rotate(Math.PI / 30);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function createWatch() {
  const steel = new THREE.MeshStandardMaterial({ color: "#9da1a6", metalness: 1, roughness: 0.12, envMapIntensity: 1 });
  const brushed = new THREE.MeshStandardMaterial({ color: "#7f8388", metalness: 1, roughness: 0.34, envMapIntensity: 0.9 });
  const gold = new THREE.MeshStandardMaterial({ color: "#d3b27a", metalness: 1, roughness: 0.25, envMapIntensity: 1.4 });
  const watch = new THREE.Group();
  const add = (geo, mat, shadow = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = shadow;
    m.receiveShadow = true;
    watch.add(m);
    return m;
  };
  const lathe = (pts) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 96);

  // ---------- caixa, aro e mostrador ----------
  add(lathe([[0, -0.075], [0.24, -0.075], [0.285, -0.058], [R, -0.04], [R, 0.022], [0.293, 0.03]]), brushed);
  add(lathe([[0.293, 0.03], [0.291, 0.044], [0.274, 0.062], [0.262, 0.066], [0.256, 0.063], [0.254, 0.05], [DIAL_R, 0.036]]), steel);
  const dial = add(new THREE.CircleGeometry(DIAL_R + 0.002, 96), new THREE.MeshStandardMaterial({ map: dialTexture(), roughness: 0.5, envMapIntensity: 0.3 }), false);
  dial.rotation.x = -Math.PI / 2;
  dial.position.y = 0.036;

  // peça presa ao centro e girada no sentido do relógio
  const at = (mesh, deg) => {
    const p = new THREE.Group();
    p.rotation.y = -THREE.MathUtils.degToRad(deg);
    p.add(mesh);
    watch.add(p);
  };

  // índices aplicados; o das 12 é duplo
  for (let h = 0; h < 12; h++) {
    const long = h % 3 === 0;
    for (const dx of h ? [0] : [-0.0085, 0.0085]) {
      const m = add(new RoundedBoxGeometry(long ? 0.012 : 0.009, 0.008, long ? 0.058 : 0.044, 2, 0.002), steel, false);
      m.position.set(dx, 0.041, -(long ? 0.186 : 0.193));
      at(m, h * 30);
    }
  }

  // ponteiros em losango, 10h10
  const hand = (len, w, y, deg) => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.03); s.lineTo(w, 0.03); s.lineTo(0, len); s.lineTo(-w, 0.03); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.002, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.0015, bevelSegments: 1 });
    g.rotateX(-Math.PI / 2);
    const m = add(g, steel);
    m.position.y = y;
    at(m, deg);
  };
  hand(0.128, 0.0125, 0.045, 305);
  hand(0.196, 0.0095, 0.051, 60);
  const sec = add(new THREE.BoxGeometry(0.003, 0.002, 0.27), gold);
  sec.position.set(0, 0.0575, -0.075);
  at(sec, 212);
  add(new THREE.CylinderGeometry(0.0105, 0.0105, 0.012, 24), gold).position.y = 0.056;

  // vidro levemente abaulado
  const glass = add(new THREE.SphereGeometry(1.6, 64, 8, 0, Math.PI * 2, 0, Math.asin(0.257 / 1.6)),
    new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.07, roughness: 0.02, envMapIntensity: 1.6, depthWrite: false }), false);
  glass.position.y = WATCH_TOP - 1.6;

  // coroa canelada
  const crown = add(new THREE.CylinderGeometry(0.03, 0.03, 0.036, 28), steel);
  crown.rotation.z = Math.PI / 2;
  crown.position.set(R + 0.022, -0.008, 0);
  const ridges = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.004, 0.004), brushed, 28);
  const o = new THREE.Object3D();
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    o.position.set(R + 0.023, -0.008 + Math.sin(a) * 0.03, Math.cos(a) * 0.03);
    o.rotation.set(-a, 0, 0);
    o.updateMatrix();
    ridges.setMatrixAt(i, o.matrix);
  }
  watch.add(ridges);

  // ---------- garras ----------
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const s = new THREE.Shape();
    s.moveTo(0.17, 0.018); s.quadraticCurveTo(0.32, 0.02, 0.362, -0.08);
    s.lineTo(0.342, -0.102); s.quadraticCurveTo(0.3, -0.055, 0.17, -0.055); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.036, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 3, curveSegments: 14 });
    g.translate(0, 0, -0.018);
    const m = add(g, steel);
    m.rotation.y = sz > 0 ? -Math.PI / 2 : Math.PI / 2;
    m.position.x = sx * 0.172;
  }

  // ---------- pulseira de elos: uma volta fechada ----------
  const curve = new THREE.EllipseCurve(0, -0.34, 0.44, 0.4, 0, Math.PI * 2);
  const all = curve.getSpacedPoints(400);
  const pts = [];
  // começa nas garras da frente e dá a volta por baixo até as de trás
  const n0 = all.reduce((b, p, i) => (p.x > 0 && Math.abs(p.x - 0.305) < Math.abs(all[b].x - 0.305) && p.y > -0.34 ? i : b), 0);
  const n1 = all.reduce((b, p, i) => (p.x < 0 && p.y > -0.34 && Math.abs(p.x + 0.305) < Math.abs(all[b].x + 0.305) ? i : b), 200);
  for (let i = n0; ; i = (i - 1 + 400) % 400) { pts.push(all[i]); if (i === n1) break; }
  const path = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(0, p.y, p.x)));
  const N = Math.round(path.getLength() / 0.062);
  const pitch = path.getLength() / N;
  const side = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 0.04, pitch * 0.93, 3, 0.012), brushed, N * 2);
  const mid = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 0.046, pitch * 0.93, 3, 0.014), steel, N);
  for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N;
    const p = path.getPointAt(u), t = path.getTangentAt(u);
    const w = 0.296 - 0.07 * Math.sin(Math.PI * u); // afina até o fecho
    o.rotation.set(Math.atan2(-t.y, t.z), 0, 0);
    const put = (mesh, k, x, sx) => { o.position.set(x, p.y, p.z); o.scale.set(sx, 1, 1); o.updateMatrix(); mesh.setMatrixAt(k, o.matrix); };
    put(mid, i, 0, w * 0.36);
    put(side, i * 2, -w * 0.345, w * 0.31);
    put(side, i * 2 + 1, w * 0.345, w * 0.31);
  }
  for (const m of [side, mid]) { m.castShadow = m.receiveShadow = true; watch.add(m); }
  return watch;
}
