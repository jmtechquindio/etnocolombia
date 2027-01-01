// Etnocolombia - Sitio Web Principal
// Datos compartidos de hallazgos, mitos y blog

const HALLAZGOS = [
  {
    nombre: 'Hombre de Tequendama',
    sitio: 'Abrigo de Tequendama, Cundinamarca',
    anosAprox: '11.000',
    evidencia: 'Osamenta',
    estado: 'verificado',
    descripcion: 'Uno de los hallazgos humanos precerámicos más importantes de la Sabana de Bogotá.'
  },
  {
    nombre: 'Pictogramas de Chiribiquete',
    sitio: 'Serranía de Chiribiquete, Guaviare / Caquetá',
    anosAprox: '20.000',
    evidencia: 'Pictograma',
    estado: 'en_estudio',
    descripcion: 'Conjunto de pinturas rupestres cuya datación exacta sigue siendo objeto de investigación arqueológica.'
  },
  {
    nombre: 'El Abra',
    sitio: 'Zipaquirá, Cundinamarca',
    anosAprox: '12.400',
    evidencia: 'Herramientas líticas',
    estado: 'verificado',
    descripcion: 'Abrigos rocosos con evidencia temprana de presencia humana en el altiplano cundiboyacense.'
  },
  {
    nombre: 'Higuerón 1',
    sitio: 'Valle de Aburrá, Antioquia',
    anosAprox: '10.500',
    evidencia: 'Osamenta',
    estado: 'en_estudio',
    descripcion: 'Contexto arqueológico temprano reportado en Antioquia bajo revisión documental.'
  }
];

const MITOS = [
  {
    nombre: 'El Mohán',
    pueblo: 'Pueblos ribereños del Magdalena',
    tipo: 'mito_o_leyenda',
    verificacion: 'no_verificado',
    descripcion: 'Espíritu guardián de los ríos, descrito como un hombre anciano de pelo largo y barba que habita en cuevas bajo el agua.'
  },
  {
    nombre: 'La Madremonte',
    pueblo: 'Pueblos andinos y amazónicos',
    tipo: 'tradicion_oral',
    verificacion: 'no_verificado',
    descripcion: 'Guardiana de los bosques y la naturaleza. Se dice que protege los montes de quienes talan árboles sin respeto.'
  },
  {
    nombre: 'El Hombre Caimán',
    pueblo: 'Plato, Magdalena',
    tipo: 'mito_o_leyenda',
    verificacion: 'no_verificado',
    descripcion: 'Relato sobre un hombre que se transformaba en caimán para espiar a mujeres bañándose en el río Magdalena.'
  },
  {
    nombre: 'La Llorona',
    pueblo: 'Diversas regiones de Colombia',
    tipo: 'tradicion_oral',
    verificacion: 'no_verificado',
    descripcion: 'Mujer que llora por sus hijos perdidos y aparece cerca de cuerpos de agua durante la noche.'
  }
];

const ENTRADAS_BLOG = [
  {
    titulo: 'El Hombre de Tequendama y los primeros pobladores',
    fecha: '2026-01-10',
    resumen: 'Análisis de uno de los hallazgos más importantes del poblamiento temprano en el altiplano cundiboyacense.'
  },
  {
    titulo: 'Pinturas de Chiribiquete: ¿cuántos años tienen realmente?',
    fecha: '2026-01-05',
    resumen: 'Revisión de los debates científicos y dataciones recientes en la Serranía de Chiribiquete.'
  },
  {
    titulo: 'Lenguas indígenas en peligro de extinción en Colombia',
    fecha: '2026-12-20',
    resumen: 'Panorama del estado actual y los esfuerzos de revitalización de las lenguas tradicionales del país.'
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

function renderHallazgos() {
  const contenedor = document.getElementById('hallazgos-grid');
  if (!contenedor) return;
  contenedor.innerHTML = HALLAZGOS.map((h) => {
    const badge = badgeEstado(h.estado);
    return `
      <article class="card">
        <h3>${h.nombre}</h3>
        <p><strong>Sitio:</strong> ${h.sitio}</p>
        <p><strong>Antigüedad:</strong> ~${h.anosAprox} años AP</p>
        <p><strong>Evidencia:</strong> ${h.evidencia}</p>
        <p>${h.descripcion}</p>
        <div class="card-badges">
          <span class="badge ${badge.clase}">${badge.texto}</span>
        </div>
      </article>
    `;
  }).join('');
}

function renderMitos() {
  const contenedor = document.getElementById('mitos-grid');
  if (!contenedor) return;
  contenedor.innerHTML = MITOS.map((m) => {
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

document.addEventListener('DOMContentLoaded', () => {
  renderHallazgos();
  renderMitos();
  renderBlog();
  initLightbox();
});
