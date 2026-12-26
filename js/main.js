// =====================================================
// INJET NOBRE — header, menu e animações de rolagem
// Sem GSAP ou com movimento reduzido, tudo aparece parado.
// =====================================================
(() => {
  const root = document.documentElement;
  const nav = document.querySelector("[data-nav]");
  const burger = document.querySelector("[data-burger]");

  // ---------- header sólido ao rolar ----------
  const onScroll = () => nav.classList.toggle("is-solid", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- menu do celular ----------
  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    root.classList.toggle("no-scroll", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  };
  burger.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a, .nav__quote")) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); burger.focus(); }
  });
  matchMedia("(min-width: 901px)").addEventListener("change", () => setMenu(false));

  // ---------- animações ----------
  const showHero = () => { clearTimeout(window.__introFailsafe); root.classList.remove("intro"); };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canMove = window.gsap && window.ScrollTrigger && !still;

  // ---------- abertura 3D: carrega logo depois da hero ----------
  const opening = document.querySelector("[data-opening]");
  let openCase = null;
  let openAt = 0;
  if (!canMove) opening.classList.add("is-still");
  const loadCase = () => import("./abertura.js")
    .then((m) => { openCase = m.init(opening, { still: !canMove }); openCase.set(canMove ? openAt : 1); })
    .catch(() => {
      // sem WebGL ou sem rede: fica a fotografia do estojo aberto
      opening.classList.add("is-still", "is-flat");
      if (canMove) window.ScrollTrigger.refresh();
    });
  if (document.readyState === "complete") loadCase();
  else window.addEventListener("load", loadCase, { once: true });

  if (!canMove) { showHero(); return; }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  // abertura
  gsap.timeline({ defaults: { ease: "power3.out" } })
    .from("[data-hero-photo] img", { scale: 1.12, duration: 2.4 }, 0)
    .from("[data-hero-photo]", { opacity: 0, duration: 1.2, ease: "power1.out" }, 0)
    .from(".hero__title .mask > *", { yPercent: 115, duration: 1.2, stagger: 0.14 }, 0.45)
    .from(".hero__text", { y: 24, opacity: 0, duration: 0.9 }, 1)
    .from(".hero__copy .btn", { y: 24, opacity: 0, duration: 0.9 }, 1.15);
  showHero();

  gsap.to("[data-hero-photo]", {
    yPercent: 14, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
  });

  gsap.to(".hero__copy", {
    yPercent: -22, opacity: 0, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "30% top", end: "85% top", scrub: true },
  });

  // abertura do estojo: rolagem, texto e cor no mesmo relógio (0 a 1)
  ScrollTrigger.create({
    trigger: opening, start: "top top", end: "bottom bottom",
    onUpdate: (self) => { openAt = Math.min(1, self.progress / 0.94); if (openCase) openCase.set(openAt); },
  });
  gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: opening, start: "top top", end: "bottom bottom", scrub: 0.5 } })
    .to(".beat--1", { y: -60, opacity: 0, duration: 0.1 }, 0.13)
    .fromTo(".beat--2", { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.1 }, 0.27)
    .to(".beat--2", { y: -60, opacity: 0, duration: 0.08 }, 0.5)
    .fromTo(opening, { "--open-bg": "#0b110f" }, { "--open-bg": "#3a2b21", duration: 0.25 }, 0.3)
    .to(opening, { "--open-bg": "#dcc7b1", duration: 0.2 }, 0.55)
    .fromTo(".beat--3", { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.1 }, 0.76)
    .to({}, { duration: 0.14 }, 0.86);

  // apresentação: os dois estojos andam em velocidades diferentes
  gsap.utils.toArray("[data-depth]").forEach((el) => {
    const d = Number(el.dataset.depth);
    gsap.fromTo(el, { yPercent: -d }, { yPercent: d, ease: "none", scrollTrigger: { trigger: ".set", start: "top bottom", end: "bottom top", scrub: true } });
  });

  // cartões: os produtos sobem para fora da moldura
  gsap.utils.toArray(".card").forEach((card) => {
    const st = { trigger: card, start: "top 86%", once: true };
    gsap.from(card, { clipPath: "inset(100% -20% 0% -20%)", duration: 1.1, ease: "power3.inOut", clearProps: "clipPath", scrollTrigger: st });
    gsap.from(card.querySelector(".card__fan, .card__cut, .card__photo"), { yPercent: 14, opacity: 0, duration: 1.2, delay: 0.35, ease: "power3.out", clearProps: "all", scrollTrigger: st });
  });

  // acabamento: a foto abre até ocupar a tela, junto com o texto
  gsap.timeline({ scrollTrigger: { trigger: "[data-scene]", start: "top 85%", end: "top 10%", scrub: 0.5 }, defaults: { ease: "none" } })
    .fromTo("[data-scene]", { clipPath: "inset(8% 14% 0% 14%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1 }, 0)
    .fromTo(".craft__photo img", { scale: 1.25 }, { scale: 1, duration: 1 }, 0)
    .fromTo(".craft__copy", { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45 }, 0.45);

  // fotos: a máscara abre e a imagem anda devagar dentro da moldura
  gsap.utils.toArray(".reveal").forEach((box, i) => {
    const img = box.querySelector("img");
    const from = i % 2 ? "inset(0% 0% 100% 0%)" : "inset(0% 100% 0% 0%)";
    gsap.fromTo(box, { clipPath: from }, {
      clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power3.inOut",
      scrollTrigger: { trigger: box, start: "top 82%", once: true },
    });
    gsap.fromTo(img, { yPercent: -5, scale: 1.12 }, {
      yPercent: 5, scale: 1.12, ease: "none",
      scrollTrigger: { trigger: box, start: "top bottom", end: "bottom top", scrub: true },
    });
  });

  // títulos e textos
  gsap.utils.toArray(".h2:not(#t-acabamento), .set__copy > *, .about__copy p, .g figcaption, .trade__copy > :not(.h2), .trade tr").forEach((el) => {
    gsap.from(el, {
      y: 28, opacity: 0, duration: 0.9, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
    });
  });

  // contadores
  document.querySelectorAll("[data-count]").forEach((el) => {
    const state = { v: 0 };
    const end = Number(el.dataset.count);
    const draw = () => { el.textContent = Math.round(state.v).toLocaleString("pt-BR") + (el.dataset.suffix || ""); };
    ScrollTrigger.create({
      trigger: el, start: "top 90%", once: true,
      onEnter: () => gsap.to(state, { v: end, duration: 1.6, ease: "power2.out", onUpdate: draw }),
    });
  });

  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
