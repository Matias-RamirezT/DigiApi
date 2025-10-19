// lista.js con mejora de búsqueda + filtro por nivel
let digimonesFiltrados = [];

function mostrarLista(digimones) {
  digimonesFiltrados = digimones;
  const app = document.getElementById("app");
  app.innerHTML = `
    <div class="buscador-filtros">
      <input type="text" id="buscador" class="c-buscador buscador-input" placeholder="Buscar digimon...">
      <select id="filtroNivel" class="c-buscador filtro-select">
        <option value="" disabled selected>Filtrar por nivel</option>
        <option value="">Todos los niveles</option>
        <option value="Rookie">Rookie</option>
        <option value="Champion">Champion</option>
        <option value="Ultimate">Ultimate</option>
        <option value="Mega">Mega</option>
      </select>
    </div>
    <section id="listaDigis" class="c-lista"></section> 
    `;
    
  document.getElementById("buscador").addEventListener("input", filtrarDigimones);
  document.getElementById("filtroNivel").addEventListener("change", filtrarDigimones);
  renderLista(digimonesFiltrados);
}

function filtrarDigimones() {
  const texto = document.getElementById("buscador").value.toLowerCase();
  const nivel = document.getElementById("filtroNivel").value;
  const filtrados = window.digimones.filter(d => {
    const coincideTexto = d.name.toLowerCase().includes(texto);
    const coincideNivel = nivel ? d.level === nivel : true;
    return coincideTexto && coincideNivel;
  });
  renderLista(filtrados);
}

function renderLista(lista) {
  const cont = document.getElementById("listaDigis");
  cont.innerHTML = lista.map(d => `
    <div class='c-lista-item' onclick="mostrarDetalle('${d.name}')">
      <img src="${d.img}" alt="${d.name}">
      <h3>${d.name}</h3>
      <span>${d.level}</span>
    </div>`).join("");
}

window.mostrarLista = mostrarLista;







