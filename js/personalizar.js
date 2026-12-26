// =====================================================
// Personalize: logomarca e nome na tampa, com prévia em 3D
// O arquivo do cliente não sai do navegador.
// =====================================================
const root = document.querySelector(".custom");
const $ = (s) => root.querySelector(s);
const host = $("[data-custom-stage]");
const nameInput = $("[data-name-input]");
const fileInput = $("[data-logo]");
const sizeInput = $("[data-logo-size]");
const logoBox = $("[data-logo-info]");
const logoMsg = $("[data-logo-msg]");
const openBtn = $("[data-open-box]");
const sendBtn = $("[data-custom-send]");
const saveBtn = $("[data-save]");

const FINISH = {
  ouro: { label: "Ouro", color: "#d9a441", metal: 1, rough: 0.24 },
  prata: { label: "Prata", color: "#dfe2e6", metal: 1, rough: 0.2 },
  rose: { label: "Rosé", color: "#dc9482", metal: 1, rough: 0.24 },
  relevo: { label: "Relevo sem cor", metal: 0, rough: 0.32 },
  cores: { label: "Cores da marca", color: "#ffffff", metal: 0, rough: 0.6 },
};
const state = { color: "#1e1e1e", colorName: "Preto", finish: "ouro", logo: null, logoName: "", open: false };

// ---------- arte da tampa (canvas usado como textura) ----------
const SIZE = 1024;
const art = document.createElement("canvas");
art.width = art.height = SIZE;
const ctx = art.getContext("2d");
let onArt = () => {};

function drawArt() {
  const name = nameInput.value.trim();
  const colored = state.finish === "cores";
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, SIZE, SIZE);
  if (state.logo) {
    const box = SIZE * (Number(sizeInput.value) / 100);
    const k = Math.min(box / state.logo.width, (name ? 0.8 : 1) * box / state.logo.height);
    const w = state.logo.width * k, h = state.logo.height * k;
    ctx.drawImage(state.logo, (SIZE - w) / 2, (SIZE - h) / 2 - (name ? 70 : 0), w, h);
    // nas gravações, a logo vira uma cor só
    if (!colored) {
      ctx.globalCompositeOperation = "source-in";
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, SIZE, SIZE);
      ctx.globalCompositeOperation = "source-over";
    }
    if (name) text(name, (SIZE + h) / 2 + 20, 84, colored);
  } else if (name) {
    text(name, SIZE / 2, 170, colored);
  }
  onArt();
}

function text(value, y, size, colored) {
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `italic 600 ${size}px "Bodoni Moda", Georgia, serif`;
  const fit = Math.min(1, (SIZE * 0.84) / ctx.measureText(value).width);
  ctx.font = `italic 600 ${size * fit}px "Bodoni Moda", Georgia, serif`;
  const dark = ["#f1f1f1", "#f5c518"].includes(state.color);
  ctx.fillStyle = colored && dark ? "#181818" : "#fff";
  ctx.fillText(value, SIZE / 2, Math.min(y, SIZE - 90));
}

// ---------- arquivo da logomarca ----------
const TYPES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];

async function readLogo(file) {
  logoMsg.textContent = "";
  if (!TYPES.includes(file.type)) { logoMsg.textContent = "Use um arquivo PNG, JPG, WebP ou SVG."; return; }
  if (file.size > 8 * 1024 * 1024) { logoMsg.textContent = "O arquivo passa de 8 MB. Envie uma versão menor."; return; }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const nw = img.naturalWidth || 600, nh = img.naturalHeight || 600;
    const k = Math.min(900 / nw, 900 / nh);
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(nw * k));
    c.height = Math.max(1, Math.round(nh * k));
    const x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(img, 0, 0, c.width, c.height);
    state.logo = trim(removeBackground(c, x));
    state.logoName = file.name;
    logoBox.hidden = false;
    logoBox.querySelector("span").textContent = file.name;
    // com a logo na tampa, o texto de exemplo sai
    if (nameInput.value === nameInput.defaultValue) nameInput.value = "";
    update();
  } catch {
    logoMsg.textContent = "Não foi possível abrir esse arquivo. Tente outro formato.";
  } finally {
    URL.revokeObjectURL(url);
    fileInput.value = "";
  }
}

// fundo liso (comum em JPG) vira transparente, a partir da cor dos cantos
function removeBackground(c, x) {
  const d = x.getImageData(0, 0, c.width, c.height);
  const p = d.data, w = c.width, h = c.height;
  const corners = [0, (w - 1) * 4, (h - 1) * w * 4, (w * h - 1) * 4];
  if (corners.some((i) => p[i + 3] < 250)) return c;
  const bg = [0, 1, 2].map((k) => corners.reduce((s, i) => s + p[i + k], 0) / 4);
  const same = corners.every((i) => Math.hypot(p[i] - bg[0], p[i + 1] - bg[1], p[i + 2] - bg[2]) < 24);
  if (!same) return c;
  for (let i = 0; i < p.length; i += 4) {
    const dist = Math.hypot(p[i] - bg[0], p[i + 1] - bg[1], p[i + 2] - bg[2]);
    p[i + 3] = Math.max(0, Math.min(255, (dist - 22) * 5));
  }
  x.putImageData(d, 0, 0);
  return c;
}

// corta a margem vazia, para o tamanho escolhido valer para o desenho
function trim(c) {
  const w = c.width, h = c.height;
  const p = c.getContext("2d").getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (p[(y * w + x) * 4 + 3] > 16) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  if (x1 < 0) throw new Error("imagem vazia");
  const out = document.createElement("canvas");
  out.width = x1 - x0 + 1;
  out.height = y1 - y0 + 1;
  out.getContext("2d").drawImage(c, -x0, -y0);
  return out;
}

// ---------- pedido ----------
function update() {
  drawArt();
  const name = nameInput.value.trim();
  const lines = ["Olá! Quero um orçamento de estojo personalizado:", `• Cor: ${state.colorName}`, `• Gravação: ${FINISH[state.finish].label}`];
  if (name) lines.push(`• Nome na tampa: ${name}`);
  if (state.logo) lines.push(`• Logomarca: ${state.logoName} (envio o arquivo nesta conversa)`);
  sendBtn.href = `https://wa.me/${window.INJET.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
  $("[data-send-note]").hidden = !state.logo;
}

function radios(selector, pick) {
  const buttons = [...root.querySelectorAll(`${selector} button`)];
  buttons.forEach((btn, i) => {
    btn.tabIndex = btn.getAttribute("aria-checked") === "true" ? 0 : -1;
    btn.addEventListener("click", () => {
      buttons.forEach((b) => {
        b.setAttribute("aria-checked", String(b === btn));
        b.tabIndex = b === btn ? 0 : -1;
      });
      pick(btn);
      update();
    });
    btn.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = buttons[(i + step + buttons.length) % buttons.length];
      next.focus();
      next.click();
    });
  });
}
radios(".swatches", (b) => { state.color = b.dataset.color; state.colorName = b.getAttribute("aria-label"); });
radios(".foils", (b) => { state.finish = b.dataset.foil; });
nameInput.addEventListener("input", update);
sizeInput.addEventListener("input", drawArt);
fileInput.addEventListener("change", () => { if (fileInput.files[0]) readLogo(fileInput.files[0]); });
$("[data-logo-remove]").addEventListener("click", () => {
  state.logo = null;
  logoBox.hidden = true;
  if (!nameInput.value.trim()) nameInput.value = nameInput.defaultValue;
  update();
  fileInput.focus();
});
const drop = $("[data-drop]");
["dragover", "dragleave", "drop"].forEach((type) => drop.addEventListener(type, (e) => {
  e.preventDefault();
  drop.classList.toggle("is-over", type === "dragover");
  if (type === "drop" && e.dataTransfer.files[0]) readLogo(e.dataTransfer.files[0]);
}));
update();
document.fonts.load('italic 600 40px "Bodoni Moda"').then(update, () => {});

// ---------- sem WebGL: prévia plana da tampa ----------
function flat() {
  host.classList.add("is-flat");
  host.append(art);
  openBtn.hidden = saveBtn.hidden = true;
  $("[data-drag-hint]").hidden = true;
  onArt = () => {
    const f = FINISH[state.finish];
    host.style.setProperty("--c", state.color);
    if (state.finish !== "cores") {
      ctx.globalCompositeOperation = "source-in";
      ctx.fillStyle = f.color || "rgba(128,128,128,.6)";
      ctx.fillRect(0, 0, SIZE, SIZE);
    }
  };
  drawArt();
}

// ---------- prévia 3D: carrega quando a seção se aproxima ----------
new IntersectionObserver((entries, io) => {
  if (!entries[0].isIntersecting) return;
  io.disconnect();
  import("./estojo3d.js").then(start).catch(flat);
}, { rootMargin: "900px" }).observe(root);

function start({ THREE, createStage, createCase, LID, LID_H, LID_CLOSED_Y }) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stage = createStage(host, { preserve: true });
  // resposta linear: as cores do estojo e da logomarca não desbotam
  stage.renderer.toneMapping = THREE.LinearToneMapping;
  stage.renderer.toneMappingExposure = 0.66;
  const box = createCase(state.color);
  stage.scene.add(box.group);

  const map = new THREE.CanvasTexture(art);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const inkMat = new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, envMapIntensity: 1.5 });
  const ink = new THREE.Mesh(new THREE.PlaneGeometry(LID * 0.94, LID * 0.94), inkMat);
  ink.rotation.x = -Math.PI / 2;
  ink.position.y = LID_H + 0.0015;
  ink.receiveShadow = true;
  box.lid.add(ink);

  const color = new THREE.Color(state.color);
  onArt = () => {
    const f = FINISH[state.finish];
    color.set(state.color);
    if (f.color) inkMat.color.set(f.color);
    else {
      const l = color.getHSL({}).l;
      inkMat.color.copy(color);
      if (l < 0.25) inkMat.color.lerp(new THREE.Color("#fff"), 0.07);
      else inkMat.color.multiplyScalar(0.72);
    }
    inkMat.metalness = f.metal;
    inkMat.roughness = f.rough;
    map.needsUpdate = true;
    wake();
  };

  let ry = 0.5, vy = 0, tilt = 0.72, open = 0, visible = false, raf = 0, drag = null;
  const now = new THREE.Color(state.color);

  function place() {
    const far = Math.max(1, 1.02 / stage.camera.aspect) * (1 + open * 0.24);
    const dist = 6.1 * far;
    const y = 0.55 + open * 0.42;
    stage.camera.position.set(0, y + Math.sin(tilt) * dist, Math.cos(tilt) * dist);
    stage.camera.lookAt(0, y, 0);
    box.group.rotation.y = ry;
    const e = open * open * (3 - 2 * open);
    // aberta: a tampa sobe e recua, com a gravação ainda à vista
    box.lid.position.set(0, LID_CLOSED_Y + e * 0.95, -e * 0.55);
    box.lid.rotation.x = e * 0.42;
  }
  function frame() {
    raf = 0;
    now.lerp(color, still ? 1 : 0.12);
    box.setColor(now);
    const goal = state.open ? 1 : 0;
    open = still || Math.abs(goal - open) < 0.002 ? goal : open + (goal - open) * 0.09;
    if (!drag) { vy *= 0.93; ry += vy; }
    place();
    stage.render();
    const busy = drag || Math.abs(vy) > 0.0005 || open !== goal || Math.abs(now.r - color.r) + Math.abs(now.g - color.g) + Math.abs(now.b - color.b) > 0.004;
    if (visible && busy) wake();
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame); }

  host.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY }; host.setPointerCapture(e.pointerId); wake(); });
  host.addEventListener("pointermove", (e) => {
    if (!drag) return;
    vy = (e.clientX - drag.x) * 0.008;
    ry += vy;
    if (e.pointerType === "mouse") tilt = Math.min(1.25, Math.max(0.2, tilt + (e.clientY - drag.y) * 0.005));
    drag = { x: e.clientX, y: e.clientY };
    wake();
  });
  ["pointerup", "pointercancel"].forEach((t) => host.addEventListener(t, () => { drag = null; wake(); }));

  openBtn.addEventListener("click", () => {
    state.open = !state.open;
    openBtn.setAttribute("aria-pressed", String(state.open));
    openBtn.querySelector("span").textContent = state.open ? "Fechar o estojo" : "Abrir o estojo";
    wake();
  });

  // imagem da prévia, para o cliente anexar na conversa
  saveBtn.addEventListener("click", () => {
    place();
    stage.render();
    const src = stage.renderer.domElement;
    const c = document.createElement("canvas");
    c.width = src.width;
    c.height = src.height;
    const x = c.getContext("2d");
    x.fillStyle = "#6b5243";
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(src, 0, 0);
    x.fillStyle = "#f3ede3";
    x.font = `500 ${Math.round(c.width / 46)}px "Inter Tight", Arial, sans-serif`;
    x.textAlign = "center";
    x.fillText("Prévia ilustrativa. Produção sujeita à confirmação da equipe Injet Nobre.", c.width / 2, c.height - c.width / 32, c.width * 0.94);
    const a = document.createElement("a");
    a.download = "previa-estojo-injet-nobre.png";
    a.href = c.toDataURL("image/png");
    a.click();
  });

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(host);
  new ResizeObserver(() => stage.fit(place)).observe(host);
  drawArt();
}
