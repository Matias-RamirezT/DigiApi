// api.js - carga de Digimon + mostrar Landing al iniciar
window.digimones = [];

// Cargar datos desde la API (no forzamos render al cargar; dejamos que la navegación lo haga)
async function cargarDigimones() {
  try {
    const res = await fetch("https://digimon-api.vercel.app/api/digimon");
    const data = await res.json();
    // normalizamos y guardamos
    window.digimones = Array.isArray(data) ? data.filter(d => d && d.name && d.img) : [];
    console.log("Digimones cargados:", window.digimones.length);
    // opcional: si el usuario ya está en la vista lista y la app la necesita, puedes llamar mostrarLista(window.digimones)
  } catch (err) {
    console.error("Error cargando Digimones:", err);
    const app = document.getElementById("app");
    // si el app está vacío, mostramos error friendly
    if (app && app.innerHTML.trim() === "") {
      app.innerHTML = `<p class="error">Error cargando datos: ${err.message || err}</p>`;
    }
  }
}

// Al cargar la página: mostrar landing inmediatamente y continuar con fetch en background
document.addEventListener("DOMContentLoaded", () => {
  if (typeof mostrarLanding === "function") mostrarLanding();
  // inmediatemente carga datos en background
  cargarDigimones();
});


