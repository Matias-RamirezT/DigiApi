// detalle.js (actualización para botón de favoritos en tiempo real sin recargar)
window.favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];

// Función para notificar cambios de favoritos
function actualizarFavoritos() {
  localStorage.setItem("favoritos", JSON.stringify(window.favoritos));
  window.dispatchEvent(new CustomEvent("favoritosActualizados", { detail: window.favoritos }));
}

async function mostrarDetalle(nombre) {
  const app = document.getElementById("app");
  if (!nombre) return app.innerHTML = `<p class="error">Ficha inválida.</p>`;

  app.innerHTML = `<p class="loading">Cargando información de ${nombre}...</p>`;

  try {
    const res = await fetch(`https://digimon-api.vercel.app/api/digimon/name/${encodeURIComponent(nombre)}`);
    if (!res.ok) throw new Error("Error al obtener datos");
    const data = await res.json();
    const d = Array.isArray(data) && data[0] ? data[0] : null;
    if (!d) throw new Error("No encontrado");

    const image = d.img || "";
    const level = d.level || "Desconocido";
    const tipo = level.toLowerCase().includes("rookie") ? "Vacuna" :
                 level.toLowerCase().includes("champion") ? "Virus" :
                 level.toLowerCase().includes("ultimate") ? "Datos" : "Desconocido";
    const atributo = level.length > 6 ? "Coraje" : "Sabiduría";
    const poder = Math.floor(Math.random() * 80 + 20);
    const defensa = Math.floor(Math.random() * 80 + 20);
    const velocidad = Math.floor(Math.random() * 80 + 20);

    const esFav = (window.favoritos || []).some(f => f.name === d.name);

    app.innerHTML = `
      <section class="c-detalle fade-in">
        <div class="detalle-grid">
          <div class="detalle-imagen">
            <img src="${image}" alt="${d.name}" loading="lazy">
          </div>
          <div class="detalle-info">
            <h2>${d.name}</h2>
            <p><strong>Nivel:</strong> ${level}</p>
            <p><strong>Tipo:</strong> ${tipo}</p>
            <p><strong>Atributo:</strong> ${atributo}</p>

            <div class="detalle-stats">
              <div><span>⚔️ Ataque:</span> ${poder}</div>
              <div><span>🛡️ Defensa:</span> ${defensa}</div>
              <div><span>💨 Velocidad:</span> ${velocidad}</div>
            </div>

            <div class="detalle-botones">
              <button class="btn-fav" id="favBtn">${esFav ? "❤️ Quitar de Favoritos" : "🤍 Agregar a Favoritos"}</button>
              <button class="btn-add" id="addBtn">➕ Añadir a Colección</button>
            </div>
          </div>
        </div>
      </section>
    `;

    // Referencias a los botones
    const favBtn = document.getElementById("favBtn");
    const addBtn = document.getElementById("addBtn");

    if (favBtn) {
      favBtn.addEventListener("click", () => {
        const idx = window.favoritos.findIndex(f => f.name === d.name);
        if (idx !== -1) {
          // Quitar favorito
          window.favoritos.splice(idx, 1);
          favBtn.textContent = "🤍 Agregar a Favoritos"; // Cambio instantáneo
        } else {
          // Agregar favorito
          window.favoritos.push(d);
          favBtn.textContent = "❤️ Quitar de Favoritos"; // Cambio instantáneo
        }
        actualizarFavoritos(); // sincronizar storage y disparar evento
      });
    }

    if (addBtn) {
      addBtn.addEventListener("click", () => {
        const misDigis = JSON.parse(localStorage.getItem("misDigis")) || [];
        if (!misDigis.some(m => m.name === d.name)) {
          misDigis.push(d);
          localStorage.setItem("misDigis", JSON.stringify(misDigis));
          if (typeof mostrarToast === "function") mostrarToast("✅ Añadido a tu colección");
        }
      });
    }

  } catch (error) {
    console.error("Error al cargar detalle:", error);
    app.innerHTML = `<p class="error">No se encontró información del Digimon.</p>`;
  }
}

// Exponer toggleFavorito global (para otros componentes si necesitan)
function toggleFavorito(d) {
  const idx = window.favoritos.findIndex(f => f.name === d.name);
  if (idx !== -1) window.favoritos.splice(idx, 1);
  else window.favoritos.push(d);
  actualizarFavoritos();
}

window.mostrarDetalle = mostrarDetalle;
window.toggleFavorito = toggleFavorito;

// Escucha global para actualizaciones de favoritos
window.addEventListener("favoritosActualizados", (e) => {
  console.log("Favoritos actualizados en tiempo real:", e.detail);
  // Si quisieras actualizar otros componentes en tiempo real, lo haces aquí
});






