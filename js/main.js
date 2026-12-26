// =====================================================
// INJET NOBRE — direção de movimento editorial
// GSAP + ScrollTrigger. Sem GSAP ou com movimento
// reduzido, tudo aparece no lugar, sem animação.
// =====================================================
(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

  const hero = document.querySelector(".hero");
  const collections = document.querySelector(".collections");
  const track = collections.querySelector(".collections__track");
  const panels = [...track.querySelectorAll(".panel")];
  const hudCount = collections.querySelector(".collections__count b");
  const hudBar = collections.querySelector(".collections__bar");

  // mostra o que a abertura escondeu
  const showAll = () => {
    clearTimeout(window.__introFailsafe);
    root.classList.remove("js");
  };

  // ---------------------------------------------------
  // Números — contagem
  // ---------------------------------------------------
  const counters = [...document.querySelectorAll("[data-count]")];
  const formatCount = (el, v) =>
    `${el.dataset.prefix || ""}${Math.round(v)}${el.dataset.suffix || ""}`;
  const finishCounters = () => counters.forEach((el) => { el.textContent = formatCount(el, +el.dataset.count); });

  // ---------------------------------------------------
  // Título "Sobre": quebra em palavras (preserva o <em>)
  // ---------------------------------------------------
  function splitWords(el) {
    const words = [];
    [...el.childNodes].forEach((node) => {
      const isText = node.nodeType === Node.TEXT_NODE;
      const frag = document.createDocumentFragment();
      const holder = isText ? frag : node.cloneNode(false);
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          holder.appendChild(document.createTextNode(" "));
          return;
        }
        const span = document.createElement("span");
        span.className = "w-lit";
        span.textContent = part;
        holder.appendChild(span);
        words.push(span);
      });
      if (!isText) frag.appendChild(holder);
      el.replaceChild(frag, node);
    });
    return words;
  }

  // ---------------------------------------------------
  // HUD das coleções (carrossel nativo no celular)
  // ---------------------------------------------------
  function setHud(progress, centerX) {
    let active = 0;
    panels.forEach((panel, i) => {
      if (panel.offsetLeft <= centerX) active = i;
    });
    hudCount.textContent = String(active + 1).padStart(2, "0");
    hudBar.style.setProperty("--p", progress.toFixed(4));
  }

  track.addEventListener("scroll", () => {
    const max = track.scrollWidth - track.clientWidth;
    setHud(max > 0 ? track.scrollLeft / max : 0, track.scrollLeft + track.clientWidth / 2);
  }, { passive: true });

  // ---------------------------------------------------
  // Âncoras com rolagem suave (inclusive dentro do trilho)
  // ---------------------------------------------------
  let railTrigger = null; // ScrollTrigger do trilho horizontal (desktop)

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();

      let y = target.getBoundingClientRect().top + window.scrollY;
      const panel = target.closest(".panel");

      if (panel && railTrigger) {
        // dentro do trilho: 1px de rolagem = 1px para o lado
        const max = railTrigger.end - railTrigger.start;
        y = railTrigger.start + Math.min(panel.offsetLeft, max);
      } else if (panel && panel !== panels[0]) {
        // carrossel nativo: leva até a seção e desliza o trilho
        y = collections.getBoundingClientRect().top + window.scrollY;
        track.scrollTo({ left: panel.offsetLeft, behavior: reduceMotion ? "auto" : "smooth" });
      }

      window.scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
      if (target.matches("[id]")) history.replaceState(null, "", id);
    });
  });

  // ---------------------------------------------------
  // Sem animação: mostra tudo e encerra
  // ---------------------------------------------------
  const aboutTitle = document.querySelector("[data-words]");

  if (!hasGsap || reduceMotion) {
    root.classList.add("no-rail");
    showAll();
    finishCounters();
    return;
  }

  const aboutWords = splitWords(aboutTitle);
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "power3.out" });

  const q = gsap.utils.selector(hero);
  const EXPO = "expo.out";
  const EXPO_IO = "expo.inOut";

  // =====================================================
  // 1. ABERTURA DA HERO
  // =====================================================
  const words1 = q(".hero__line--1 .w > span");
  const words2 = q(".hero__line--2 .w > span");

  // estados iniciais (antes de liberar a visibilidade)
  gsap.set(q(".nav__rule"), { scaleX: 0, transformOrigin: "left center" });
  gsap.set(q(".nav__links a, .nav__brand, .nav__icons > *"), { yPercent: 120, opacity: 0, visibility: "visible" });
  gsap.set([...words1, ...words2], { yPercent: 118, visibility: "visible" });
  showAll();

  const intro = gsap.timeline({ delay: 0.15 });

  intro
    // a estrutura se desenha
    .to(q(".nav__rule"), { scaleX: 1, duration: 1.5, ease: EXPO_IO }, 0)
    // header em sequência
    .to(q(".nav__brand"), { yPercent: 0, opacity: 1, duration: 1.1, ease: EXPO }, 0.75)
    .to(q(".nav__links a"), { yPercent: 0, opacity: 1, duration: 0.9, ease: EXPO, stagger: 0.07 }, 0.85)
    .to(q(".nav__icons > *"), { yPercent: 0, opacity: 1, duration: 0.9, ease: EXPO, stagger: 0.07 }, 0.95)
    // o título, palavra por palavra — duas velocidades
    .to(words1, { yPercent: 0, duration: 1.25, ease: EXPO }, 1.0)
    .to(words2, { yPercent: 0, duration: 1.6, ease: EXPO, stagger: 0.14 }, 1.15);

  // =====================================================
  // 2. ROLAGEM — a hero fica e a próxima página desliza por cima
  // =====================================================
  const mm = gsap.matchMedia();

  mm.add("(min-width: 901px)", () => {
    ScrollTrigger.create({
      trigger: hero,
      start: "top top",
      end: "bottom top",
      pin: true,
      pinSpacing: false,
    });

    gsap.timeline({
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 },
      defaults: { ease: "none" },
    })
      .to(q(".hero__line--1"), { xPercent: -14 }, 0)
      .to(q(".hero__line--2"), { xPercent: 9 }, 0);
  });

  // =====================================================
  // 3. PÁGINAS EDITORIAIS
  // =====================================================

  // linhas de cabeçalho de cada seção se desenham
  gsap.utils.toArray(".ed .ed__meta .rule, .panel--intro .ed__meta .rule").forEach((line) => {
    gsap.fromTo(line, { scaleX: 0 }, {
      scaleX: 1,
      duration: 1.6,
      ease: EXPO_IO,
      scrollTrigger: { trigger: line, start: "top 88%", once: true },
    });
  });

  // texto gigante entra pela lateral
  gsap.utils.toArray("[data-enter='left'], [data-enter='right']").forEach((el) => {
    const dir = el.dataset.enter === "left" ? -1 : 1;
    gsap.fromTo(el, { xPercent: 22 * dir }, {
      xPercent: 0,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top bottom", end: "top 40%", scrub: 0.8 },
    });
  });

  // ...ou sobe por trás de uma máscara
  gsap.utils.toArray("[data-enter='up']").forEach((el) => {
    gsap.fromTo(el,
      { yPercent: 45, clipPath: "polygon(-10% 100%, 110% 100%, 110% 140%, -10% 140%)" },
      {
        yPercent: 0,
        clipPath: "polygon(-10% -30%, 110% -30%, 110% 140%, -10% 140%)",
        ease: "none",
        scrollTrigger: { trigger: el, start: "top 95%", end: "top 50%", scrub: 0.8 },
      });
  });

  // fotografias reveladas por máscara
  gsap.utils.toArray(".photo:not(.first__photo) .photo__mask").forEach((mask) => {
    const img = mask.querySelector("img");
    const tl = gsap.timeline({
      scrollTrigger: { trigger: mask, start: "top 92%", end: "top 40%", scrub: 0.8 },
      defaults: { ease: "none" },
    });
    tl.fromTo(mask, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, 0)
      .fromTo(img, { scale: 1.4 }, { scale: 1.15 }, 0);
  });

  // foto da seção 04 abre do centro para as bordas
  const firstMask = document.querySelector(".first__photo .photo__mask");
  if (firstMask) {
    gsap.timeline({
      scrollTrigger: { trigger: firstMask, start: "top 90%", end: "center 50%", scrub: 0.8 },
      defaults: { ease: "none" },
    })
      .fromTo(firstMask, { clipPath: "inset(16% 28% 16% 28%)" }, { clipPath: "inset(0% 0% 0% 0%)" }, 0)
      .fromTo(firstMask.querySelector("img"), { scale: 1.35 }, { scale: 1.05 }, 0);
  }

  // parallax: a foto anda dentro da moldura (ou a moldura anda)
  gsap.utils.toArray("[data-parallax]").forEach((fig) => {
    const k = parseFloat(fig.dataset.parallax) || 0.1;
    const inner = fig.querySelector(".photo__mask img");
    const target = inner || fig;
    const amount = inner ? k * 60 : k * 100;
    gsap.fromTo(target, { yPercent: -amount / 2 }, {
      yPercent: amount / 2,
      ease: "none",
      scrollTrigger: { trigger: fig, start: "top bottom", end: "bottom top", scrub: true },
    });
  });

  // blocos de texto
  gsap.utils.toArray("[data-fade]").forEach((el) => {
    gsap.from(el, {
      y: 36,
      opacity: 0,
      duration: 1.3,
      ease: EXPO,
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  });

  // =====================================================
  // 4. COLEÇÕES — trilho horizontal (desktop)
  // =====================================================
  mm.add("(min-width: 901px)", () => {
    const pinEl = collections.querySelector(".collections__pin");
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

    const rail = gsap.to(track, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: {
        trigger: collections,
        pin: pinEl,
        start: "top top",
        end: () => `+=${distance()}`,
        scrub: 0.7,
        invalidateOnRefresh: true,
        onUpdate: (self) => setHud(self.progress, self.progress * distance() + window.innerWidth / 2),
      },
    });
    railTrigger = rail.scrollTrigger;

    track.querySelectorAll(".panel--product").forEach((panel) => {
      // a palavra vazada desliza mais devagar que o painel
      gsap.fromTo(panel.querySelector(".panel__word"), { "--shift": 22 }, {
        "--shift": -22,
        ease: "none",
        scrollTrigger: { trigger: panel, containerAnimation: rail, start: "left right", end: "right left", scrub: true },
      });
      // a amostra abre como uma cortina
      gsap.fromTo(panel.querySelector(".panel__swatch"), { clipPath: "inset(0% 0% 0% 100%)" }, {
        clipPath: "inset(0% 0% 0% 0%)",
        ease: "none",
        scrollTrigger: { trigger: panel, containerAnimation: rail, start: "left 95%", end: "left 25%", scrub: true },
      });
      gsap.from(panel.querySelectorAll(".panel__info > *"), {
        x: 40,
        opacity: 0,
        duration: 1,
        stagger: 0.07,
        ease: EXPO,
        scrollTrigger: { trigger: panel, containerAnimation: rail, start: "left 55%", toggleActions: "play none none reverse" },
      });
    });

    return () => {
      railTrigger = null;
      gsap.set(track, { clearProps: "transform" });
    };
  });

  // =====================================================
  // 5. SOBRE — palavras acendem + contagem
  // =====================================================
  ScrollTrigger.create({
    trigger: aboutTitle,
    start: "top 80%",
    end: "bottom 45%",
    scrub: true,
    onUpdate: (self) => {
      const lit = Math.round(self.progress * aboutWords.length);
      aboutWords.forEach((w, i) => w.classList.toggle("is-lit", i < lit));
    },
  });

  counters.forEach((el) => {
    const state = { v: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: "top 90%",
      once: true,
      onEnter: () => gsap.to(state, {
        v: +el.dataset.count,
        duration: 1.8,
        ease: "power2.out",
        onUpdate: () => { el.textContent = formatCount(el, state.v); },
      }),
    });
  });

  // texto do rodapé entra de lados opostos
  const footerBig = document.querySelector(".footer__big");
  gsap.fromTo(footerBig.children, { xPercent: (i) => (i ? 18 : -18) }, {
    xPercent: 0,
    ease: "none",
    scrollTrigger: { trigger: footerBig, start: "top bottom", end: "top 50%", scrub: 0.8 },
  });

  // =====================================================
  // 6. MOUSE — parallax discreto e botões magnéticos
  // =====================================================
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const layers = [
      { el: q(".hero__line--1")[0], depth: 16 },
      { el: q(".hero__line--2")[0], depth: 26 },
    ].map(({ el, depth }) => ({
      depth,
      x: gsap.quickTo(el, "x", { duration: 1.4, ease: "power3.out" }),
      y: gsap.quickTo(el, "y", { duration: 1.4, ease: "power3.out" }),
    }));

    hero.addEventListener("pointermove", (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      layers.forEach((l) => { l.x(nx * l.depth); l.y(ny * l.depth * 0.5); });
    });

    hero.addEventListener("pointerleave", () => layers.forEach((l) => { l.x(0); l.y(0); }));

    document.querySelectorAll(".btn").forEach((btn) => {
      const mx = gsap.quickTo(btn, "x", { duration: 0.6, ease: "power3.out" });
      const my = gsap.quickTo(btn, "y", { duration: 0.6, ease: "power3.out" });
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * 0.18);
        my((e.clientY - r.top - r.height / 2) * 0.3);
      });
      btn.addEventListener("pointerleave", () => { mx(0); my(0); });
    });
  }

  // fontes e imagens mudam medidas: recalcula
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
