// mios.js - versión corregida y robusta
// Expone window.mostrarMios y maneja correctamente la colección guardada en localStorage.

function obtenerMisDigis() {
  try {
    const raw = localStorage.getItem("misDigis") || "[]";
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter(d => d && d.name && d.img);
  } catch (e) {
    console.error("Error leyendo misDigis desde localStorage:", e);
    return [];
  }
}

function mostrarMios() {
  // Obtener estado actual (no usar variable global estática)
  const misDigis = obtenerMisDigis();
  const app = document.getElementById("app");
  if (!app) return;

  if (!misDigis.length) {
    app.innerHTML = `
      <section class="c-mios">
        <p class="loading">Aún no tienes Digimon en tu colección.</p>
        <p style="color:var(--text-muted); margin-top:8px;">Ve a "Lista" para buscar Digimon y añádelos a tu colección.</p>
      </section>
    `;
    return;
  }

  const cont = document.createElement("section");
  cont.className = "c-lista c-mios";

  misDigis.forEach(d => {
    const card = document.createElement("div");
    card.className = "c-lista-item";

    const img = document.createElement("img");
    img.src = d.img;
    img.alt = d.name;
    img.loading = "lazy";
    img.addEventListener("click", () => {
      // abrir detalle al click en imagen
      if (typeof window.mostrarDetalle === "function") window.mostrarDetalle(d.name);
    });

    const h3 = document.createElement("h3");
    h3.textContent = d.name;

    const span = document.createElement("span");
    span.textContent = d.level || "Nivel desconocido";

    // Opcional: botón pequeño para eliminar de colección
    const controls = document.createElement("div");
    controls.style.marginTop = "8px";
    controls.style.display = "flex";
    controls.style.gap = "8px";

    const btnRemove = document.createElement("button");
    btnRemove.textContent = "Eliminar";
    btnRemove.className = "btn-remove";
    btnRemove.style.padding = "6px 8px";
    btnRemove.style.borderRadius = "8px";
    btnRemove.style.border = "1px solid rgba(255,255,255,0.06)";
    btnRemove.style.background = "transparent";
    btnRemove.style.color = "var(--text-main)";
    btnRemove.addEventListener("click", (ev) => {
      ev.stopPropagation();
      eliminarDeColeccion(d.name);
      mostrarMios(); // re-render
      if (typeof mostrarToast === "function") mostrarToast("🗑️ Eliminado de tu colección");
    });

    controls.appendChild(btnRemove);

    card.appendChild(img);
    card.appendChild(h3);
    card.appendChild(span);
    card.appendChild(controls);

    cont.appendChild(card);
  });

  app.innerHTML = "";
  const title = document.createElement("h2");
  title.textContent = "Mi colección";
  app.appendChild(title);
  app.appendChild(cont);
}

function eliminarDeColeccion(name) {
  try {
    const arr = obtenerMisDigis();
    const idx = arr.findIndex(x => x.name === name);
    if (idx === -1) return;
    arr.splice(idx, 1);
    localStorage.setItem("misDigis", JSON.stringify(arr));
  } catch (e) {
    console.error("Error eliminando de colección:", e);
  }
}

// Exponer globalmente
window.mostrarMios = mostrarMios;
window.eliminarDeColeccion = eliminarDeColeccion;

