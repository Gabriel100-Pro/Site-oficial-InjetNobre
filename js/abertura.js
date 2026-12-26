// =====================================================
// Abertura do estojo sincronizada à rolagem (3D)
// A tampa sobe, sai inteira e se apoia atrás da caixa.
// =====================================================
import { THREE, createStage, createCase, LID_CLOSED_Y, PILLOW_TOP } from "./estojo3d.js";

const WATCH_URL = new URL("../assets/site/relogio.glb", import.meta.url).href;
const mix = (a, b, t) => a + (b - a) * t;
const ramp = (p, a, b) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t); };

export function init(section, { still = false } = {}) {
  const host = section.querySelector("[data-open-stage]");
  const stage = createStage(host);
  const { scene, camera, key, hemi, ground } = stage;
  const box = createCase("#1c1c1c");
  const table = new THREE.Group();
  table.add(box.group);
  scene.add(table);

  // ---------- relógio ----------
  const watch = new THREE.Group();
  watch.visible = false;
  box.group.add(watch);
  let dial = 0.45;
  import("three/addons/loaders/GLTFLoader.js")
    .then(({ GLTFLoader }) => new GLTFLoader().loadAsync(WATCH_URL))
    .then(({ scene: model }) => {
      model.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.material.envMapIntensity = 1.4; } });
      const inner = new THREE.Group();
      inner.rotation.x = -Math.PI / 2;
      inner.scale.setScalar(0.62);
      inner.add(model);
      const probe = new THREE.Group();
      probe.add(inner);
      probe.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(probe);
      const c = b.getCenter(new THREE.Vector3());
      inner.position.set(-c.x, 0, -c.z);
      dial = b.max.y;
      watch.add(inner);
      watch.visible = true;
      draw(current);
    })
    .catch(() => { /* sem o relógio, a abertura continua funcionando */ });

  // ---------- quadro da animação (p de 0 a 1) ----------
  const look = new THREE.Vector3();
  function draw(p) {
    const lift = ramp(p, 0.16, 0.42);
    const back = ramp(p, 0.36, 0.56);
    const rest = ramp(p, 0.5, 0.68);
    const rise = ramp(p, 0.66, 0.86);
    const light = ramp(p, 0.04, 0.6);

    box.lid.position.set(0, mix(mix(LID_CLOSED_Y, 1.72, lift), 0.825, rest), mix(mix(0, -1.6, back), -0.87, rest));
    box.lid.rotation.x = THREE.MathUtils.degToRad(-78) * back;

    // o relógio sai um pouco da almofada e se inclina para a câmera
    watch.position.set(0, PILLOW_TOP + 0.06 - dial + rise * 0.46, rise * 0.12);
    watch.rotation.x = rise * 0.62;

    table.rotation.y = mix(-0.72, 0.34, ramp(p, 0, 0.92));

    const far = Math.max(1, 0.95 / camera.aspect);
    // a câmera recua enquanto a tampa está no ar, para ela não sair do quadro
    const air = ramp(p, 0.16, 0.4) * (1 - ramp(p, 0.6, 0.82));
    const dist = (mix(6.4, 5.9, ramp(p, 0.55, 0.95)) + air * 2) * far;
    const tilt = mix(0.2, 0.52, ramp(p, 0.1, 0.8));
    look.set(0, mix(0.56, 0.96, lift) + air * 0.32, 0);
    camera.position.set(0, look.y + Math.sin(tilt) * dist, Math.cos(tilt) * dist);
    camera.lookAt(look);

    key.intensity = mix(0.7, 3, light);
    hemi.intensity = mix(0.25, 0.9, light);
    ground.material.opacity = mix(0.6, 0.3, ramp(p, 0.55, 0.85));
    stage.render();
  }

  // ---------- desenha só quando algo muda ----------
  let current = still ? 1 : 0, target = current, raf = 0;
  function tick() {
    raf = 0;
    current += (target - current) * 0.12;
    if (Math.abs(target - current) < 0.0004) current = target;
    draw(current);
    if (current !== target) raf = requestAnimationFrame(tick);
  }
  new ResizeObserver(() => stage.fit(() => draw(current))).observe(host);

  return {
    set(p) {
      target = p;
      if (!raf) raf = requestAnimationFrame(tick);
    },
  };
}
