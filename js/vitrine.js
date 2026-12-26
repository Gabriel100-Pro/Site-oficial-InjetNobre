// =====================================================
// Coleções — vitrine em profundidade
// O produto em foco fica no centro e os vizinhos aguardam nas laterais.
// Setas, seletores, teclado, arraste e clique no produto lateral.
// =====================================================
(() => {
  const D = window.INJET;
  const root = document.querySelector("[data-show]");
  const $ = (s) => root.querySelector(s);
  const stage = $("[data-stage]");
  const dots = $("[data-dots]");
  const texts = [$("[data-info]"), $("[data-buy]")];
  const gsap = window.gsap;
  const animate = !!gsap && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const slides = D.vitrine.map((v) => ({ ...v, ...D.textos[v.acrilico ? "suporte" : "estojo"], p: D.produtos.find((p) => p.ref === v.ref) }));
  const n = slides.length;
  let index = 0;
  let textTl = null;

  // ---------- montagem ----------
  stage.querySelector(".item").remove();
  const items = slides.map((s, i) => {
    const el = document.createElement("div");
    el.className = "item";
    const [x, y, w] = s.sombra;
    el.style.cssText = `--sx:${x}%;--sy:${y}%;--sw:${w}%`;
    el.innerHTML = `<div class="item__in"><i class="item__shadow"></i><img src="assets/site/produtos/${s.p.foto}-1000.webp" width="1000" height="1000" alt="" draggable="false" ${i ? 'loading="lazy"' : ""} /></div>`;
    el.addEventListener("click", () => { if (i !== index && !moved) go(i, slot(i) > 0 ? 1 : -1); });
    stage.append(el);
    return el;
  });
  dots.innerHTML = slides.map((s, i) => `
    <button type="button" data-i="${i}" aria-label="${s.titulo}">
      ${s.acrilico ? `<img src="assets/site/produtos/${s.p.foto}-460.webp" width="40" height="40" alt="" loading="lazy" />` : `<i style="background:${s.cor}"></i>`}
    </button>`).join("");

  // distância até o centro, dando a volta: -2, -1, 0, 1, 2, 3
  function slot(i) {
    const d = (i - index + n) % n;
    return d > n / 2 ? d - n : d;
  }

  function pose(i) {
    const s = slot(i);
    const side = Math.sign(s);
    const wide = stage.offsetWidth;
    if (!s) return { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, zIndex: 3 };
    if (Math.abs(s) === 1) return { x: side * wide * (wide < 700 ? 0.46 : 0.35), y: -stage.offsetHeight * 0.05, scale: 0.46, rotation: side * 7, opacity: 0.62, zIndex: 2 };
    return { x: side * wide * 0.62, y: -stage.offsetHeight * 0.08, scale: 0.3, rotation: side * 16, opacity: 0, zIndex: 1 };
  }

  function place(anim) {
    items.forEach((el, i) => {
      const p = pose(i);
      el.classList.toggle("is-side", Math.abs(slot(i)) === 1);
      el.style.visibility = Math.abs(slot(i)) > 1 && !anim ? "hidden" : "visible";
      el.style.zIndex = p.zIndex;
      if (!gsap) {
        el.style.opacity = p.opacity;
        el.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.rotation}deg) scale(${p.scale})`;
      } else if (anim) {
        gsap.to(el, { ...p, duration: 1.15, ease: "power3.inOut", overwrite: true });
      } else {
        gsap.set(el, { ...p, overwrite: true });
      }
    });
  }

  function paint(s) {
    root.style.setProperty("--bg", s.fundo);
    root.classList.toggle("is-light", !!s.claro);
    [...dots.children].forEach((b, i) => b.setAttribute("aria-pressed", String(i === index)));
    $("[data-show-add]").dataset.add = s.ref;
    stage.setAttribute("aria-label", s.titulo);
  }

  function fill(s) {
    $("[data-name]").textContent = s.titulo;
    $("[data-text]").textContent = s.texto;
    $("[data-price]").textContent = s.p.preco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function go(next, dir) {
    const i = (next + n) % n;
    if (i === index) return;
    index = i;
    const s = slides[i];
    paint(s);
    if (!animate) { fill(s); place(false); return; }
    place(true);
    // o texto troca no meio do movimento da foto
    const lines = texts.flatMap((t) => [...t.children]);
    if (textTl) textTl.kill();
    textTl = gsap.timeline()
      .to(lines, { x: -26 * dir, opacity: 0, duration: 0.35, stagger: 0.03, ease: "power2.in" })
      .add(() => fill(s))
      .set(lines, { x: 34 * dir })
      .to(lines, { x: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: "power3.out" }, ">0.12");
  }

  // ---------- controles ----------
  root.querySelectorAll("[data-go]").forEach((b) =>
    b.addEventListener("click", () => go(index + Number(b.dataset.go), Number(b.dataset.go))));
  dots.addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]");
    if (b) go(Number(b.dataset.i), slot(Number(b.dataset.i)) > 0 ? 1 : -1);
  });
  root.addEventListener("keydown", (e) => {
    const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (dir) { e.preventDefault(); go(index + dir, dir); }
  });

  let startX = null;
  let moved = false;
  stage.addEventListener("pointerdown", (e) => { startX = e.clientX; moved = false; });
  window.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    moved = Math.abs(dx) > 40;
    if (moved) go(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  window.addEventListener("pointercancel", () => { startX = null; });

  // profundidade: o produto e a luz respondem ao mouse em ritmos diferentes
  if (animate && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const layers = items.map((el) => el.querySelector(".item__in")).map((el) => ({
      el, x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }), y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }),
    }));
    const light = gsap.quickTo($(".show__light"), "x", { duration: 1.6, ease: "power3.out" });
    root.addEventListener("pointermove", (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = (e.clientY - root.getBoundingClientRect().top) / root.offsetHeight - 0.5;
      layers.forEach((l, i) => { const k = i === index ? 26 : -34; l.x(nx * k); l.y(ny * k * 0.5); });
      light(nx * -90);
    });
  }

  paint(slides[0]);
  place(false);
  new ResizeObserver(() => place(false)).observe(stage);
})();
