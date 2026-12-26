// =====================================================
// Estojo em 3D (módulo compartilhado por abertura.js e personalizar.js)
// Medidas e materiais vêm da hero 3D do projeto "Catalogo Injet Nobre":
// caixa de papel fosco, almofada e tampa que sai inteira.
// =====================================================
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

export { THREE };

export const W = 1.6, H = 0.95, T = 0.035;
export const LID = W + 0.07, LID_H = 0.34;
export const PILLOW_TOP = 0.8;
export const LID_CLOSED_Y = H + T - LID_H; // origem da tampa = plano da borda

function noiseTexture(size, repeat, draw) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d"), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  return t;
}

const paper = () => noiseTexture(256, 5, (x, s) => {
  const d = x.createImageData(s, s);
  for (let i = 0; i < d.data.length; i += 4) {
    d.data[i] = d.data[i + 1] = d.data[i + 2] = 128 + (Math.random() - 0.5) * 40;
    d.data[i + 3] = 255;
  }
  x.putImageData(d, 0, 0);
});

const velvet = () => noiseTexture(256, 3, (x, s) => {
  x.fillStyle = "#808080";
  x.fillRect(0, 0, s, s);
  for (let i = 0; i < 5200; i++) {
    const px = Math.random() * s, py = Math.random() * s;
    const a = Math.random() * Math.PI, l = 1 + Math.random() * 3;
    const v = Math.round(90 + Math.random() * 90);
    x.strokeStyle = `rgba(${v},${v},${v},.7)`;
    x.lineWidth = 0.8;
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l);
    x.stroke();
  }
});

// almofada: cubo projetado num superelipsoide, com o vinco do meio
function pillowGeometry(w, h, d) {
  let g = new THREE.BoxGeometry(2, 2, 2, 28, 17, 28);
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  g = mergeVertices(g);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  const f = (n, e) => Math.sign(n) * Math.pow(Math.abs(n), e);
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const x = f(v.x, 0.3) * w / 2;
    const z = f(v.z, 0.3) * d / 2;
    let y = f(v.y, 0.6) * h / 2;
    if (y > 0) y -= 0.06 * Math.exp(-(x * x) / 0.006) * (y / (h / 2));
    p.setXYZ(i, x, y, z);
    uv[i * 2] = x / w + 0.5;
    uv[i * 2 + 1] = z / d + 0.5;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

export function createCase(color = "#1e1e1e") {
  const boxMat = new THREE.MeshStandardMaterial({ roughness: 0.82, bumpMap: paper(), bumpScale: 0.6, envMapIntensity: 0.6 });
  const pillowMat = new THREE.MeshPhysicalMaterial({ roughness: 0.95, sheen: 1, sheenRoughness: 0.5, bumpMap: velvet(), bumpScale: 1.2, envMapIntensity: 0.4 });
  const group = new THREE.Group();
  const lid = new THREE.Group();
  const panel = (parent, w, h, d, x, y, z) => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.012), boxMat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
  };
  const e = W / 2 - T / 2;
  panel(group, W, T, W, 0, T / 2, 0);
  panel(group, W, H, T, 0, H / 2, e);
  panel(group, W, H, T, 0, H / 2, -e);
  panel(group, T, H, W, -e, H / 2, 0);
  panel(group, T, H, W, e, H / 2, 0);

  const pillow = new THREE.Mesh(pillowGeometry(W - 2 * T - 0.05, 0.5, W - 2 * T - 0.05), pillowMat);
  pillow.position.y = PILLOW_TOP - 0.25;
  pillow.castShadow = pillow.receiveShadow = true;
  group.add(pillow);

  const l = LID / 2 - T / 2;
  panel(lid, LID, T, LID, 0, LID_H - T / 2, 0);
  panel(lid, LID, LID_H, T, 0, LID_H / 2, l);
  panel(lid, LID, LID_H, T, 0, LID_H / 2, -l);
  panel(lid, T, LID_H, LID, -l, LID_H / 2, 0);
  panel(lid, T, LID_H, LID, l, LID_H / 2, 0);
  lid.position.y = LID_CLOSED_Y;
  group.add(lid);

  const setColor = (c) => {
    boxMat.color.set(c);
    pillowMat.color.set(c).multiplyScalar(0.8);
    pillowMat.sheenColor.copy(pillowMat.color).lerp(new THREE.Color("#fff"), 0.12);
  };
  setColor(color);
  return { group, lid, boxMat, setColor };
}

// palco: renderizador, luz de estúdio e sombra no chão. Lança erro sem WebGL.
export function createStage(host, { preserve = false } = {}) {
  const small = window.innerWidth < 800;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: preserve });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  pmrem.dispose();

  const hemi = new THREE.HemisphereLight(0xfff4e4, 0x3a3028, 0.7);
  const key = new THREE.DirectionalLight(0xfff0dc, 2.6);
  key.position.set(3.2, 6, 3.6);
  key.castShadow = true;
  key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3.4, bottom: -3, near: 1, far: 16 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 6;
  const rim = new THREE.DirectionalLight(0xffd9a8, 2.2);
  rim.position.set(-4, 3, -4);
  scene.add(hemi, key, rim);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.ShadowMaterial({ opacity: 0.32 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(0,0,0,.65)");
  g.addColorStop(0.5, "rgba(0,0,0,.3)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 3.3),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.002;
  scene.add(contact);

  const render = () => renderer.render(scene, camera);
  function fit(after) {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (after) after();
    render();
  }
  return { renderer, scene, camera, key, rim, hemi, contact, ground, render, fit };
}
