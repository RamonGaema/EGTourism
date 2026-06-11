document.addEventListener('DOMContentLoaded', () => {
  marcarNavActiva();
  iniciarFiltros();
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




