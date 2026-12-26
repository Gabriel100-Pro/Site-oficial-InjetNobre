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
  if (!window.gsap || !window.ScrollTrigger || still) { showHero(); return; }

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
  gsap.utils.toArray(".h2, .intro-ed__copy > :not(.h2), .craft__head p, .about__copy p, .trade__copy > :not(.h2), .trade tr").forEach((el) => {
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
