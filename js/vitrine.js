// =====================================================
// Coleções — vitrine interativa (setas, cores, teclado, arraste)
// =====================================================
(() => {
  const D = window.INJET;
  const root = document.querySelector("[data-show]");
  const $ = (s) => root.querySelector(s);
  const img = $("[data-img]");
  const stage = $("[data-stage]");
  const shadow = $("[data-shadow]");
  const dots = $("[data-dots]");
  const texts = [$("[data-info]"), $("[data-buy]")];
  const slides = D.vitrine.map((v) => ({ ...v, ...D.textos[v.acrilico ? "suporte" : "estojo"], p: D.produtos.find((p) => p.ref === v.ref) }));
  const src = (s) => `assets/site/produtos/${s.p.foto}-1000.webp`;
  const animate = !!window.gsap && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let index = 0;
  let tl = null;

  dots.innerHTML = slides.map((s, i) => `
    <button type="button" data-i="${i}" aria-label="${s.titulo}" aria-pressed="${!i}" class="${s.acrilico ? "is-thumb" : ""}">
      ${s.acrilico ? `<img src="assets/site/produtos/${s.p.foto}-460.webp" width="40" height="40" alt="" loading="lazy" />` : `<i style="background:${s.cor}"></i>`}
    </button>`).join("");

  // cor e estado dos controles mudam na hora; a foto e o texto seguem a animação
  function paint(s, i) {
    root.style.setProperty("--bg", s.fundo);
    root.classList.toggle("is-light", !!s.claro);
    [...dots.children].forEach((b, n) => b.setAttribute("aria-pressed", String(n === i)));
    $("[data-show-add]").dataset.add = s.ref;
  }

  function fill(s) {
    img.src = src(s);
    img.alt = `${s.titulo} da Injet Nobre`;
    $("[data-name]").textContent = s.titulo;
    $("[data-text]").textContent = s.texto;
    $("[data-price]").textContent = s.p.preco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    $("[data-items]").innerHTML = s.itens.map((t) => `<li>${t}</li>`).join("");
  }

  function go(next, dir) {
    const i = (next + slides.length) % slides.length;
    if (i === index) return;
    index = i;
    const s = slides[i];
    paint(s, i);
    if (!animate) { fill(s); return; }

    const ready = new Image();
    ready.src = src(s);
    if (tl) tl.kill();
    const d = Math.min(stage.offsetWidth * 0.45, 520) * dir;
    const lines = texts.flatMap((t) => [...t.children]);

    tl = gsap.timeline();
    tl.to(img, { x: -d, rotation: -16 * dir, scale: 0.82, autoAlpha: 0, duration: 0.45, ease: "power2.in" }, 0)
      .to(shadow, { opacity: 0, scaleX: 0.6, duration: 0.4, ease: "power2.in" }, 0)
      .to(lines, { y: -14, opacity: 0, duration: 0.3, stagger: 0.03, ease: "power2.in" }, 0)
      .add(() => {
        fill(s);
        // espera a foto nova antes de entrar com ela
        if (!ready.complete) {
          const run = tl;
          run.pause();
          const resume = () => { if (tl === run) run.play(); };
          ready.onload = ready.onerror = resume;
        }
      })
      .set(img, { x: d, rotation: 18 * dir, scale: 0.86 })
      .set(lines, { y: 20 })
      .to(img, { x: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: 1.05, ease: "power3.out" })
      .to(shadow, { opacity: 1, scaleX: 1, duration: 0.9, ease: "power3.out" }, "<0.15")
      .to(lines, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: "power3.out" }, "<0.05");
  }

  root.querySelectorAll("[data-go]").forEach((b) =>
    b.addEventListener("click", () => go(index + Number(b.dataset.go), Number(b.dataset.go))));

  dots.addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]");
    if (b) go(Number(b.dataset.i), Number(b.dataset.i) > index ? 1 : -1);
  });

  root.addEventListener("keydown", (e) => {
    const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (dir) { e.preventDefault(); go(index + dir, dir); }
  });

  let startX = null;
  stage.addEventListener("pointerdown", (e) => { startX = e.clientX; });
  window.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  window.addEventListener("pointercancel", () => { startX = null; });

  paint(slides[0], 0);

  // carrega as outras fotos só quando a seção se aproxima
  new IntersectionObserver((entries, io) => {
    if (!entries[0].isIntersecting) return;
    slides.forEach((s) => { new Image().src = src(s); });
    io.disconnect();
  }, { rootMargin: "600px" }).observe(root);
})();
