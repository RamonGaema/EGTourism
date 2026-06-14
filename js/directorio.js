

// ── DATOS DE SERVICIOS (cargados desde destinos.json) ─────────────────
let SERVICIOS = [];

// ── ESTADO DE LA APLICACIÓN ─────────────────
let estado = {
  categoriaActiva: 'todos',
  busqueda: '',
  ordenar: 'rating',
  vistaLista: false,
  
};



function estrellas(rating) {
  const llenas = Math.floor(rating);
  const media  = rating % 1 >= 0.5 ? 1 : 0;
  const vacias = 5 - llenas - media;
  return '★'.repeat(llenas) + (media ? '½' : '') + '☆'.repeat(vacias);
}

function getBadgeCategoria(cat) {
  const mapa = {
    hotel:       { clase: 'cat-hotel',       icono: 'ti-building',    texto: 'Hotel' },
    restaurante: { clase: 'cat-restaurante',  icono: 'ti-tools-kitchen-2', texto: 'Restaurante' },
    guia:        { clase: 'cat-guia',         icono: 'ti-map-pin',     texto: 'Guía' },
    transporte:  { clase: 'cat-transporte',   icono: 'ti-car',         texto: 'Transporte' }
  };
  return mapa[cat] || { clase: 'cat-otro', icono: 'ti-layout-grid', texto: cat };
}

function renderTarjeta(s, idx) {
  const b = getBadgeCategoria(s.categoria);
  return `
    <div class="servicio-card" data-id="${s.id}" style="animation-delay:${idx * 0.05}s">
      <div class="card-img">
        <img src="${s.imagen}" alt="${s.nombre}" loading="lazy" />
        <div class="card-badges">
          <span class="badge-cat ${b.clase}">
            <i class="ti ${b.icono}" aria-hidden="true"></i> ${b.texto}
          </span>
        </div>
        ${s.premium ? '<span class="badge-premium">★ Premium</span>' : ''}
        ${s.verificado ? `<span class="badge-verificado"><i class="ti ti-circle-check" aria-hidden="true"></i> Verificado</span>` : ''}
      </div>
      <div class="card-cuerpo">
        <div class="card-top">
          <div class="card-nombre">${s.nombre}</div>
          <div class="card-rating">
            <span class="rating-numero">${s.rating}</span>
            <span class="rating-estrellas" title="${s.rating} estrellas" aria-label="${s.rating} estrellas">${estrellas(s.rating)}</span>
            <span class="rating-total">(${s.reseñas})</span>
          </div>
        </div>
        <div class="card-ubicacion">
          <i class="ti ti-map-pin" aria-hidden="true"></i>
          ${s.ubicacion}
        </div>
        <p class="card-desc">${s.descripcion}</p>
        <div class="card-tags">
          ${s.tags.map(t => `<span class="tag-small">${t}</span>`).join('')}
        </div>
        <div class="card-footer">
          <div class="card-precio">${s.precio}</div>
          <button class="btn-contactar" onclick="abrirContacto(${s.id})">
            <i class="ti ti-phone" aria-hidden="true"></i> Contactar
          </button>
        </div>
      </div>
    </div>
  `;
}


function filtrarServicios() {
  let resultado = [...SERVICIOS];

  if (estado.categoriaActiva !== 'todos') {
    resultado = resultado.filter(s => s.categoria === estado.categoriaActiva);
  }

  if (estado.busqueda.trim()) {
    const q = estado.busqueda.toLowerCase();
    resultado = resultado.filter(s =>
      s.nombre.toLowerCase().includes(q) ||
      s.ubicacion.toLowerCase().includes(q) ||
      s.descripcion.toLowerCase().includes(q) ||
      s.tags.some(t => t.toLowerCase().includes(q))
    );
  }

// :::::::::::: Filtros por CATEGORIA  ::::::::

  const orden = document.getElementById('filtro-orden')?.value || 'rating';
  resultado.sort((a, b) => {
    if (orden === 'rating')   return b.rating - a.rating;
    if (orden === 'precio_asc')  return a.precio_num - b.precio_num;
    if (orden === 'precio_desc') return b.precio_num - a.precio_num;
    if (orden === 'nombre')   return a.nombre.localeCompare(b.nombre);
    return 0;
  });

  return resultado;
}

function renderServicios() {
  const grid  = document.getElementById('servicios-grid');
  const count = document.getElementById('count-servicios');
  if (!grid) return;

  const datos = filtrarServicios();
  count.innerHTML = `<strong>${datos.length}</strong> servicio${datos.length !== 1 ? 's' : ''} encontrado${datos.length !== 1 ? 's' : ''}`;
  grid.innerHTML  = datos.length
    ? datos.map((s, i) => renderTarjeta(s, i)).join('')
    : `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--texto-suave);">
        <i class="ti ti-search-off" style="font-size:36px;display:block;margin-bottom:10px;" aria-hidden="true"></i>
        No se encontraron servicios con esos filtros.
      </div>`;

}

  function generarPillsCategorias() {
    const cont = document.querySelector('.filtros-pills');
    if (!cont) return;
    const categorias = Array.from(new Set(SERVICIOS.map(s => s.categoria))).sort();
    cont.innerHTML = '';

    // añadir "Todos"
    const btnTodos = document.createElement('button');
    btnTodos.className = 'pill activo';
    btnTodos.dataset.cat = 'todos';
    btnTodos.innerHTML = `<i class="ti ti-layout-grid" aria-hidden="true"></i> Todos`;
    cont.appendChild(btnTodos);

    categorias.forEach(cat => {
      const b = getBadgeCategoria(cat);
      const btn = document.createElement('button');
      btn.className = 'pill';
      btn.dataset.cat = cat;
      btn.innerHTML = `<i class="ti ${b.icono}" aria-hidden="true"></i> ${b.texto}`;
      cont.appendChild(btn);
    });
  }

  function setupFiltrosCategoria() {
    document.querySelectorAll('.pill[data-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.pill[data-cat]').forEach(b => b.classList.remove('activo'));
        btn.classList.add('activo');
        estado.categoriaActiva = btn.dataset.cat;
        renderServicios();
      });
    });
  }


// ── CONTACTO RÁPIDO ─────────────────────────
function abrirContacto(id) {
  const s = SERVICIOS.find(x => x.id === id);
  if (!s) return;
  const info = `Tel: ${s.telefono}\nEmail: ${s.email}`;
  alert(`📞 Contactar con ${s.nombre}\n\n${info}`);
}

// ── MODAL DE REGISTRO FREEMIUM ──────────────
function abrirModal() {
  document.getElementById('overlay-registro').classList.add('abierto');
  document.body.style.overflow = 'hidden';
}
function cerrarModal() {
  document.getElementById('overlay-registro').classList.remove('abierto');
  document.body.style.overflow = '';
}

function seleccionarPlan(plan) {
  document.querySelectorAll('.plan-card').forEach(c => c.classList.remove('seleccionado'));
  document.querySelector(`[data-plan="${plan}"]`).classList.add('seleccionado');
}

function enviarRegistro(e) {
  e.preventDefault();
  const nombre   = document.getElementById('reg-nombre').value;
  const email    = document.getElementById('reg-email').value;
  const plan     = document.querySelector('.plan-card.seleccionado')?.dataset.plan || 'basico';
  if (!nombre || !email) { alert('Por favor, completa todos los campos obligatorios.'); return; }
  cerrarModal();
  const planLabel = plan === 'basico' ? 'Básico gratuito' : 'Premium';
  alert(`✅ Solicitud recibida\n\n${nombre}, tu perfil en el plan "${planLabel}" está siendo revisado. Recibirás confirmación en ${email} en 24-48 horas.`);
}

// ── VISTA LISTA / GRID ──────────────────────
function cambiarVista(tipo) {
  const grid = document.getElementById('servicios-grid');
  document.querySelectorAll('.btn-vista').forEach(b => b.classList.remove('activo'));
  document.querySelector(`[data-vista="${tipo}"]`).classList.add('activo');
  if (tipo === 'lista') { grid.classList.add('vista-lista'); estado.vistaLista = true; }
  else                  { grid.classList.remove('vista-lista'); estado.vistaLista = false; }
}

// ── INICIALIZACIÓN ──────────────────────────
document.addEventListener('DOMContentLoaded', () => {

  // Idioma guardado
  const idiomaGuardado = localStorage.getItem('eg_idioma') || 'es';
  document.querySelectorAll('.btn-idioma').forEach(btn => {
    btn.classList.toggle('activo', btn.dataset.lang === idiomaGuardado);
  });

  // Cargar datos con manejo robusto de rutas y errores
  const cargarServicios = async () => {
    try {
      // Intentar diferentes rutas
      const rutas = ['destinos.json', './destinos.json', '../destinos.json'];
      let datos = null;
      
      for (const ruta of rutas) {
        try {
          const resp = await fetch(ruta);
          if (resp.ok) {
            datos = await resp.json();
            console.log('✓ Datos cargados desde:', ruta);
            break;
          }
        } catch (e) {
          continue;
        }
      }
      
      if (!datos) throw new Error('No se pudo cargar destinos.json desde ninguna ruta');
      
      SERVICIOS = datos;
      generarPillsCategorias();
      setupFiltrosCategoria();
      renderServicios();
    } catch (err) {
      console.error('❌ Error cargando destinos.json:', err);
      // Intentar fallback embebido
      if (window.DESTINOS_EMBED && Array.isArray(window.DESTINOS_EMBED)) {
        console.log('Usando fallback embebido...');
        SERVICIOS = window.DESTINOS_EMBED;
        generarPillsCategorias();
        setupFiltrosCategoria();
        renderServicios();
      }
    }
  };

  // Llamar función para cargar datos
  cargarServicios();

  // Buscador
  const inputBusca = document.getElementById('buscador-input');
  if (inputBusca) {
    inputBusca.addEventListener('input', () => {
      estado.busqueda = inputBusca.value;
      renderServicios();
    });
  }

  // Selects
  ['filtro-orden'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', renderServicios);
  });

  // Vista toggle
  document.querySelectorAll('.btn-vista').forEach(btn => {
    btn.addEventListener('click', () => cambiarVista(btn.dataset.vista));
  });

  // Modal cerrar al hacer click fuera
  document.getElementById('overlay-registro')?.addEventListener('click', function(e) {
    if (e.target === this) cerrarModal();
  });

  // Menú móvil
  const btnMenu   = document.getElementById('btn-menu');
  const navMobile = document.getElementById('nav-mobile');
  if (btnMenu && navMobile) {
    btnMenu.addEventListener('click', () => navMobile.classList.toggle('abierto'));
  }

  // Render inicial ahora se hace después de cargar destinos.json

  // Mapa eliminado
});
