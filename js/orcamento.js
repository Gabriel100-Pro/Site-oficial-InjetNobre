// =====================================================
// Catálogo completo + orçamento (lista → WhatsApp)
// =====================================================
(() => {
  const D = window.INJET;
  const KEY = "injet-orcamento";
  const MAX = 99999;
  const byRef = Object.fromEntries(D.produtos.map((p) => [p.ref, p]));
  const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const $ = (s, r = document) => r.querySelector(s);

  const quote = $("#orcamento");
  const catalog = $("#catalogo");
  const list = $("[data-quote-list]");
  const note = $("[data-quote-note]");
  const send = $("[data-quote-send]");
  const status = $("[data-status]");

  // ---------- estado ----------
  let items = {};
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) || {};
    Object.entries(saved).forEach(([ref, q]) => { if (byRef[ref] && q > 0) items[ref] = clamp(q); });
  } catch { /* sem armazenamento: a lista vale só para esta visita */ }

  function clamp(n) { return Math.min(MAX, Math.max(1, Math.round(Number(n)) || 1)); }
  const step = (p) => (p.estojo ? 50 : 10);
  const firstQty = (p) => (p.estojo ? D.minimoEstojos : 10);

  function summary() {
    let total = 0, estojos = 0, units = 0;
    Object.entries(items).forEach(([ref, q]) => {
      total += byRef[ref].preco * q;
      units += q;
      if (byRef[ref].estojo) estojos += q;
    });
    const missing = estojos ? Math.max(0, D.minimoEstojos - estojos) : 0;
    return { total, units, missing };
  }

  function message() {
    const lines = Object.entries(items).map(([ref, q]) => {
      const p = byRef[ref];
      return `• ${p.nome} – ${p.variante} – ${q} un. (${brl(p.preco * q)})`;
    });
    return `Olá! Quero um orçamento da Injet Nobre:\n\n${lines.join("\n")}\n\nTotal estimado: ${brl(summary().total)}`;
  }

  // ---------- desenho ----------
  function refresh() {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* idem */ }
    const { total, units, missing } = summary();
    const n = Object.keys(items).length;

    document.querySelectorAll("[data-quote-count]").forEach((el) => {
      el.textContent = n;
      el.hidden = !n;
    });
    $("[data-quote-total]").textContent = brl(total);
    $("[data-quote-empty]").hidden = n > 0;
    $("[data-quote-foot]").hidden = !n;

    note.textContent = missing
      ? `Faltam ${missing} estojos para o pedido mínimo de ${D.minimoEstojos} unidades. Pode misturar as cores.`
      : `${units.toLocaleString("pt-BR")} unidades. Frete e prazo são combinados com a equipe.`;
    note.classList.toggle("is-warn", missing > 0);

    const ok = n > 0 && !missing;
    send.setAttribute("aria-disabled", String(!ok));
    if (ok) send.href = `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(message())}`;
    else send.removeAttribute("href");

    Object.entries(items).forEach(([ref, q]) => {
      const sub = $(`[data-line="${ref}"] [data-sub]`);
      if (sub) sub.textContent = brl(byRef[ref].preco * q);
    });
  }

  function drawList() {
    list.innerHTML = Object.entries(items).map(([ref, q]) => {
      const p = byRef[ref];
      const name = `${p.nome} ${p.variante}`;
      return `<li class="line" data-line="${ref}">
        <img src="assets/site/produtos/${p.foto}-460.webp" width="72" height="72" alt="" loading="lazy" />
        <div class="line__text"><strong>${p.nome}</strong><span>${p.variante} · ${brl(p.preco)}/un.</span></div>
        <div class="qty">
          <button type="button" data-step="-1" aria-label="Diminuir ${name}">−</button>
          <input type="number" min="1" max="${MAX}" value="${q}" inputmode="numeric" aria-label="Quantidade de ${name}" />
          <button type="button" data-step="1" aria-label="Aumentar ${name}">+</button>
        </div>
        <span class="line__sub" data-sub></span>
        <button type="button" class="line__del" data-del aria-label="Remover ${name}">Remover</button>
      </li>`;
    }).join("");
    refresh();
  }

  function add(ref) {
    const p = byRef[ref];
    if (!p) return;
    items[ref] = items[ref] ? clamp(items[ref] + step(p)) : firstQty(p);
    drawList();
    status.textContent = `${p.nome} ${p.variante}: ${items[ref]} unidades no orçamento.`;
  }

  // ---------- catálogo completo ----------
  const groups = [...new Set(D.produtos.map((p) => p.linha))];
  $("[data-catalog]").innerHTML = groups.map((g) => `
    <section class="cat" data-line-name="${g}"><h3 tabindex="-1">${g}</h3><ul>${D.produtos.filter((p) => p.linha === g).map((p) => `
      <li>
        <img src="assets/site/produtos/${p.foto}-460.webp" width="460" height="460" alt="${p.nome} ${p.variante.toLowerCase()}" loading="lazy" />
        <strong>${p.nome}</strong><span>${p.variante}</span><b>${brl(p.preco)}<small> /un.</small></b>
        <button type="button" class="btn btn--line" data-add="${p.ref}">Adicionar<span class="sr"> ${p.nome} ${p.variante} ao orçamento</span></button>
      </li>`).join("")}</ul></section>`).join("");

  // ---------- eventos ----------
  list.addEventListener("click", (e) => {
    const line = e.target.closest("[data-line]");
    if (!line) return;
    const ref = line.dataset.line;
    if (e.target.closest("[data-del]")) {
      delete items[ref];
      drawList();
      $("[data-close]", quote).focus();
      return;
    }
    const btn = e.target.closest("[data-step]");
    if (btn) {
      items[ref] = clamp(items[ref] + step(byRef[ref]) * Number(btn.dataset.step));
      $("input", line).value = items[ref];
      refresh();
    }
  });
  list.addEventListener("input", (e) => {
    const line = e.target.closest("[data-line]");
    items[line.dataset.line] = clamp(e.target.value);
    refresh();
  });
  list.addEventListener("change", (e) => {
    e.target.value = items[e.target.closest("[data-line]").dataset.line];
  });

  document.addEventListener("click", (e) => {
    const addBtn = e.target.closest("[data-add]");
    if (addBtn) {
      add(addBtn.dataset.add);
      if (addBtn.closest("#catalogo")) {
        const label = addBtn.firstChild;
        label.textContent = "Adicionado";
        setTimeout(() => { label.textContent = "Adicionar"; }, 1600);
      } else {
        quote.showModal();
      }
    }
    if (e.target.closest("[data-open-quote]")) {
      if (catalog.open) catalog.close();
      if (!quote.open) quote.showModal();
    }
    const openCat = e.target.closest("[data-open-catalog]");
    if (openCat) {
      if (quote.open) quote.close();
      if (!catalog.open) catalog.showModal();
      const line = openCat.dataset.openCatalog;
      const target = line && catalog.querySelector(`[data-line-name="${line}"] h3`);
      catalog.scrollTop = 0;
      if (target) { target.scrollIntoView(); target.focus({ preventScroll: true }); }
    }
    if (e.target.closest("[data-close]")) e.target.closest("dialog").close();
    if (e.target.matches("dialog")) e.target.close(); // clique fora
  });

  drawList();
})();
