// evolucion.js - Página completa (remplaza overlay) versión D-Arc

const LEVELS_ORDER = ["Fresh","In-Training","Rookie","Champion","Ultimate","Mega","Armor","Hybrid"];
function indexLevel(level) {
  if (!level) return -1;
  const idx = LEVELS_ORDER.findIndex(l => level.toLowerCase().includes(l.toLowerCase()));
  return idx === -1 ? LEVELS_ORDER.length : idx;
}

function agregarMio(d) {
  try {
    const misDigis = JSON.parse(localStorage.getItem("misDigis") || "[]");
    if (!misDigis.some(x => x.name === d.name)) {
      misDigis.push(d);
      localStorage.setItem("misDigis", JSON.stringify(misDigis));
      if (typeof mostrarToast === "function") mostrarToast("✅ Añadido a tu colección");
    }
  } catch (e) {
    console.error("Error agregando a colección:", e);
  }
}

function scanAnimationCard(card) {
  card.classList.add("scanning");
  return new Promise(resolve => {
    setTimeout(() => {
      card.classList.remove("scanning");
      resolve();
    }, 800);
  });
}

function pickEvolutions(base, allDigimones, limit = 3) {
  const baseIdx = indexLevel(base.level);
  let superiores = allDigimones.filter(d => indexLevel(d.level) > baseIdx && d.img && d.name && d.name !== base.name);
  if (superiores.length < limit) {
    const pool = allDigimones.filter(d => indexLevel(d.level) >= baseIdx && d.img && d.name && d.name !== base.name);
    superiores = Array.from(new Set([...superiores, ...pool]));
  }
  for (let i = superiores.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [superiores[i], superiores[j]] = [superiores[j], superiores[i]];
  }
  return superiores.slice(0, Math.min(limit, superiores.length));
}

function crearCardLista(d) {
  const el = document.createElement("div");
  el.className = "scan-item";
  el.dataset.name = d.name;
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

function mostrarAleatorio(digimones = []) {
  const pool = Array.isArray(digimones) ? digimones.filter(d => d && d.img && d.name) : [];
  if (!pool.length) {
    document.getElementById("app").innerHTML = `<p class="error">No hay Digimon disponibles.</p>`;
    return;
  }

  const app = document.getElementById("app");
  app.innerHTML = `
    <div class="evo-page">
      <h2>Evolución / Escáner D-Arc</h2>
      <div class="scan-controls">
        <input id="scan-buscar" class="c-buscador" placeholder="Buscar Digimon base..." autocomplete="off" />
        <div class="scan-filter">
          <button data-filter="rookie" class="filter-btn active">Rookie</button>
          <button data-filter="all" class="filter-btn">Todos</button>
        </div>
      </div>
      <div id="scan-list" class="scan-list"></div>
      <div id="evo-result" class="evo-result"></div>
    </div>
  `;

  const listEl = app.querySelector("#scan-list");
  const resultEl = app.querySelector("#evo-result");
  const input = app.querySelector("#scan-buscar");
  const filterBtns = Array.from(app.querySelectorAll(".filter-btn"));

  function renderItems(filter = "rookie", query = "") {
    listEl.innerHTML = "";
    let items = pool.slice();
    if (filter === "rookie") items = items.filter(d => indexLevel(d.level) === LEVELS_ORDER.indexOf("Rookie"));
    if (query) items = items.filter(d => d.name.toLowerCase().includes(query.toLowerCase()));
    if (!items.length) {
      listEl.innerHTML = `<p class="loading">No se encontraron Digimon.</p>`;
      return;
    }
    const frag = document.createDocumentFragment();
    items.forEach(d => frag.appendChild(crearCardLista(d)));
    listEl.appendChild(frag);
  }

  listEl.addEventListener("click", async e => {
    const item = e.target.closest(".scan-item");
    if (!item) return;
    const name = item.dataset.name;
    const selected = pool.find(d => d.name === name);
    if (!selected) return;

    await scanAnimationCard(item);
    const candidatos = pickEvolutions(selected, pool, 3);

    resultEl.innerHTML = `
      <h3>Posibles evoluciones de <span>${selected.name}</span></h3>
      <div class="evo-grid"></div>
    `;
    const grid = resultEl.querySelector(".evo-grid");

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
      card.addEventListener("click", () => {
        card.classList.add("evolving");
        setTimeout(() => {
          card.classList.remove("evolving");
          card.querySelector(".evo-info").innerHTML = `
            <strong>${c.name}</strong>
            <small>${c.level || ""}</small>
            <div class="evo-buttons-inline">
              <button class="inline-add">➕ Añadir a colección</button>
              <button class="inline-view">🔍 Ver ficha</button>
            </div>
          `;
          card.querySelector(".inline-add").addEventListener("click", ev => {
            ev.stopPropagation();
            agregarMio(c);
          });
          card.querySelector(".inline-view").addEventListener("click", ev => {
            ev.stopPropagation();
            if (typeof mostrarDetalle === "function") mostrarDetalle(c.name);
          });
        }, 700);
      });
      grid.appendChild(card);
    });
  });

  renderItems("rookie");
  input.addEventListener("input", ev => {
    const activeFilter = filterBtns.find(b => b.classList.contains("active"))?.dataset.filter || "rookie";
    renderItems(activeFilter, ev.target.value);
  });
  filterBtns.forEach(b => b.addEventListener("click", () => {
    filterBtns.forEach(x => x.classList.remove("active"));
    b.classList.add("active");
    renderItems(b.dataset.filter, input.value);
  }));
}

window.mostrarAleatorio = mostrarAleatorio;
window.agregarMio = agregarMio;
