// =====================================================
// Monte o seu — caixa 3D configurável
// (as animações de rolagem ficam em main.js)
// =====================================================
(() => {
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------------------------------------------------
  // Caixa 3D: cria as faces dentro de cada [data-box]
  // ---------------------------------------------------
  const FACES = `
    <div class="box3d__body">
      <div class="f f-shadow"></div>
      <div class="f f-bottom"></div>
      <div class="f f-floor"></div>
      <div class="f f-back"></div>
      <div class="f f-left"></div>
      <div class="f f-right"></div>
      <div class="f f-front"></div>
    </div>
    <div class="box3d__lid">
      <div class="f l-back"></div>
      <div class="f l-left"></div>
      <div class="f l-right"></div>
      <div class="f l-front"></div>
      <div class="f l-under"></div>
      <div class="f l-top"><span class="box3d__label"></span></div>
    </div>`;

  document.querySelectorAll("[data-box]").forEach((box) => {
    box.insertAdjacentHTML("afterbegin", FACES);
    box.querySelector(".box3d__label").textContent = box.dataset.label || "";
  });

  const custom = document.querySelector(".custom");
  if (!custom) return;

  const stage = custom.querySelector(".custom__stage");
  const box = stage.querySelector(".box3d");
  const label = box.querySelector(".box3d__label");
  const nameInput = custom.querySelector(".custom__name input");
  const openBtn = custom.querySelector("[data-open-box]");
  const openLabel = openBtn.querySelector(".btn__label") || openBtn;

  // ---------------------------------------------------
  // Opções: cor, acabamento, nome
  // ---------------------------------------------------
  function radioGroup(selector, onPick) {
    const buttons = [...custom.querySelectorAll(`${selector} button`)];
    buttons.forEach((btn, i) => {
      btn.tabIndex = btn.getAttribute("aria-checked") === "true" ? 0 : -1;
      btn.addEventListener("click", () => {
        buttons.forEach((b) => {
          b.setAttribute("aria-checked", String(b === btn));
          b.tabIndex = b === btn ? 0 : -1;
        });
        onPick(btn);
      });
      // setas do teclado, como num grupo de rádio nativo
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

  // o pedido leva as escolhas para o WhatsApp
  const sendBtn = custom.querySelector("[data-custom-send]");
  const picked = (sel) => custom.querySelector(`${sel} [aria-checked="true"]`);
  function updateLink() {
    const color = picked(".swatches").getAttribute("aria-label");
    const foil = picked(".foils").textContent.trim();
    const name = nameInput.value.trim();
    const text = `Olá! Quero um orçamento de estojo personalizado:\n• Cor: ${color}\n• Gravação: ${foil}${name ? `\n• Nome na tampa: ${name}` : ""}`;
    sendBtn.href = `https://wa.me/${window.INJET.whatsapp}?text=${encodeURIComponent(text)}`;
  }

  radioGroup(".swatches", (btn) => {
    box.style.setProperty("--c", btn.dataset.color);
    updateLink();
  });

  radioGroup(".foils", (btn) => {
    box.dataset.foil = btn.dataset.foil;
    updateLink();
  });

  nameInput.addEventListener("input", () => {
    label.textContent = nameInput.value.trim() || " ";
    updateLink();
  });

  updateLink();

  openBtn.addEventListener("click", () => {
    const isOpen = box.classList.toggle("is-open");
    openLabel.textContent = isOpen ? "Fechar o estojo" : "Abrir o estojo";
    openBtn.setAttribute("aria-pressed", String(isOpen));
  });

  // ---------------------------------------------------
  // Arrastar para girar, com inércia + giro lento
  // ---------------------------------------------------
  let rotY = 30;
  let rotX = -24;
  let velocity = 0;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let visible = false;

  stage.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    stage.setPointerCapture(e.pointerId);
  });

  stage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    velocity = dx * 0.45;
    rotY += velocity;
    rotX = clamp(rotX - dy * 0.3, -70, 5);
  });

  const endDrag = () => { dragging = false; };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  function spin() {
    if (!visible) return;
    if (!dragging) {
      velocity *= 0.94;
      rotY += velocity + (reduceMotion ? 0 : 0.1);
    }
    box.style.setProperty("--ry", `${rotY}deg`);
    box.style.setProperty("--rx", `${rotX}deg`);
    requestAnimationFrame(spin);
  }

  box.style.setProperty("--ry", `${rotY}deg`);
  box.style.setProperty("--rx", `${rotX}deg`);

  new IntersectionObserver(([entry]) => {
    const was = visible;
    visible = entry.isIntersecting;
    if (visible && !was) requestAnimationFrame(spin);
  }).observe(stage);
})();
