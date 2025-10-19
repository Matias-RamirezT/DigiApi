// favoritos.js - versión robusta y sincronizada con localStorage
// Usa window.favoritos como estado único

function getFavoritos() {
  try {
    // priorizamos window.favoritos si ya existe (evita parsear repetidamente)
    if (Array.isArray(window.favoritos)) {
      // asegúrate de que esté sincronizado con localStorage
      localStorage.setItem("favoritos", JSON.stringify(window.favoritos));
      return window.favoritos;
    }
    const raw = localStorage.getItem("favoritos") || "[]";
    const arr = JSON.parse(raw);
    window.favoritos = Array.isArray(arr) ? arr.filter(d => d && d.name && d.img) : [];
    // sincronizar por si acaso
    localStorage.setItem("favoritos", JSON.stringify(window.favoritos));
    return window.favoritos;
  } catch (e) {
    console.error("Error leyendo favoritos:", e);
    window.favoritos = [];
    localStorage.setItem("favoritos", JSON.stringify([]));
    return window.favoritos;
  }
}

function guardarFavoritos(favs) {
  try {
    window.favoritos = Array.isArray(favs) ? favs : [];
    localStorage.setItem("favoritos", JSON.stringify(window.favoritos));
  } catch (e) {
    console.error("Error guardando favoritos:", e);
  }
}

function mostrarFavoritos() {
  const app = document.getElementById("app");
  if (!app) return;

  const favoritos = getFavoritos();

  if (!favoritos.length) {
    app.innerHTML = `<section class="c-lista"><p class="loading">No tienes favoritos aún.</p></section>`;
    return;
  }

  const cont = document.createElement("section");
  cont.className = "c-lista";

  favoritos.forEach(f => {
    const card = document.createElement("div");
    card.className = "c-lista-item";

    const img = document.createElement("img");
    img.src = f.img;
    img.alt = f.name;
    img.loading = "lazy";
    img.addEventListener("click", () => {
      if (typeof window.mostrarDetalle === "function") window.mostrarDetalle(f.name);
    });

    const h3 = document.createElement("h3");
    h3.textContent = f.name;

    const span = document.createElement("span");
    span.textContent = f.level || "Nivel";

    const controls = document.createElement("div");
    controls.style.marginTop = "8px";
    controls.style.display = "flex";
    controls.style.gap = "8px";

    const btnRemove = document.createElement("button");
    btnRemove.textContent = "Quitar";
    btnRemove.className = "btn-remove";
    btnRemove.style.padding = "6px 8px";
    btnRemove.style.borderRadius = "8px";
    btnRemove.style.border = "1px solid rgba(255,255,255,0.06)";
    btnRemove.style.background = "transparent";
    btnRemove.style.color = "var(--text-main)";
    btnRemove.addEventListener("click", (ev) => {
      ev.stopPropagation();
      quitarFavorito(f.name);
      mostrarFavoritos();
      if (typeof mostrarToast === "function") mostrarToast("🗑️ Favorito eliminado");
    });

    controls.appendChild(btnRemove);

    card.appendChild(img);
    card.appendChild(h3);
    card.appendChild(span);
    card.appendChild(controls);

    cont.appendChild(card);
  });

  app.innerHTML = `<h2>Favoritos</h2>`;
  app.appendChild(cont);
}

// Quitar favorito por nombre
function quitarFavorito(name) {
  try {
    const favs = getFavoritos();
    const idx = favs.findIndex(x => x.name === name);
    if (idx === -1) return;
    favs.splice(idx, 1);
    guardarFavoritos(favs);
  } catch (e) {
    console.error("Error quitando favorito:", e);
  }
}

// Función util para alternar favorito (útil si otros módulos llaman a toggleFavorito)
function toggleFavoritoDesdeFavoritos(d) {
  const favs = getFavoritos();
  const idx = favs.findIndex(x => x.name === d.name);
  if (idx !== -1) {
    favs.splice(idx, 1);
    if (typeof mostrarToast === "function") mostrarToast("🗑️ Favorito eliminado");
  } else {
    favs.push(d);
    if (typeof mostrarToast === "function") mostrarToast("❤️ Añadido a Favoritos");
  }
  guardarFavoritos(favs);
}

// Exponer funciones globales para interoperabilidad
window.getFavoritos = getFavoritos;
window.mostrarFavoritos = mostrarFavoritos;
window.quitarFavorito = quitarFavorito;
window.toggleFavorito = function(d) { // compatibilidad con llamadas antiguas
  toggleFavoritoDesdeFavoritos(d);
};


