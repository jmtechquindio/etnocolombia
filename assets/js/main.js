// Etnocolombia - Sitio Web Principal
// Carga dinámica desde la base interna assets/data/etnocolombia-conocimiento.json

let CONOCIMIENTO_CACHE = null;

async function cargarConocimiento() {
  if (CONOCIMIENTO_CACHE) return CONOCIMIENTO_CACHE;
  try {
    const resp = await fetch('assets/data/etnocolombia-conocimiento.json');
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    CONOCIMIENTO_CACHE = await resp.json();
    return CONOCIMIENTO_CACHE;
  } catch (e) {
    return null;
  }
}

const ENTRADAS_BLOG = [
  {
    titulo: 'El Hombre de Tequendama y El Abra: primeros pobladores',
    fecha: '2026-01-10',
    resumen: 'Análisis de los abrigos rocosos de la Sabana de Bogotá (~11.000 a ~12.400 años AP) investigados por Gonzalo Correal y Thomas van der Hammen.'
  },
  {
    titulo: 'San Jacinto 1, Puerto Hormiga y Monsú: cerámica temprana',
    fecha: '2026-01-08',
    resumen: 'Evidencias de la alfarería más antigua de Colombia en el Caribe (~5.940–5.190 AP en San Jacinto 1; ~5.000 AP en Puerto Hormiga) documentadas por el ICANH y Banrep.'
  },
  {
    titulo: 'Pinturas de Chiribiquete y La Lindosa: ¿qué dicen las dataciones?',
    fecha: '2026-01-05',
    resumen: 'Revisión de los estudios del ICANH sobre el arte rupestre amazónico y las fechas tempranas de ocupación humana.'
  },
  {
    titulo: 'Las 68 lenguas nativas de Colombia y la Ley 1381 de 2010',
    fecha: '2026-12-20',
    resumen: 'Panorama de las 65 lenguas indígenas, 2 criollas (Creole y Palenquero) y el Romaní habladas en el territorio nacional.'
  }
];

function badgeEstado(estado) {
  if (estado === 'verificado') return { clase: 'badge-verificado', texto: 'Verificado' };
  if (estado === 'en_estudio') return { clase: 'badge-en-estudio', texto: 'En estudio' };
  return { clase: 'badge-no-verificado', texto: 'No verificado' };
}

function badgeTipo(tipo) {
  if (tipo === 'hecho_documentado') return { clase: 'badge-hecho', texto: 'Hecho documentado' };
  if (tipo === 'tradicion_oral') return { clase: 'badge-tradicion', texto: 'Tradición oral' };
  return { clase: 'badge-mito', texto: 'Mito o leyenda' };
}

function renderHallazgos(data) {
  const contenedor = document.getElementById('hallazgos-grid');
  if (!contenedor || !data?.arqueologia_y_poblamiento) return;

  contenedor.innerHTML = data.arqueologia_y_poblamiento.map((h) => {
    const badge = badgeEstado(h.estado);
    return `
      <article class="card">
        <h3>${h.nombre}</h3>
        <p><strong>Sitio:</strong> ${h.sitio}</p>
        <p><strong>Antigüedad:</strong> ${(h.anosAprox.includes('Siglos') || h.anosAprox.includes('AP')) ? h.anosAprox : '~' + h.anosAprox + ' años AP'}</p>
        <p><strong>Evidencia:</strong> ${h.evidencia}</p>
        <p>${h.descripcion}</p>
        <div class="card-badges">
          <span class="badge ${badge.clase}">${badge.texto}</span>
          ${h.fuente ? `<span class="source-tag">${h.fuente}</span>` : ''}
        </div>
      </article>
    `;
  }).join('');
}

function renderMegafauna(data) {
  const contenedor = document.getElementById('megafauna-grid');
  if (!contenedor || !data?.megafauna_colombia) return;

  contenedor.innerHTML = data.megafauna_colombia.map((m) => {
    const badge = badgeEstado(m.estado);
    return `
      <article class="card">
        <h3>${m.grupo}</h3>
        <p><strong>Especies / Registro:</strong> ${m.especies}</p>
        <p><strong>Regiones:</strong> ${m.regiones}</p>
        <p>${m.aclaracion}</p>
        <div class="card-badges">
          <span class="badge ${badge.clase}">${badge.texto}</span>
          <span class="source-tag">${m.fuente}</span>
        </div>
      </article>
    `;
  }).join('');
}

function crearTarjetaMito(m) {
  const est = badgeEstado(m.verificacion);
  const tip = badgeTipo(m.tipo);
  return `
    <article class="card">
      <h3>${m.nombre}</h3>
      <p><strong>Etnia:</strong> ${m.etnia} · <strong>Región:</strong> ${m.region}</p>
      <p><strong>Contexto:</strong> ${m.pueblo}</p>
      <p>${m.descripcion}</p>
      <div class="card-badges">
        <span class="badge badge-region">${m.region}</span>
        <span class="badge ${tip.clase}">${tip.texto}</span>
        <span class="badge ${est.clase}">${est.texto}</span>
      </div>
    </article>
  `;
}

function renderMitosHome(data) {
  const contenedor = document.getElementById('mitos-grid');
  if (!contenedor || !data?.mitos_y_tradicion_oral) return;
  const destacados = data.mitos_y_tradicion_oral.slice(0, 4);
  contenedor.innerHTML = destacados.map(crearTarjetaMito).join('');
}

function renderMitosPorRegion(data) {
  const contenedor = document.getElementById('mitos-por-region');
  if (!contenedor || !data?.mitos_y_tradicion_oral) return;

  let regionActiva = 'todas';
  let textoBusqueda = '';
  const ordenRegiones = ['Caribe', 'Andina', 'Pacífico', 'Orinoquía', 'Amazonía'];

  const pintar = () => {
    const q = textoBusqueda.trim().toLowerCase();
    const filtrados = data.mitos_y_tradicion_oral.filter((m) => {
      const okRegion = regionActiva === 'todas' || m.region === regionActiva;
      const okTexto = !q || [m.nombre, m.etnia, m.region, m.pueblo, m.descripcion].some((c) => c.toLowerCase().includes(q));
      return okRegion && okTexto;
    });

    if (!filtrados.length) {
      contenedor.innerHTML = '<div class="card"><p>No se encontraron mitos o leyendas con ese filtro.</p></div>';
      return;
    }

    const regionesPresentes = ordenRegiones.filter((r) => filtrados.some((m) => m.region === r));
    contenedor.innerHTML = regionesPresentes.map((region) => {
      const items = filtrados.filter((m) => m.region === region);
      return `
        <section class="region-group">
          <h2 class="region-heading" style="text-align:left;">Región ${region}</h2>
          <div class="grid">
            ${items.map(crearTarjetaMito).join('')}
          </div>
        </section>
      `;
    }).join('');
  };

  pintar();

  const buscador = document.getElementById('mitos-buscador');
  if (buscador) {
    buscador.addEventListener('input', (e) => {
      textoBusqueda = e.target.value;
      pintar();
    });
  }

  document.querySelectorAll('#mitos-filtros-region .filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#mitos-filtros-region .filter-pill').forEach((b) => b.classList.remove('activo'));
      btn.classList.add('activo');
      regionActiva = btn.dataset.region || 'todas';
      pintar();
    });
  });
}

function renderBlog() {
  const contenedor = document.getElementById('blog-entradas');
  if (!contenedor) return;
  contenedor.innerHTML = ENTRADAS_BLOG.map((e) => `
    <article class="card">
      <h3>${e.titulo}</h3>
      <p>${e.resumen}</p>
      <p style="font-size:0.84rem;color:#64748b;margin-top:auto;padding-top:0.5rem;">${e.fecha}</p>
    </article>
  `).join('');
}

function initLightbox() {
  const imgs = document.querySelectorAll('.galeria-img-card, .gallery-img, .hero-img');
  if (!imgs.length) return;

  const overlay = document.createElement('div');
  overlay.className = 'lightbox-overlay';
  overlay.innerHTML = '<img class="lightbox-img" alt=""><div class="lightbox-caption"></div>';
  document.body.appendChild(overlay);

  const lightboxImg = overlay.querySelector('.lightbox-img');
  const lightboxCaption = overlay.querySelector('.lightbox-caption');

  const cerrar = () => overlay.classList.remove('abierto');
  overlay.addEventListener('click', cerrar);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cerrar();
  });

  imgs.forEach((img) => {
    img.addEventListener('click', () => {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = img.alt;
      overlay.classList.add('abierto');
    });
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  renderBlog();
  initLightbox();
  const data = await cargarConocimiento();
  if (data) {
    renderHallazgos(data);
    renderMegafauna(data);
    renderMitosHome(data);
    renderMitosPorRegion(data);
  }
});
