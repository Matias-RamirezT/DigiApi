// datos.js - Landing informativa (reemplaza el antiguo mostrarDatos)
let favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];
let misDigis = JSON.parse(localStorage.getItem("misDigis")) || [];

misDigis = misDigis.filter(d => d && d.name && d.img); // limpieza ligera

// Mostrar la landing informativa (mostrada automáticamente al entrar)
function mostrarLanding() {
  const app = document.getElementById("app");
  app.innerHTML = `
    <section class="c-landing">
      <div class="landing-hero">
        <div class="landing-hero-inner">
          ${getLogoHTML()}
          <h1 class="landing-title">Digivice · Explorador Digital</h1>
          <p class="landing-sub">Bienvenido a tu Digivice — explora, escanea y descubre cadenas de evolución. 
          Reúne tu colección y conoce las estadísticas de tus Digimon favoritos.</p>
        </div>
      </div>

      <div class="landing-content">
        <div class="landing-row">
          <div class="landing-card">
            <h3>Explora</h3>
            <p>Busca entre cientos de Digimon, filtra por nivel y consulta fichas detalladas.</p>
          </div>
          <div class="landing-card">
            <h3>Escanea</h3>
            <p>Usa el Escáner (Digivice) para visualizar posibles evoluciones en tiempo real.</p>
          </div>
        </div>

        <div class="landing-row">
          <div class="landing-note">
            <small>Consejo: usa la barra de navegación para acceder a tu colección, favoritos y al escáner evolutivo.</small>
          </div>
        </div>
      </div>
    </section>
  `;
  // no botón "start" por requerimiento; el usuario puede navegar con la navbar o deslizar
}

// Mantengo mostrarDatos como fallback / info compacta cuando se presione "Usuario"
function mostrarDatos() {
  const app = document.getElementById("app");
  app.innerHTML = `
    <section class="c-datos">
      <h2>Perfil</h2>
      <div class="datos-grid">
        <div class="card">
          <h3>Entrenador Digital</h3>
          <p>Favoritos: <strong>${(JSON.parse(localStorage.getItem("favoritos")) || []).length}</strong></p>
        </div>
        <div class="card">
          <h3>Colección</h3>
          <p>Mis Digimon: <strong>${(JSON.parse(localStorage.getItem("misDigis")) || []).length}</strong></p>
        </div>
      </div>
      <p style="margin-top:12px; color:var(--text-muted)">Visita la sección "Colección" para administrar tus Digimon.</p>
    </section>
  `;
}

// Helper: si tienes un logo en assets usa esa ruta; si no, renderiza un SVG simple
function getLogoHTML() {
  // intenta usar rutas comunes; si no existen visualmente, el <img> fallará y se muestra el SVG
  const possibleLogoPath = "assets/digimon-logo.png"; // pon tu logo ahí si lo tienes
  // No hacemos check de existencia por JS (evitar fetch). Mostramos <img> con fallback SVG usando <picture>.
  return `
    <picture class="landing-logo">
      <img src="${possibleLogoPath}" alt="Digimon" onerror="this.style.display='none'; this.nextElementSibling.style.display='block'"/>
      <svg class="landing-logo-fallback" xmlns="http://www.w3.org/2000/svg" width="160" height="40" viewBox="0 0 160 40" style="display:none">
        <rect width="160" height="40" rx="8" fill="#0b1220"/>
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family='Poppins,system-ui,sans-serif' font-weight="700" font-size="14" fill="#ffda3a">DIGIVICE</text>
      </svg>
    </picture>
  `;
}

// Exports for other modules
window.mostrarLanding = mostrarLanding;
window.mostrarDatos = mostrarDatos;

