document.addEventListener('DOMContentLoaded', () => {
  marcarNavActiva();
  iniciarFiltros();
  iniciarVisados();
});
 
function marcarNavActiva() {
  const links = document.querySelectorAll('.nav-link');
  const current = window.location.pathname.split('/').pop() || 'index.html';

  links.forEach(link => {
    const href = link.getAttribute('href')?.split(/[?#]/)[0] || '';
    const target = href.split('/').pop() || 'index.html';
    link.classList.toggle('activo', target === current);
  });
}

function iniciarFiltros() {
  const botones = document.querySelectorAll('.btn-filtro');
  const cards = document.querySelectorAll('.destino-card');
  if (!botones.length) return;

  botones.forEach(btn => {
    btn.addEventListener('click', () => {
      botones.forEach(b => b.classList.remove('activo'));
      btn.classList.add('activo');

      const filtro = btn.dataset.filtro;
      cards.forEach((card, i) => {
        const visible = filtro === 'todos' || card.dataset.categoria === filtro;
        card.style.display = visible ? 'block' : 'none';
        if (!visible) return;

        card.style.animationDelay = `${i * 0.05}s`;
        card.classList.remove('fade-in');
        void card.offsetWidth;
        card.classList.add('fade-in');
      });
    });
  });
}


/* FUncion para hacer desplegable la eleccion de pais*/ 

function iniciarVisados() {
  const select = document.getElementById('select-pais');
  const resultado = document.getElementById('resultado-visa');
  if (!select || !resultado) return;

  let datos = null;

  function render(data) {
    if (!data) {
      resultado.classList.remove('visible');
      resultado.innerHTML = '';
      return;
    }

    const docs = (data.documentos || []).map(d => `<li>${d}</li>`).join('');

    resultado.classList.add('visible');
    resultado.innerHTML = `
      <h2>${data.titulo}</h2>
      <div class="req-visa"><h1>${data.resumen}</h1></div>
      <div class="datos-visa">
        <div>
          <h3>DURACIÓN</h3>
          <p>${data.duracion}</p>
        </div>
        <div>
          <h3>COSTE</h3>
          <p>${data.coste}</p>
        </div>
        <div>
          <h3>REQUISITOS</h3>
          <p>${data.requisitos}</p>
        </div>
      </div>
      <div>
        <h3>DOCUMENTOS REQUERIDOS</h3>
        <ul>
          ${docs}
        </ul>
      </div>
      <div>
        <h3>VACUNAS Y SALUD</h3>
        <div>
          <p>${data.vacunas}</p>
        </div>
      </div>
    `;
  }

  // Cargar datos desde el JSON (ruta relativa desde la página modulos/visados.html)
  fetch('../json/visados.json')
    .then(resp => {
      if (!resp.ok) throw new Error('Network response was not ok');
      return resp.json();
    })
    .then(json => {
      datos = json;

      select.addEventListener('change', () => {
        const val = select.value;
        render(datos[val]);
      });

      if (select.value) render(datos[select.value]);
    })
    .catch(err => {
      console.error('Error cargando visados.json', err);
      resultado.classList.add('visible');
      resultado.innerHTML = '<p class="error">No se pudo cargar la información de visados.</p>';
    });
}




