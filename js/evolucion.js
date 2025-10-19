// aleatorio.js - Versión corregida y optimizada (Escáner / Digi-Evolución interactivo)
// Basado en el diseño Digivice D-Arc (sin sonidos). Click en la IMAGEN para seleccionar.

const LEVELS_ORDER = [
  "Fresh","In-Training","Rookie","Champion","Ultimate","Mega","Armor","Hybrid"
];

function indexLevel(level) {
  if (!level) return -1;
  const idx = LEVELS_ORDER.findIndex(l => level.toLowerCase().includes(l.toLowerCase()));
  return idx === -1 ? LEVELS_ORDER.length : idx;
}

// ---- UTIL: crear overlay y panel ----
function crearOverlay() {
  // Si existe uno previo, elimínalo (evita overlays duplicados)
  const prev = document.querySelector(".scan-overlay");
  if (prev) prev.remove();

  const overlay = document.createElement("div");
  overlay.className = "scan-overlay";
  overlay.innerHTML = `
    <div class="scan-panel" role="dialog" aria-modal="true">
      <header class="scan-header">
        <button class="scan-close" title="Cerrar">✕</button>
        <div>
          <h3>Escáner Digivice — Evolución</h3>
          <p class="scan-sub">Toca la imagen de un Digimon base para escanear posibles evoluciones.</p>
        </div>
      </header>
      <div class="scan-body">
        <div class="scan-controls">
          <input id="scan-buscar" class="c-buscador" placeholder="Buscar Digimon base..." autocomplete="off" />
          <div class="scan-filter">Mostrar: 
            <button data-filter="rookie" class="filter-btn active">Rookie</button>
            <button data-filter="all" class="filter-btn">Todos</button>
          </div>
        </div>
        <div id="scan-list" class="scan-list" aria-live="polite"></div>
      </div>
      <footer class="scan-footer">
        <small>Interfaz Digivice · Desliza hacia abajo o toca fuera para cerrar</small>
      </footer>
    </div>
  `;

  // cierre y gesto
  overlay.querySelector(".scan-close").addEventListener("click", () => overlay.remove());
  overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });

  // swipe down cerrar (móviles)
  let startY = null;
  const panel = overlay.querySelector(".scan-panel");
  panel.addEventListener("touchstart", (e) => startY = e.touches?.[0]?.clientY ?? null);
  panel.addEventListener("touchmove", (e) => {
    if (startY === null) return;
    const dy = e.touches[0].clientY - startY;
    if (dy > 140) overlay.remove();
  });

  document.body.appendChild(overlay);
  return overlay;
}

// ---- UTIL: tarjeta simple ----
function crearCardLista(d) {
  const el = document.createElement("div");
  el.className = "scan-item";
  el.setAttribute("data-name", d.name);
  el.innerHTML = `
    <div class="scan-item-thumb">
      <img src="${d.img}" alt="${d.name}" loading="lazy" />
    </div>
    <div class="scan-item-info">
      <strong>${d.name}</strong>
      <small>${d.level || "Nivel desconocido"}</small>
    </div>
  `;
  return el;
}

// ---- animación de escaneo (secuencial, cancelable) ----
function scanAnimation(selected, overlay) {
  // aseguramos zona limpia
  const body = overlay.querySelector(".scan-body");
  body.innerHTML = `
    <div class="scanner-wrap">
      <div class="scanner-card">
        <div class="scanner-image"><img src="${selected.img}" alt="${selected.name}"></div>
        <div class="scanner-meta">
          <h2>${selected.name}</h2>
          <p class="scanner-level">${selected.level || "Nivel desconocido"}</p>
          <div class="scanner-line" aria-hidden="true"></div>
          <p class="scanner-status">Escaneando datos...</p>
        </div>
      </div>
      <div class="scanner-loading"><div class="ping" aria-hidden="true"></div></div>
    </div>
  `;

  // Devuelve promesa que se resuelve al terminar animación
  return new Promise(resolve => {
    requestAnimationFrame(() => {
      const line = overlay.querySelector(".scanner-line");
      // forzar reflow para animar
      void line.offsetWidth;
      line.classList.add("active");
      // timeout acorde con CSS (1.1s)
      const done = setTimeout(() => resolve(), 1200);
      // Si el overlay se cierra antes — no pasa nada, la promesa quedará sin resolve pero no rompe la app
      overlay._scanTimeout = done;
    });
  });
}

// ---- elección candidatas (mejoradas) ----
function pickEvolutions(base, allDigimones, limit = 3) {
  const baseIdx = indexLevel(base.level);
  // Preferir niveles superiores
  let superiores = allDigimones.filter(d => indexLevel(d.level) > baseIdx && d.img && d.name && d.name !== base.name);
  // Si no hay suficientes, tomar cualquiera de igual o superior nivel (excluyendo el propio)
  if (superiores.length < limit) {
    const pool = allDigimones.filter(d => indexLevel(d.level) >= baseIdx && d.img && d.name && d.name !== base.name);
    superiores = Array.from(new Set([...superiores, ...pool])); // unir y evitar repetidos
  }
  // mezclar y cortar
  for (let i = superiores.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [superiores[i], superiores[j]] = [superiores[j], superiores[i]];
  }
  return superiores.slice(0, Math.min(limit, superiores.length));
}

// ---- mostrar evoluciones simplificado (click en imagen hace todo) ----
function mostrarEvolucionesUI(base, candidatos, overlay) {
  const body = overlay.querySelector(".scan-body");
  body.innerHTML = `
    <section class="evo-result">
      <header class="evo-header">
        <h3>Posibles evoluciones de <span>${base.name}</span></h3>
        <p class="muted">Toca la imagen de una evolución para ver la ficha o añadir a tu colección.</p>
      </header>
      <div class="evo-grid" id="evo-grid"></div>
      <div class="evo-footer" style="text-align:center;margin-top:12px;">
        <button class="scan-close primary">Cerrar</button>
      </div>
    </section>
  `;

  const grid = document.getElementById("evo-grid");
  candidatos.forEach(c => {
    const card = document.createElement("div");
    card.className = "evo-card";
    card.innerHTML = `
      <div class="evo-art"><img src="${c.img}" alt="${c.name}" loading="lazy"></div>
      <div class="evo-info">
        <strong>${c.name}</strong>
        <small>${c.level || ""}</small>
      </div>
    `;
    // click en toda la tarjeta (imagen incluida) abre opciones (sin botones extra)
    card.addEventListener("click", () => {
      // mostrar micro-animación local
      card.classList.add("evolving");
      setTimeout(() => {
        // reemplazamos contenido de la card por opciones
        card.classList.remove("evolving");
        card.querySelector(".evo-info").innerHTML = `
          <strong>${c.name}</strong>
          <small>${c.level || ""}</small>
          <div class="evo-buttons-inline">
            <button class="inline-add">➕ Añadir a colección</button>
            <button class="inline-view">🔍 Ver ficha</button>
          </div>
        `;
        // handlers
        card.querySelector(".inline-view").addEventListener("click", (ev) => {
          ev.stopPropagation();
          overlay.remove();
          if (typeof mostrarDetalle === "function") mostrarDetalle(c.name);
        });
        card.querySelector(".inline-add").addEventListener("click", (ev) => {
          ev.stopPropagation();
          if (typeof agregarMio === "function") agregarMio(c);
          if (typeof mostrarToast === "function") mostrarToast("✅ Añadido a tu colección");
        });
      }, 700);
    });
    grid.appendChild(card);
  });

  // cerrar
  const closeBtn = body.querySelector(".scan-close");
  if (closeBtn) closeBtn.addEventListener("click", () => overlay.remove());
}

// ---- función principal ----
function mostrarAleatorio(digimones = []) {
  const pool = Array.isArray(digimones) ? digimones.filter(d => d && d.img && d.name) : [];
  if (!pool.length) {
    document.getElementById("app").innerHTML = `<p class="error">No hay Digimon disponibles.</p>`;
    return;
  }

  const overlay = crearOverlay();
  const listEl = overlay.querySelector("#scan-list");
  const input = overlay.querySelector("#scan-buscar");
  const filterBtns = Array.from(overlay.querySelectorAll(".filter-btn"));

  // Render inicial con filtro rookie
  function renderItems(filter = "rookie", query = "") {
    listEl.innerHTML = "";
    const q = (query || "").trim().toLowerCase();
    let items = pool.slice();
    if (filter === "rookie") {
      items = items.filter(d => indexLevel(d.level) === LEVELS_ORDER.indexOf("Rookie"));
    }
    if (q) {
      items = items.filter(d => d.name.toLowerCase().includes(q));
    }
    if (!items.length) {
      listEl.innerHTML = `<p class="loading">No se encontraron Digimon.</p>`;
      return;
    }

    const frag = document.createDocumentFragment();
    items.forEach(d => frag.appendChild(crearCardLista(d)));
    listEl.appendChild(frag);
  }

  // delegación: un listener para clicks en scan-list
  listEl.addEventListener("click", async (e) => {
    const item = e.target.closest(".scan-item");
    if (!item) return;
    const name = item.dataset.name;
    if (!name) return;

    // encontrar objeto, ejecutar animación y mostrar evoluciones
    const selected = pool.find(x => x.name === name);
    if (!selected) return;

    // cancelar cualquier timeout previo
    if (overlay._scanTimeout) clearTimeout(overlay._scanTimeout);

    await scanAnimation(selected, overlay);
    const candidatos = pickEvolutions(selected, pool, 3);
    mostrarEvolucionesUI(selected, candidatos, overlay);
  });

  // filtros y búsqueda
  renderItems("rookie");
  input.addEventListener("input", (ev) => {
    const activeFilter = filterBtns.find(b => b.classList.contains("active"))?.dataset.filter || "rookie";
    renderItems(activeFilter, ev.target.value);
  });
  filterBtns.forEach(b => b.addEventListener("click", () => {
    filterBtns.forEach(x => x.classList.remove("active"));
    b.classList.add("active");
    const q = input.value;
    renderItems(b.dataset.filter, q);
  }));
}






