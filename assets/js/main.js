// Etnocolombia - Sitio Web Principal y Fuente Universal
// Carga dinámica desde assets/data/etnocolombia-conocimiento.json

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
        <p><strong>Antigüedad:</strong> ${h.anosAprox.includes('Siglos') ? h.anosAprox : '~' + h.anosAprox + ' años AP'}</p>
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

function renderMitos(data) {
  const contenedor = document.getElementById('mitos-grid');
  if (!contenedor || !data?.mitos_y_tradicion_oral) return;

  contenedor.innerHTML = data.mitos_y_tradicion_oral.map((m) => {
    const est = badgeEstado(m.verificacion);
    const tip = badgeTipo(m.tipo);
    return `
      <article class="card">
        <h3>${m.nombre}</h3>
        <p><strong>Pueblo / Región:</strong> ${m.pueblo}</p>
        <p>${m.descripcion}</p>
        <div class="card-badges">
          <span class="badge ${est.clase}">${est.texto}</span>
          <span class="badge ${tip.clase}">${tip.texto}</span>
        </div>
      </article>
    `;
  }).join('');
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

function renderFuenteUniversal(data) {
  const statsEl = document.getElementById('universal-stats');
  const pueblosEl = document.getElementById('universal-pueblos');
  const lenguasEl = document.getElementById('universal-lenguas');
  const fuentesEl = document.getElementById('universal-fuentes');
  if (!statsEl || !pueblosEl || !lenguasEl || !data) return;

  const est = data.estadisticas_oficiales;
  statsEl.innerHTML = `
    <div class="stat-card">
      <div class="stat-number">${est.pueblos_indigenas_cantidad}</div>
      <div class="stat-label">Pueblos Indígenas</div>
      <div class="stat-note">${est.poblacion_indigena.toLocaleString('es-CO')} personas (${est.porcentaje_indigena} nacional, DANE 2018)</div>
    </div>
    <div class="stat-card">
      <div class="stat-number">4,67 M</div>
      <div class="stat-label">Población NARP</div>
      <div class="stat-note">${est.poblacion_narp_estimada.toLocaleString('es-CO')} personas (${est.porcentaje_narp}) — Negra, Afro, Raizal y Palenquera</div>
    </div>
    <div class="stat-card">
      <div class="stat-number">${est.lenguas_nativas_total}</div>
      <div class="stat-label">Lenguas Nativas</div>
      <div class="stat-note">${est.lenguas_indigenas} indígenas, ${est.lenguas_criollas} criollas y ${est.lengua_romani} romaní (Ley 1381/2010)</div>
    </div>
    <div class="stat-card">
      <div class="stat-number">${est.poblacion_rrom.toLocaleString('es-CO')}</div>
      <div class="stat-label">Pueblo Rrom (Gitano)</div>
      <div class="stat-note">Organizado en kumpanias tradicionales (DANE CNPV 2018)</div>
    </div>
  `;

  let filtroActivo = 'todos';
  let textoBusqueda = '';

  const pintarPueblos = () => {
    const q = textoBusqueda.trim().toLowerCase();
    const filtrados = data.pueblos_y_culturas.filter((p) => {
      const okCat = filtroActivo === 'todos' || p.categoria.toLowerCase().includes(filtroActivo);
      const okTexto = !q || [p.nombre, p.region, p.lengua, p.saberes, p.categoria].some((c) => c.toLowerCase().includes(q));
      return okCat && okTexto;
    });

    if (!filtrados.length) {
      pueblosEl.innerHTML = '<div class="card"><p>No se encontraron registros que coincidan con tu búsqueda.</p></div>';
      return;
    }

    pueblosEl.innerHTML = filtrados.map((p) => {
      const badge = badgeEstado(p.estado);
      return `
        <article class="card">
          <h3>${p.nombre}</h3>
          <p><strong>Categoría:</strong> ${p.categoria}</p>
          <p><strong>Región:</strong> ${p.region}</p>
          <p><strong>Lengua:</strong> ${p.lengua}</p>
          <p>${p.saberes}</p>
          <div class="card-badges">
            <span class="badge ${badge.clase}">${badge.texto}</span>
            <span class="source-tag">${p.fuente}</span>
          </div>
        </article>
      `;
    }).join('');
  };

  pintarPueblos();

  const inputBuscador = document.getElementById('universal-buscador');
  if (inputBuscador) {
    inputBuscador.addEventListener('input', (e) => {
      textoBusqueda = e.target.value;
      pintarPueblos();
    });
  }

  document.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('activo'));
      btn.classList.add('activo');
      filtroActivo = btn.dataset.filter || 'todos';
      pintarPueblos();
    });
  });

  lenguasEl.innerHTML = data.familias_linguisticas.map((f) => `
    <article class="card">
      <h3>${f.familia}</h3>
      <p><strong>Lenguas:</strong> ${f.ejemplos.join(', ')}</p>
      <p><strong>Regiones:</strong> ${f.regiones.join(', ')}</p>
    </article>
  `).join('');

  if (fuentesEl && data.metadata?.fuentes_principales) {
    fuentesEl.innerHTML = data.metadata.fuentes_principales.map((f) => `
      <article class="card">
        <h3>${f.sigla}</h3>
        <p>${f.nombre}</p>
        <p style="margin-top:auto;padding-top:0.5rem;"><a href="${f.url}" target="_blank" rel="noopener noreferrer">Visitar fuente oficial →</a></p>
      </article>
    `).join('');
  }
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
    renderMitos(data);
    renderFuenteUniversal(data);
  }
});
